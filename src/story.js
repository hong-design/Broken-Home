import old from './recovered.json' with { type: 'json' }
export { old }
export const chapters = ['', '破碎的家', '記憶碎片', '逃離的邊緣', '重生或破碎']
export const entry = ['', 'foyer', 'memory', 'escape', 'outside']
export const newStory = () => ({
  room: 'foyer',
  chapter: 1,
  flags: {},
  bag: [],
  fear: 12,
  anxiety: 8,
  sadness: 5,
  decisions: {},
  mistakes: 0,
})
export const score = (s) => s.bag.reduce((n, id) => n + (items[id]?.evidence || 0), 0)
export const enough = 5
export const together = (s) => s.decisions.company === 'mother'
export const calm = (s) => s.fear <= 45 && (s.anxiety || 0) < 60 && (s.sadness || 0) < 60
export const companion = (s) => (s.decisions.support === 'friend' ? '小芹' : '媽媽')
export const hasSupport = (s) =>
  s.decisions.support === 'friend' || (together(s) && s.decisions.support === 'mother')
export const settled = (s) => calm(s) || ['ground', 'signal'].includes(s.decisions.practice)
export const underThreat = (s) => s.decisions.report === 'police' && score(s) < enough
export const canHeal = (s) =>
  !!s.decisions.report &&
  s.decisions.care === 'therapy' &&
  settled(s) &&
  s.bag.includes('record') &&
  hasSupport(s) &&
  !underThreat(s)
