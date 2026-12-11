# -*- coding: utf-8 -*-
"""
恶魔轮盘 · 恶魔台词配音生成（Gemini TTS）
==========================================
在 Google Colab 或任何装了 Python 3.9+ 的电脑上直接运行，不需要改代码。

  1. 准备 Gemini API key（https://aistudio.google.com/apikey）。
     - Colab：左侧钥匙图标 → 新建密钥 GEMINI_API_KEY（或 GOOGLE_API_KEY），打开「笔记本访问」；
       上传本文件后在单元格里用 %run gen_vo_gemini.py --test 运行（用 %run 而不是 !python，才能读到密钥和弹出下载）。
     - 本机：export GEMINI_API_KEY=你的key
  2. 默认（推荐）：python gen_vo_gemini.py         每只恶魔调用 1 次、一口气念完它的全部台词，再按停顿切成单句。
                   中文共 9 次调用，免费层（每个 TTS 模型每天 10 次）一天内能做完。
     逐句模式：   python gen_vo_gemini.py --per-line 一句一次调用（360 次），需要付费额度；也可以只补录个别句子：
                   python gen_vo_gemini.py --per-line --only doctor
     试听：       python gen_vo_gemini.py --per-line --test   每只恶魔 1 句（9 次调用，会用掉当天额度）
     其他语言：python gen_vo_gemini.py --lang en     （en 361 句，ja 361 句）
     换声音：  python gen_vo_gemini.py --voice digger=Rasalgethi --voice pale=Sulafat
     只做某几只：python gen_vo_gemini.py --only butcher,doctor
  3. 结果：vo_raw/<语言>/<恶魔>/NNN.wav + vo_raw/<语言>/manifest.json，最后打包成 vo_raw_<语言>.zip。
     把 zip 交回来即可（Colab 里会自动弹下载，也会尝试存到 Google Drive 根目录）。

可以随时中断、重跑：已经生成的句子会跳过。一个模型当天额度用完会自动换下一个 TTS 模型；
全部用完时脚本会停下并提示，第二天再跑同一条命令接着做。整段念完但切出来的句数不对的恶魔会列出来，重跑会再试。
"""
import argparse, array, base64, io, json, os, random, sys, time, wave, zipfile, pathlib, subprocess

def ensure_sdk():
    try:
        import google.genai  # noqa
    except ImportError:
        subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', '-U', 'google-genai'])
ensure_sdk()
from google import genai
from google.genai import types

# ---------- 选角：声音 + 角色风格（每句再叠加场合语气） ----------
VOICE = {'butcher': 'Algenib', 'gambler': 'Puck', 'doctor': 'Enceladus', 'tactician': 'Iapetus', 'digger': 'Orus',
         'collector': 'Algieba', 'dealer': 'Charon', 'mimic': 'Leda', 'pale': 'Achernar'}
ROLE = {
 'butcher':   '屠夫：中年男性，嗓音粗砺沙哑、低沉，带着嗜血的兴奋和不耐烦。语速偏慢，咬字重，句尾往下压，像低吼。',
 'gambler':   '赌徒：油滑的赌场老千，男声偏高，轻快、得意、爱挑衅，语速快，句尾上扬，像笑着说话。',
 'doctor':    '瘟医：戴鸟嘴面具的医生，声音很轻、带气声，冷静、礼貌又阴森，像在病床边耳语。语速慢，停顿多。',
 'tactician': '战术家：冷静的棋手，吐字清晰平稳，几乎没有情绪起伏，像在宣读推演结果，干脆利落。',
 'digger':    '掘墓人：苍老的掘墓人，声音低沉、浑浊、疲惫，慢吞吞，带阴冷的幽默，像从坑底往上说话。',
 'collector': '收藏家：贪婪而优雅，声音圆润、拖长音，带着品鉴宝物的陶醉和傲慢，语调起伏优美。',
 'dealer':    '庄家：沉稳、低沉、居高临下，不急不躁，每句话都像在宣布结果，带一点冷笑。',
 'mimic':     '镜魔：模仿对手的镜中倒影，声音年轻、戏谑、忽轻忽重，像在学别人说话，带着恶作剧的笑意。',
 'pale':      '苍白者：虚弱、空灵、遥远，像回声里的低语，很慢，气息很长，带着悲伤和诅咒感。',
}
MOOD = {
 'intro': '刚登场，压迫感十足', 'hit': '刚打中对手，得意', 'hurt': '刚被打中，吃痛又恼火', 'miss': '对手失手了，嘲笑',
 'youBlank': '对手打出空弹，嘲讽', 'dodge': '刚躲过一枪，庆幸又挑衅', 'enrage': '暴怒，音量提高，咬牙切齿',
 'lowYou': '对手快死了，残忍地逼近', 'overtime': '进入加时，紧张而兴奋', 'die': '临死前的遗言，虚弱',
 'win': '赢了，居高临下', 'deal': '提出交易，低声诱惑', 'bossLow': '自己快不行了，喘息', 'qwin': '出招得手，狞笑',
 'qpre': '准备出招，蓄势', 'qlose': '出招失败，懊恼', 'item': '对手用了道具，冷嘲', 'bossItem': '自己用了道具，得意',
 'idle': '对手迟迟不动手，不耐烦'}
LANG_NAME = {'zh': '普通话', 'en': 'English', 'ja': '日本語'}
MODELS = ['gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview', 'gemini-2.5-pro-preview-tts', 'gemini-2.5-flash-preview-tts']

