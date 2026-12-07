# 恶魔轮盘 Buckshot Reborn · 网页版 v33

单文件 HTML 游戏，手机竖屏优先。直接用浏览器打开 `index.html` 就能玩，不依赖任何引擎或外部资源。

- **在线试玩**（开启 GitHub Pages 后）：https://maciejay0.github.io/Buckshot-Roulette-Godot/web/
- **详细玩法**：游戏主菜单「玩法」页。它由游戏数据自动生成，所以总是和当前版本一致。

## 内容

- **战役**
  - 共 5 关：前 4 关从屠夫、赌徒、瘟医、战术家、掘墓人、收藏家里随机抽 4 只，第 5 关固定是庄家（三阶段）。带着诅咒通关会进入隐藏的第 6 关：苍白者。
  - 每关之后在路线图上选下一步（硬仗 / 商人 / 诊所 / 精英 / 未知）。
  - 难度三档：简单、普通、困难。另有扭曲模式开关。
- **构筑**
  - 开局选天赋 + 命运，每关后选遗物；遗物分 5 个流派，有 2 件 / 4 件套装效果，另有混合遗物。
  - 关卡之间的奇遇（10 种，含诅咒祭坛）用灵魂筹码交易；诅咒有好处也有代价。
  - 开局可选一种枪械改装。
- **对决系统**
  - 道具 10 种，按白 / 蓝 / 紫 / 金分 4 个品质，品质越高掉率越低。
  - 熔炉（2 件道具换 1 件）、护甲、胆识槽。
  - 加时：从第 3 次装填起，每次装填实弹伤害 +1。
  - 装填事件 12 种，各有图标；特殊弹 5 种（爆裂、穿甲、冰冻、毒、咒）。
  - 恶魔记忆：下一只恶魔会针对你上一场最明显的习惯。
- **恶魔**
  - 自制的 Canvas 3D 渲染：每只恶魔有自己的模型，被击败时有倒下动画。
  - 每只恶魔有自己的台词，配有各自音色的声音。
- **收集与外观**
  - 41 个成就，解锁枪械皮肤、桌布、枪口火焰和道具特效。
  - 每种道具使用 12 次后解锁专属皮肤和发动特效。
  - 图鉴收录道具、遗物、恶魔、事件、命运。
- **QTE**：桌边事件和恶魔出招，四种操作（缩圈、连打、方向、蓄力），「设置」里可调宽松 / 自动。
- **其他模式**：无尽（本地排行榜）、每日挑战、6 个规则挑战；战绩页可以回放最近 30 场对决。

## 目录

```
web/
  index.html   # 构建好的游戏（发布用）
  build.sh     # 把 src/ 拼成 index.html
  src/
    a_head.js     # 常量与数据表：道具、恶魔、事件、遗物、难度、外观、v29 的诅咒/特殊弹/改装/挑战
    rules.js      # 纯规则函数（伤害结算、护甲、单发上限），不依赖界面
    text.js       # 中英文文本（基础）
    text_v23.js   # 中英文文本（v23 之后的新增和覆盖）
    taunts.js     # 恶魔台词与音色
    text_ja.js    # 日文文本与日文台词（缺的键自动回退到英文）
    text_v28.js   # v28 新增文本（三种语言）
    text_v29.js   # v29 新增文本、收藏家和苍白者的台词（三种语言）
    text_v30.js   # v30 QTE 文本（三种语言）
    text_v31.js   # v31 主菜单、设置、收藏页文本（三种语言）
    text_v32.js   # v32 评审整改文本（权重说明、诊所、QTE 自动）
    text_v33.js   # v33 安装、键盘说明文本
    b_core.js     # 工具函数、音效、粒子
    engine.js     # Canvas 3D 引擎与所有模型
    runtime.js    # 场景、镜头、开枪 / 道具 / 倒下动画
    game.js       # 游戏逻辑、AI、界面
    game30.js     # v30 QTE：桌边事件、恶魔出招、四种操作
    game31.js     # v31 主菜单分类：开局设置（难度）、收藏、设置
    game33.js     # v33 多平台：键盘、iOS / 安卓细节、返回键、PWA 安装
    pwa/          # 应用清单、离线缓存 sw.js、图标；build.sh 会复制到 web/ 根目录
    game29.js     # v29 系统：路线、无尽、每日、挑战、战绩与回放（文件末尾负责启动游戏）
    style.css
    body.html
  tools/
    test_rules.js    # 规则单元测试：node tools/test_rules.js
    dmg_enum.js      # 用真实结算函数枚举伤害叠加：node tools/dmg_enum.js
    bigsim.py        # 无界面 bot 批量模拟（战役）
    analyze.py       # 汇总 bigsim 结果（难度、流派、命运、遗物）
    sim_modes.py     # 按模式批量模拟：战役 / 无尽 / 每日 / 挑战
    analyze_modes.py # 汇总 sim_modes 结果（改装、诅咒、路线、死因）
```

## 修改与构建

改 `src/` 里的文件，然后运行：

```sh
./build.sh
```

脚本会重新生成 `index.html`。

跑规则单元测试（需要 Node.js）：

```sh
node tools/test_rules.js
```

用 bot 批量模拟对局（需要 Python 和 Playwright，`pip install playwright && playwright install chromium`）：

```sh
python tools/bigsim.py out.json 300 normal:base hard:base normal:luck
python tools/analyze.py out.json
```

按模式模拟（例：普通难度战役、无尽，以及带诅咒的挑战）：

```sh
python tools/sim_modes.py out.json 300 camp:normal:base endless:normal:fire "chal:normal:base:window.__CFG={chal:'cursed',rules:{cursed:true}}"
python tools/analyze_modes.py out.json
```

`style` 可选 `base`（基础）、`fire`（火力流）、`ctrl`（控场流）、`luck`（赌运流）。`a_head.js` 以 `{` 开头、`game29.js` 以 `}` 结尾，整个游戏包在一个块作用域里，所以拼接顺序不能变。

存档、成就和外观都存在浏览器的 localStorage 里。
