/* ---------- boss lines: intro, hurt, hit, dodge, miss, youBlank, item, enrage, lowYou, overtime, die, win ---------- */
const TAUNT = {
  zh: {
    butcher: {
      intro: ['新鲜的肉。坐下，别抖。', '我这把刀等你很久了。', '今天的菜单上有你。'],
      hurt: ['哈！就这点力气？', '疼……疼得我饿了。', '你在给我挠痒吗？'],
      hit: ['切成薄片还是厚片？', '肉就该这样剁。', '听见骨头响了吗？'],
      dodge: ['空的。刀还在磨。', '连枪都舍不得杀我。'],
      miss: ['你的手在抖，我闻得到。', '浪费子弹，也浪费时间。'],
      youBlank: ['运气。肉的运气总会用完。', '再来一次，看你还笑不笑。'],
      item: ['小玩意儿救不了你。', '多带点调料也行。'],
      enrage: ['够了！把你剁碎！', '血！我要更多的血！'],
      lowYou: ['再一刀，就能下锅了。', '你闻起来快熟了。'],
      overtime: ['刀越磨越快，伤口越切越深。', '拖得越久，肉越嫩。'],
      die: ['我……还没吃饱……', '刀……掉了……'],
      win: ['上菜。', '下一块肉。']
    },
    gambler: {
      intro: ['欢迎光临！筹码？不，赌注是你的命。', '最后一发永远是实弹——这是规矩，也是礼物。', '来吧，让我们看看谁的运气更硬。'],
      hurt: ['哎呀，庄家也会输？', '好牌！可惜只赢一手。', '这把算你的。'],
      hit: ['赌桌从不说谎，朋友。', '概率站在我这边。', '下注之前，先数数自己的命。'],
      dodge: ['看到了吗？幸运女神爱我。', '空的！再来一把！'],
      miss: ['可惜，骰子不站你这边。', '赌错了，再押一次？'],
      youBlank: ['好胆量！我喜欢！', '再赌一次？我替你鼓掌。'],
      item: ['作弊？不，这叫策略。', '你的小把戏，我全都看见了。'],
      enrage: ['桌子翻了！规矩归我！', '全押！连你的那份也押上！'],
      lowYou: ['剩下的筹码不多了哦。', '最后一手，要不要加注？'],
      overtime: ['赌注翻倍！这才刺激！', '加码时间到——心跳加速了吗？'],
      die: ['哈……这把……我认了。', '庄家……也会破产啊……'],
      win: ['承让，承让。', '下一位玩家！']
    },
    doctor: {
      intro: ['请坐。我来给你做个……诊断。', '别紧张，这一针不会太疼。', '病人，你的预后不太乐观。'],
      hurt: ['一点小伤，我能处理。', '有趣的症状。', '记录：病人具有攻击性。'],
      hit: ['放血疗法，很古老，很有效。', '别担心，我会记录你的反应。', '疼痛是治疗的一部分。'],
      dodge: ['你看，我的身体很健康。', '安慰剂效应。'],
      miss: ['你的判断力在下降，是发烧了吗？', '剂量不对。'],
      youBlank: ['心率很高啊，病人。', '侥幸不是一种疗法。'],
      item: ['自己乱用药？很危险。', '这药是谁开给你的？'],
      enrage: ['看来需要加大剂量了。', '手术开始。没有麻药。'],
      lowYou: ['生命体征下降……准备记录死亡时间。', '你需要躺下，永远地。'],
      overtime: ['病情恶化，剂量加倍。', '疗程延长了，痛苦也是。'],
      die: ['诊断……失误……', '原来……病人是我……'],
      win: ['死亡时间：现在。', '下一位病人。']
    },
    tactician: {
      intro: ['我已经推演了你所有的走法。', '棋盘摆好了。你执白，但先手无用。', '每一步，都在我的计算之内。'],
      hurt: ['计算误差，可以修正。', '有意思。重新推演。', '弃子，换取局势。'],
      hit: ['将军。', '和预测的一样。', '这一步，你早该看到。'],
      dodge: ['空弹。概率 62%，我赌对了。', '计算正确。'],
      miss: ['你的选择是第三优解。', '下一步，你会更紧张。'],
      youBlank: ['运气不是策略。', '我会把运气也算进去。'],
      item: ['预料之中。', '你的道具，我早就准备好了对策。'],
      enrage: ['推演结束。现在是清算。', '我不再让子。'],
      lowYou: ['三步之内，你会死。', '认输吧，这是最优解。'],
      overtime: ['残局阶段，每一步都致命。', '时间在我这边。'],
      die: ['不可能……我算错了哪一步……', '这……不在推演里……'],
      win: ['棋局结束。', '你从一开始就输了。']
    },
    digger: {
      intro: ['又一个来量尺寸的。', '坑我已经挖好了，就在你脚下。', '躺进去之前，先陪我玩几枪。'],
      hurt: ['土会盖住伤口。', '挖深一点，我还撑得住。', '……这一下不算。'],
      hit: ['再往下挖一铲。', '你闻到泥土的味道了吗？', '墓碑上写什么好呢？'],
      dodge: ['空的。我又多了一层土。', '咚。是空的。土又厚了。'],
      miss: ['子弹落进了土里。', '每一发空弹，都在帮我挖坑。'],
      youBlank: ['谢谢你的空弹，我会好好用它。', '又一铲土，谢谢。'],
      item: ['那些东西，最后都会和你一起埋掉。', '陪葬品不错。'],
      enrage: ['坑够深了。该你躺下了。', '活埋，是最安静的死法。'],
      lowYou: ['尺寸刚好。', '我已经刻好你的名字了。'],
      overtime: ['天快黑了，该收工了。', '挖得越久，坑越深。'],
      die: ['原来……这个坑……是给我的……', '把我……埋浅一点……'],
      win: ['安息吧。', '盖土。']
    },
    dealer: {
      intro: ['终于到了最后一张桌子。', '你手里的每一张牌，我都有一张一样的。', '游戏规则？今晚由我来定。'],
      hurt: ['很好，这才配得上最后一桌。', '你学得很快。', '记下了。'],
      hit: ['庄家通吃。', '规则就是规则。', '这张牌，我早就发给你了。'],
      dodge: ['庄家从不爆牌。', '看，牌没骗我。'],
      miss: ['你押错了。', '庄家优势，从来都在。'],
      youBlank: ['胆子不小。可惜赌桌不奖励胆子。', '继续，我喜欢看你冒险。'],
      item: ['我也有一张一样的。', '你的牌，我抄下来了。'],
      enrage: ['那就——改写规则。', '两张牌一起翻，你跟得上吗？'],
      lowYou: ['筹码见底了。', '要不要，最后再赌一次？'],
      overtime: ['牌局还没结束，赌注先涨。', '每一轮，代价都更高。'],
      die: ['精彩……你赢下了整张桌子。', '庄家……离席。'],
      win: ['游戏结束。', '这张桌子，永远属于庄家。']
    }
  },
  en: {
    butcher: {
      intro: ['Fresh meat. Sit down. Stop shaking.', 'My cleaver has been waiting for you.', 'You\'re on today\'s menu.'],
      hurt: ['Ha! That all you got?', 'Pain makes me hungry.', 'Was that a tickle?'],
      hit: ['Thin slices or thick?', 'That\'s how you chop meat.', 'Hear the bone crack?'],
      dodge: ['Empty. Blade\'s still sharp.', 'Even the gun won\'t kill me.'],
      miss: ['Your hands shake. I can smell it.', 'Wasted shell. Wasted time.'],
      youBlank: ['Luck. Meat runs out of luck.', 'Try again. See if you still smile.'],
      item: ['Toys won\'t save you.', 'Bring more seasoning.'],
      enrage: ['Enough! I\'ll mince you!', 'Blood! More blood!'],
      lowYou: ['One more cut and you\'re in the pot.', 'You smell almost done.'],
      overtime: ['The longer it goes, the deeper the cut.', 'The longer we wait, the softer the meat.'],
      die: ['Still… hungry…', 'Dropped… my blade…'],
      win: ['Serve it up.', 'Next cut.']
    },
    gambler: {
      intro: ['Welcome! Chips? No — the stake is your life.', 'The last shell is always live. House rule, and a gift.', 'Let\'s see whose luck is harder.'],
      hurt: ['Oh my, the house can lose?', 'Nice hand! Just the one, though.', 'That one\'s yours.'],
      hit: ['The table never lies, friend.', 'Odds are on my side.', 'Count your lives before you bet.'],
      dodge: ['See? Lady Luck loves me.', 'Blank! Again, again!'],
      miss: ['Shame, the dice don\'t like you.', 'Wrong bet. Go again?'],
      youBlank: ['Bold! I like it!', 'Again? I\'ll applaud.'],
      item: ['Cheating? No, strategy.', 'I see all your little tricks.'],
      enrage: ['Table\'s flipped! My rules now!', 'All in! Your share too!'],
      lowYou: ['Running low on chips, hm?', 'Last hand. Raise?'],
      overtime: ['Double stakes! Now it\'s exciting!', 'Raise time — heart racing yet?'],
      die: ['Ha… I fold.', 'Even the house… goes bust…'],
      win: ['Pleasure doing business.', 'Next player!']
    },
    doctor: {
      intro: ['Have a seat. Time for your… diagnosis.', 'Relax. This won\'t hurt much.', 'Patient, your prognosis is poor.'],
      hurt: ['A scratch. I can treat it.', 'Interesting symptom.', 'Note: patient is aggressive.'],
      hit: ['Bloodletting. Old, but effective.', 'I\'ll record your reaction.', 'Pain is part of the cure.'],
      dodge: ['See? Perfect health.', 'Placebo effect.'],
      miss: ['Your judgment is slipping. Fever?', 'Wrong dosage.'],
      youBlank: ['Heart rate is high, patient.', 'Luck is not a treatment.'],
      item: ['Self-medicating? Dangerous.', 'Who prescribed you that?'],
      enrage: ['We\'ll need a higher dose.', 'Surgery begins. No anesthesia.'],
      lowYou: ['Vitals dropping… noting time of death.', 'You need to lie down. Forever.'],
      overtime: ['Condition worsening. Doubling the dose.', 'Longer treatment, longer pain.'],
      die: ['Mis…diagnosis…', 'So… I was the patient…'],
      win: ['Time of death: now.', 'Next patient.']
    },
    tactician: {
      intro: ['I have computed every move you can make.', 'The board is set. Moving first won\'t help.', 'Every step is within my calculation.'],
      hurt: ['A rounding error. Correctable.', 'Interesting. Recalculating.', 'A sacrifice, for position.'],
      hit: ['Check.', 'As predicted.', 'You should have seen that coming.'],
      dodge: ['Blank. 62% odds. Correct.', 'Calculation confirmed.'],
      miss: ['Your third-best option.', 'Next move, you\'ll sweat more.'],
      youBlank: ['Luck is not strategy.', 'I\'ll factor luck in too.'],
      item: ['Expected.', 'I prepared a counter for that.'],
      enrage: ['Simulation over. Now, the reckoning.', 'No more handicaps.'],
      lowYou: ['Mate in three.', 'Resign. It\'s the optimal line.'],
      overtime: ['Endgame. Every move is lethal.', 'Time is on my side.'],
      die: ['Impossible… which move was wrong…', 'This… was not in the model…'],
      win: ['Game over.', 'You lost from the opening.']
    },
    digger: {
      intro: ['Another one come to be measured.', 'The hole\'s dug. Right under your feet.', 'Play a few rounds before you lie down.'],
      hurt: ['Dirt covers wounds.', 'Dig deeper. I can take it.', '…That one doesn\'t count.'],
      hit: ['One more shovelful.', 'Smell the soil yet?', 'What shall the headstone say?'],
      dodge: ['Empty. Another layer of dirt.', 'Thud. Blank. The dirt grows thicker.'],
      miss: ['Your shell fell in the dirt.', 'Every blank helps me dig.'],
      youBlank: ['Thanks for the blank. I\'ll use it well.', 'Another shovel of dirt. Thank you.'],
      item: ['All of that gets buried with you.', 'Nice grave goods.'],
      enrage: ['The hole is deep enough. Lie down.', 'Buried alive. The quietest death.'],
      lowYou: ['Perfect fit.', 'Your name\'s already carved.'],
      overtime: ['Night is falling. Time to finish.', 'The longer I dig, the deeper the hole.'],
      die: ['So… the hole… was mine…', 'Bury me… shallow…'],
      win: ['Rest in peace.', 'Fill it in.']
    },
    dealer: {
      intro: ['At last, the final table.', 'Every card in your hand, I hold one too.', 'The rules? Tonight, I write them.'],
      hurt: ['Good. Worthy of the final table.', 'You learn fast.', 'Noted.'],
      hit: ['House takes all.', 'Rules are rules.', 'I dealt you that card long ago.'],
      dodge: ['The house never busts.', 'See? The cards don\'t lie to me.'],
      miss: ['Wrong bet.', 'The house edge never leaves.'],
      youBlank: ['Bold. The table doesn\'t reward bold.', 'Go on, I love watching you risk it.'],
      item: ['I have one just like it.', 'I\'ve copied your hand.'],
      enrage: ['Then — I rewrite the rules.', 'Two cards at once. Keep up.'],
      lowYou: ['Your chips are almost gone.', 'One last bet?'],
      overtime: ['The hand isn\'t over. Stakes rise first.', 'Every round costs more.'],
      die: ['Splendid… you took the whole table.', 'The house… leaves the table.'],
      win: ['Game over.', 'This table belongs to the house. Forever.']
    }
  }
};
/* v26: more situations */
Object.assign(TAUNT.zh.butcher, {bossItem: ['磨刀时间。', '加点料。'], deal: ['签吧，签了我切得更痛快。', '魔鬼的买卖，我闻到了血。'], idle: ['快点，肉要放坏了。', '犹豫的肉最难切。'], bossLow: ['还……还能再剁一刀！', '血流光之前，你先死！']});
Object.assign(TAUNT.zh.gambler, {bossItem: ['看我的底牌！', '小小的作弊，大大的快乐。'], deal: ['契约来了！敢不敢押？', '魔鬼给你发牌了，接不接？'], idle: ['快下注，牌都凉了。', '思考太久，运气会跑掉的。'], bossLow: ['还没输光！最后一把！', '心跳……真刺激……']});
Object.assign(TAUNT.zh.doctor, {bossItem: ['医生给自己开个处方。', '让我调整一下剂量。'], deal: ['这是实验性疗法，签同意书吧。', '副作用？我们以后再谈。'], idle: ['病人，请不要拖延治疗。', '候诊时间结束了。'], bossLow: ['需要……急救……', '这个病例……很棘手……']});
Object.assign(TAUNT.zh.tactician, {bossItem: ['布局完成。', '这一步你还看不懂。'], deal: ['契约？一个诱饵而已。', '期望值为负，劝你别签。'], idle: ['读秒开始。', '长考也救不了你的局面。'], bossLow: ['局面……可以挽回……', '必须换个打法。']});
Object.assign(TAUNT.zh.digger, {bossItem: ['工具不嫌多。', '铲子换个角度。'], deal: ['签了它，坑就挖得更快。', '契约？跟墓志铭一样，签了就改不了。'], idle: ['不急，死人有的是时间。', '你在给自己挑墓碑吗？'], bossLow: ['土……快盖到我了……', '这坑……有点深……']});
Object.assign(TAUNT.zh.dealer, {bossItem: ['庄家出牌。', '这张，你也有吗？'], deal: ['我替你发了一张契约，接吗？', '最好的牌，总带着代价。'], idle: ['请下注。', '牌桌不等人。'], bossLow: ['有意思……真有意思……', '这一局，比我想的长。']});
Object.assign(TAUNT.en.butcher, {bossItem: ['Sharpening time.', 'A little seasoning.'], deal: ['Sign it. I\'ll cut cleaner.', 'A devil\'s bargain. I smell blood.'], idle: ['Hurry, the meat\'s going bad.', 'Hesitant meat is hardest to cut.'], bossLow: ['One… more… chop!', 'You die before I bleed out!']});
Object.assign(TAUNT.en.gambler, {bossItem: ['My hole card!', 'A little cheat, a lot of fun.'], deal: ['A deal! Dare to bet?', 'The devil dealt you in. Take it?'], idle: ['Bet already, the cards are cold.', 'Think too long and luck walks off.'], bossLow: ['Not broke yet! Last hand!', 'My heart… what a thrill…']});
Object.assign(TAUNT.en.doctor, {bossItem: ['Doctor, heal thyself.', 'Adjusting my dosage.'], deal: ['Experimental treatment. Sign the waiver.', 'Side effects? We\'ll discuss later.'], idle: ['Patient, don\'t delay treatment.', 'Waiting time is over.'], bossLow: ['Need… first aid…', 'A difficult… case…']});
Object.assign(TAUNT.en.tactician, {bossItem: ['Setup complete.', 'You won\'t understand this move yet.'], deal: ['A deal? Merely bait.', 'Negative expected value. Don\'t sign.'], idle: ['Your clock is running.', 'Long thinking won\'t save this position.'], bossLow: ['The position… is salvageable…', 'Change of plan.']});
Object.assign(TAUNT.en.digger, {bossItem: ['Can\'t have too many tools.', 'New angle on the shovel.'], deal: ['Sign it, and the hole digs faster.', 'Like an epitaph — once signed, it stays.'], idle: ['No rush. The dead have time.', 'Choosing your headstone?'], bossLow: ['The dirt… is reaching me…', 'This hole… is deep…']});
Object.assign(TAUNT.en.dealer, {bossItem: ['House plays.', 'Do you have this one too?'], deal: ['I dealt you a deal. Accept?', 'The best cards always cost something.'], idle: ['Place your bet.', 'The table waits for no one.'], bossLow: ['Interesting… truly interesting…', 'This hand runs longer than I thought.']});
/* per-boss voice: blip timbre + TTS pitch/rate */
const VOICE = {
  butcher: {f: 92, ty: 'sawtooth', v: 0.13, jit: 0.3, grit: 1, pitch: 0.2, rate: 0.8},
  gambler: {f: 280, ty: 'triangle', v: 0.22, jit: 0.5, pitch: 1.5, rate: 1.15},
  doctor: {f: 165, ty: 'sine', v: 0.3, jit: 0.15, pitch: 0.7, rate: 0.85},
  tactician: {f: 330, ty: 'square', v: 0.07, jit: 0.08, pitch: 1.0, rate: 1.05},
  digger: {f: 110, ty: 'sawtooth', v: 0.1, jit: 0.22, grit: 1, pitch: 0.1, rate: 0.72},
  dealer: {f: 205, ty: 'triangle', v: 0.2, jit: 0.18, pitch: 0.6, rate: 0.9}
};