export function shadowClues(s) {
  const d = s.decisions
  return [
    [s.bag.includes('record'), '記憶', '在臥室找碎手機，到洗手間依時間接回三段錄音。'],
    [
      s.chapter >= 3 && settled(s),
      '安定',
      '離開第二章時讓恐懼 ≤ 45，焦慮、抑鬱皆 < 60。也可在諮商時辨認當下或敲暗號。',
    ],
    [!!d.report && !underThreat(s), '安全', '報案時備妥至少 5 點證據，或選擇暫不報案。'],
    [
      d.care === 'therapy' && hasSupport(s),
      '陪伴',
      '接受諮商，請小芹陪同。若與媽媽一起逃出，也能請媽媽陪同。',
    ],
    [
      ['face', 'release'].includes(d.letter),
      '回信',
      '聽完錄音後，選擇放過自己，或在諮商中對空椅子說話。',
    ],
  ]
}
export function ending(s) {
  const d = s.decisions
  if (underThreat(s)) return 'pursuit'
  if (canHeal(s) && ['release', 'face'].includes(d.letter)) return 'shadow'
  if (
    d.report === 'police' &&
    d.care === 'therapy' &&
    Math.max(s.fear, s.anxiety || 0, s.sadness || 0) < 75
  )
    return 'rebirth'
  return 'wound'
}
const item = (name, icon, evidence, description, sound, lines, fear = 0) => ({
  name,
  icon,
  evidence,
  description,
  sound,
  lines,
  fear,
})
export const items = {
  glass: item('碎杯', 'glass', 0, '杯底畫著一尾魚。媽媽每年都說，總有一天要去看海。', 'glass', [
    ...old.ch1Glass,
    '我｜杯底的小魚還在。那是媽媽第一次帶我去陶藝教室，用小指頭畫的。',
    '媽媽・那年夏天｜要是妳把魚畫得像了，我就帶妳去海邊。',
    '我｜我把魚尾補了三次。我們到現在還沒去。',
  ]),
  diary: item('日記', 'book', 2, '11 月 6 日。他摔了椅子。媽媽在下一行抄了值班室的分機。', 'page', [
    ...old.ch1Diary,
    '我｜第一篇是九歲那年的秋天。從山上回來以後，爸爸開始翻媽媽的手機。',
    '日記・十月四日｜媽媽想把手機拿回來。爸爸第一次推了她。我躲在桌子下面，數著掉下來的飯粒。',
    '爸爸・那一晚｜吃飯的時候，不准看別的地方。',
    '我｜我一直怪自己沒把飯吃乾淨。可是媽媽摔倒之前，我還沒拿起筷子。',
    '日記・十一月六日｜晚餐時，他摔了椅子。樓下的伯伯來按門鈴，媽媽說我們在搬家具。',
    '日記・十一月七日｜他買了一袋橘子回來，叫我記得把皮剝乾淨。沒人再提椅子的事。',
    '我｜再往前翻。一樣的兩天，隔幾頁就重來一次。',
    '旁白｜紙頁黏在一起。最末頁有一行小字，筆跡是母親的。',
    '媽媽・鉛筆字｜如果妳找不到我，去看妳床頭那隻魚。',
  ]),
  photo: item(
    '折過的合照',
    'parents',
    0,
    '相片背面的約定。敲兩下，等一下，再敲一下，意思是「我在這裡」。',
    'paper',
    [
      ...old.ch1Photo,
      '我｜九歲生日，我們開車上山。媽媽在前座唱歌。隧道很長，收音機沒了聲音。',
      '媽媽・回憶｜怕黑就敲我的椅背。兩下，停一停，再一下。我會敲回去。',
      '我｜相紙被反覆折過。沿著摺痕合上，山路旁只剩下我和媽媽。',
    ],
  ),
  wall: item('牆面砸痕紀錄', 'dent', 1, '量身高的刻痕被新的凹洞截斷，拍下日期與位置。', 'pick', [
    ...old.ch1WallMark,
    '我｜那條線是我十歲的身高，旁邊寫著「明年再量」。',
    '旁白｜她把掌心放在凹陷裡。石膏粉沾上袖口，像一層薄霜。',
    '爸爸・記憶｜你為什麼總是不聽話？',
    '我｜拍下來。免得明天，又有人說是我記錯。',
  ]),
  menuNote: item(
    '冰箱便條',
    'letter',
    1,
    '媽媽記下來的日期與摔壞的東西。最後一行寫著「後門，總閘，黃銅鑰匙」。',
    'paper',
    [
      '旁白｜結霜的冰箱上吸著一張採買單。牛奶、米、燈泡，下面卻是一連串日期。',
      '便條｜九日，窗扣。十六日，盤子兩個。二十一日，電話線。',
      '我｜我想起她一個人在這裡，握著鉛筆，一件一件數。',
      '便條｜後門。先開總閘，再找那把黃銅鑰匙。',
      '媽媽・記憶｜小安，過來。看著我，先吸氣。',
      '我｜她早就在想，怎麼帶我離開。',
    ],
  ),
  fish: item('布做的魚', 'fish', 0, '布魚的肚子裡夾著剪下的月曆。背面用蠟筆畫了一支蠟燭。', 'pick', [
    '我｜床邊擱著一隻布做的魚。左眼是顆鈕扣，右眼是個打得很醜的結。',
    '媽媽・回憶｜只有一顆鈕扣，就讓牠眨一隻眼睛好了。',
    '我｜她那天笑得連針都拿不住。好久沒聽見那個聲音了。',
    '旁白｜魚肚裡有東西。線頭一拉，半張月曆滑了出來。',
    '我｜六月。哪一天被剪掉了？',
  ]),
  present: item(
    '生日禮物',
    'gift',
    0,
    '音樂盒刻著「六月十八日」。媽媽說抽屜用的是我的生日，月份在前，日期在後。',
    'box',
    [
      ...old.ch2MemoryFragment,
      '我｜紙盒裡是一隻會轉圈的船。上發條以後，連海浪都動了起來。',
      '媽媽・記憶｜六月十八日。生日快樂，小安。',
      '我・記憶｜媽媽，妳的抽屜又鎖住了。',
      '媽媽・記憶｜用妳生日試試。先轉月份，再轉日期。各兩個數字。',
      '旁白｜盒蓋內側刻著「06．18」。歌還沒唱完，客廳傳來一聲巨響。船倒在海浪上。',
    ],
    13,
  ),
  mobile: item(
    '摔碎的手機',
    'mobile',
    1,
    '未送出的訊息和三段混亂的語音。試著在洗手間的鏡子旁復原錄音。',
    'panic',
    [
      ...old.ch2BrokenPhone,
      '未寄出的訊息｜小芹，今天可以在妳家睡嗎？如果我沒回，能不能來樓下等我們？',
      '我｜這是上星期的訊息。十歲的房間裡，怎麼會有這支手機？',
      '旁白｜螢幕忽然亮起。媽媽備份的三段錄音，日期都是六年前的六月十八日。',
      '我・錄音｜外面下雨了。媽媽，可以吃飯了嗎？',
      '我｜洗手間的播音座還能用嗎？那時媽媽常把手機藏在毛巾後面。',
    ],
    16,
  ),
  apology: item(
    '道歉字條',
    'letter',
    1,
    '「我真的會改。別再跟外面的人說。」紙背是一張搬家估價單。',
    'paper',
    [
      ...old.ch2ApologyNote,
      '聲音｜……妳也得答應我，別再跟外面的人說。',
      '我｜小時候，我會把這種紙條壓在枕頭下。那樣晚上就睡得著。',
      '旁白｜她翻到背面。母親向搬家公司問過價。目的地那一格，還空著。',
    ],
    11,
  ),
  file: item(
    '保護令文件碎片',
    'document',
    2,
    '水漬旁還能辨認我和媽媽的名字。媽媽把副本留給了信任的人。',
    'paper',
    [
      ...old.ch2ProtectionPaper,
      '我｜這是媽媽的名字。下面……也有我的。',
      '旁白｜墨水被水暈開，只有背面那一行還能讀。',
      '媽媽・字跡｜副本在小芹家。妳不用一個人記住全部。',
    ],
    14,
  ),
  record: item(
    '復原的錄音',
    'tape',
    2,
    '錄音裡有嘈雜聲、他的威脅，還有我終於聽清的那句「不是我的錯」。',
    'shadow',
    [
      '我・錄音｜外面下雨了。媽媽，可以吃飯了嗎？',
      ...old.ch2Recording.slice(0, 4),
      '旁白｜椅腳刮過地板。水聲蓋住半句話，她把音量轉大。',
      '媽媽・錄音｜小安，過來。看著我，先吸氣。',
      '我・錄音｜不是我的錯。',
      '我｜剛才漏聽了最後那句。十歲的我說得這麼輕，還是被錄下來了。',
    ],
    18,
  ),
  backup: item('值班室紀錄', 'document', 1, '樓下鄰居按門鈴的時間，和日記上的日期相同。', 'page', [
    '我｜真的有人聽見。',
  ]),
  stub: item('保護令右上角', 'document', 0, '抽屜裡的一角，有案號和日期。另一半在洗手間。', 'paper', [
    '我｜保護令的右上角。',
  ]),
  help: item(
    '求助卡與小鑰匙',
    'help',
    0,
    '小芹家的電話、樓下值班室分機。銀色小鑰匙只開側廊的門。',
    'key',
    [
      '旁白｜第四個轉輪咬合，抽屜自己向外滑了一寸。',
      '我｜一張折了四次的卡片。小芹家的電話，樓下值班室分機……還有一把銀色的鑰匙。',
      ...old.ch2Key,
      '我｜抽屜夾層還有保護令的右上角，上面寫著日期。背後沾了一點洗手間的藍色磁磚粉。',
      '媽媽・卡片背面｜銀色的開側廊。後門那把是黃銅的，別拿錯。',
      '我｜她把逃出去的路，一段一段留給了我。',
    ],
    6,
  ),
}
const spot = (id, name, x, y, type = 'look') => ({ id, name, x, y, type })
const obj = (id, x, y) => spot(id, items[id].name, x, y, 'item')
const go = (id, name, x, y) => spot(id, name, x, y, 'door')
const hide = (id, name, x, y) => spot(id, name, x, y, 'hide')
export const rooms = {
  foyer: {
    name: '家門前',
    image: 'foyer',
    intro: [
      ...old.ch1DoorIntro,
      '我｜我叫小安，十六歲。今天晚自習結束，媽媽沒來巷口接我。',
      '我｜她最後一則訊息只有一個字。',
      '媽媽・簡訊｜走。',
    ],
    spots: [
      spot('bell', '門鈴', 636, 413),
      go('living', '推開家門', 550, 340),
      spot('coat', '掛著的外套', 1197, 397),
    ],
  },
  living: {
    name: '客廳',
    image: 'living',
    top: true,
    intro: [
      ...old.ch1LivingIntro,
      '爸爸｜誰在外面？給我出來！',
      '我｜腳步從右邊過來了。先躲進櫃子，等他走遠。',
    ],
    spots: [
      hide('cabinet', '躲進儲物櫃', 957, 241),
      obj('glass', 549, 424),
      obj('diary', 787, 396),
      obj('photo', 427, 377),
      obj('wall', 885, 157),
      go('hall', '走廊', 1071, 202),
    ],
  },
  hall: {
    name: '昏暗走廊',
    image: 'hall',
    intro: [...old.ch1HallwayIntro, '我｜她的拖鞋留在走廊上，鞋尖朝著我的房間。'],
    spots: [
      go('living', '客廳', 117, 380),
      go('kitchen', '廚房', 598, 359),
      spot('scratch', '鏡旁的刮痕', 756, 415),
      go('child', '我的臥室', 926, 357),
      hide('alcove', '躲進壁櫃', 1120, 442),
      spot('locked', '主臥室', 1343, 345),
    ],
  },
  kitchen: {
    name: '廚房',
    image: 'kitchen',
    top: true,
    intro: [
      '旁白｜電鍋的保溫燈還亮著。她掀開蓋子，白氣蒙住了臉。',
      '我｜她把我那份用另一隻碗蓋起來。就算今天，也還是這樣。',
    ],
    spots: [
      obj('menuNote', 464, 310),
      spot('rice', '餐桌', 724, 448),
      hide('pantry', '躲進櫥櫃', 1045, 301),
      go('hall', '走廊', 596, 652),
    ],
  },
  child: {
    name: '我的臥室',
    image: 'child',
    top: true,
    intro: [
      '旁白｜夜風掀起作業本的一角。她上前壓住，那一頁還停在很久以前。',
      '我｜作文題目是「我的家」。遠遠看去，只有日期沒被擦掉。',
    ],
    spots: [
      obj('fish', 448, 323),
      spot('school', '作業本', 669, 478),
      hide('bed', '躲進床底', 444, 434),
      hide('wardrobe', '躲進衣櫃', 1007, 307),
      go('hall', '走廊', 725, 626),
      go('memory', '翻開月曆', 835, 303),
    ],
  },
  memory: {
    name: '那年六月',
    image: 'child',
    top: true,
    intro: [
      ...old.ch2MemoryRoomIntro,
      '旁白｜月曆停在她十歲生日那天。床頭那盞早就壞掉的燈，一閃一閃。',
      '我｜從那個秋天到今天，六年多了。可是一聽見椅子響，我的膝蓋還是會自己縮起來。',
      '我｜腳踩著地。慢慢吐氣。我可以回到現在。',
    ],
    spots: [
      obj('present', 920, 468),
      obj('mobile', 673, 426),
      spot('scribble', '塗鴉', 451, 215),
      go('loop', '推開房門', 720, 637),
    ],
  },
  loop: {
    name: '重複的走廊',
    image: 'lamp',
    intro: [
      ...old.ch2MemoryHallwayIntro,
      '我｜明明是不同的門，卻有一樣的門牌。走到盡頭，又會回到這裡。',
    ],
    spots: [
      go('memory', '我的臥室', 99, 377),
      go('bath', '洗手間', 574, 359),
      go('master', '主臥室', 902, 360),
      go('escape', '走廊盡頭', 1320, 360),
    ],
  },
  bath: {
    name: '洗手間',
    image: 'bath',
    top: true,
    intro: [
      '旁白｜水龍頭擰到底，水還是一滴一滴地掉。',
      '我｜我以前會把水開到最大。這樣，就聽不見外面的聲音。',
    ],
    spots: [
      obj('file', 788, 449),
      spot('mirror', '霧裡的自己', 827, 279),
      spot('audio', '語音播音座', 909, 363),
      go('loop', '回到走廊', 720, 595),
    ],
  },
  master: {
    name: '主臥室',
    image: 'master',
    top: true,
    intro: [...old.ch2CrackedWallIntro, '我｜床頭櫃的把手上繫著一條線。另一端，一直連到我的手指。'],
    spots: [
      obj('apology', 650, 518),
      spot('drawer', '四位數抽屜鎖', 847, 256),
      spot('tear', '牆上的裂縫', 929, 172),
      go('loop', '回到走廊', 735, 626),
    ],
  },
  escape: {
    name: '側廊',
    image: 'escape',
    intro: [
      '旁白｜銀色的鑰匙轉了半圈。牆上的鐘指著凌晨零點十三分。',
      '我｜我已經十六歲了。布魚、卡片，還有我在家裡找到的那些東西，都在書包裡。',
      '爸爸｜誰讓妳開那扇門的？',
      '旁白｜布魚從沒拉好的書包掉了出來。小安彎腰去撿，忽然聽見牆後有人在敲。',
      '我｜兩下，停一停，再一下。',
    ],
    spots: [
      spot('window', '氣窗', 174, 392),
      spot('listen', '敲門回應', 510, 369),
      spot('plan', '牆上的平面圖', 885, 336),
      go('maze', '打開側門', 1178, 373),
    ],
  },
  outside: {
    name: '街角候車亭',
    image: 'city',
    intro: [
      '旁白｜小安把家裡的情況告訴值班員，沿著騎樓跑到老車站。第一班車要到清晨才來。',
      '我｜我一直以為跑到這裡，故事就會結束。',
      '旁白｜她在長椅坐下。褲腳沾著泥，手裡還緊緊攥著那把鑰匙。',
      '我｜得先讓人知道我在哪裡。',
    ],
    spots: [
      spot('call', '聯絡小芹', 369, 383),
      spot('report', '求助與報案', 614, 542),
      spot('care', '八年後的來信', 880, 524),
      spot('letter', '寫給那年的我', 1067, 328),
      spot('legal', '法律扶助', 526, 315),
      go('end', '搭上第一班車', 1283, 325),
    ],
  },
}
