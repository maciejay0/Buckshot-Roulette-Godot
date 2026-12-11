# 恶魔台词配音包

游戏会在 `vo/<语言>/index.json` 存在时，用录好的台词代替合成音：每只恶魔一个 `vo/<语言>/<恶魔>.mp3`（所有台词拼在一起），`index.json` 记录每句台词的文字和起止秒数。台词文字必须和游戏里完全一致才会播放，没录到的台词照旧用合成音或系统朗读。播放时每只恶魔会加上各自的音效（屠夫压低加失真、瘟医面具闷声、战术家机械感、掘墓人回声、镜魔双声、苍白者合唱和长混响等，见 `src/game48.js` 的 `VO_FX`）。

## 一键生成（推荐）
`gen_vo_gemini.py` 是自带全部台词的独立脚本，直接调 Gemini TTS API。默认每只恶魔调用 1 次、一口气念完全部台词再按停顿切句（中文 9 次调用，免费层每个 TTS 模型每天 10 次，够用）；`--per-line` 一句一次调用（需要付费额度，或用来补录个别句子）。可中断续跑，一个模型当天额度用完会换下一个。产出 `vo_raw_zh.zip`，然后 `python3 build_pack.py lines.json zh vo_raw_zh.zip 输出文件夹/`。脚本里的台词来自 `lines_ev.json`（`dump_lines_ev.py` 导出，带场合，用于给每句加语气），改了台词要重新生成脚本。

## 手动制作步骤（AI Studio 网页）
1. `python3 dump_lines.py ../../index.html lines.json` —— 从构建好的游戏导出全部台词（去掉只有省略号的台词）。
2. `python3 make_scripts.py lines.json zh > scripts_zh.md` —— 生成配音稿：每只恶魔分 2 段，每段写好声音、风格说明和台词。
3. 在 Google AI Studio 的 Generate speech（Gemini TTS，单人）里按配音稿逐段生成，下载 WAV，命名为 `<恶魔>_<段号>.wav`。
4. `python3 build_pack.py lines.json zh 录音文件夹/ 输出文件夹/` —— 每段按最长的 N−1 个停顿切成 N 句，统一响度，拼成 mp3，写 `index.json`。输出里的 `check` 列出时长和字数明显对不上的句子，需要回去听一下。
5. 把输出的 `zh/` 文件夹放到 `web/vo/zh/`。

改了台词以后要重新导出并重录改动的那几句（文字对不上的句子会自动退回合成音）。