LINES = json.loads(r"""{"zh":{"butcher":[["新鲜的肉。坐下，别抖。","intro"],["我这把刀等你很久了。","intro"],["今天的菜单上有你。","intro"],["哈！就这点力气？","hurt"],["疼……疼得我饿了。","hurt"],["你在给我挠痒吗？","hurt"],["切成薄片还是厚片？","hit"],["肉就该这样剁。","hit"],["听见骨头响了吗？","hit"],["空的。刀还在磨。","dodge"],["连枪都舍不得杀我。","dodge"],["你的手在抖，我闻得到。","miss"],["浪费子弹，也浪费时间。","miss"],["运气。肉的运气总会用完。","youBlank"],["再来一次，看你还笑不笑。","youBlank"],["小玩意儿救不了你。","item"],["多带点调料也行。","item"],["够了！把你剁碎！","enrage"],["血！我要更多的血！","enrage"],["再一刀，就能下锅了。","lowYou"],["你闻起来快熟了。","lowYou"],["刀越磨越快，伤口越切越深。","overtime"],["拖得越久，肉越嫩。","overtime"],["我……还没吃饱……","die"],["刀……掉了……","die"],["上菜。","win"],["下一块肉。","win"],["磨刀时间。","bossItem"],["加点料。","bossItem"],["签吧，签了我切得更痛快。","deal"],["魔鬼的买卖，我闻到了血。","deal"],["快点，肉要放坏了。","idle"],["犹豫的肉最难切。","idle"],["还……还能再剁一刀！","bossLow"],["血流光之前，你先死！","bossLow"],["接住这个！","qpre"],["刀来了，肉别跑。","qpre"],["刚好切到肉。","qwin"],["嗯，这块嫩。","qwin"],["躲？肉也会躲？","qlose"],["下一把会更快。","qlose"]],"gambler":[["欢迎光临！筹码？不，赌注是你的命。","intro"],["最后一发永远是实弹——这是规矩，也是礼物。","intro"],["来吧，让我们看看谁的运气更硬。","intro"],["哎呀，庄家也会输？","hurt"],["好牌！可惜只赢一手。","hurt"],["这把算你的。","hurt"],["赌桌从不说谎，朋友。","hit"],["概率站在我这边。","hit"],["下注之前，先数数自己的命。","hit"],["看到了吗？幸运女神爱我。","dodge"],["空的！再来一把！","dodge"],["可惜，骰子不站你这边。","miss"],["赌错了，再押一次？","miss"],["好胆量！我喜欢！","youBlank"],["再赌一次？我替你鼓掌。","youBlank"],["作弊？不，这叫策略。","item"],["你的小把戏，我全都看见了。","item"],["桌子翻了！规矩归我！","enrage"],["全押！连你的那份也押上！","enrage"],["剩下的筹码不多了哦。","lowYou"],["最后一手，要不要加注？","lowYou"],["赌注翻倍！这才刺激！","overtime"],["加码时间到——心跳加速了吗？","overtime"],["哈……这把……我认了。","die"],["庄家……也会破产啊……","die"],["承让，承让。","win"],["下一位玩家！","win"],["看我的底牌！","bossItem"],["小小的作弊，大大的快乐。","bossItem"],["契约来了！敢不敢押？","deal"],["魔鬼给你发牌了，接不接？","deal"],["快下注，牌都凉了。","idle"],["思考太久，运气会跑掉的。","idle"],["还没输光！最后一把！","bossLow"],["心跳……真刺激……","bossLow"],["猜猜看，小可爱。","qpre"],["押大还是押小？","qpre"],["庄家通吃！","qwin"],["谢谢惠顾～","qwin"],["啧，手气不错嘛。","qlose"]],"doctor":[["请坐。我来给你做个……诊断。","intro"],["别紧张，这一针不会太疼。","intro"],["病人，你的预后不太乐观。","intro"],["一点小伤，我能处理。","hurt"],["有趣的症状。","hurt"],["记录：病人具有攻击性。","hurt"],["放血疗法，很古老，很有效。","hit"],["别担心，我会记录你的反应。","hit"],["疼痛是治疗的一部分。","hit"],["你看，我的身体很健康。","dodge"],["安慰剂效应。","dodge"],["你的判断力在下降，是发烧了吗？","miss"],["剂量不对。","miss"],["心率很高啊，病人。","youBlank"],["侥幸不是一种疗法。","youBlank"],["自己乱用药？很危险。","item"],["这药是谁开给你的？","item"],["看来需要加大剂量了。","enrage"],["手术开始。没有麻药。","enrage"],["生命体征下降……准备记录死亡时间。","lowYou"],["你需要躺下，永远地。","lowYou"],["病情恶化，剂量加倍。","overtime"],["疗程延长了，痛苦也是。","overtime"],["诊断……失误……","die"],["原来……病人是我……","die"],["死亡时间：现在。","win"],["下一位病人。","win"],["医生给自己开个处方。","bossItem"],["让我调整一下剂量。","bossItem"],["这是实验性疗法，签同意书吧。","deal"],["副作用？我们以后再谈。","deal"],["病人，请不要拖延治疗。","idle"],["候诊时间结束了。","idle"],["需要……急救……","bossLow"],["这个病例……很棘手……","bossLow"],["别乱动，很快就好。","qpre"],["张嘴……不，伸手。","qpre"],["剂量正好。","qwin"],["病历上又多一笔。","qwin"],["病人不配合。","qlose"],["咳……咳咳。","qlose"]],"tactician":[["我已经推演了你所有的走法。","intro"],["棋盘摆好了。你执白，但先手无用。","intro"],["每一步，都在我的计算之内。","intro"],["计算误差，可以修正。","hurt"],["有意思。重新推演。","hurt"],["弃子，换取局势。","hurt"],["将军。","hit"],["和预测的一样。","hit"],["这一步，你早该看到。","hit"],["空弹。概率 62%，我赌对了。","dodge"],["计算正确。","dodge"],["你的选择是第三优解。","miss"],["下一步，你会更紧张。","miss"],["运气不是策略。","youBlank"],["我会把运气也算进去。","youBlank"],["预料之中。","item"],["你的道具，我早就准备好了对策。","item"],["推演结束。现在是清算。","enrage"],["我不再让子。","enrage"],["三步之内，你会死。","lowYou"],["认输吧，这是最优解。","lowYou"],["残局阶段，每一步都致命。","overtime"],["时间在我这边。","overtime"],["不可能……我算错了哪一步……","die"],["这……不在推演里……","die"],["棋局结束。","win"],["你从一开始就输了。","win"],["布局完成。","bossItem"],["这一步你还看不懂。","bossItem"],["契约？一个诱饵而已。","deal"],["期望值为负，劝你别签。","deal"],["读秒开始。","idle"],["长考也救不了你的局面。","idle"],["局面……可以挽回……","bossLow"],["必须换个打法。","bossLow"],["你只有一步可走。","qpre"],["和我算的一样。","qwin"],["将死。","qwin"],["……重新计算。","qlose"],["有意思的一步。","qlose"]],"digger":[["又一个来量尺寸的。","intro"],["坑我已经挖好了，就在你脚下。","intro"],["躺进去之前，先陪我玩几枪。","intro"],["土会盖住伤口。","hurt"],["挖深一点，我还撑得住。","hurt"],["……这一下不算。","hurt"],["再往下挖一铲。","hit"],["你闻到泥土的味道了吗？","hit"],["墓碑上写什么好呢？","hit"],["空的。我又多了一层土。","dodge"],["咚。是空的。土又厚了。","dodge"],["子弹落进了土里。","miss"],["每一发空弹，都在帮我挖坑。","miss"],["谢谢你的空弹，我会好好用它。","youBlank"],["又一铲土，谢谢。","youBlank"],["那些东西，最后都会和你一起埋掉。","item"],["陪葬品不错。","item"],["坑够深了。该你躺下了。","enrage"],["活埋，是最安静的死法。","enrage"],["尺寸刚好。","lowYou"],["我已经刻好你的名字了。","lowYou"],["天快黑了，该收工了。","overtime"],["挖得越久，坑越深。","overtime"],["原来……这个坑……是给我的……","die"],["把我……埋浅一点……","die"],["安息吧。","win"],["盖土。","win"],["工具不嫌多。","bossItem"],["铲子换个角度。","bossItem"],["签了它，坑就挖得更快。","deal"],["契约？跟墓志铭一样，签了就改不了。","deal"],["不急，死人有的是时间。","idle"],["你在给自己挑墓碑吗？","idle"],["土……快盖到我了……","bossLow"],["这坑……有点深……","bossLow"],["让我量量你。","qpre"],["土已经松好了。","qpre"],["六尺，刚刚好。","qwin"],["再挖深一点。","qwin"],["还没到时候……","qlose"],["铲子打滑了。","qlose"]],"collector":[["欢迎。你身上的每样东西，我都想要一份。","intro"],["别紧张，我只收藏，不弄坏——大多数时候。","intro"],["让我看看你今天带了什么。","intro"],["小心点，别弄花了我的展柜。","hurt"],["这道划痕……也算一件藏品。","hurt"],["疼？不，这叫“做旧”。","hurt"],["这一下，我收下了。","hit"],["贴上标签：第 214 号。","hit"],["你的血，颜色不错。","hit"],["空的。藏品要的是耐心。","dodge"],["我从不着急。","dodge"],["浪费了。我讨厌浪费。","miss"],["一发空弹，一点也不值钱。","miss"],["好运气。我也想收藏一份。","youBlank"],["你的胆子，能卖个好价钱。","youBlank"],["这件我已经有了。","item"],["好东西，借我看看？","item"],["够了，把你的口袋都翻出来！","enrage"],["我要整套。现在。","enrage"],["你快要成为我的藏品了。","lowYou"],["我已经量好展柜的尺寸。","lowYou"],["拖得越久，你的东西越像我的。","overtime"],["时间也是一种收藏。","overtime"],["我的……收藏……","die"],["至少……让我把标签贴完……","die"],["入库。","win"],["这一件，永不出售。","win"],["让你看看我的珍品。","bossItem"],["复制品？不，这是正品。","bossItem"],["契约？我收藏过一千份。","deal"],["签吧，我好多一张。","deal"],["慢慢挑，我有的是时间。","idle"],["你在犹豫什么？我都想要。","idle"],["不……我的展柜……","bossLow"],["还差……最后一件……","bossLow"],["这个我要了。","qpre"],["借我看看……","qpre"],["收藏品 +1。","qwin"],["放进第七号罐子。","qwin"],["小气。","qlose"],["我还会来拿的。","qlose"]],"dealer":[["终于到了最后一张桌子。","intro"],["你手里的每一张牌，我都有一张一样的。","intro"],["游戏规则？今晚由我来定。","intro"],["很好，这才配得上最后一桌。","hurt"],["你学得很快。","hurt"],["记下了。","hurt"],["庄家通吃。","hit"],["规则就是规则。","hit"],["这张牌，我早就发给你了。","hit"],["庄家从不爆牌。","dodge"],["看，牌没骗我。","dodge"],["你押错了。","miss"],["庄家优势，从来都在。","miss"],["胆子不小。可惜赌桌不奖励胆子。","youBlank"],["继续，我喜欢看你冒险。","youBlank"],["我也有一张一样的。","item"],["你的牌，我抄下来了。","item"],["那就——改写规则。","enrage"],["两张牌一起翻，你跟得上吗？","enrage"],["筹码见底了。","lowYou"],["要不要，最后再赌一次？","lowYou"],["牌局还没结束，赌注先涨。","overtime"],["每一轮，代价都更高。","overtime"],["精彩……你赢下了整张桌子。","die"],["庄家……离席。","die"],["游戏结束。","win"],["这张桌子，永远属于庄家。","win"],["庄家出牌。","bossItem"],["这张，你也有吗？","bossItem"],["我替你发了一张契约，接吗？","deal"],["最好的牌，总带着代价。","deal"],["请下注。","idle"],["牌桌不等人。","idle"],["有意思……真有意思……","bossLow"],["这一局，比我想的长。","bossLow"],["看清我的手。","qpre"],["发牌。","qpre"],["庄家赢。","qwin"],["牌不会说谎。","qwin"],["……这局算你。","qlose"],["洗牌，再来。","qlose"]],"mimic":[["坐吧。你会发现，对面这个人很眼熟。","intro"],["你带来了什么，我就有什么。","intro"],["看清楚——这是你今晚的样子。","intro"],["你打碎的，是你自己的脸。","hurt"],["……裂了一道。还照得见你。","hurt"],["疼吗？我替你疼了。","hurt"],["这一下，是你教我的。","hit"],["你的手法，我学得很快。","hit"],["镜子从不说谎。","hit"],["空的。和你刚才一样。","dodge"],["我也会躲。","dodge"],["你瞄的是倒影。","miss"],["打偏了——镜子是反的。","miss"],["运气也能复制吗？下次试试。","youBlank"],["你很幸运。我会记住的。","youBlank"],["我也有一个。","item"],["一模一样。","item"],["裂开的镜子，会照出更多个你。","enrage"],["现在，我比你更像你。","enrage"],["你的脸色和我一样苍白了。","lowYou"],["再撑一下，让我看清楚。","lowYou"],["镜子里的时间是反着走的。","overtime"],["我们还能再来一遍。","overtime"],["碎……了……可每一片里都是你……","die"],["原来……你的眼睛是这样的……","die"],["现在我就是你了。","win"],["下一个坐下来的人，会看见你的脸。","win"],["你刚才也这么做。","bossItem"],["学着点。","bossItem"],["签吧。我也会签同一份。","deal"],["契约也能复制。","deal"],["……你动，我也动。","idle"],["别发呆。我也在发呆。","idle"],["裂缝……好多……","bossLow"],["别……别看我……","bossLow"],["看着我。看着你自己。","qpre"],["跟上我。","qpre"],["你跟丢了自己。","qwin"],["镜子吞下了你的一部分。","qwin"],["……你挣脱了。","qlose"],["这次让你照回来了。","qlose"]],"pale":[["你回来了。诅咒总会把人带回来。","intro"],["坐。这张桌子一直空着，等你。","intro"],["疼痛也很苍白。","hurt"],["你在打一个影子。","hurt"],["它认得你。","hit"],["诅咒在收账。","hit"],["……嗯。","hit"],["空的。像我一样。","dodge"],["你看不见我。","miss"],["子弹穿过了什么都没有的地方。","miss"],["还不到时候。","youBlank"],["再等等。","youBlank"],["那些东西，带不出这扇门。","item"],["我也曾坐在你的位置。","enrage"],["看着我。看清楚。","enrage"],["你会和我一样苍白。","lowYou"],["安静下来。","lowYou"],["这里没有时间。","overtime"],["一直、一直、一直。","overtime"],["终于……可以离席了……","die"],["谢谢……","die"],["留下吧。","win"],["下一个带着诅咒的人，会坐你的位置。","win"],["我也有。","bossItem"],["你还在签契约？","deal"],["那就是你回来的原因。","deal"],["不急。","idle"],["光……","bossLow"],["好亮……","bossLow"],["看着我。","qpre"],["别眨眼。","qpre"],["你看见了。","qwin"],["现在你也是我的了。","qwin"],["你躲不了多久。","qlose"]]},"en":{"butcher":[["Fresh meat. Sit down. Stop shaking.","intro"],["My cleaver has been waiting for you.","intro"],["You're on today's menu.","intro"],["Ha! That all you got?","hurt"],["Pain makes me hungry.","hurt"],["Was that a tickle?","hurt"],["Thin slices or thick?","hit"],["That's how you chop meat.","hit"],["Hear the bone crack?","hit"],["Empty. Blade's still sharp.","dodge"],["Even the gun won't kill me.","dodge"],["Your hands shake. I can smell it.","miss"],["Wasted shell. Wasted time.","miss"],["Luck. Meat runs out of luck.","youBlank"],["Try again. See if you still smile.","youBlank"],["Toys won't save you.","item"],["Bring more seasoning.","item"],["Enough! I'll mince you!","enrage"],["Blood! More blood!","enrage"],["One more cut and you're in the pot.","lowYou"],["You smell almost done.","lowYou"],["The longer it goes, the deeper the cut.","overtime"],["The longer we wait, the softer the meat.","overtime"],["Still… hungry…","die"],["Dropped… my blade…","die"],["Serve it up.","win"],["Next cut.","win"],["Sharpening time.","bossItem"],["A little seasoning.","bossItem"],["Sign it. I'll cut cleaner.","deal"],["A devil's bargain. I smell blood.","deal"],["Hurry, the meat's going bad.","idle"],["Hesitant meat is hardest to cut.","idle"],["One… more… chop!","bossLow"],["You die before I bleed out!","bossLow"],["Catch!","qpre"],["Here comes the knife, meat.","qpre"],["Right in the tender bit.","qwin"],["Mm. Soft.","qwin"],["Meat that dodges?","qlose"],["The next one's faster.","qlose"]],"gambler":[["Welcome! Chips? No — the stake is your life.","intro"],["The last shell is always live. House rule, and a gift.","intro"],["Let's see whose luck is harder.","intro"],["Oh my, the house can lose?","hurt"],["Nice hand! Just the one, though.","hurt"],["That one's yours.","hurt"],["The table never lies, friend.","hit"],["Odds are on my side.","hit"],["Count your lives before you bet.","hit"],["See? Lady Luck loves me.","dodge"],["Blank! Again, again!","dodge"],["Shame, the dice don't like you.","miss"],["Wrong bet. Go again?","miss"],["Bold! I like it!","youBlank"],["Again? I'll applaud.","youBlank"],["Cheating? No, strategy.","item"],["I see all your little tricks.","item"],["Table's flipped! My rules now!","enrage"],["All in! Your share too!","enrage"],["Running low on chips, hm?","lowYou"],["Last hand. Raise?","lowYou"],["Double stakes! Now it's exciting!","overtime"],["Raise time — heart racing yet?","overtime"],["Ha… I fold.","die"],["Even the house… goes bust…","die"],["Pleasure doing business.","win"],["Next player!","win"],["My hole card!","bossItem"],["A little cheat, a lot of fun.","bossItem"],["A deal! Dare to bet?","deal"],["The devil dealt you in. Take it?","deal"],["Bet already, the cards are cold.","idle"],["Think too long and luck walks off.","idle"],["Not broke yet! Last hand!","bossLow"],["My heart… what a thrill…","bossLow"],["Guess, sweetheart.","qpre"],["High or low?","qpre"],["House takes all!","qwin"],["Thanks for playing~","qwin"],["Tch. Lucky hands.","qlose"],["Fine, that one's yours.","qlose"]],"doctor":[["Have a seat. Time for your… diagnosis.","intro"],["Relax. This won't hurt much.","intro"],["Patient, your prognosis is poor.","intro"],["A scratch. I can treat it.","hurt"],["Interesting symptom.","hurt"],["Note: patient is aggressive.","hurt"],["Bloodletting. Old, but effective.","hit"],["I'll record your reaction.","hit"],["Pain is part of the cure.","hit"],["See? Perfect health.","dodge"],["Placebo effect.","dodge"],["Your judgment is slipping. Fever?","miss"],["Wrong dosage.","miss"],["Heart rate is high, patient.","youBlank"],["Luck is not a treatment.","youBlank"],["Self-medicating? Dangerous.","item"],["Who prescribed you that?","item"],["We'll need a higher dose.","enrage"],["Surgery begins. No anesthesia.","enrage"],["Vitals dropping… noting time of death.","lowYou"],["You need to lie down. Forever.","lowYou"],["Condition worsening. Doubling the dose.","overtime"],["Longer treatment, longer pain.","overtime"],["Mis…diagnosis…","die"],["So… I was the patient…","die"],["Time of death: now.","win"],["Next patient.","win"],["Doctor, heal thyself.","bossItem"],["Adjusting my dosage.","bossItem"],["Experimental treatment. Sign the waiver.","deal"],["Side effects? We'll discuss later.","deal"],["Patient, don't delay treatment.","idle"],["Waiting time is over.","idle"],["Need… first aid…","bossLow"],["A difficult… case…","bossLow"],["Hold still. This won't hurt.","qpre"],["Arm out, please.","qpre"],["The dose is right.","qwin"],["Another note for your chart.","qwin"],["Uncooperative patient.","qlose"],["*cough* *cough*","qlose"]],"tactician":[["I have computed every move you can make.","intro"],["The board is set. Moving first won't help.","intro"],["Every step is within my calculation.","intro"],["A rounding error. Correctable.","hurt"],["Interesting. Recalculating.","hurt"],["A sacrifice, for position.","hurt"],["Check.","hit"],["As predicted.","hit"],["You should have seen that coming.","hit"],["Blank. 62% odds. Correct.","dodge"],["Calculation confirmed.","dodge"],["Your third-best option.","miss"],["Next move, you'll sweat more.","miss"],["Luck is not strategy.","youBlank"],["I'll factor luck in too.","youBlank"],["Expected.","item"],["I prepared a counter for that.","item"],["Simulation over. Now, the reckoning.","enrage"],["No more handicaps.","enrage"],["Mate in three.","lowYou"],["Resign. It's the optimal line.","lowYou"],["Endgame. Every move is lethal.","overtime"],["Time is on my side.","overtime"],["Impossible… which move was wrong…","die"],["This… was not in the model…","die"],["Game over.","win"],["You lost from the opening.","win"],["Setup complete.","bossItem"],["You won't understand this move yet.","bossItem"],["A deal? Merely bait.","deal"],["Negative expected value. Don't sign.","deal"],["Your clock is running.","idle"],["Long thinking won't save this position.","idle"],["The position… is salvageable…","bossLow"],["Change of plan.","bossLow"],["You have one move.","qpre"],["As calculated.","qwin"],["Mate.","qwin"],["…Recalculating.","qlose"],["An interesting move.","qlose"]],"digger":[["Another one come to be measured.","intro"],["The hole's dug. Right under your feet.","intro"],["Play a few rounds before you lie down.","intro"],["Dirt covers wounds.","hurt"],["Dig deeper. I can take it.","hurt"],["…That one doesn't count.","hurt"],["One more shovelful.","hit"],["Smell the soil yet?","hit"],["What shall the headstone say?","hit"],["Empty. Another layer of dirt.","dodge"],["Thud. Blank. The dirt grows thicker.","dodge"],["Your shell fell in the dirt.","miss"],["Every blank helps me dig.","miss"],["Thanks for the blank. I'll use it well.","youBlank"],["Another shovel of dirt. Thank you.","youBlank"],["All of that gets buried with you.","item"],["Nice grave goods.","item"],["The hole is deep enough. Lie down.","enrage"],["Buried alive. The quietest death.","enrage"],["Perfect fit.","lowYou"],["Your name's already carved.","lowYou"],["Night is falling. Time to finish.","overtime"],["The longer I dig, the deeper the hole.","overtime"],["So… the hole… was mine…","die"],["Bury me… shallow…","die"],["Rest in peace.","win"],["Fill it in.","win"],["Can't have too many tools.","bossItem"],["New angle on the shovel.","bossItem"],["Sign it, and the hole digs faster.","deal"],["Like an epitaph — once signed, it stays.","deal"],["No rush. The dead have time.","idle"],["Choosing your headstone?","idle"],["The dirt… is reaching me…","bossLow"],["This hole… is deep…","bossLow"],["Let me measure you.","qpre"],["The soil is loose already.","qpre"],["Six feet. Just right.","qwin"],["A little deeper.","qwin"],["Not yet…","qlose"],["The shovel slipped.","qlose"]],"collector":[["Welcome. I want a copy of everything you carry.","intro"],["Relax. I collect, I don't break — mostly.","intro"],["Let's see what you brought me today.","intro"],["Careful, you'll scratch the display case.","hurt"],["That scratch… is a collectible too.","hurt"],["Pain? No — \"patina\".","hurt"],["I'll keep that one.","hit"],["Label it: item 214.","hit"],["Lovely color, your blood.","hit"],["Empty. Collecting takes patience.","dodge"],["I'm never in a hurry.","dodge"],["Wasted. I hate waste.","miss"],["A blank isn't worth a thing.","miss"],["Lucky. I'd like a copy of that.","youBlank"],["Your nerve would fetch a good price.","youBlank"],["Already have that one.","item"],["Nice piece. May I look?","item"],["Enough — turn out your pockets!","enrage"],["I want the full set. Now.","enrage"],["You're almost part of my collection.","lowYou"],["I've measured the case for you.","lowYou"],["The longer this goes, the more your things look like mine.","overtime"],["Time is a collection too.","overtime"],["My… collection…","die"],["At least… let me finish the label…","die"],["Catalogued.","win"],["This one is never for sale.","win"],["Let me show you a rare piece.","bossItem"],["A copy? No — the original.","bossItem"],["A deal? I own a thousand of them.","deal"],["Sign it. One more for the shelf.","deal"],["Take your time. I have plenty.","idle"],["What are you hesitating over? I want it all.","idle"],["No… my display case…","bossLow"],["Just… one… more piece…","bossLow"],["I'll take that.","qpre"],["May I see it…?","qpre"],["One more for the shelf.","qwin"],["Into jar number seven.","qwin"],["Stingy.","qlose"],["I'll come back for it.","qlose"]],"dealer":[["At last, the final table.","intro"],["Every card in your hand, I hold one too.","intro"],["The rules? Tonight, I write them.","intro"],["Good. Worthy of the final table.","hurt"],["You learn fast.","hurt"],["Noted.","hurt"],["House takes all.","hit"],["Rules are rules.","hit"],["I dealt you that card long ago.","hit"],["The house never busts.","dodge"],["See? The cards don't lie to me.","dodge"],["Wrong bet.","miss"],["The house edge never leaves.","miss"],["Bold. The table doesn't reward bold.","youBlank"],["Go on, I love watching you risk it.","youBlank"],["I have one just like it.","item"],["I've copied your hand.","item"],["Then — I rewrite the rules.","enrage"],["Two cards at once. Keep up.","enrage"],["Your chips are almost gone.","lowYou"],["One last bet?","lowYou"],["The hand isn't over. Stakes rise first.","overtime"],["Every round costs more.","overtime"],["Splendid… you took the whole table.","die"],["The house… leaves the table.","die"],["Game over.","win"],["This table belongs to the house. Forever.","win"],["House plays.","bossItem"],["Do you have this one too?","bossItem"],["I dealt you a deal. Accept?","deal"],["The best cards always cost something.","deal"],["Place your bet.","idle"],["The table waits for no one.","idle"],["Interesting… truly interesting…","bossLow"],["This hand runs longer than I thought.","bossLow"],["Watch my hands.","qpre"],["Dealing.","qpre"],["House wins.","qwin"],["Cards don't lie.","qwin"],["…That hand is yours.","qlose"],["Shuffle. Again.","qlose"]],"mimic":[["Sit. You'll find the one across the table looks familiar.","intro"],["Whatever you brought, I have too.","intro"],["Look closely — this is what you look like tonight.","intro"],["You're breaking your own face.","hurt"],["…A crack. I can still see you.","hurt"],["Does it hurt? I felt it for you.","hurt"],["You taught me that one.","hit"],["I learn your moves fast.","hit"],["Mirrors never lie.","hit"],["Empty. Just like you were.","dodge"],["I can dodge too.","dodge"],["You aimed at the reflection.","miss"],["Off — mirrors are backwards.","miss"],["Can luck be copied? I'll try next time.","youBlank"],["Lucky. I'll remember that.","youBlank"],["I have one too.","item"],["Exactly the same.","item"],["A cracked mirror shows more of you.","enrage"],["Now I'm more you than you are.","enrage"],["You look as pale as me.","lowYou"],["Hold still. Let me see you clearly.","lowYou"],["Time runs backwards in here.","overtime"],["We can do it all again.","overtime"],["Shattered… and every piece is you…","die"],["So… that's what your eyes look like…","die"],["Now I am you.","win"],["The next one to sit down will see your face.","win"],["You just did the same.","bossItem"],["Watch and learn.","bossItem"],["Sign it. I'll sign the same one.","deal"],["Deals can be copied too.","deal"],["…You move, I move.","idle"],["Don't stare. I'm staring too.","idle"],["So many cracks…","bossLow"],["Don't… don't look at me…","bossLow"],["Look at me. Look at yourself.","qpre"],["Keep up.","qpre"],["You lost track of yourself.","qwin"],["The glass kept a piece of you.","qwin"],["…You broke free.","qlose"],["This time you reflected it back.","qlose"]],"pale":[["You came back. Curses always bring them back.","intro"],["Sit. This table has stayed empty for you.","intro"],["Even pain is pale here.","hurt"],["You're shooting a shadow.","hurt"],["It knows you.","hit"],["The curse collects.","hit"],["…mm.","hit"],["Empty. Like me.","dodge"],["You can't see me.","miss"],["The shot went through nothing at all.","miss"],["Not yet.","youBlank"],["Wait a little longer.","youBlank"],["None of that leaves through the door.","item"],["I sat where you sit, once.","enrage"],["Look at me. Look closely.","enrage"],["You will be as pale as I am.","lowYou"],["Be still.","lowYou"],["There is no time here.","overtime"],["Always, always, always.","overtime"],["At last… I may leave the table…","die"],["Thank you…","die"],["Stay.","win"],["The next one who carries a curse will take your seat.","win"],["I have one too.","bossItem"],["Still signing deals?","deal"],["That is why you came back.","deal"],["No hurry.","idle"],["Light…","bossLow"],["So bright…","bossLow"],["Look at me.","qpre"],["Don't blink.","qpre"],["You saw.","qwin"],["Now you are mine too.","qwin"],["You can't hide for long.","qlose"]]},"ja":{"butcher":[["新鮮な肉だ。座れ、震えるな。","intro"],["この包丁はずっとお前を待っていた。","intro"],["今日の献立はお前だ。","intro"],["はっ！その程度か？","hurt"],["痛い……痛いと腹が減る。","hurt"],["くすぐってるのか？","hurt"],["薄切りか、厚切りか？","hit"],["肉はこう叩くもんだ。","hit"],["骨の鳴る音が聞こえたか？","hit"],["空だ。刃はまだ研いである。","dodge"],["銃でさえ俺は殺せねえ。","dodge"],["手が震えてるな、匂いでわかる。","miss"],["弾の無駄だ。時間の無駄だ。","miss"],["運だ。肉の運はいつか尽きる。","youBlank"],["もう一回やってみろ、まだ笑えるか。","youBlank"],["おもちゃじゃ助からねえよ。","item"],["調味料ならもっと持ってこい。","item"],["もういい！挽き肉にしてやる！","enrage"],["血だ！もっと血をよこせ！","enrage"],["あと一太刀で鍋行きだ。","lowYou"],["そろそろ火が通った匂いがする。","lowYou"],["長引くほど、傷は深くなる。","overtime"],["待つほど肉は柔らかくなる。","overtime"],["まだ……食い足りねえ……","die"],["包丁が……落ちた……","die"],["盛り付けろ。","win"],["次の肉だ。","win"],["研ぎの時間だ。","bossItem"],["ちょいと味付けだ。","bossItem"],["署名しろ。その方がきれいに切れる。","deal"],["悪魔の取引か。血の匂いがする。","deal"],["早くしろ、肉が傷む。","idle"],["迷う肉が一番切りにくい。","idle"],["まだ……もう一太刀……！","bossLow"],["血が抜けきる前に、お前が死ね！","bossLow"],["受け取れ！","qpre"],["刃が行くぞ、肉。","qpre"],["ちょうど柔らかいところだ。","qwin"],["うむ、いい肉だ。","qwin"],["肉が避けるだと？","qlose"],["次はもっと速い。","qlose"]],"gambler":[["いらっしゃい！賭け金？いいや、賭けるのはあんたの命さ。","intro"],["最後の1発は必ず実弾。それがルールで、贈り物だ。","intro"],["さあ、どっちの運が強いか見せてもらおう。","intro"],["おやおや、胴元も負けるのか？","hurt"],["いい手だ！一回きりだがね。","hurt"],["この勝負はあんたの勝ちだ。","hurt"],["賭場は嘘をつかないよ、友よ。","hit"],["確率は俺の味方さ。","hit"],["賭ける前に、自分の命を数えな。","hit"],["見たか？幸運の女神は俺に惚れてる。","dodge"],["空砲！もう一回、もう一回！","dodge"],["残念、サイコロはあんたの味方じゃない。","miss"],["賭け間違いだ。もう一度張るかい？","miss"],["いい度胸だ！気に入った！","youBlank"],["もう一回？拍手してやるよ。","youBlank"],["イカサマ？いやいや、戦略さ。","item"],["あんたの小細工は全部見えてるよ。","item"],["卓はひっくり返った！ルールは俺が決める！","enrage"],["オールイン！あんたの分も賭けてやる！","enrage"],["チップがだいぶ減ったねえ。","lowYou"],["最後の勝負、レイズするかい？","lowYou"],["賭け金倍増！これぞスリル！","overtime"],["レイズの時間だ — 鼓動が速くなってきたか？","overtime"],["はは……この勝負は……降りるよ。","die"],["胴元だって……破産するんだな……","die"],["どうも、ご馳走さま。","win"],["次のお客さん！","win"],["俺の伏せ札だ！","bossItem"],["ちょっとしたイカサマ、大きな楽しみ。","bossItem"],["契約だ！張る度胸はあるか？","deal"],["悪魔がカードを配ったぞ。受けるかい？","deal"],["早く張りな、カードが冷めちまう。","idle"],["考えすぎると運が逃げるぜ。","idle"],["まだ一文無しじゃない！最後の勝負だ！","bossLow"],["心臓が……たまらないねえ……","bossLow"],["当ててごらん、子猫ちゃん。","qpre"],["丁か半か？","qpre"],["親の総取り！","qwin"],["まいどあり～","qwin"],["ちっ、ツイてるな。","qlose"],["この勝負はくれてやる。","qlose"]],"doctor":[["お掛けなさい。では……診察を始めましょう。","intro"],["力を抜いて。この注射はそれほど痛くありません。","intro"],["患者さん、予後はあまり良くないですな。","intro"],["かすり傷です、処置できます。","hurt"],["興味深い症状だ。","hurt"],["記録：患者に攻撃性あり。","hurt"],["瀉血療法。古いが、効果的です。","hit"],["反応は記録しておきますよ。","hit"],["痛みも治療の一部です。","hit"],["ほら、私は健康そのものです。","dodge"],["プラセボ効果ですな。","dodge"],["判断力が落ちていますね。熱でも？","miss"],["用量を間違えましたね。","miss"],["心拍数が高いですよ、患者さん。","youBlank"],["幸運は治療法ではありません。","youBlank"],["自己判断の服薬？危険ですよ。","item"],["その薬、誰が処方したんです？","item"],["どうやら投与量を増やす必要がありそうだ。","enrage"],["手術開始。麻酔はなしです。","enrage"],["バイタル低下……死亡時刻の記録を準備。","lowYou"],["横になった方がいい。永遠にね。","lowYou"],["病状悪化。投与量を倍に。","overtime"],["治療が長引けば、苦痛も長引く。","overtime"],["診断……ミス……","die"],["そうか……患者は……私だったか……","die"],["死亡時刻：今。","win"],["次の患者さん。","win"],["医者の不養生、とはいきませんよ。","bossItem"],["少し用量を調整しましょう。","bossItem"],["実験的治療です。同意書に署名を。","deal"],["副作用？それは後で話しましょう。","deal"],["患者さん、治療を先延ばしにしないで。","idle"],["待ち時間は終わりです。","idle"],["救急……処置を……","bossLow"],["この症例は……厄介だ……","bossLow"],["動くな、すぐ終わる。","qpre"],["腕を出しなさい。","qpre"],["用量どおり。","qwin"],["カルテに一行追加だ。","qwin"],["非協力的な患者だ。","qlose"],["ゴホッ……ゴホッ。","qlose"]],"tactician":[["お前の手はすべて読み切った。","intro"],["盤は整った。先手を取っても無駄だ。","intro"],["一手一手が、私の計算のうちだ。","intro"],["計算誤差だ。修正できる。","hurt"],["面白い。再計算する。","hurt"],["捨て駒だ。局面のためのな。","hurt"],["王手。","hit"],["予測どおりだ。","hit"],["この一手、見えていたはずだ。","hit"],["空砲。確率62%、読みどおり。","dodge"],["計算は正しい。","dodge"],["お前の選択は三番目の最善手だ。","miss"],["次の一手で、もっと焦ることになる。","miss"],["運は戦略ではない。","youBlank"],["運も計算に入れておこう。","youBlank"],["想定内だ。","item"],["その道具への対策は用意してある。","item"],["推演は終わりだ。清算の時間だ。","enrage"],["もう手加減はしない。","enrage"],["三手で詰みだ。","lowYou"],["投了しろ。それが最善手だ。","lowYou"],["終盤戦だ。一手ごとが致命傷になる。","overtime"],["時間は私の味方だ。","overtime"],["ありえない……どの手を誤った……","die"],["これは……想定外だ……","die"],["終局。","win"],["お前は序盤から負けていた。","win"],["布石完了。","bossItem"],["この一手の意味は、まだわかるまい。","bossItem"],["契約？ただの餌だ。","deal"],["期待値はマイナスだ。署名はやめておけ。","deal"],["持ち時間が減っているぞ。","idle"],["長考しても局面は救えない。","idle"],["局面は……まだ挽回できる……","bossLow"],["方針を変える必要がある。","bossLow"],["君の手は一つしかない。","qpre"],["計算どおり。","qwin"],["詰みだ。","qwin"],["……再計算。","qlose"],["面白い一手だ。","qlose"]],"digger":[["また寸法を測られに来たか。","intro"],["穴はもう掘ってある。お前の足元にな。","intro"],["横になる前に、何発か付き合え。","intro"],["土が傷を埋めてくれる。","hurt"],["もっと深く掘れ。まだ耐えられる。","hurt"],["……今のは数に入らない。","hurt"],["もう一すくい。","hit"],["土の匂いがしてきたか？","hit"],["墓石には何と刻もうか。","hit"],["空だ。土がまた一層厚くなった。","dodge"],["どすん。空砲だ。土が重なる。","dodge"],["弾は土に落ちた。","miss"],["空砲の一発一発が、俺の穴掘りを手伝う。","miss"],["空砲をありがとう。大事に使わせてもらう。","youBlank"],["また一すくい分の土だ、ありがとう。","youBlank"],["その道具も、最後はお前と一緒に埋まる。","item"],["いい副葬品だ。","item"],["穴は十分深い。お前が横たわる番だ。","enrage"],["生き埋めは、いちばん静かな死に方だ。","enrage"],["寸法ぴったりだ。","lowYou"],["もう名前は彫ってある。","lowYou"],["日が暮れる。そろそろ仕舞いだ。","overtime"],["掘るほどに、穴は深くなる。","overtime"],["そうか……この穴は……俺のためのものだったか……","die"],["浅めに……埋めてくれ……","die"],["安らかに眠れ。","win"],["土をかけろ。","win"],["道具は多いに越したことはない。","bossItem"],["シャベルの角度を変えてみるか。","bossItem"],["署名すれば、穴は早く掘れる。","deal"],["契約は墓碑銘と同じだ。刻んだら消えない。","deal"],["急がなくていい。死人には時間がある。","idle"],["自分の墓石を選んでいるのか？","idle"],["土が……俺に届きそうだ……","bossLow"],["この穴は……深いな……","bossLow"],["寸法を測らせろ。","qpre"],["土はもうほぐしてある。","qpre"],["六尺、ちょうどいい。","qwin"],["もう少し深く掘ろう。","qwin"],["まだその時じゃない……","qlose"],["シャベルが滑った。","qlose"]],"collector":[["ようこそ。あなたの持ち物、全部ひとつずつ欲しい。","intro"],["安心しろ。集めるだけで、壊しはしない——たいていは。","intro"],["今日は何を持ってきたのか、見せてもらおう。","intro"],["気をつけろ、陳列棚に傷がつく。","hurt"],["その傷も……コレクションの一つだ。","hurt"],["痛み？いや、「味」というんだ。","hurt"],["今の一発、いただいておく。","hit"],["ラベルを貼ろう。第214号。","hit"],["いい色の血だ。","hit"],["空だ。蒐集には忍耐がいる。","dodge"],["私は決して急がない。","dodge"],["無駄だ。無駄は嫌いでね。","miss"],["空砲には一銭の価値もない。","miss"],["運がいいな。それも一つ欲しい。","youBlank"],["その度胸、高く売れそうだ。","youBlank"],["それはもう持っている。","item"],["いい品だ。見せてくれるか？","item"],["もういい、ポケットを全部ひっくり返せ！","enrage"],["全部揃えたい。今すぐだ。","enrage"],["もうすぐ私のコレクションになる。","lowYou"],["お前用の棚の寸法は測ってある。","lowYou"],["長引くほど、お前の物は私の物に見えてくる。","overtime"],["時間もまた、コレクションだ。","overtime"],["私の……コレクションが……","die"],["せめて……ラベルを貼り終えさせてくれ……","die"],["収蔵完了。","win"],["これは非売品だ。","win"],["珍品をお見せしよう。","bossItem"],["複製？いや、こちらが本物だ。","bossItem"],["契約？千枚は持っている。","deal"],["署名しろ。棚がもう一枚増える。","deal"],["ゆっくり選べ。時間ならある。","idle"],["何を迷っている？全部欲しいのに。","idle"],["やめろ……私の陳列棚が……","bossLow"],["あと……ひとつだけ……","bossLow"],["それ、いただくよ。","qpre"],["ちょっと見せて……","qpre"],["コレクションがひとつ増えた。","qwin"],["七番の瓶に入れておこう。","qwin"],["けちだね。","qlose"],["また取りに来るよ。","qlose"]],"dealer":[["ようやく最後の卓だ。","intro"],["お前の手札は、すべて私も一枚ずつ持っている。","intro"],["ルール？今夜は私が決める。","intro"],["いいぞ。最後の卓にふさわしい。","hurt"],["覚えが早いな。","hurt"],["記録しておこう。","hurt"],["胴元の総取りだ。","hit"],["ルールはルールだ。","hit"],["そのカードは、とうの昔に配っておいた。","hit"],["胴元はバーストしない。","dodge"],["ほら、カードは私に嘘をつかない。","dodge"],["賭け違いだ。","miss"],["胴元の優位は消えない。","miss"],["度胸はあるな。だが卓は度胸に報いない。","youBlank"],["続けろ。お前が危ない橋を渡るのを見るのは好きだ。","youBlank"],["同じものを私も持っている。","item"],["お前の手札は写させてもらった。","item"],["では — ルールを書き換えよう。","enrage"],["二枚同時にめくる。ついて来られるか？","enrage"],["チップが底をついたな。","lowYou"],["最後に、もう一勝負どうだ？","lowYou"],["勝負はまだ終わらない。先に賭け金が上がる。","overtime"],["一巡ごとに、代償は重くなる。","overtime"],["見事だ……卓ごと持っていかれたな。","die"],["胴元は……席を立つ。","die"],["ゲームオーバーだ。","win"],["この卓は、永遠に胴元のものだ。","win"],["胴元のカードだ。","bossItem"],["これも持っているか？","bossItem"],["契約を一枚配った。受けるか？","deal"],["最高のカードには、いつも代償がつく。","deal"],["お賭けください。","idle"],["卓は誰も待ってはくれない。","idle"],["面白い……実に面白い……","bossLow"],["この勝負、思ったより長いな。","bossLow"],["手元をよく見ろ。","qpre"],["配るぞ。","qpre"],["親の勝ちだ。","qwin"],["カードは嘘をつかない。","qwin"],["……この勝負はお前のだ。","qlose"],["シャッフル、もう一度。","qlose"]],"mimic":[["座れ。向かいの顔に見覚えがあるはずだ。","intro"],["お前が持ってきたものは、私も持っている。","intro"],["よく見ろ——これが今夜のお前だ。","intro"],["砕いているのは、お前自身の顔だ。","hurt"],["……ひびが入った。まだお前が映る。","hurt"],["痛いか？ 代わりに痛んでやった。","hurt"],["これはお前に教わった。","hit"],["お前の手つきはすぐ覚える。","hit"],["鏡は嘘をつかない。","hit"],["空だ。さっきのお前と同じ。","dodge"],["私も避けられる。","dodge"],["狙ったのは映りの方だ。","miss"],["外れ——鏡は逆さまだ。","miss"],["運もコピーできるか？ 次で試そう。","youBlank"],["運がいいな。覚えておく。","youBlank"],["私も持っている。","item"],["そっくり同じだ。","item"],["割れた鏡は、もっと多くのお前を映す。","enrage"],["もう、私の方がお前らしい。","enrage"],["お前も私と同じくらい青白い。","lowYou"],["じっとしていろ。よく見せろ。","lowYou"],["鏡の中では時間が逆に流れる。","overtime"],["もう一度やり直せる。","overtime"],["砕けた……どの欠片にもお前がいる……","die"],["そうか……お前の目は、こんな色か……","die"],["これで私がお前だ。","win"],["次に座る者は、お前の顔を見る。","win"],["お前もさっき、こうした。","bossItem"],["よく見ておけ。","bossItem"],["署名しろ。私も同じものに署名する。","deal"],["契約もコピーできる。","deal"],["……お前が動けば、私も動く。","idle"],["ぼんやりするな。私もしている。","idle"],["ひびが……多すぎる……","bossLow"],["見るな……私を見るな……","bossLow"],["私を見ろ。お前自身を。","qpre"],["ついて来い。","qpre"],["自分を見失ったな。","qwin"],["鏡がお前の一部を飲み込んだ。","qwin"],["……抜け出したか。","qlose"],["今回は映し返されたな。","qlose"]],"pale":[["戻ってきたな。呪いは必ず人を連れ戻す。","intro"],["座れ。この卓はずっと、お前のために空いていた。","intro"],["ここでは痛みさえ蒼白い。","hurt"],["お前は影を撃っている。","hurt"],["それはお前を知っている。","hit"],["呪いが取り立てに来た。","hit"],["……ふむ。","hit"],["空だ。私と同じように。","dodge"],["お前には私が見えない。","miss"],["弾は何もない場所を通り抜けた。","miss"],["まだだ。","youBlank"],["もう少し待て。","youBlank"],["そのどれも、この扉の外へは持ち出せない。","item"],["私もかつて、お前の席に座っていた。","enrage"],["私を見ろ。よく見ろ。","enrage"],["お前も私のように蒼白くなる。","lowYou"],["静かにしろ。","lowYou"],["ここに時間はない。","overtime"],["ずっと、ずっと、ずっと。","overtime"],["ようやく……席を立てる……","die"],["ありがとう……","die"],["ここに残れ。","win"],["次に呪いを背負って来る者が、お前の席に座る。","win"],["私も持っている。","bossItem"],["まだ契約に署名しているのか？","deal"],["だからお前は戻ってきた。","deal"],["急がなくていい。","idle"],["光が……","bossLow"],["まぶしい……","bossLow"],["こちらを見て。","qpre"],["まばたきしないで。","qpre"],["見てしまったね。","qwin"],["これで君も私のもの。","qwin"],["いつまでも隠れてはいられない。","qlose"]]}}""")  # {lang: {boss: [[台词, 场合], ...]}}，由游戏导出，台词必须一字不差

