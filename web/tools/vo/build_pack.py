"""Build a voice pack for the game from Gemini TTS recordings.
Input: a folder with <boss>_<part>.wav (any format ffmpeg reads), recorded from scripts made by make_scripts.py.
Each part is cut at its N-1 longest pauses (N = lines in that part), trimmed, loudness-matched, and all clips of a demon are
joined into one sprite: out/<lang>/<boss>.mp3, with out/<lang>/index.json = {boss: [[text, start, end], ...]}.
Also accepts the per-line output of gen_vo_gemini.py: pass its folder (vo_raw/zh, holding manifest.json) or its zip as recordings/.
Usage: python3 build_pack.py lines.json zh recordings/ out/"""
import json, sys, subprocess, pathlib, numpy as np
PART, SR, GAP = 21, 24000, 0.25
lines = json.load(open(sys.argv[1])); L = sys.argv[2]; src = pathlib.Path(sys.argv[3]); out = pathlib.Path(sys.argv[4]) / L
out.mkdir(parents=True, exist_ok=True)
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
def cut(x, n):
    fr = int(SR * 0.01); m = len(x) // fr
    e = np.sqrt((x[:m * fr].reshape(m, fr) ** 2).mean(1) + 1e-12); db = 20 * np.log10(e)
    th = max(db.max() - 42, np.percentile(db, 20) + 6); sil = db < th
    runs, i = [], 0
    while i < m:
        if sil[i]:
            j = i
            while j < m and sil[j]: j += 1
            if i > 0 and j < m: runs.append((j - i, i, j))
            i = j
        else: i += 1
    runs.sort(reverse=True); cuts = sorted(runs[:n - 1], key=lambda r: r[1])
    if len(cuts) < n - 1: raise SystemExit(f'only {len(cuts) + 1} pieces found, expected {n}')
    if n > 1 and cuts[-1][0] * 10 < 250: print(f'  warning: shortest pause used is {cuts[-1][0] * 10} ms; pieces may be split inside a line')
    bounds = [0] + [ (a + b) // 2 for _, a, b in cuts ] + [m]
    segs = []
    for a, b in zip(bounds, bounds[1:]):
        s = sil[a:b]; idx = np.where(~s)[0]
        if not len(idx): raise SystemExit('empty piece')
        a2, b2 = a + max(0, idx[0] - 4), a + min(b - a, idx[-1] + 8)
        segs.append(x[a2 * fr:b2 * fr])
    return segs
def trim(x):
    fr = int(SR * 0.01); m = len(x) // fr
    if m < 3: return x
    db = 20 * np.log10(np.sqrt((x[:m * fr].reshape(m, fr) ** 2).mean(1)) + 1e-9); idx = np.where(db > db.max() - 40)[0]
    return x[max(0, idx[0] - 3) * fr:min(m, idx[-1] + 8) * fr]
raw = None
if src.suffix == '.zip':
    import zipfile, tempfile; t = pathlib.Path(tempfile.mkdtemp()); zipfile.ZipFile(src).extractall(t); src = t / L
for cand in (src, src / L):
    if (cand / 'manifest.json').exists(): raw = cand; break
report = {}; index = {}
for id, arr in lines[L].items():
    if raw:
        man = json.load(open(raw / 'manifest.json')); have = {v['text']: raw / k for k, v in man.items() if v['boss'] == id}
        clips = [(t, trim(load(str(have[t]) + '.wav'))) for t in arr if t in have]
        if not clips: print(f'{id}: no recordings, skipped'); continue
        missing = [t for t in arr if t not in have]
        if missing: print(f'{id}: {len(missing)} lines not recorded (they keep the synthesized voice)')
    parts = [arr[i:i + PART] for i in range(0, len(arr), PART)]
    files = [] if raw else [next(iter(sorted(src.glob(f'{id}_{k}.*'))), None) for k in range(1, len(parts) + 1)]
    if not raw and not all(files): print(f'{id}: missing {[f"{id}_{k}" for k, f in enumerate(files, 1) if not f]}, skipped'); continue
    if not raw: clips = []
    for f, part in zip(files, parts):
        segs = cut(load(f), len(part)); clips += list(zip(part, segs))
    rate = np.array([len(s) / SR / max(1, len(t.replace('…', '').replace('。', ''))) for t, s in clips]); med = np.median(rate)
    odd = [(t, round(len(s) / SR, 2)) for (t, s), r in zip(clips, rate) if r > med * 2.3 or r < med * 0.38]
    sp = np.concatenate([s for _, s in clips]); fr = int(SR * 0.01); m = len(sp) // fr
    e = np.sqrt((sp[:m * fr].reshape(m, fr) ** 2).mean(1)); act = e[e > e.max() * 0.05]
    g = min(0.1 / (np.sqrt((act ** 2).mean()) + 1e-9), 0.95 / (np.abs(sp).max() + 1e-9)); clips = [(t, s * g) for t, s in clips]
    pad = np.zeros(int(SR * GAP), np.float32); buf, idx, pos = [pad], [], GAP
    for t, s in clips:
        idx.append([t, round(pos, 3), round(pos + len(s) / SR, 3)]); buf += [s, pad]; pos += len(s) / SR + GAP
    pcm = (np.clip(np.concatenate(buf), -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', str(out / f'{id}.mp3')], input=pcm, check=True)
    index[id] = idx; report[id] = {'clips': len(idx), 'sec': round(pos, 1), 'kb': (out / f'{id}.mp3').stat().st_size // 1024, 'check': odd}
json.dump(index, open(out / 'index.json', 'w'), ensure_ascii=False)
print(json.dumps(report, ensure_ascii=False, indent=1))
