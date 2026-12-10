"""Write the recording scripts for Gemini TTS (Google AI Studio → Generate speech): one block per demon and part,
with the voice to pick, the style instructions to paste, and the lines (one per paragraph).
Usage: python3 make_scripts.py lines.json zh > scripts_zh.md"""
import json, sys
CAST = {
 'zh': {
  'butcher':   ('Algenib', '屠夫', '中年男性，嗓音粗砺沙哑、低沉，带着嗜血的兴奋和不耐烦。语速偏慢，咬字很重，句尾往下压，偶尔像低吼。'),
  'gambler':   ('Puck', '赌徒', '油滑的赌场老千，男声偏高，轻快、得意、爱挑衅，语速快，句尾常常上扬，像在笑着说话。'),
  'doctor':    ('Enceladus', '瘟医', '戴鸟嘴面具的医生，声音很轻、带气声，冷静、礼貌又阴森，像在病床边耳语。语速慢，停顿多。'),
  'tactician': ('Iapetus', '战术家', '冷静的棋手，吐字清晰、平稳、几乎没有感情起伏，像在宣读推演结果。语速中等，干脆利落。'),
  'digger':    ('Orus', '掘墓人', '苍老的掘墓人，声音低沉、浑浊、疲惫，慢吞吞的，带着阴冷的幽默感，像从坑底往上说话。'),
  'collector': ('Algieba', '收藏家', '贪婪而优雅的收藏家，声音圆润、拖长音，带着品鉴宝物时的陶醉和傲慢，语调起伏优美。'),
  'dealer':    ('Charon', '庄家', '最后的庄家，沉稳、低沉、居高临下，不急不躁，每句话都像在宣布结果，带一点冷笑。'),
  'mimic':     ('Leda', '镜魔', '模仿你的镜中倒影，声音年轻、戏谑、忽轻忽重，像在学别人说话，带着恶作剧的笑意。'),
  'pale':      ('Achernar', '苍白者', '虚弱、空灵、遥远的声音，像回声里的低语，很慢，气息很长，带着悲伤和不可抗拒的诅咒感。'),
 },
}
CAST['en'] = {k: (v[0], v[1], v[2]) for k, v in CAST['zh'].items()}
CAST['ja'] = CAST['en']
PART = 21
lines = json.load(open(sys.argv[1])); L = sys.argv[2] if len(sys.argv) > 2 else 'zh'
LANGN = {'zh': '普通话', 'en': '英语', 'ja': '日语'}[L]
print(f'# 恶魔台词配音稿（{LANGN}）\n')
print('在 Google AI Studio 打开 Generate speech（单人语音），模型选 Gemini TTS，按下面每一块：选「声音」，把「风格」贴进风格说明，把「台词」整块贴进文本框，生成后下载 WAV，文件名用标题里的名字（例如 butcher_1.wav）。\n')
print('要求：每一行是一句独立台词，读的时候行与行之间停顿约 1.5 秒；不要读出行号或标点名称；不要增删字。\n')
for id, arr in lines[L].items():
    voice, name, style = CAST[L][id]
    parts = [arr[i:i + PART] for i in range(0, len(arr), PART)]
    for pi, part in enumerate(parts, 1):
        print(f'## {id}_{pi} · {name}（第 {pi}/{len(parts)} 段，{len(part)} 句）\n')
        print(f'- 声音：{voice}')
        print(f'- 风格：用{LANGN}朗读。{style}每一行是一句独立的台词，行与行之间停顿约 1.5 秒。\n')
        print('台词：\n```')
        print('\n\n'.join(part))
        print('```\n')