def api_key():
    for k in ('GEMINI_API_KEY', 'GOOGLE_API_KEY'):
        if os.environ.get(k): return os.environ[k]
    try:
        from google.colab import userdata
        for k in ('GEMINI_API_KEY', 'GOOGLE_API_KEY'):
            try:
                v = userdata.get(k)
                if v: return v
            except Exception: pass
    except ImportError: pass
    sys.exit('没有找到 API key：请设置环境变量 GEMINI_API_KEY，或在 Colab 密钥里添加 GEMINI_API_KEY。')

def style_of(boss, ev, lang):
    return f'用{LANG_NAME[lang]}说。{ROLE[boss]}此刻{MOOD.get(ev, "")}。'

def to_wav(data, mime=''):
    if isinstance(data, str): data = base64.b64decode(data)
    if data[:4] == b'RIFF': return data
    rate = 24000
    if 'rate=' in (mime or ''):
        try: rate = int(mime.split('rate=')[1].split(';')[0])
        except ValueError: pass
    b = io.BytesIO()
    with wave.open(b, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(data)
    return b.getvalue()

def wav_seconds(b):
    with wave.open(io.BytesIO(b)) as w: return w.getnframes() / w.getframerate()

def audio_part(resp):
    for c in resp.candidates or []:
        for p in (c.content.parts if c.content else []) or []:
            if getattr(p, 'inline_data', None) and p.inline_data.data:
                return to_wav(p.inline_data.data, p.inline_data.mime_type)
    raise RuntimeError('响应里没有音频')

def call_new(client, model, text, style, voice):   # 新版：style 放在 speech_metadata，text 原样朗读
    r = client.models.generate_content(model=model,
        contents=[{'role': 'user', 'parts': [{'text': text, 'speech_metadata': {'style': style}}]}],
        config={'response_modalities': ['AUDIO'], 'speech_config': {'voice_config': {'voice': voice}}})
    return audio_part(r)

def call_old(client, model, text, style, voice):   # 旧版：风格写在提示里，预置声音用 prebuilt_voice_config
    prompt = f'{style}只朗读引号里的台词，一字不差，不要读出这段说明：“{text}”'
    r = client.models.generate_content(model=model, contents=prompt,
        config=types.GenerateContentConfig(response_modalities=['AUDIO'], speech_config=types.SpeechConfig(
            voice_config=types.VoiceConfig(prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice)))))
    return audio_part(r)

