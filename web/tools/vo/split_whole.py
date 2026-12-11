"""Cut a whole-demon recording (all lines read in one go) into single lines when the pauses alone are ambiguous.
Candidate cut points are all pauses >= 0.12 s; dynamic programming picks N-1 of them so each piece's length matches
its line's expected length (from character count) and longer pauses are preferred.
Usage: python3 split_whole.py lines.json zh whole.wav boss out_dir/   → out_dir/<boss>/NNN.wav + updates out_dir/manifest.json"""
import json, sys, wave, pathlib, re, numpy as np
SYL_W = 6.0
TAIL = False
def run(lines_path, L, wav_path, boss, out_dir):
    items = json.load(open(lines_path))[L][boss]; n = len(items)
    with wave.open(str(wav_path)) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    fr = sr // 100; m = len(x) // fr
    db = 20 * np.log10(np.sqrt((x[:m * fr].reshape(m, fr) ** 2).mean(1)) + 1e-9)
    th = max(db.max() - 40, np.percentile(db, 15) + 8); sil = db < th
    runs, k = [], 0
    while k < m:
        if sil[k]:
            j = k
            while j < m and sil[j]: j += 1
            if k > 0 and j < m and j - k >= 12: runs.append(((k + j) // 2, j - k))
            k = j
        else: k += 1
    def weight(t):  # expected syllables: one per CJK character / kana (small kana and long marks merge), vowel groups for English
        if L == 'en':
            n = 0
            for w in re.findall(r"[A-Za-z']+", t):
                v = len(re.findall(r'[aeiouy]+', w.lower()))
                if w.lower().endswith('e') and v > 1 and not w.lower().endswith(('le', 'ee')): v -= 1
                n += max(1, v)
            n += sum(len(d) for d in re.findall(r'\d+', t))
            return n or 1
        if L == 'ja':
            k = re.sub(r'[ゃゅょぁぃぅぇぉャュョァィゥェォーッっ]', '', t)
            kana = len(re.findall(r'[\u3040-\u30ff]', k)); kanji = len(re.findall(r'[\u4e00-\u9fff]', k))
            return int(round(kana + kanji * 1.7 + len(re.findall(r'[A-Za-z0-9]', k)) * 0.8)) or 1
        return len(re.sub(r'[\W_]', '', t)) or 1
    chars = np.array([weight(t) for t, *_ in items], float)
    speech = (~sil).sum(); per = speech / chars.sum()          # frames of speech per character
    pos = [0] + [r[0] for r in runs] + [m]; gap = [0] + [r[1] for r in runs] + [0]
    K = len(pos); INF = 1e18
    # cost of piece i spanning pos[a]..pos[b]: squared relative error of its speech length vs expected, minus pause bonus at b
    sp = np.concatenate([[0], np.cumsum(~sil)])
    # syllable nuclei: local maxima of the smoothed energy with some prominence (Chinese/Japanese: ~one per character)
    e = np.convolve(10 ** (db / 20), np.ones(5) / 5, 'same'); d2 = 20 * np.log10(e + 1e-6); pk = np.zeros(m, int); last = -99
    for t in range(1, m - 1):
        if d2[t] >= d2[t - 1] and d2[t] >= d2[t + 1] and d2[t] > d2.max() - 22:
            lo = min(d2[max(0, t - 12):t].min(), d2[t + 1:t + 13].min())
            if d2[t] - lo > 3.5 and t - last >= 11: pk[t] = 1; last = t
    cp = np.concatenate([[0], np.cumsum(pk)]); syl_w = SYL_W
    def cost(i, a, b):
        got = sp[pos[b]] - sp[pos[a]]; exp = chars[i] * per
        sy = cp[pos[b]] - cp[pos[a]]
        return ((got - exp) / (exp + 25)) ** 2 * 4 + syl_w * ((sy - chars[i]) / (chars[i] + 2)) ** 2 - (min(gap[b], 200) / 100 if b < K - 1 else 0)
    D = np.full((n + 1, K), INF); P = np.zeros((n + 1, K), int); D[0][0] = 0
    if TAIL:   # ... or start late (the model read an aside before the first line)
        for a in range(1, K): D[0][a] = sp[pos[a]] / 100 * 0.04
    for i in range(n):
        for b in range(1, K):
            if i == n - 1 and b != K - 1 and not TAIL: continue
            best, arg = INF, 0
            for a in range(0, b):
                if D[i][a] >= INF: continue
                c = D[i][a] + cost(i, a, b)
                if c < best: best, arg = c, a
            D[i + 1][b] = best; P[i + 1][b] = arg
    end = K - 1
    if TAIL:   # the reading may run on after the last line (a repeat or an aside): allow dropping it, at a small price per second of speech
        tail = lambda b: (sp[m] - sp[pos[b]]) / 100 * 0.04
        end = min(range(1, K), key=lambda b: D[n][b] + tail(b))
    cuts = [end]
    for i in range(n, 0, -1): cuts.append(P[i][cuts[-1]])
    cuts = cuts[::-1]
    out = pathlib.Path(out_dir); (out / boss).mkdir(parents=True, exist_ok=True)
    mp = out / 'manifest.json'; man = json.load(open(mp)) if mp.exists() else {}
    report = []
    for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
        s, e = pos[a], pos[b]; idx = np.where(~sil[s:e])[0]
        s2, e2 = s + max(0, idx[0] - 4), s + min(e - s, idx[-1] + 8)
        seg = (x[s2 * fr:e2 * fr] * 32767).astype(np.int16)
        with wave.open(str(out / boss / f'{i:03d}.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(seg.tobytes())
        t = items[i][0]; got = (sp[pos[b]] - sp[pos[a]]) / (chars[i] * per)
        man[f'{boss}/{i:03d}'] = {'boss': boss, 'i': i, 'text': t, 'ev': items[i][1], 'sec': round(len(seg) / sr, 2), 'split': 'dp', 'ratio': round(float(got), 2)}
        report.append((i, round(float(got), 2), round(len(seg) / sr, 2), t))
    json.dump(man, open(mp, 'w'), ensure_ascii=False, indent=1)
    return report
if __name__ == '__main__':
    for r in run(*sys.argv[1:6]): print(*r)