def is_quota(e):
    s = str(e); return '429' in s or 'RESOURCE_EXHAUSTED' in s or 'quota' in s.lower()

def is_daily(e):
    s = str(e).lower(); return 'perday' in s.replace('_', '').replace(' ', '') or 'per day' in s or 'daily' in s or 'rpd' in s

class Backend:
    """按顺序用各个 TTS 模型；某个模型当天额度用完就换下一个。接口写法在第一次成功调用时确定。"""
    def __init__(s, client, forced):
        s.client = client; s.models = [forced] if forced else list(MODELS); s.fn = {}; s.dead = set()
    def say(s, text, style, voice, prefer=None):
        order = ([prefer] if prefer and prefer in s.models else []) + [m for m in s.models if m != prefer]
        last = None
        for m in order:
            if m in s.dead: continue
            fns = [s.fn[m]] if m in s.fn else [call_new, call_old]
            for fn in fns:
                for attempt in range(4):
                    try:
                        wav = fn(s.client, m, text, style, voice); s.fn[m] = fn; return wav, m
                    except Exception as e:
                        last = e
                        if is_quota(e):
                            if is_daily(e) or attempt == 3: print(f'  {m} 今天的额度用完了，换下一个模型'); s.dead.add(m); break
                            print('  每分钟限流，等 25 秒…'); time.sleep(25); continue
                        print(f'  {m} 调用失败：{str(e)[:140]}'); break
                if m in s.dead: break
            else:
                continue
        raise RuntimeError(f'所有 TTS 模型都不可用或额度用完：{str(last)[:200]}')

def pick_backend(client, forced):
    models = [forced] if forced else MODELS
    test = ('坐下。', 'dealer')
    for m in models:
        for name, fn in (('new', call_new), ('old', call_old)):
            try:
                fn(client, m, test[0], style_of('dealer', 'intro', 'zh'), VOICE['dealer'])
                print(f'使用模型 {m}（{name} 接口）'); return m, fn
            except Exception as e:
                if is_quota(e): print(f'{m} 限流中，等 60 秒再试…'); time.sleep(60); return pick_backend(client, forced)
                print(f'  {m} / {name} 不可用：{str(e)[:120]}')
    sys.exit('没有可用的 TTS 模型。用 --model 指定一个（例如在 AI Studio 里能看到的 TTS 模型名）。')

def pcm_of(wav):
    with wave.open(io.BytesIO(wav)) as w:
        rate = w.getframerate(); a = array.array('h'); a.frombytes(w.readframes(w.getnframes()))
    return a, rate

def wav_of(a, rate):
    b = io.BytesIO()
    with wave.open(b, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(a.tobytes())
    return b.getvalue()

def split_lines(wav, n):
    """在最长的 n-1 个停顿处切开，返回 n 段 wav；切不出 n 段时返回 None"""
    a, rate = pcm_of(wav); fr = rate // 100; m = len(a) // fr
    if m < n * 20: return None
    import math
    db = []
    for k in range(m):
        seg = a[k * fr:(k + 1) * fr]; e = sum(v * v for v in seg) / fr
        db.append(10 * math.log10(e + 1e-3))
    top = max(db); srt = sorted(db); floor = srt[len(srt) // 5]
    th = max(top - 42, floor + 6); sil = [v < th for v in db]
    runs, k = [], 0
    while k < m:
        if sil[k]:
            j = k
            while j < m and sil[j]: j += 1
            if k > 0 and j < m: runs.append((j - k, k, j))
            k = j
        else: k += 1
    runs.sort(reverse=True)
    if len(runs) < n - 1: return None
    cut = sorted(runs[:n - 1], key=lambda r: r[1])
    if n > 1 and cut[-1][0] < 30: return None          # 用到的停顿短于 0.3 秒，多半句子之间没停够
    if n < len(runs) and runs[n - 1][0] > cut[-1][0] * 0.85 and runs[n - 1][0] >= 30: return None   # 第 n 长的停顿和最短切点差不多，分不清
    bounds = [0] + [(x + y) // 2 for _, x, y in cut] + [m]; out = []
    for x, y in zip(bounds, bounds[1:]):
        idx = [k for k in range(x, y) if not sil[k]]
        if not idx: return None
        x2, y2 = max(x, idx[0] - 4), min(y, idx[-1] + 8)
        out.append(wav_of(a[x2 * fr:y2 * fr], rate))
    return out

def batch_text(items, lang):
    return '\n\n'.join(t for t, _ in items)

def batch_style(boss, lang):
    return (f'用{LANG_NAME[lang]}说。{ROLE[boss]}这是一组互不相关的独立台词，每段一句；'
            f'每句念完后停顿整整两秒再念下一句，句与句之间绝不连读。按每句的意思带上相应的情绪（得意、恼火、嘲讽、暴怒、虚弱等）。')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--lang', default='zh', choices=['zh', 'en', 'ja'])
    ap.add_argument('--test', action='store_true', help='每只恶魔只生成 1 句试听（配合 --per-line）')
    ap.add_argument('--per-line', action='store_true', help='一句一次调用（需要较多额度）')
    ap.add_argument('--only', default='', help='只做这些恶魔，逗号分隔')
    ap.add_argument('--voice', action='append', default=[], help='换声音，例如 digger=Rasalgethi')
    ap.add_argument('--model', default='', help='指定模型名')
    ap.add_argument('--out', default='vo_raw')
    ap.add_argument('--no-download', action='store_true', help='在 Colab 里不自动存 Drive、不弹下载')
    ap.add_argument('--pause', type=float, default=21.0, help='每次调用之间的间隔秒数')
    a, _ = ap.parse_known_args()
    for v in a.voice:
        k, _, n = v.partition('='); VOICE[k.strip()] = n.strip()
    client = genai.Client(api_key=api_key())
    if not a.per_line: return run_batch(a, client)
    model, fn = pick_backend(client, a.model)
    root = pathlib.Path(a.out) / a.lang; root.mkdir(parents=True, exist_ok=True)
    mpath = root / 'manifest.json'
    manifest = json.loads(mpath.read_text('utf-8')) if mpath.exists() else {}
    bosses = [b for b in LINES[a.lang] if not a.only or b in a.only.split(',')]
    todo = []
    for b in bosses:
        items = LINES[a.lang][b]
        if a.test: items = items[:1]
        for i, (text, ev) in enumerate(items):
            f = root / b / f'{i:03d}.wav'
            if f.exists() and manifest.get(f'{b}/{i:03d}', {}).get('text') == text: continue
            todo.append((b, i, text, ev, f))
    total = sum(len(LINES[a.lang][b][:1] if a.test else LINES[a.lang][b]) for b in bosses)
    print(f'{a.lang}：共 {total} 句，待生成 {len(todo)} 句。')
    wait, fails = 30, []
    for n, (b, i, text, ev, f) in enumerate(todo, 1):
        style = style_of(b, ev, a.lang)
        chars = len([c for c in text if c.isalnum()]) or 1
        for attempt in range(6):
            try:
                wav = fn(client, model, text, style, VOICE[b]); sec = wav_seconds(wav)
                if sec > 2.5 + chars * (0.5 if a.lang != 'en' else 0.15) or sec < 0.25:   # 太长多半是多读了说明或跑题
                    if attempt < 2: print(f'  {b} #{i} 时长 {sec:.1f}s 不对，重来'); continue
                f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(wav)
                manifest[f'{b}/{i:03d}'] = {'boss': b, 'i': i, 'text': text, 'ev': ev, 'voice': VOICE[b], 'model': model, 'sec': round(sec, 2)}
                mpath.write_text(json.dumps(manifest, ensure_ascii=False, indent=1), 'utf-8')
                print(f'[{n}/{len(todo)}] {b} #{i} {sec:.1f}s  {text}'); wait = 30; break
            except Exception as e:
                if is_quota(e):
                    if wait > 960:
                        print('额度似乎用完了。已生成的已保存，之后重跑同一条命令会接着做。'); return finish(a, root)
                    print(f'  限流，等 {wait} 秒…'); time.sleep(wait + random.random() * 5); wait *= 2; continue
                print(f'  {b} #{i} 出错：{str(e)[:160]}'); time.sleep(5)
        else:
            fails.append((b, i, text))
        time.sleep(a.pause)
    if fails: print('这些句子没生成成功，重跑会再试：', *[f'{b} #{i} {t}' for b, i, t in fails], sep='\n  ')
    finish(a, root)

def run_batch(a, client):
    be = Backend(client, a.model)
    root = pathlib.Path(a.out) / a.lang; root.mkdir(parents=True, exist_ok=True)
    mpath = root / 'manifest.json'
    manifest = json.loads(mpath.read_text('utf-8')) if mpath.exists() else {}
    bosses = [b for b in LINES[a.lang] if not a.only or b in a.only.split(',')]
    bad = []
    for b in bosses:
        items = LINES[a.lang][b]
        if all((root / b / f'{i:03d}.wav').exists() and manifest.get(f'{b}/{i:03d}', {}).get('text') == t for i, (t, _) in enumerate(items)):
            print(f'{b}：已完成，跳过'); continue
        print(f'{b}：{len(items)} 句，声音 {VOICE[b]}，生成中…')
        try:
            wav, m = be.say(batch_text(items, a.lang), batch_style(b, a.lang), VOICE[b])
        except RuntimeError as e:
            print(e); print('已完成的部分都保存了，明天重跑同一条命令接着做。'); break
        (root / '_whole').mkdir(exist_ok=True); (root / '_whole' / f'{b}.wav').write_bytes(wav)
        segs = split_lines(wav, len(items))
        if not segs:
            print(f'  {b}：整段 {wav_seconds(wav):.0f} 秒，但切不出 {len(items)} 句（句间停顿不明显）。整段已存到 _whole/{b}.wav，重跑会再试。')
            bad.append(b); time.sleep(a.pause); continue
        for i, ((t, ev), seg) in enumerate(zip(items, segs)):
            f = root / b / f'{i:03d}.wav'; f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(seg)
            manifest[f'{b}/{i:03d}'] = {'boss': b, 'i': i, 'text': t, 'ev': ev, 'voice': VOICE[b], 'model': m, 'sec': round(wav_seconds(seg), 2)}
        mpath.write_text(json.dumps(manifest, ensure_ascii=False, indent=1), 'utf-8')
        print(f'  {b}：完成，{len(items)} 句（模型 {m}，整段 {wav_seconds(wav):.0f} 秒）')
        time.sleep(a.pause)
    if bad: print('没切成功的恶魔：', ', '.join(bad))
    finish(a, root)

def finish(a, root):
    z = pathlib.Path(f'{a.out}_{a.lang}{"_test" if a.test else ""}.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for p in sorted(root.rglob('*')):
            if p.is_file() and '_whole' not in p.parts: zf.write(p, p.relative_to(root.parent))
    print(f'打包完成：{z.resolve()}（{z.stat().st_size // 1024} KB）')
    if getattr(a, 'no_download', False): return
    try:
        from google.colab import files, drive  # noqa
        try:
            drive.mount('/content/drive'); import shutil; shutil.copy(z, '/content/drive/MyDrive/' + z.name)
            print('已复制到 Google Drive：我的云端硬盘/' + z.name)
        except Exception as e: print('没存到 Drive：', str(e)[:100])
        files.download(str(z))
    except ImportError: pass

if __name__ == '__main__':
    main()
