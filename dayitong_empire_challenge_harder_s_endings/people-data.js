/*
 * 大一统帝国大挑战：人物库
 * 当前人物规模：由 PEOPLE_META 自动统计。
 *
 * 说明：
 * 1. CURATED_PEOPLE：核心校准人物，适合继续手工扩充真实历史名人。
 * 2. EXTENSION_POOL：为了让游戏先跑起来，系统按朝代、身份、评分模板生成扩展卡。
 * 3. 若要做正式商用/严肃历史版，建议逐条把扩展卡替换为校勘后的真实历史人物。
 */
(() => {
  const ROLE_KEYS = ["ruler", "strategy", "chancellor", "marshal", "vanguard", "inner", "heir", "logistics", "diplomacy"];
  const TARGET_COUNT = 1087;

  // 你以后可以把自己新增的人物直接写到这里。最简单写法见 README。
  const CUSTOM_PEOPLE = [
    // 示例：取消注释后即可加入。
    // C("custom_demo", "示例人物", "明", "地方名臣", "稀有", "名相", ["治理", "地方", "扩展"],
    //   "地方治理：丞相与后勤位有稳定收益。",
    //   "名望有限：高端羁绊较少。", 18, { chancellor: 4, logistics: 5 })
  ];

  const BASE_SCORES = {
    开国帝王: { ruler: 94, strategy: 84, chancellor: 76, marshal: 86, vanguard: 70, inner: 20, heir: 84, logistics: 70, diplomacy: 82 },
    盛世明君: { ruler: 96, strategy: 84, chancellor: 84, marshal: 70, vanguard: 45, inner: 28, heir: 88, logistics: 82, diplomacy: 86 },
    雄主: { ruler: 91, strategy: 88, chancellor: 76, marshal: 86, vanguard: 72, inner: 22, heir: 78, logistics: 72, diplomacy: 82 },
    昏君: { ruler: 18, strategy: 22, chancellor: 18, marshal: 18, vanguard: 12, inner: 28, heir: 18, logistics: 15, diplomacy: 20 },
    暴君: { ruler: 50, strategy: 65, chancellor: 42, marshal: 75, vanguard: 58, inner: 18, heir: 36, logistics: 35, diplomacy: 38 },
    名相: { ruler: 74, strategy: 82, chancellor: 94, marshal: 58, vanguard: 22, inner: 18, heir: 70, logistics: 88, diplomacy: 80 },
    改革家: { ruler: 72, strategy: 86, chancellor: 92, marshal: 50, vanguard: 18, inner: 16, heir: 66, logistics: 86, diplomacy: 72 },
    谋士: { ruler: 62, strategy: 94, chancellor: 76, marshal: 55, vanguard: 22, inner: 18, heir: 62, logistics: 65, diplomacy: 86 },
    纵横家: { ruler: 58, strategy: 90, chancellor: 68, marshal: 40, vanguard: 18, inner: 16, heir: 54, logistics: 54, diplomacy: 96 },
    统帅: { ruler: 70, strategy: 82, chancellor: 58, marshal: 94, vanguard: 82, inner: 14, heir: 62, logistics: 58, diplomacy: 58 },
    猛将: { ruler: 52, strategy: 52, chancellor: 28, marshal: 70, vanguard: 94, inner: 10, heir: 46, logistics: 30, diplomacy: 30 },
    儒将: { ruler: 70, strategy: 80, chancellor: 72, marshal: 90, vanguard: 74, inner: 14, heir: 68, logistics: 66, diplomacy: 70 },
    后勤: { ruler: 66, strategy: 74, chancellor: 86, marshal: 46, vanguard: 14, inner: 14, heir: 62, logistics: 96, diplomacy: 68 },
    外交: { ruler: 60, strategy: 82, chancellor: 72, marshal: 36, vanguard: 14, inner: 16, heir: 58, logistics: 54, diplomacy: 94 },
    贤后: { ruler: 62, strategy: 66, chancellor: 68, marshal: 18, vanguard: 8, inner: 94, heir: 76, logistics: 68, diplomacy: 70 },
    太后: { ruler: 74, strategy: 78, chancellor: 78, marshal: 30, vanguard: 10, inner: 94, heir: 82, logistics: 72, diplomacy: 76 },
    权后: { ruler: 82, strategy: 86, chancellor: 82, marshal: 38, vanguard: 10, inner: 98, heir: 78, logistics: 70, diplomacy: 82 },
    宦官: { ruler: 18, strategy: 56, chancellor: 32, marshal: 8, vanguard: 4, inner: 90, heir: 8, logistics: 26, diplomacy: 36 },
    太子: { ruler: 78, strategy: 68, chancellor: 68, marshal: 42, vanguard: 24, inner: 18, heir: 90, logistics: 62, diplomacy: 62 },
    权臣: { ruler: 72, strategy: 82, chancellor: 86, marshal: 68, vanguard: 42, inner: 42, heir: 46, logistics: 70, diplomacy: 70 },
    叛将: { ruler: 44, strategy: 68, chancellor: 34, marshal: 88, vanguard: 86, inner: 8, heir: 25, logistics: 42, diplomacy: 36 },
    草莽: { ruler: 48, strategy: 45, chancellor: 28, marshal: 55, vanguard: 75, inner: 10, heir: 42, logistics: 28, diplomacy: 28 },
    名士: { ruler: 50, strategy: 62, chancellor: 58, marshal: 20, vanguard: 8, inner: 12, heir: 54, logistics: 45, diplomacy: 62 }
  };

  function clamp(n) { return Math.max(0, Math.min(100, Math.round(n))); }
  function score(template, adjust = {}) {
    const base = { ...(BASE_SCORES[template] || BASE_SCORES.名士) };
    for (const k of Object.keys(adjust || {})) base[k] = (base[k] || 0) + adjust[k];
    const scores = {};
    for (const k of ROLE_KEYS) scores[k] = clamp(base[k] || 0);
    return scores;
  }
  function C(id, name, dynasty, type, rarity, template, tags, trait, bad, risk = 20, adjust = {}) {
    return { id, name, dynasty, type, rarity, tags, trait, bad, risk, scores: score(template, adjust), sourceTier: "手动新增" };
  }
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function pick(arr, seed) { return arr[seed % arr.length]; }
  function signed(seed, range) { return (seed % (range * 2 + 1)) - range; }

  const CURATED_PEOPLE = [
  {
    "id": "liubang",
    "name": "刘邦",
    "dynasty": "西汉",
    "type": "开国皇帝",
    "rarity": "神话",
    "tags": [
      "开国",
      "用人",
      "汉初"
    ],
    "trait": "知人善任：若丞相、谋士、主帅任一≥90，额外提高羁绊收益。",
    "bad": "功臣猜忌：若主帅过强且太子偏弱，继承风险上升。",
    "risk": 18,
    "scores": {
      "ruler": 97,
      "strategy": 84,
      "chancellor": 76,
      "marshal": 86,
      "vanguard": 70,
      "inner": 20,
      "heir": 84,
      "logistics": 70,
      "diplomacy": 86
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yingzheng",
    "name": "嬴政",
    "dynasty": "秦",
    "type": "皇帝",
    "rarity": "神话",
    "tags": [
      "一统",
      "法度",
      "强权"
    ],
    "trait": "横扫六合：主帅与先锋高分时，统一事件大幅增强。",
    "bad": "急政重役：后勤不足时，民变风险急剧提高。",
    "risk": 42,
    "scores": {
      "ruler": 98,
      "strategy": 90,
      "chancellor": 73,
      "marshal": 86,
      "vanguard": 72,
      "inner": 22,
      "heir": 78,
      "logistics": 64,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liushou",
    "name": "刘秀",
    "dynasty": "东汉",
    "type": "中兴皇帝",
    "rarity": "神话",
    "tags": [
      "中兴",
      "用人",
      "稳健"
    ],
    "trait": "柔道中兴：低分开局时，国运事件更容易转正。",
    "bad": "谨慎过度：先锋过低时扩张速度下降。",
    "risk": 12,
    "scores": {
      "ruler": 98,
      "strategy": 84,
      "chancellor": 84,
      "marshal": 78,
      "vanguard": 45,
      "inner": 28,
      "heir": 88,
      "logistics": 82,
      "diplomacy": 90
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "caocao",
    "name": "曹操",
    "dynasty": "东汉",
    "type": "权臣 / 雄主",
    "rarity": "神话",
    "tags": [
      "权谋",
      "统帅",
      "文治"
    ],
    "trait": "治世能臣：谋士、主帅、外交均有高适配。",
    "bad": "疑心：强臣同朝时冲突概率上升。",
    "risk": 35,
    "scores": {
      "ruler": 95,
      "strategy": 92,
      "chancellor": 83,
      "marshal": 89,
      "vanguard": 72,
      "inner": 22,
      "heir": 78,
      "logistics": 72,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "lisimin",
    "name": "李世民",
    "dynasty": "唐",
    "type": "皇帝 / 统帅",
    "rarity": "神话",
    "tags": [
      "贞观",
      "统帅",
      "用人"
    ],
    "trait": "贞观之治：君主位极强，并能压住高分文武。",
    "bad": "玄武门阴影：太子位低分时继承风险略升。",
    "risk": 18,
    "scores": {
      "ruler": 98,
      "strategy": 88,
      "chancellor": 84,
      "marshal": 94,
      "vanguard": 75,
      "inner": 28,
      "heir": 88,
      "logistics": 82,
      "diplomacy": 86
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhaokuangyin",
    "name": "赵匡胤",
    "dynasty": "北宋",
    "type": "开国皇帝",
    "rarity": "传说",
    "tags": [
      "开国",
      "兵制",
      "稳健"
    ],
    "trait": "杯酒释兵权：主帅高分但风险高时，可降低兵变。",
    "bad": "重文抑武：后期军事上限略受影响。",
    "risk": 18,
    "scores": {
      "ruler": 96,
      "strategy": 84,
      "chancellor": 82,
      "marshal": 91,
      "vanguard": 70,
      "inner": 20,
      "heir": 84,
      "logistics": 70,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhuyuanzhang",
    "name": "朱元璋",
    "dynasty": "明",
    "type": "开国皇帝",
    "rarity": "神话",
    "tags": [
      "洪武",
      "铁腕",
      "制度"
    ],
    "trait": "洪武开国：与徐达、常遇春、刘伯温等同朝有强羁绊。",
    "bad": "猜忌酷烈：名相与功臣过强时，朝局风险上升。",
    "risk": 45,
    "scores": {
      "ruler": 97,
      "strategy": 84,
      "chancellor": 84,
      "marshal": 91,
      "vanguard": 70,
      "inner": 20,
      "heir": 84,
      "logistics": 74,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "kangxi",
    "name": "玄烨",
    "dynasty": "清",
    "type": "皇帝",
    "rarity": "传说",
    "tags": [
      "盛世",
      "平乱",
      "边疆"
    ],
    "trait": "四方归心：外交与主帅均高时，边疆事件转为加分。",
    "bad": "晚年宽纵：若丞相与后勤偏低，吏治腐败风险上升。",
    "risk": 22,
    "scores": {
      "ruler": 97,
      "strategy": 84,
      "chancellor": 84,
      "marshal": 76,
      "vanguard": 45,
      "inner": 28,
      "heir": 88,
      "logistics": 82,
      "diplomacy": 91
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yongzheng",
    "name": "胤禛",
    "dynasty": "清",
    "type": "皇帝",
    "rarity": "传说",
    "tags": [
      "勤政",
      "财政",
      "整肃"
    ],
    "trait": "雍正理财：后勤、丞相短板会被部分修补。",
    "bad": "峻急寡恩：内廷与臣僚冲突略升。",
    "risk": 26,
    "scores": {
      "ruler": 96,
      "strategy": 84,
      "chancellor": 91,
      "marshal": 70,
      "vanguard": 45,
      "inner": 28,
      "heir": 88,
      "logistics": 94,
      "diplomacy": 84
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "qianlong",
    "name": "弘历",
    "dynasty": "清",
    "type": "皇帝",
    "rarity": "史诗",
    "tags": [
      "盛世",
      "文化",
      "边疆"
    ],
    "trait": "十全声望：外交与边疆事件有额外收益。",
    "bad": "晚年自满：后勤或丞相低时，盛世转衰风险上升。",
    "risk": 34,
    "scores": {
      "ruler": 90,
      "strategy": 84,
      "chancellor": 84,
      "marshal": 73,
      "vanguard": 45,
      "inner": 28,
      "heir": 88,
      "logistics": 82,
      "diplomacy": 90
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yangjian",
    "name": "杨坚",
    "dynasty": "隋",
    "type": "开国皇帝",
    "rarity": "传说",
    "tags": [
      "开皇",
      "统一",
      "制度"
    ],
    "trait": "开皇之治：丞相与后勤高时，统一后稳定性增强。",
    "bad": "储位隐忧：太子低分时额外扣分。",
    "risk": 20,
    "scores": {
      "ruler": 96,
      "strategy": 84,
      "chancellor": 82,
      "marshal": 86,
      "vanguard": 70,
      "inner": 20,
      "heir": 84,
      "logistics": 75,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yangguang",
    "name": "杨广",
    "dynasty": "隋",
    "type": "皇帝",
    "rarity": "风险",
    "tags": [
      "工程",
      "远征",
      "高风险"
    ],
    "trait": "运河雄图：后勤足够时可获得工程加成。",
    "bad": "穷兵重役：后勤不足必触发民怨事件。",
    "risk": 72,
    "scores": {
      "ruler": 58,
      "strategy": 75,
      "chancellor": 42,
      "marshal": 75,
      "vanguard": 58,
      "inner": 18,
      "heir": 36,
      "logistics": 47,
      "diplomacy": 43
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liuche",
    "name": "刘彻",
    "dynasty": "西汉",
    "type": "皇帝",
    "rarity": "传说",
    "tags": [
      "开边",
      "雄才",
      "财政"
    ],
    "trait": "汉武开边：主帅与后勤高时，战争收益巨大。",
    "bad": "穷兵黩武：后勤低时总分惩罚明显。",
    "risk": 42,
    "scores": {
      "ruler": 93,
      "strategy": 92,
      "chancellor": 76,
      "marshal": 88,
      "vanguard": 72,
      "inner": 22,
      "heir": 78,
      "logistics": 72,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liuheng",
    "name": "刘恒",
    "dynasty": "西汉",
    "type": "皇帝",
    "rarity": "传说",
    "tags": [
      "文景",
      "仁政",
      "休养"
    ],
    "trait": "休养生息：后勤与民心事件加分。",
    "bad": "进取不足：主帅先锋不足时统一速度下降。",
    "risk": 8,
    "scores": {
      "ruler": 97,
      "strategy": 84,
      "chancellor": 84,
      "marshal": 66,
      "vanguard": 45,
      "inner": 28,
      "heir": 88,
      "logistics": 90,
      "diplomacy": 86
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liubei",
    "name": "刘备",
    "dynasty": "蜀汉",
    "type": "君主",
    "rarity": "传说",
    "tags": [
      "仁德",
      "用人",
      "草创"
    ],
    "trait": "仁德聚众：低资源局更容易吸纳人才。",
    "bad": "情义误判：外交或谋士偏低时，战略风险上升。",
    "risk": 20,
    "scores": {
      "ruler": 92,
      "strategy": 82,
      "chancellor": 76,
      "marshal": 86,
      "vanguard": 70,
      "inner": 20,
      "heir": 84,
      "logistics": 70,
      "diplomacy": 87
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "sunquan",
    "name": "孙权",
    "dynasty": "东吴",
    "type": "君主",
    "rarity": "史诗",
    "tags": [
      "守成",
      "江东",
      "外交"
    ],
    "trait": "江东制衡：外交与内政组合收益提高。",
    "bad": "晚年猜忌：太子低分时继承危机严重。",
    "risk": 34,
    "scores": {
      "ruler": 89,
      "strategy": 88,
      "chancellor": 76,
      "marshal": 84,
      "vanguard": 72,
      "inner": 22,
      "heir": 78,
      "logistics": 72,
      "diplomacy": 90
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liuchan",
    "name": "刘禅",
    "dynasty": "蜀汉",
    "type": "皇帝",
    "rarity": "风险",
    "tags": [
      "守成",
      "弱主",
      "高节目"
    ],
    "trait": "无为避祸：若丞相极强，有小概率转为守成加成。",
    "bad": "弱主：压不住权臣、主帅和内廷。",
    "risk": 62,
    "scores": {
      "ruler": 36,
      "strategy": 22,
      "chancellor": 18,
      "marshal": 18,
      "vanguard": 12,
      "inner": 28,
      "heir": 34,
      "logistics": 15,
      "diplomacy": 28
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liyu",
    "name": "李煜",
    "dynasty": "南唐",
    "type": "皇帝 / 词人",
    "rarity": "风险",
    "tags": [
      "文艺",
      "亡国",
      "柔弱"
    ],
    "trait": "词心：文化事件略有收益。",
    "bad": "亡国之音：主帅外交不足时结局下调。",
    "risk": 58,
    "scores": {
      "ruler": 18,
      "strategy": 22,
      "chancellor": 23,
      "marshal": 18,
      "vanguard": 12,
      "inner": 28,
      "heir": 18,
      "logistics": 15,
      "diplomacy": 28
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhangliang",
    "name": "张良",
    "dynasty": "西汉",
    "type": "谋士",
    "rarity": "神话",
    "tags": [
      "汉初",
      "奇谋",
      "全局"
    ],
    "trait": "运筹帷幄：谋士位极强，能减少强敌事件。",
    "bad": "功成身退：不适合长期执政核心。",
    "risk": 10,
    "scores": {
      "ruler": 62,
      "strategy": 98,
      "chancellor": 76,
      "marshal": 55,
      "vanguard": 22,
      "inner": 18,
      "heir": 62,
      "logistics": 65,
      "diplomacy": 91
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "xiaohe",
    "name": "萧何",
    "dynasty": "西汉",
    "type": "丞相 / 后勤",
    "rarity": "神话",
    "tags": [
      "汉初",
      "后勤",
      "制度"
    ],
    "trait": "关中粮道：后勤位顶级，与韩信刘邦张良有羁绊。",
    "bad": "锋芒不足：前线职位收益很低。",
    "risk": 8,
    "scores": {
      "ruler": 66,
      "strategy": 74,
      "chancellor": 98,
      "marshal": 46,
      "vanguard": 14,
      "inner": 14,
      "heir": 62,
      "logistics": 100,
      "diplomacy": 68
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "hanxin",
    "name": "韩信",
    "dynasty": "西汉",
    "type": "统帅",
    "rarity": "神话",
    "tags": [
      "汉初",
      "兵仙",
      "灭国"
    ],
    "trait": "兵仙：主帅位接近天花板，统一战争收益巨大。",
    "bad": "功高震主：弱君主搭配时叛乱与猜忌风险上升。",
    "risk": 42,
    "scores": {
      "ruler": 70,
      "strategy": 87,
      "chancellor": 58,
      "marshal": 99,
      "vanguard": 87,
      "inner": 14,
      "heir": 62,
      "logistics": 58,
      "diplomacy": 58
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "chenping",
    "name": "陈平",
    "dynasty": "西汉",
    "type": "谋士",
    "rarity": "传说",
    "tags": [
      "奇谋",
      "外交",
      "权变"
    ],
    "trait": "六出奇计：逆风国运事件更容易转正。",
    "bad": "阴谋代价：朝局清明度略降。",
    "risk": 20,
    "scores": {
      "ruler": 62,
      "strategy": 96,
      "chancellor": 76,
      "marshal": 55,
      "vanguard": 22,
      "inner": 18,
      "heir": 62,
      "logistics": 65,
      "diplomacy": 92
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "caoshen",
    "name": "曹参",
    "dynasty": "西汉",
    "type": "丞相",
    "rarity": "史诗",
    "tags": [
      "守成",
      "黄老",
      "稳定"
    ],
    "trait": "萧规曹随：若前置君主强，守成稳定性提高。",
    "bad": "进取不足：战争阶段收益一般。",
    "risk": 10,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 97,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 92,
      "diplomacy": 80
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhugeliang",
    "name": "诸葛亮",
    "dynasty": "蜀汉",
    "type": "丞相 / 谋士",
    "rarity": "神话",
    "tags": [
      "谋略",
      "治国",
      "北伐"
    ],
    "trait": "鞠躬尽瘁：丞相、谋士、后勤均极强。",
    "bad": "事必躬亲：主帅独立性不足时效率略降。",
    "risk": 12,
    "scores": {
      "ruler": 74,
      "strategy": 92,
      "chancellor": 98,
      "marshal": 68,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 96,
      "diplomacy": 84
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "simayi",
    "name": "司马懿",
    "dynasty": "曹魏",
    "type": "权臣 / 统帅",
    "rarity": "传说",
    "tags": [
      "隐忍",
      "权谋",
      "统帅"
    ],
    "trait": "鹰视狼顾：危局翻盘能力强。",
    "bad": "篡权之影：君主弱或太子弱时，风险暴增。",
    "risk": 68,
    "scores": {
      "ruler": 72,
      "strategy": 92,
      "chancellor": 92,
      "marshal": 80,
      "vanguard": 42,
      "inner": 42,
      "heir": 46,
      "logistics": 70,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "wangmeng",
    "name": "王猛",
    "dynasty": "前秦",
    "type": "名相",
    "rarity": "传说",
    "tags": [
      "治国",
      "改革",
      "战略"
    ],
    "trait": "关中名相：丞相位极强，能同时提升战略与后勤。",
    "bad": "过劳短寿：长期战局下稳定性略降。",
    "risk": 12,
    "scores": {
      "ruler": 74,
      "strategy": 88,
      "chancellor": 97,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 93,
      "diplomacy": 80
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "fangxuanling",
    "name": "房玄龄",
    "dynasty": "唐",
    "type": "名相",
    "rarity": "传说",
    "tags": [
      "贞观",
      "制度",
      "协调"
    ],
    "trait": "房谋杜断：与杜如晦、李世民同朝触发强羁绊。",
    "bad": "锋芒温和：战争职位收益低。",
    "risk": 8,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 97,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 91,
      "diplomacy": 80
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "duruhui",
    "name": "杜如晦",
    "dynasty": "唐",
    "type": "名相",
    "rarity": "传说",
    "tags": [
      "贞观",
      "决断",
      "宰辅"
    ],
    "trait": "杜断：丞相或谋士位可提升决策效率。",
    "bad": "寿命隐忧：长期局微弱扣分。",
    "risk": 9,
    "scores": {
      "ruler": 74,
      "strategy": 86,
      "chancellor": 96,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 88,
      "diplomacy": 80
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "weizheng",
    "name": "魏征",
    "dynasty": "唐",
    "type": "谏臣",
    "rarity": "史诗",
    "tags": [
      "谏诤",
      "贞观",
      "风骨"
    ],
    "trait": "以人为镜：明君在位时额外降低暴政风险。",
    "bad": "直言犯上：暴君或猜忌型君主搭配时冲突上升。",
    "risk": 14,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 96,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 88,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liujii",
    "name": "刘伯温",
    "dynasty": "明",
    "type": "谋士",
    "rarity": "传说",
    "tags": [
      "洪武",
      "奇谋",
      "开国"
    ],
    "trait": "帝师筹谋：开国局与谋士位收益很高。",
    "bad": "退隐：长期执政收益不如顶级名相。",
    "risk": 14,
    "scores": {
      "ruler": 62,
      "strategy": 97,
      "chancellor": 76,
      "marshal": 55,
      "vanguard": 22,
      "inner": 18,
      "heir": 62,
      "logistics": 65,
      "diplomacy": 88
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "lishanchang",
    "name": "李善长",
    "dynasty": "明",
    "type": "丞相",
    "rarity": "史诗",
    "tags": [
      "洪武",
      "行政",
      "开国"
    ],
    "trait": "开国宰辅：洪武班底羁绊组件。",
    "bad": "权相嫌疑：朱元璋同朝时风险可能上升。",
    "risk": 28,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 98,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 90,
      "diplomacy": 80
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhangjuzheng",
    "name": "张居正",
    "dynasty": "明",
    "type": "改革家",
    "rarity": "传说",
    "tags": [
      "改革",
      "财政",
      "强相"
    ],
    "trait": "万历新政：后勤与丞相位极强，财政事件加分。",
    "bad": "强相压主：弱君主或弱太子时政治风险升高。",
    "risk": 36,
    "scores": {
      "ruler": 72,
      "strategy": 86,
      "chancellor": 98,
      "marshal": 50,
      "vanguard": 18,
      "inner": 16,
      "heir": 66,
      "logistics": 94,
      "diplomacy": 72
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "wanganshi",
    "name": "王安石",
    "dynasty": "北宋",
    "type": "改革家",
    "rarity": "史诗",
    "tags": [
      "变法",
      "财政",
      "争议"
    ],
    "trait": "熙宁变法：后勤低迷局可强行拉升。",
    "bad": "党争：保守型人物多时风险上升。",
    "risk": 34,
    "scores": {
      "ruler": 72,
      "strategy": 86,
      "chancellor": 96,
      "marshal": 50,
      "vanguard": 18,
      "inner": 16,
      "heir": 66,
      "logistics": 94,
      "diplomacy": 68
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "fanzhongyan",
    "name": "范仲淹",
    "dynasty": "北宋",
    "type": "名臣",
    "rarity": "史诗",
    "tags": [
      "庆历",
      "仁政",
      "边防"
    ],
    "trait": "先忧后乐：民心和边防事件收益提高。",
    "bad": "理想太高：强推改革时党争略升。",
    "risk": 14,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 96,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 92,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "sushun",
    "name": "苏绰",
    "dynasty": "西魏",
    "type": "制度名臣",
    "rarity": "稀有",
    "tags": [
      "制度",
      "财政",
      "西魏"
    ],
    "trait": "六条诏书：制度建设类事件加分。",
    "bad": "名望不显：羁绊触发较少。",
    "risk": 12,
    "scores": {
      "ruler": 72,
      "strategy": 86,
      "chancellor": 95,
      "marshal": 50,
      "vanguard": 18,
      "inner": 16,
      "heir": 66,
      "logistics": 91,
      "diplomacy": 72
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "guan zhong",
    "name": "管仲",
    "dynasty": "春秋",
    "type": "名相",
    "rarity": "神话",
    "tags": [
      "霸业",
      "财政",
      "改革"
    ],
    "trait": "九合诸侯：丞相、后勤、外交三项均强。",
    "bad": "时代错位：秦汉以后制度局略需适配。",
    "risk": 14,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 98,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 96,
      "diplomacy": 86
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "shangyang",
    "name": "商鞅",
    "dynasty": "战国",
    "type": "改革家",
    "rarity": "传说",
    "tags": [
      "变法",
      "法度",
      "强国"
    ],
    "trait": "商君变法：弱国开局极强，后勤与制度加分。",
    "bad": "刻薄少恩：民心与贵族冲突风险上升。",
    "risk": 48,
    "scores": {
      "ruler": 72,
      "strategy": 86,
      "chancellor": 98,
      "marshal": 50,
      "vanguard": 18,
      "inner": 16,
      "heir": 66,
      "logistics": 92,
      "diplomacy": 64
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "hanfei",
    "name": "韩非",
    "dynasty": "战国",
    "type": "法家名士",
    "rarity": "史诗",
    "tags": [
      "法术势",
      "理论",
      "制度"
    ],
    "trait": "法术势：君主强权型阵容有额外制度收益。",
    "bad": "纸上偏重：实务行政略低于顶级名相。",
    "risk": 22,
    "scores": {
      "ruler": 50,
      "strategy": 80,
      "chancellor": 76,
      "marshal": 20,
      "vanguard": 8,
      "inner": 12,
      "heir": 54,
      "logistics": 45,
      "diplomacy": 67
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhangyi",
    "name": "张仪",
    "dynasty": "战国",
    "type": "纵横家",
    "rarity": "传说",
    "tags": [
      "连横",
      "外交",
      "权变"
    ],
    "trait": "连横破局：外交位顶级，可避免围攻。",
    "bad": "反复无常：道义型人物多时信任下降。",
    "risk": 26,
    "scores": {
      "ruler": 58,
      "strategy": 90,
      "chancellor": 68,
      "marshal": 40,
      "vanguard": 18,
      "inner": 16,
      "heir": 54,
      "logistics": 54,
      "diplomacy": 100
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "suqin",
    "name": "苏秦",
    "dynasty": "战国",
    "type": "纵横家",
    "rarity": "传说",
    "tags": [
      "合纵",
      "外交",
      "策辩"
    ],
    "trait": "六国合纵：弱势局外交收益极高。",
    "bad": "联盟脆弱：主帅太弱时外交成果难维持。",
    "risk": 24,
    "scores": {
      "ruler": 58,
      "strategy": 92,
      "chancellor": 68,
      "marshal": 40,
      "vanguard": 18,
      "inner": 16,
      "heir": 54,
      "logistics": 54,
      "diplomacy": 99
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "linxiangru",
    "name": "蔺相如",
    "dynasty": "战国",
    "type": "外交名臣",
    "rarity": "史诗",
    "tags": [
      "完璧",
      "外交",
      "气节"
    ],
    "trait": "完璧归赵：强敌压境时降低外交损失。",
    "bad": "非开国型：战争扩张收益较少。",
    "risk": 10,
    "scores": {
      "ruler": 60,
      "strategy": 84,
      "chancellor": 72,
      "marshal": 36,
      "vanguard": 14,
      "inner": 16,
      "heir": 58,
      "logistics": 54,
      "diplomacy": 99
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yanzi",
    "name": "晏婴",
    "dynasty": "春秋",
    "type": "名臣",
    "rarity": "史诗",
    "tags": [
      "外交",
      "谏诤",
      "节俭"
    ],
    "trait": "晏子使楚：外交与谏诤事件收益提高。",
    "bad": "军事短板明显。",
    "risk": 8,
    "scores": {
      "ruler": 60,
      "strategy": 82,
      "chancellor": 77,
      "marshal": 36,
      "vanguard": 14,
      "inner": 16,
      "heir": 58,
      "logistics": 54,
      "diplomacy": 98
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "baiqi",
    "name": "白起",
    "dynasty": "秦",
    "type": "统帅",
    "rarity": "神话",
    "tags": [
      "战神",
      "歼灭",
      "高压"
    ],
    "trait": "人屠兵锋：主帅位战争分极高。",
    "bad": "杀伐过重：民心与俘虏事件风险上升。",
    "risk": 52,
    "scores": {
      "ruler": 70,
      "strategy": 86,
      "chancellor": 58,
      "marshal": 99,
      "vanguard": 87,
      "inner": 14,
      "heir": 62,
      "logistics": 58,
      "diplomacy": 58
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "wangjian",
    "name": "王翦",
    "dynasty": "秦",
    "type": "统帅",
    "rarity": "神话",
    "tags": [
      "灭国",
      "稳重",
      "秦将"
    ],
    "trait": "老成灭国：主帅位稳定，战损控制强。",
    "bad": "求田问舍：需要君主信任，否则效率下降。",
    "risk": 18,
    "scores": {
      "ruler": 70,
      "strategy": 85,
      "chancellor": 58,
      "marshal": 98,
      "vanguard": 82,
      "inner": 14,
      "heir": 62,
      "logistics": 63,
      "diplomacy": 58
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "meng tian",
    "name": "蒙恬",
    "dynasty": "秦",
    "type": "名将",
    "rarity": "史诗",
    "tags": [
      "边防",
      "长城",
      "秦将"
    ],
    "trait": "北筑边墙：边疆防御事件加分。",
    "bad": "受制朝局：内廷风险高时易被牵连。",
    "risk": 18,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 72,
      "marshal": 95,
      "vanguard": 80,
      "inner": 14,
      "heir": 68,
      "logistics": 68,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "xiangyu",
    "name": "项羽",
    "dynasty": "楚汉",
    "type": "霸王",
    "rarity": "神话",
    "tags": [
      "霸王",
      "冲阵",
      "高风险"
    ],
    "trait": "力拔山兮：先锋位近乎天花板，攻坚极强。",
    "bad": "刚愎失策：君主、外交、后勤位风险极高。",
    "risk": 70,
    "scores": {
      "ruler": 64,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 88,
      "vanguard": 99,
      "inner": 10,
      "heir": 46,
      "logistics": 20,
      "diplomacy": 18
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "weihuo",
    "name": "卫青",
    "dynasty": "西汉",
    "type": "统帅",
    "rarity": "神话",
    "tags": [
      "骑兵",
      "稳健",
      "汉武"
    ],
    "trait": "大将军：主帅位高且风险低。",
    "bad": "锋芒不如奇袭型先锋。",
    "risk": 10,
    "scores": {
      "ruler": 70,
      "strategy": 82,
      "chancellor": 58,
      "marshal": 98,
      "vanguard": 84,
      "inner": 14,
      "heir": 62,
      "logistics": 60,
      "diplomacy": 58
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "huoqubing",
    "name": "霍去病",
    "dynasty": "西汉",
    "type": "先锋 / 统帅",
    "rarity": "神话",
    "tags": [
      "封狼居胥",
      "奇袭",
      "少年"
    ],
    "trait": "封狼居胥：先锋位顶级，主帅位也极强。",
    "bad": "早逝：长期局略有隐患。",
    "risk": 20,
    "scores": {
      "ruler": 52,
      "strategy": 64,
      "chancellor": 28,
      "marshal": 90,
      "vanguard": 99,
      "inner": 10,
      "heir": 46,
      "logistics": 30,
      "diplomacy": 36
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "libaiyao",
    "name": "李靖",
    "dynasty": "唐",
    "type": "统帅",
    "rarity": "神话",
    "tags": [
      "唐初",
      "灭国",
      "兵法"
    ],
    "trait": "六军如神：主帅位极强，与贞观班底有羁绊。",
    "bad": "需要清晰授权，否则收益降低。",
    "risk": 14,
    "scores": {
      "ruler": 70,
      "strategy": 87,
      "chancellor": 58,
      "marshal": 99,
      "vanguard": 82,
      "inner": 14,
      "heir": 62,
      "logistics": 61,
      "diplomacy": 58
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "xuda",
    "name": "徐达",
    "dynasty": "明",
    "type": "统帅",
    "rarity": "神话",
    "tags": [
      "洪武",
      "北伐",
      "稳重"
    ],
    "trait": "万里长城：主帅位极稳，战损控制好。",
    "bad": "锋芒内敛：先锋爆发不如常遇春。",
    "risk": 12,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 72,
      "marshal": 96,
      "vanguard": 78,
      "inner": 14,
      "heir": 68,
      "logistics": 68,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "changyuchun",
    "name": "常遇春",
    "dynasty": "明",
    "type": "猛将",
    "rarity": "传说",
    "tags": [
      "洪武",
      "冲阵",
      "常十万"
    ],
    "trait": "常十万：先锋位极强，攻坚收益高。",
    "bad": "杀伐过急：战损与民心风险略升。",
    "risk": 30,
    "scores": {
      "ruler": 52,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 82,
      "vanguard": 99,
      "inner": 10,
      "heir": 46,
      "logistics": 30,
      "diplomacy": 30
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "lan yu",
    "name": "蓝玉",
    "dynasty": "明",
    "type": "统帅",
    "rarity": "史诗",
    "tags": [
      "洪武",
      "捕鱼儿海",
      "骄横"
    ],
    "trait": "北元克星：对外战争收益很高。",
    "bad": "骄兵悍将：弱君主或强猜忌君主下风险很高。",
    "risk": 66,
    "scores": {
      "ruler": 44,
      "strategy": 68,
      "chancellor": 34,
      "marshal": 96,
      "vanguard": 93,
      "inner": 8,
      "heir": 25,
      "logistics": 42,
      "diplomacy": 36
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yuefei",
    "name": "岳飞",
    "dynasty": "南宋",
    "type": "统帅",
    "rarity": "神话",
    "tags": [
      "忠义",
      "北伐",
      "岳家军"
    ],
    "trait": "精忠报国：主帅位极强，军纪与民心双高。",
    "bad": "受制权臣：丞相或内廷风险高时可能被压制。",
    "risk": 10,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 72,
      "marshal": 97,
      "vanguard": 80,
      "inner": 14,
      "heir": 68,
      "logistics": 66,
      "diplomacy": 74
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "guoziyi",
    "name": "郭子仪",
    "dynasty": "唐",
    "type": "统帅",
    "rarity": "传说",
    "tags": [
      "中兴",
      "平乱",
      "寿考"
    ],
    "trait": "再造唐室：残局与叛乱事件收益极高。",
    "bad": "攻灭效率略低于灭国型战神。",
    "risk": 8,
    "scores": {
      "ruler": 74,
      "strategy": 80,
      "chancellor": 72,
      "marshal": 95,
      "vanguard": 74,
      "inner": 14,
      "heir": 68,
      "logistics": 66,
      "diplomacy": 75
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhousub",
    "name": "周瑜",
    "dynasty": "东吴",
    "type": "统帅",
    "rarity": "传说",
    "tags": [
      "赤壁",
      "水战",
      "英姿"
    ],
    "trait": "火烧赤壁：弱势抗强事件有额外收益。",
    "bad": "寿命隐忧：长期统一战微扣。",
    "risk": 18,
    "scores": {
      "ruler": 70,
      "strategy": 85,
      "chancellor": 72,
      "marshal": 94,
      "vanguard": 74,
      "inner": 14,
      "heir": 68,
      "logistics": 66,
      "diplomacy": 74
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "luxun",
    "name": "陆逊",
    "dynasty": "东吴",
    "type": "统帅 / 丞相",
    "rarity": "传说",
    "tags": [
      "夷陵",
      "稳健",
      "文武"
    ],
    "trait": "火烧连营：防守反击极强。",
    "bad": "受制宫廷：君主猜忌时收益下降。",
    "risk": 16,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 80,
      "marshal": 95,
      "vanguard": 74,
      "inner": 14,
      "heir": 68,
      "logistics": 70,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "dengai",
    "name": "邓艾",
    "dynasty": "曹魏",
    "type": "统帅",
    "rarity": "史诗",
    "tags": [
      "奇袭",
      "灭蜀",
      "险道"
    ],
    "trait": "偷渡阴平：劣势破局事件有高收益。",
    "bad": "功高受疑：弱朝局下有冤杀风险。",
    "risk": 28,
    "scores": {
      "ruler": 70,
      "strategy": 82,
      "chancellor": 58,
      "marshal": 97,
      "vanguard": 88,
      "inner": 14,
      "heir": 62,
      "logistics": 56,
      "diplomacy": 58
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "guanyu",
    "name": "关羽",
    "dynasty": "蜀汉",
    "type": "名将",
    "rarity": "传说",
    "tags": [
      "忠义",
      "威震华夏",
      "攻坚"
    ],
    "trait": "威震华夏：先锋位强，士气加成高。",
    "bad": "刚而自矜：外交低时容易树敌。",
    "risk": 34,
    "scores": {
      "ruler": 52,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 80,
      "vanguard": 97,
      "inner": 10,
      "heir": 46,
      "logistics": 30,
      "diplomacy": 22
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhangfei",
    "name": "张飞",
    "dynasty": "蜀汉",
    "type": "猛将",
    "rarity": "史诗",
    "tags": [
      "万人敌",
      "冲阵",
      "急躁"
    ],
    "trait": "万人敌：先锋位强，攻坚收益高。",
    "bad": "暴躁失控：内政与军纪风险偏高。",
    "risk": 42,
    "scores": {
      "ruler": 52,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 78,
      "vanguard": 96,
      "inner": 10,
      "heir": 46,
      "logistics": 30,
      "diplomacy": 30
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhaoyun",
    "name": "赵云",
    "dynasty": "蜀汉",
    "type": "名将",
    "rarity": "传说",
    "tags": [
      "忠勇",
      "护主",
      "稳健"
    ],
    "trait": "一身是胆：先锋高分且风险低，保护太子事件加分。",
    "bad": "独当大军上限略低于兵仙。",
    "risk": 10,
    "scores": {
      "ruler": 52,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 82,
      "vanguard": 96,
      "inner": 10,
      "heir": 56,
      "logistics": 30,
      "diplomacy": 34
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "maqao",
    "name": "马超",
    "dynasty": "蜀汉",
    "type": "猛将",
    "rarity": "史诗",
    "tags": [
      "西凉",
      "骑兵",
      "勇猛"
    ],
    "trait": "西凉铁骑：先锋与边疆战争加分。",
    "bad": "家族余波：稳定性略差。",
    "risk": 36,
    "scores": {
      "ruler": 52,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 78,
      "vanguard": 96,
      "inner": 10,
      "heir": 46,
      "logistics": 30,
      "diplomacy": 30
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "huangzhong",
    "name": "黄忠",
    "dynasty": "蜀汉",
    "type": "老将",
    "rarity": "史诗",
    "tags": [
      "老当益壮",
      "攻坚",
      "稳健"
    ],
    "trait": "老将不衰：先锋位稳定，风险低。",
    "bad": "长期统帅上限有限。",
    "risk": 12,
    "scores": {
      "ruler": 52,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 76,
      "vanguard": 93,
      "inner": 10,
      "heir": 46,
      "logistics": 30,
      "diplomacy": 30
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "qijiguang",
    "name": "戚继光",
    "dynasty": "明",
    "type": "统帅",
    "rarity": "传说",
    "tags": [
      "练兵",
      "抗倭",
      "军纪"
    ],
    "trait": "戚家军：主帅位军纪与训练极强。",
    "bad": "需要稳定财政支撑练兵。",
    "risk": 10,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 76,
      "marshal": 96,
      "vanguard": 74,
      "inner": 14,
      "heir": 68,
      "logistics": 71,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yuqian",
    "name": "于谦",
    "dynasty": "明",
    "type": "名臣",
    "rarity": "传说",
    "tags": [
      "救国",
      "守城",
      "清廉"
    ],
    "trait": "社稷之臣：危亡局可大幅降低崩盘概率。",
    "bad": "受制内廷：宫廷风险高时可能遭难。",
    "risk": 8,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 99,
      "marshal": 68,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 92,
      "diplomacy": 84
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zengguofan",
    "name": "曾国藩",
    "dynasty": "清末",
    "type": "统帅 / 名臣",
    "rarity": "传说",
    "tags": [
      "练兵",
      "后勤",
      "守成"
    ],
    "trait": "结硬寨：主帅、后勤、丞相均衡优秀。",
    "bad": "推进较慢：速攻局收益一般。",
    "risk": 18,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 80,
      "marshal": 94,
      "vanguard": 74,
      "inner": 14,
      "heir": 68,
      "logistics": 74,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zuozongtang",
    "name": "左宗棠",
    "dynasty": "清末",
    "type": "统帅 / 名臣",
    "rarity": "传说",
    "tags": [
      "西征",
      "边疆",
      "后勤"
    ],
    "trait": "抬棺西征：边疆与后勤事件强力加分。",
    "bad": "性格刚烈：同朝强臣冲突略升。",
    "risk": 18,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 72,
      "marshal": 95,
      "vanguard": 74,
      "inner": 14,
      "heir": 68,
      "logistics": 74,
      "diplomacy": 73
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "lihongzhang",
    "name": "李鸿章",
    "dynasty": "清末",
    "type": "外交 / 名臣",
    "rarity": "史诗",
    "tags": [
      "外交",
      "洋务",
      "争议"
    ],
    "trait": "艰难议和：弱势局可降低割地赔款类损失。",
    "bad": "背锅体质：主帅低分时外交收益被迫打折。",
    "risk": 36,
    "scores": {
      "ruler": 60,
      "strategy": 82,
      "chancellor": 78,
      "marshal": 36,
      "vanguard": 14,
      "inner": 16,
      "heir": 58,
      "logistics": 61,
      "diplomacy": 100
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhangzhidong",
    "name": "张之洞",
    "dynasty": "清末",
    "type": "名臣",
    "rarity": "史诗",
    "tags": [
      "洋务",
      "教育",
      "后勤"
    ],
    "trait": "中体西用：工程、教育、后勤事件加分。",
    "bad": "改革不彻底：强敌压境时收益有限。",
    "risk": 20,
    "scores": {
      "ruler": 72,
      "strategy": 86,
      "chancellor": 97,
      "marshal": 50,
      "vanguard": 18,
      "inner": 16,
      "heir": 66,
      "logistics": 92,
      "diplomacy": 74
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "changsun",
    "name": "长孙皇后",
    "dynasty": "唐",
    "type": "皇后",
    "rarity": "传说",
    "tags": [
      "贞观",
      "贤后",
      "内廷"
    ],
    "trait": "贤后辅政：后宫位顶级，能降低君主暴政与太子风险。",
    "bad": "不适合前线职位。",
    "risk": 4,
    "scores": {
      "ruler": 62,
      "strategy": 66,
      "chancellor": 68,
      "marshal": 18,
      "vanguard": 8,
      "inner": 99,
      "heir": 80,
      "logistics": 68,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "mahuanghou",
    "name": "马皇后",
    "dynasty": "明",
    "type": "皇后",
    "rarity": "传说",
    "tags": [
      "洪武",
      "贤后",
      "安内"
    ],
    "trait": "布衣贤后：朱元璋同朝时显著降低酷烈风险。",
    "bad": "政治扩张性不强。",
    "risk": 4,
    "scores": {
      "ruler": 62,
      "strategy": 66,
      "chancellor": 68,
      "marshal": 18,
      "vanguard": 8,
      "inner": 99,
      "heir": 76,
      "logistics": 72,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yinlihua",
    "name": "阴丽华",
    "dynasty": "东汉",
    "type": "皇后",
    "rarity": "史诗",
    "tags": [
      "贤后",
      "东汉",
      "稳定"
    ],
    "trait": "柔和安内：继承与后宫稳定提升。",
    "bad": "外部事务收益有限。",
    "risk": 6,
    "scores": {
      "ruler": 62,
      "strategy": 66,
      "chancellor": 68,
      "marshal": 18,
      "vanguard": 8,
      "inner": 97,
      "heir": 82,
      "logistics": 68,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "lvhou",
    "name": "吕雉",
    "dynasty": "西汉",
    "type": "皇后 / 太后",
    "rarity": "传说",
    "tags": [
      "强权",
      "内廷",
      "高风险"
    ],
    "trait": "吕后称制：内廷位极强，弱主局可强行维持国家。",
    "bad": "诸吕之乱：太子弱或君主弱时高概率宫廷危机。",
    "risk": 70,
    "scores": {
      "ruler": 85,
      "strategy": 86,
      "chancellor": 82,
      "marshal": 38,
      "vanguard": 10,
      "inner": 100,
      "heir": 78,
      "logistics": 70,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "wuzetian",
    "name": "武则天",
    "dynasty": "唐",
    "type": "皇后 / 皇帝",
    "rarity": "神话",
    "tags": [
      "女主",
      "权谋",
      "治国"
    ],
    "trait": "则天临朝：内廷、君主、丞相均强，可重塑朝局。",
    "bad": "夺嫡改制：太子与宗室风险极高。",
    "risk": 72,
    "scores": {
      "ruler": 92,
      "strategy": 90,
      "chancellor": 88,
      "marshal": 38,
      "vanguard": 10,
      "inner": 100,
      "heir": 78,
      "logistics": 70,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "xiaotaihou",
    "name": "萧太后",
    "dynasty": "辽",
    "type": "太后",
    "rarity": "传说",
    "tags": [
      "摄政",
      "外交",
      "军政"
    ],
    "trait": "承天摄政：内廷、外交、君主代理能力强。",
    "bad": "幼主局强，强君主局会有权力冲突。",
    "risk": 32,
    "scores": {
      "ruler": 74,
      "strategy": 78,
      "chancellor": 78,
      "marshal": 38,
      "vanguard": 10,
      "inner": 98,
      "heir": 82,
      "logistics": 72,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "doutaihou",
    "name": "窦太后",
    "dynasty": "西汉",
    "type": "太后",
    "rarity": "史诗",
    "tags": [
      "太后",
      "黄老",
      "稳定"
    ],
    "trait": "黄老守成：休养生息事件加分。",
    "bad": "压制新政：改革家同朝时冲突略升。",
    "risk": 26,
    "scores": {
      "ruler": 74,
      "strategy": 78,
      "chancellor": 78,
      "marshal": 30,
      "vanguard": 10,
      "inner": 98,
      "heir": 82,
      "logistics": 76,
      "diplomacy": 76
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "cixi",
    "name": "慈禧",
    "dynasty": "清末",
    "type": "太后",
    "rarity": "风险",
    "tags": [
      "内廷",
      "权力",
      "高风险"
    ],
    "trait": "强势控局：内廷位短期分很高。",
    "bad": "误国风险：外交、改革、太子结构都可能恶化。",
    "risk": 86,
    "scores": {
      "ruler": 82,
      "strategy": 86,
      "chancellor": 76,
      "marshal": 38,
      "vanguard": 10,
      "inner": 100,
      "heir": 78,
      "logistics": 70,
      "diplomacy": 74
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhaogao",
    "name": "赵高",
    "dynasty": "秦",
    "type": "宦官",
    "rarity": "风险",
    "tags": [
      "内廷",
      "乱政",
      "亡国"
    ],
    "trait": "指鹿为马：内廷控制极强。",
    "bad": "亡秦之祸：弱君主或弱太子时可直接拖垮结局。",
    "risk": 96,
    "scores": {
      "ruler": 18,
      "strategy": 62,
      "chancellor": 32,
      "marshal": 8,
      "vanguard": 4,
      "inner": 94,
      "heir": 8,
      "logistics": 26,
      "diplomacy": 36
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "weizhongxian",
    "name": "魏忠贤",
    "dynasty": "明",
    "type": "宦官",
    "rarity": "风险",
    "tags": [
      "阉党",
      "内廷",
      "党争"
    ],
    "trait": "九千岁：内廷位短期控局强。",
    "bad": "党争爆炸：丞相、外交、民心大幅受损。",
    "risk": 90,
    "scores": {
      "ruler": 18,
      "strategy": 56,
      "chancellor": 28,
      "marshal": 8,
      "vanguard": 4,
      "inner": 94,
      "heir": 8,
      "logistics": 26,
      "diplomacy": 32
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "caoliu",
    "name": "曹丕",
    "dynasty": "曹魏",
    "type": "皇帝 / 太子",
    "rarity": "史诗",
    "tags": [
      "继承",
      "文治",
      "篡汉"
    ],
    "trait": "魏文建制：太子与君主位尚可，制度转型加分。",
    "bad": "刻薄疑忌：兄弟与功臣冲突。",
    "risk": 34,
    "scores": {
      "ruler": 86,
      "strategy": 68,
      "chancellor": 73,
      "marshal": 42,
      "vanguard": 24,
      "inner": 18,
      "heir": 96,
      "logistics": 62,
      "diplomacy": 62
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liubiao",
    "name": "刘表",
    "dynasty": "东汉",
    "type": "宗室",
    "rarity": "稀有",
    "tags": [
      "守成",
      "荆州",
      "名望"
    ],
    "trait": "坐镇一方：割据守成局有收益。",
    "bad": "进取不足：统一局上限较低。",
    "risk": 24,
    "scores": {
      "ruler": 68,
      "strategy": 62,
      "chancellor": 58,
      "marshal": 20,
      "vanguard": 8,
      "inner": 12,
      "heir": 54,
      "logistics": 51,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhubiao",
    "name": "朱标",
    "dynasty": "明",
    "type": "太子",
    "rarity": "传说",
    "tags": [
      "储君",
      "仁厚",
      "稳定"
    ],
    "trait": "国本稳固：太子位顶级，显著提升二代国祚。",
    "bad": "早逝阴影：随机事件有极小继承扰动。",
    "risk": 8,
    "scores": {
      "ruler": 88,
      "strategy": 68,
      "chancellor": 74,
      "marshal": 42,
      "vanguard": 24,
      "inner": 18,
      "heir": 98,
      "logistics": 62,
      "diplomacy": 62
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liuchengqian",
    "name": "李承乾",
    "dynasty": "唐",
    "type": "太子",
    "rarity": "风险",
    "tags": [
      "储位",
      "失德",
      "风险"
    ],
    "trait": "早期聪敏：太子位并非完全废卡。",
    "bad": "储位崩坏：后期叛逆风险高。",
    "risk": 62,
    "scores": {
      "ruler": 70,
      "strategy": 68,
      "chancellor": 68,
      "marshal": 42,
      "vanguard": 24,
      "inner": 18,
      "heir": 72,
      "logistics": 62,
      "diplomacy": 62
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "fusu",
    "name": "扶苏",
    "dynasty": "秦",
    "type": "公子",
    "rarity": "史诗",
    "tags": [
      "仁厚",
      "秦",
      "继承"
    ],
    "trait": "仁德储君：可缓和强法度阵容的民怨。",
    "bad": "刚直受害：内廷风险高时容易出局。",
    "risk": 16,
    "scores": {
      "ruler": 84,
      "strategy": 68,
      "chancellor": 68,
      "marshal": 42,
      "vanguard": 24,
      "inner": 18,
      "heir": 98,
      "logistics": 62,
      "diplomacy": 66
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liujv",
    "name": "刘据",
    "dynasty": "西汉",
    "type": "太子",
    "rarity": "史诗",
    "tags": [
      "戾太子",
      "继承",
      "悲剧"
    ],
    "trait": "仁厚储君：太子位中上，能承接盛世。",
    "bad": "巫蛊阴影：内廷风险高时继承危机上升。",
    "risk": 26,
    "scores": {
      "ruler": 82,
      "strategy": 68,
      "chancellor": 68,
      "marshal": 42,
      "vanguard": 24,
      "inner": 18,
      "heir": 93,
      "logistics": 62,
      "diplomacy": 62
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yinying",
    "name": "胤礽",
    "dynasty": "清",
    "type": "太子",
    "rarity": "风险",
    "tags": [
      "储位",
      "废立",
      "风险"
    ],
    "trait": "早期储君：若君主极强，前期能提供继承加成。",
    "bad": "两立两废：内廷与君主冲突时风险高。",
    "risk": 58,
    "scores": {
      "ruler": 78,
      "strategy": 68,
      "chancellor": 68,
      "marshal": 42,
      "vanguard": 24,
      "inner": 18,
      "heir": 82,
      "logistics": 62,
      "diplomacy": 66
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liuyan",
    "name": "刘晏",
    "dynasty": "唐",
    "type": "财政名臣",
    "rarity": "传说",
    "tags": [
      "财政",
      "漕运",
      "理财"
    ],
    "trait": "理财救国：后勤位顶级，能修复财政危机。",
    "bad": "战场能力较弱。",
    "risk": 8,
    "scores": {
      "ruler": 66,
      "strategy": 74,
      "chancellor": 92,
      "marshal": 46,
      "vanguard": 14,
      "inner": 14,
      "heir": 62,
      "logistics": 100,
      "diplomacy": 68
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "sanghongyang",
    "name": "桑弘羊",
    "dynasty": "西汉",
    "type": "财政官",
    "rarity": "史诗",
    "tags": [
      "盐铁",
      "财政",
      "汉武"
    ],
    "trait": "盐铁专卖：战争财政续航增强。",
    "bad": "民怨争议：仁政阵容会有轻微冲突。",
    "risk": 30,
    "scores": {
      "ruler": 66,
      "strategy": 74,
      "chancellor": 90,
      "marshal": 46,
      "vanguard": 14,
      "inner": 14,
      "heir": 62,
      "logistics": 100,
      "diplomacy": 68
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liyan",
    "name": "李严",
    "dynasty": "蜀汉",
    "type": "后勤官",
    "rarity": "风险",
    "tags": [
      "粮草",
      "失信",
      "蜀汉"
    ],
    "trait": "督粮：后勤位有一定基础。",
    "bad": "误军：关键战争可能触发粮草惩罚。",
    "risk": 58,
    "scores": {
      "ruler": 66,
      "strategy": 74,
      "chancellor": 76,
      "marshal": 46,
      "vanguard": 14,
      "inner": 14,
      "heir": 62,
      "logistics": 80,
      "diplomacy": 68
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "xuheng",
    "name": "许衡",
    "dynasty": "元",
    "type": "名臣",
    "rarity": "稀有",
    "tags": [
      "制度",
      "教育",
      "元"
    ],
    "trait": "文教立制：制度与教育事件加分。",
    "bad": "军事收益弱。",
    "risk": 12,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 96,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 88,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "tuotu",
    "name": "脱脱",
    "dynasty": "元",
    "type": "丞相",
    "rarity": "史诗",
    "tags": [
      "改革",
      "修史",
      "治河"
    ],
    "trait": "治河修政：工程与内政事件有收益。",
    "bad": "末世难挽：若君主低分，收益打折。",
    "risk": 28,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 97,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 93,
      "diplomacy": 80
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "shiwei",
    "name": "史可法",
    "dynasty": "明末",
    "type": "名臣",
    "rarity": "史诗",
    "tags": [
      "忠烈",
      "守城",
      "南明"
    ],
    "trait": "死守社稷：亡国局可降低崩盘速度。",
    "bad": "主动统一能力有限。",
    "risk": 16,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 96,
      "marshal": 66,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 88,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yuanchonghuan",
    "name": "袁崇焕",
    "dynasty": "明末",
    "type": "统帅",
    "rarity": "史诗",
    "tags": [
      "辽东",
      "防御",
      "争议"
    ],
    "trait": "辽东坚壁：防守与边疆事件加分。",
    "bad": "君臣猜忌：强猜忌君主下风险极高。",
    "risk": 38,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 72,
      "marshal": 94,
      "vanguard": 74,
      "inner": 14,
      "heir": 68,
      "logistics": 66,
      "diplomacy": 72
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "shidakai",
    "name": "石达开",
    "dynasty": "清末",
    "type": "名将",
    "rarity": "史诗",
    "tags": [
      "翼王",
      "远征",
      "风险"
    ],
    "trait": "翼王用兵：主帅与先锋都有高收益。",
    "bad": "孤军远征：后勤不足时风险暴增。",
    "risk": 46,
    "scores": {
      "ruler": 70,
      "strategy": 82,
      "chancellor": 58,
      "marshal": 96,
      "vanguard": 88,
      "inner": 14,
      "heir": 62,
      "logistics": 58,
      "diplomacy": 60
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "chen sheng",
    "name": "陈胜",
    "dynasty": "秦末",
    "type": "草莽",
    "rarity": "稀有",
    "tags": [
      "起义",
      "开局",
      "民变"
    ],
    "trait": "王侯将相：低分乱世开局有动员加成。",
    "bad": "根基浅：治理和后期稳定较弱。",
    "risk": 48,
    "scores": {
      "ruler": 60,
      "strategy": 45,
      "chancellor": 28,
      "marshal": 55,
      "vanguard": 81,
      "inner": 10,
      "heir": 42,
      "logistics": 28,
      "diplomacy": 28
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "wuguang",
    "name": "吴广",
    "dynasty": "秦末",
    "type": "草莽",
    "rarity": "普通",
    "tags": [
      "起义",
      "先锋",
      "草莽"
    ],
    "trait": "揭竿而起：前期士气加分。",
    "bad": "后续治理能力不足。",
    "risk": 44,
    "scores": {
      "ruler": 53,
      "strategy": 45,
      "chancellor": 28,
      "marshal": 55,
      "vanguard": 79,
      "inner": 10,
      "heir": 42,
      "logistics": 28,
      "diplomacy": 28
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "huangchao",
    "name": "黄巢",
    "dynasty": "唐末",
    "type": "起义军领袖",
    "rarity": "风险",
    "tags": [
      "起义",
      "破坏",
      "高风险"
    ],
    "trait": "冲击旧制：弱朝局下破局力高。",
    "bad": "杀伐破坏：民心、后勤、外交均受重创。",
    "risk": 82,
    "scores": {
      "ruler": 56,
      "strategy": 45,
      "chancellor": 28,
      "marshal": 67,
      "vanguard": 87,
      "inner": 10,
      "heir": 42,
      "logistics": 20,
      "diplomacy": 28
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "lizicheng",
    "name": "李自成",
    "dynasty": "明末",
    "type": "起义军领袖",
    "rarity": "风险",
    "tags": [
      "起义",
      "大顺",
      "失控"
    ],
    "trait": "闯王入京：乱世开局扩张快。",
    "bad": "守成不足：入主后稳定和外交风险高。",
    "risk": 74,
    "scores": {
      "ruler": 62,
      "strategy": 45,
      "chancellor": 24,
      "marshal": 65,
      "vanguard": 83,
      "inner": 10,
      "heir": 42,
      "logistics": 28,
      "diplomacy": 28
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhangxianzhong",
    "name": "张献忠",
    "dynasty": "明末",
    "type": "起义军领袖",
    "rarity": "风险",
    "tags": [
      "起义",
      "暴烈",
      "高风险"
    ],
    "trait": "乱世冲击：先锋与破坏力强。",
    "bad": "暴虐：极大提高亡国与民变风险。",
    "risk": 94,
    "scores": {
      "ruler": 40,
      "strategy": 45,
      "chancellor": 28,
      "marshal": 63,
      "vanguard": 87,
      "inner": 10,
      "heir": 42,
      "logistics": 28,
      "diplomacy": 16
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "songci",
    "name": "宋慈",
    "dynasty": "南宋",
    "type": "法医学家",
    "rarity": "稀有",
    "tags": [
      "断案",
      "法度",
      "技术"
    ],
    "trait": "洗冤集录：司法清明事件加分。",
    "bad": "不适合军政核心。",
    "risk": 8,
    "scores": {
      "ruler": 50,
      "strategy": 62,
      "chancellor": 68,
      "marshal": 20,
      "vanguard": 8,
      "inner": 12,
      "heir": 54,
      "logistics": 49,
      "diplomacy": 64
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "shensuo",
    "name": "沈括",
    "dynasty": "北宋",
    "type": "科学家 / 官员",
    "rarity": "史诗",
    "tags": [
      "科技",
      "工程",
      "博学"
    ],
    "trait": "梦溪笔谈：工程与科技事件加分。",
    "bad": "政治斗争适应一般。",
    "risk": 12,
    "scores": {
      "ruler": 50,
      "strategy": 67,
      "chancellor": 66,
      "marshal": 20,
      "vanguard": 8,
      "inner": 12,
      "heir": 54,
      "logistics": 59,
      "diplomacy": 62
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "banshao",
    "name": "班超",
    "dynasty": "东汉",
    "type": "外交 / 名将",
    "rarity": "传说",
    "tags": [
      "西域",
      "外交",
      "定远"
    ],
    "trait": "投笔从戎：外交、主帅、边疆三项兼具。",
    "bad": "需要边疆舞台才能最大化。",
    "risk": 12,
    "scores": {
      "ruler": 60,
      "strategy": 82,
      "chancellor": 72,
      "marshal": 50,
      "vanguard": 24,
      "inner": 16,
      "heir": 58,
      "logistics": 54,
      "diplomacy": 99
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhangqian",
    "name": "张骞",
    "dynasty": "西汉",
    "type": "使者",
    "rarity": "史诗",
    "tags": [
      "西域",
      "开路",
      "外交"
    ],
    "trait": "凿空西域：外交位强，贸易国运加分。",
    "bad": "军政统帅能力不足。",
    "risk": 8,
    "scores": {
      "ruler": 60,
      "strategy": 82,
      "chancellor": 72,
      "marshal": 36,
      "vanguard": 14,
      "inner": 16,
      "heir": 58,
      "logistics": 58,
      "diplomacy": 100
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "xue rengui",
    "name": "薛仁贵",
    "dynasty": "唐",
    "type": "猛将",
    "rarity": "史诗",
    "tags": [
      "白袍",
      "冲阵",
      "边疆"
    ],
    "trait": "三箭定天山：先锋与边疆战争加分。",
    "bad": "战略上限低于顶级统帅。",
    "risk": 18,
    "scores": {
      "ruler": 52,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 80,
      "vanguard": 97,
      "inner": 10,
      "heir": 46,
      "logistics": 30,
      "diplomacy": 30
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "lisunxiao",
    "name": "李存孝",
    "dynasty": "唐末",
    "type": "猛将",
    "rarity": "史诗",
    "tags": [
      "无双",
      "冲阵",
      "高风险"
    ],
    "trait": "将不过李：先锋位爆发极强。",
    "bad": "难以节制：弱主帅或弱君主下风险高。",
    "risk": 52,
    "scores": {
      "ruler": 52,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 76,
      "vanguard": 98,
      "inner": 10,
      "heir": 46,
      "logistics": 30,
      "diplomacy": 30
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yangye",
    "name": "杨业",
    "dynasty": "北宋",
    "type": "名将",
    "rarity": "史诗",
    "tags": [
      "忠烈",
      "边防",
      "抗辽"
    ],
    "trait": "杨无敌：边防与先锋战加分。",
    "bad": "孤军风险：外交和主帅体系弱时容易折损。",
    "risk": 16,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 72,
      "marshal": 95,
      "vanguard": 84,
      "inner": 14,
      "heir": 68,
      "logistics": 66,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "diqing",
    "name": "狄青",
    "dynasty": "北宋",
    "type": "名将",
    "rarity": "史诗",
    "tags": [
      "边将",
      "军功",
      "稳健"
    ],
    "trait": "面涅将军：主帅与先锋均衡。",
    "bad": "受文臣压制：丞相冲突略升。",
    "risk": 22,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 72,
      "marshal": 94,
      "vanguard": 82,
      "inner": 14,
      "heir": 68,
      "logistics": 66,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "hanqi",
    "name": "韩琦",
    "dynasty": "北宋",
    "type": "名相",
    "rarity": "史诗",
    "tags": [
      "宰辅",
      "西北",
      "稳定"
    ],
    "trait": "三朝宰辅：守成与协调能力强。",
    "bad": "军事进取一般。",
    "risk": 14,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 97,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 91,
      "diplomacy": 83
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "sima guang",
    "name": "司马光",
    "dynasty": "北宋",
    "type": "名臣",
    "rarity": "史诗",
    "tags": [
      "史学",
      "保守",
      "宰辅"
    ],
    "trait": "资治通鉴：稳定与制度复盘事件加分。",
    "bad": "改革家同朝时党争风险上升。",
    "risk": 22,
    "scores": {
      "ruler": 74,
      "strategy": 85,
      "chancellor": 96,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 88,
      "diplomacy": 80
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "kouzhun",
    "name": "寇准",
    "dynasty": "北宋",
    "type": "名相",
    "rarity": "史诗",
    "tags": [
      "澶渊",
      "主战",
      "决断"
    ],
    "trait": "澶渊定策：强敌压境时外交与决断加分。",
    "bad": "性格刚硬，党争略升。",
    "risk": 22,
    "scores": {
      "ruler": 74,
      "strategy": 85,
      "chancellor": 97,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 88,
      "diplomacy": 85
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yelu chucai",
    "name": "耶律楚材",
    "dynasty": "元",
    "type": "名臣",
    "rarity": "传说",
    "tags": [
      "治国",
      "财政",
      "安民"
    ],
    "trait": "以儒治国：征服后稳定和财政收益极强。",
    "bad": "依赖强主授权。",
    "risk": 12,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 100,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 96,
      "diplomacy": 84
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "kublai",
    "name": "忽必烈",
    "dynasty": "元",
    "type": "皇帝",
    "rarity": "传说",
    "tags": [
      "大元",
      "统一",
      "制度"
    ],
    "trait": "混一南北：主帅外交俱佳时统一收益高。",
    "bad": "财政消耗：后勤低时扩张反噬。",
    "risk": 34,
    "scores": {
      "ruler": 95,
      "strategy": 88,
      "chancellor": 80,
      "marshal": 86,
      "vanguard": 72,
      "inner": 22,
      "heir": 78,
      "logistics": 72,
      "diplomacy": 87
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "tie mu",
    "name": "铁木真",
    "dynasty": "蒙古",
    "type": "君主 / 统帅",
    "rarity": "神话",
    "tags": [
      "草原",
      "征服",
      "统帅"
    ],
    "trait": "草原天骄：主帅与君主位都极强，征服收益爆炸。",
    "bad": "制度转型：丞相和后勤不足时国祚不稳。",
    "risk": 42,
    "scores": {
      "ruler": 98,
      "strategy": 84,
      "chancellor": 72,
      "marshal": 96,
      "vanguard": 80,
      "inner": 20,
      "heir": 84,
      "logistics": 70,
      "diplomacy": 86
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "tuolei",
    "name": "拖雷",
    "dynasty": "蒙古",
    "type": "统帅",
    "rarity": "史诗",
    "tags": [
      "蒙古",
      "主帅",
      "西征"
    ],
    "trait": "西征铁骑：战争事件收益高。",
    "bad": "制度治理弱。",
    "risk": 24,
    "scores": {
      "ruler": 70,
      "strategy": 82,
      "chancellor": 58,
      "marshal": 97,
      "vanguard": 88,
      "inner": 14,
      "heir": 62,
      "logistics": 58,
      "diplomacy": 58
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "muqali",
    "name": "木华黎",
    "dynasty": "蒙古",
    "type": "统帅",
    "rarity": "传说",
    "tags": [
      "蒙古",
      "经略",
      "统帅"
    ],
    "trait": "经略中原：征服与治理衔接较好。",
    "bad": "需要强后勤配合。",
    "risk": 18,
    "scores": {
      "ruler": 70,
      "strategy": 82,
      "chancellor": 62,
      "marshal": 98,
      "vanguard": 82,
      "inner": 14,
      "heir": 62,
      "logistics": 61,
      "diplomacy": 58
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "liaohua",
    "name": "廖化",
    "dynasty": "蜀汉",
    "type": "将领",
    "rarity": "普通",
    "tags": [
      "老将",
      "稳定",
      "蜀汉"
    ],
    "trait": "无功无过：可稳定填位。",
    "bad": "上限有限。",
    "risk": 14,
    "scores": {
      "ruler": 70,
      "strategy": 80,
      "chancellor": 72,
      "marshal": 80,
      "vanguard": 69,
      "inner": 14,
      "heir": 68,
      "logistics": 66,
      "diplomacy": 70
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "haorui",
    "name": "海瑞",
    "dynasty": "明",
    "type": "清官",
    "rarity": "史诗",
    "tags": [
      "清廉",
      "刚直",
      "吏治"
    ],
    "trait": "海青天：腐败风险下降。",
    "bad": "过于刚直：强权君主与权臣同朝冲突上升。",
    "risk": 22,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 98,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 91,
      "diplomacy": 78
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhugejin",
    "name": "诸葛瑾",
    "dynasty": "东吴",
    "type": "外交名臣",
    "rarity": "稀有",
    "tags": [
      "外交",
      "稳重",
      "吴"
    ],
    "trait": "温厚通使：外交稳定性提高。",
    "bad": "破局能力不如顶级纵横家。",
    "risk": 8,
    "scores": {
      "ruler": 60,
      "strategy": 82,
      "chancellor": 75,
      "marshal": 36,
      "vanguard": 14,
      "inner": 16,
      "heir": 58,
      "logistics": 54,
      "diplomacy": 97
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "lvmeng",
    "name": "吕蒙",
    "dynasty": "东吴",
    "type": "统帅",
    "rarity": "史诗",
    "tags": [
      "奇袭",
      "学习",
      "吴"
    ],
    "trait": "士别三日：低起点成长事件加分。",
    "bad": "背刺争议：盟友外交风险上升。",
    "risk": 30,
    "scores": {
      "ruler": 70,
      "strategy": 85,
      "chancellor": 58,
      "marshal": 97,
      "vanguard": 86,
      "inner": 14,
      "heir": 62,
      "logistics": 58,
      "diplomacy": 53
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "taishici",
    "name": "太史慈",
    "dynasty": "东吴",
    "type": "猛将",
    "rarity": "史诗",
    "tags": [
      "江东",
      "勇烈",
      "先锋"
    ],
    "trait": "信义勇烈：先锋稳定且风险较低。",
    "bad": "统帅上限一般。",
    "risk": 16,
    "scores": {
      "ruler": 52,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 70,
      "vanguard": 97,
      "inner": 10,
      "heir": 46,
      "logistics": 30,
      "diplomacy": 33
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "ganning",
    "name": "甘宁",
    "dynasty": "东吴",
    "type": "猛将",
    "rarity": "史诗",
    "tags": [
      "锦帆",
      "奇袭",
      "先锋"
    ],
    "trait": "百骑劫营：奇袭事件加分。",
    "bad": "旧习难驯：纪律风险略升。",
    "risk": 28,
    "scores": {
      "ruler": 52,
      "strategy": 52,
      "chancellor": 28,
      "marshal": 75,
      "vanguard": 98,
      "inner": 10,
      "heir": 46,
      "logistics": 30,
      "diplomacy": 30
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "xunyu",
    "name": "荀彧",
    "dynasty": "东汉",
    "type": "谋臣 / 名相",
    "rarity": "传说",
    "tags": [
      "王佐",
      "战略",
      "内政"
    ],
    "trait": "王佐之才：丞相和谋士位均强。",
    "bad": "名分执念：篡位型君主会触发冲突。",
    "risk": 16,
    "scores": {
      "ruler": 74,
      "strategy": 90,
      "chancellor": 99,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 88,
      "diplomacy": 84
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "guojia",
    "name": "郭嘉",
    "dynasty": "东汉",
    "type": "谋士",
    "rarity": "传说",
    "tags": [
      "奇谋",
      "曹魏",
      "早逝"
    ],
    "trait": "鬼才：战争破局和奇谋事件收益高。",
    "bad": "早逝：长期执政收益受限。",
    "risk": 18,
    "scores": {
      "ruler": 62,
      "strategy": 98,
      "chancellor": 76,
      "marshal": 55,
      "vanguard": 22,
      "inner": 18,
      "heir": 62,
      "logistics": 65,
      "diplomacy": 88
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "jiaxu",
    "name": "贾诩",
    "dynasty": "东汉",
    "type": "谋士",
    "rarity": "传说",
    "tags": [
      "毒士",
      "自保",
      "奇策"
    ],
    "trait": "乱世毒策：逆风破局极强。",
    "bad": "道德成本：民心与信任略降。",
    "risk": 34,
    "scores": {
      "ruler": 62,
      "strategy": 98,
      "chancellor": 76,
      "marshal": 55,
      "vanguard": 22,
      "inner": 18,
      "heir": 62,
      "logistics": 65,
      "diplomacy": 90
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "xunyou",
    "name": "荀攸",
    "dynasty": "东汉",
    "type": "谋士",
    "rarity": "史诗",
    "tags": [
      "军谋",
      "曹魏",
      "稳健"
    ],
    "trait": "十二奇策：谋士位稳定高收益。",
    "bad": "个人存在感较低，羁绊少。",
    "risk": 12,
    "scores": {
      "ruler": 62,
      "strategy": 97,
      "chancellor": 76,
      "marshal": 55,
      "vanguard": 22,
      "inner": 18,
      "heir": 62,
      "logistics": 65,
      "diplomacy": 86
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "lubuwei",
    "name": "吕不韦",
    "dynasty": "秦",
    "type": "权臣 / 商人",
    "rarity": "史诗",
    "tags": [
      "商贾",
      "权臣",
      "相邦"
    ],
    "trait": "奇货可居：外交、后勤、丞相皆可用。",
    "bad": "权臣阴影：君主弱时风险高。",
    "risk": 54,
    "scores": {
      "ruler": 72,
      "strategy": 82,
      "chancellor": 91,
      "marshal": 68,
      "vanguard": 42,
      "inner": 42,
      "heir": 46,
      "logistics": 76,
      "diplomacy": 76
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "fanli",
    "name": "范蠡",
    "dynasty": "春秋",
    "type": "谋士 / 商圣",
    "rarity": "传说",
    "tags": [
      "越国",
      "商业",
      "退隐"
    ],
    "trait": "陶朱公：谋士、外交、后勤均优。",
    "bad": "功成即退：长期朝堂稳定收益有限。",
    "risk": 8,
    "scores": {
      "ruler": 62,
      "strategy": 97,
      "chancellor": 76,
      "marshal": 55,
      "vanguard": 22,
      "inner": 18,
      "heir": 62,
      "logistics": 77,
      "diplomacy": 92
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "wen zhong",
    "name": "文种",
    "dynasty": "春秋",
    "type": "谋士",
    "rarity": "史诗",
    "tags": [
      "越国",
      "复仇",
      "谋略"
    ],
    "trait": "卧薪尝胆：弱国复兴局加分。",
    "bad": "兔死狗烹：强猜忌君主同朝风险高。",
    "risk": 24,
    "scores": {
      "ruler": 62,
      "strategy": 97,
      "chancellor": 80,
      "marshal": 55,
      "vanguard": 22,
      "inner": 18,
      "heir": 62,
      "logistics": 65,
      "diplomacy": 86
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "goujian",
    "name": "勾践",
    "dynasty": "春秋",
    "type": "君主",
    "rarity": "传说",
    "tags": [
      "复仇",
      "隐忍",
      "越王"
    ],
    "trait": "卧薪尝胆：前期低分时可积蓄反杀。",
    "bad": "薄情猜忌：功臣风险上升。",
    "risk": 38,
    "scores": {
      "ruler": 94,
      "strategy": 91,
      "chancellor": 76,
      "marshal": 86,
      "vanguard": 72,
      "inner": 22,
      "heir": 78,
      "logistics": 72,
      "diplomacy": 86
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "helv",
    "name": "阖闾",
    "dynasty": "春秋",
    "type": "君主",
    "rarity": "史诗",
    "tags": [
      "吴王",
      "争霸",
      "用兵"
    ],
    "trait": "吴越争霸：主帅高时战争收益增强。",
    "bad": "继承与后期稳定一般。",
    "risk": 24,
    "scores": {
      "ruler": 92,
      "strategy": 88,
      "chancellor": 76,
      "marshal": 90,
      "vanguard": 72,
      "inner": 22,
      "heir": 78,
      "logistics": 72,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "fuchai",
    "name": "夫差",
    "dynasty": "春秋",
    "type": "君主",
    "rarity": "风险",
    "tags": [
      "吴王",
      "争霸",
      "失国"
    ],
    "trait": "前期强势：先锋主帅高时短期扩张快。",
    "bad": "骄矜误国：外交与谋士低时崩盘。",
    "risk": 68,
    "scores": {
      "ruler": 54,
      "strategy": 65,
      "chancellor": 42,
      "marshal": 81,
      "vanguard": 58,
      "inner": 18,
      "heir": 36,
      "logistics": 35,
      "diplomacy": 32
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "sunwu",
    "name": "孙武",
    "dynasty": "春秋",
    "type": "兵家",
    "rarity": "神话",
    "tags": [
      "兵法",
      "战略",
      "军纪"
    ],
    "trait": "兵圣：主帅、谋士位均顶级。",
    "bad": "需要明君采纳，否则理论收益打折。",
    "risk": 8,
    "scores": {
      "ruler": 70,
      "strategy": 94,
      "chancellor": 58,
      "marshal": 98,
      "vanguard": 82,
      "inner": 14,
      "heir": 62,
      "logistics": 62,
      "diplomacy": 58
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "wuxu",
    "name": "伍子胥",
    "dynasty": "春秋",
    "type": "名臣 / 谋士",
    "rarity": "传说",
    "tags": [
      "复仇",
      "吴国",
      "谏臣"
    ],
    "trait": "掘楚破郢：战略与外交强。",
    "bad": "刚烈复仇：君主不纳谏时冲突高。",
    "risk": 32,
    "scores": {
      "ruler": 62,
      "strategy": 99,
      "chancellor": 80,
      "marshal": 55,
      "vanguard": 22,
      "inner": 18,
      "heir": 62,
      "logistics": 65,
      "diplomacy": 90
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "yiyin",
    "name": "伊尹",
    "dynasty": "商",
    "type": "名相",
    "rarity": "传说",
    "tags": [
      "辅政",
      "开国",
      "贤相"
    ],
    "trait": "商初贤相：君主弱时可稳定朝局。",
    "bad": "远古适配：后世制度局略需调整。",
    "risk": 10,
    "scores": {
      "ruler": 74,
      "strategy": 85,
      "chancellor": 98,
      "marshal": 58,
      "vanguard": 22,
      "inner": 18,
      "heir": 70,
      "logistics": 92,
      "diplomacy": 80
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "jiangziya",
    "name": "姜尚",
    "dynasty": "西周",
    "type": "谋士 / 统帅",
    "rarity": "神话",
    "tags": [
      "周初",
      "谋略",
      "统帅"
    ],
    "trait": "太公望：谋士、外交、主帅三项皆强。",
    "bad": "神话滤镜：标准局仅按历史功业折算。",
    "risk": 10,
    "scores": {
      "ruler": 68,
      "strategy": 98,
      "chancellor": 76,
      "marshal": 73,
      "vanguard": 22,
      "inner": 18,
      "heir": 62,
      "logistics": 65,
      "diplomacy": 92
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "zhougongdan",
    "name": "周公旦",
    "dynasty": "西周",
    "type": "摄政 / 名相",
    "rarity": "神话",
    "tags": [
      "礼制",
      "辅政",
      "安定"
    ],
    "trait": "制礼作乐：丞相、太子、内廷稳定大幅提高。",
    "bad": "不适合速攻型战争职位。",
    "risk": 6,
    "scores": {
      "ruler": 74,
      "strategy": 82,
      "chancellor": 99,
      "marshal": 58,
      "vanguard": 22,
      "inner": 38,
      "heir": 80,
      "logistics": 88,
      "diplomacy": 86
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "shaokang",
    "name": "少康",
    "dynasty": "夏",
    "type": "中兴君主",
    "rarity": "史诗",
    "tags": [
      "中兴",
      "复国",
      "远古"
    ],
    "trait": "少康中兴：亡国边缘局有复国加成。",
    "bad": "远古史料有限：评分波动较大。",
    "risk": 18,
    "scores": {
      "ruler": 94,
      "strategy": 86,
      "chancellor": 76,
      "marshal": 86,
      "vanguard": 70,
      "inner": 20,
      "heir": 84,
      "logistics": 70,
      "diplomacy": 82
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "jiesi",
    "name": "夏桀",
    "dynasty": "夏",
    "type": "亡国君主",
    "rarity": "风险",
    "tags": [
      "亡国",
      "暴虐",
      "远古"
    ],
    "trait": "短期威压：暴力统治可暂时压制叛乱。",
    "bad": "亡国暴君：民变和灭国风险极高。",
    "risk": 92,
    "scores": {
      "ruler": 26,
      "strategy": 22,
      "chancellor": 18,
      "marshal": 28,
      "vanguard": 12,
      "inner": 38,
      "heir": 18,
      "logistics": 15,
      "diplomacy": 20
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "shangzhou",
    "name": "帝辛",
    "dynasty": "商",
    "type": "亡国君主",
    "rarity": "风险",
    "tags": [
      "亡国",
      "暴虐",
      "争议"
    ],
    "trait": "武力不弱：主帅与先锋有一定分数。",
    "bad": "离心亡国：后勤、内廷、外交崩坏风险高。",
    "risk": 88,
    "scores": {
      "ruler": 60,
      "strategy": 65,
      "chancellor": 42,
      "marshal": 85,
      "vanguard": 68,
      "inner": 18,
      "heir": 36,
      "logistics": 35,
      "diplomacy": 30
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "baosi",
    "name": "褒姒",
    "dynasty": "西周",
    "type": "后妃",
    "rarity": "风险",
    "tags": [
      "烽火",
      "后宫",
      "风险"
    ],
    "trait": "倾城：内廷位有特殊影响。",
    "bad": "烽火戏诸侯：外交与边防风险极高。",
    "risk": 80,
    "scores": {
      "ruler": 62,
      "strategy": 66,
      "chancellor": 68,
      "marshal": 18,
      "vanguard": 8,
      "inner": 78,
      "heir": 66,
      "logistics": 68,
      "diplomacy": 52
    },
    "sourceTier": "核心校准"
  },
  {
    "id": "daji",
    "name": "妲己",
    "dynasty": "商",
    "type": "后妃",
    "rarity": "风险",
    "tags": [
      "亡国",
      "后宫",
      "传说"
    ],
    "trait": "魅惑宫廷：内廷控制力存在。",
    "bad": "亡国叙事：高概率触发暴政与内乱惩罚。",
    "risk": 90,
    "scores": {
      "ruler": 62,
      "strategy": 66,
      "chancellor": 56,
      "marshal": 18,
      "vanguard": 8,
      "inner": 82,
      "heir": 76,
      "logistics": 68,
      "diplomacy": 55
    },
    "sourceTier": "核心校准"
  }
];


  /*
   * 真实人物扩展池
   * 说明：下面不再随机拼姓名。每一张扩展卡的姓名都来自真实历史人物；
   * 但为了维持前端原型的可玩性，扩展人物的特性和九职分数仍按“身份模板”批量生成。
   * 后续若要做严肃校勘版，可继续把高频人物移入 CURATED_PEOPLE 逐条精修。
   */
  const HISTORICAL_TRAITS = {
    开国帝王: ["创业定鼎：君主位收益很高，搭配强主帅时统一速度提升。", "创业代价：强行扩张时，后勤不足会放大民变风险。"],
    盛世明君: ["守成开治：君主、储位和外交位表现稳定。", "守成有界：遇到极端乱世局时，攻坚爆发略逊。"],
    雄主: ["雄才大略：君主、谋士、主帅多线适配。", "威权过重：内廷或储位薄弱时，晚局风险上升。"],
    昏君: ["反面教材：若放在非核心位，可作为高风险挑战牌。", "失政误国：君主或储位会严重拖累国运。"],
    暴君: ["强压一时：短期战争和集权事件有爆发。", "苛急失民：后勤与民心不足时崩盘极快。"],
    名相: ["经邦济世：丞相位稳定提高文治与制度收益。", "身系朝局：若君主过弱，权责过重会引发党争。"],
    改革家: ["变法图强：丞相与谋士位可提升制度上限。", "法令骤行：风险事件中更容易激化旧势力反扑。"],
    谋士: ["运筹帷幄：谋士位能显著提升战略事件收益。", "倚赖执行：主帅或君主不足时，奇策效果打折。"],
    纵横家: ["折冲樽俎：外交位可缓解多线压力。", "利害多变：联盟破裂时风险反噬更明显。"],
    统帅: ["统兵制胜：主帅位大幅提升战争结算。", "兵权在握：弱君主搭配时兵权风险上升。"],
    猛将: ["陷阵先登：先锋位攻坚收益极高。", "刚猛难驭：文职与外交位置收益较低。"],
    儒将: ["文武兼资：主帅、谋士和外交位较均衡。", "持重有余：极端速攻局爆发略低。"],
    后勤: ["转输有方：后勤位可稳定支撑远征和民生。", "前线短板：主帅与先锋位置不宜强用。"],
    外交: ["持节四方：外交位能降低外患与联盟风险。", "兵事不足：战场职位上限有限。"],
    贤后: ["母仪内助：内廷位能提升继承和宫廷稳定。", "外朝有限：对军政核心位置帮助较少。"],
    太后: ["临朝定局：弱主局可暂时稳住朝政。", "权重难返：强臣并立时内廷冲突上升。"],
    权后: ["内廷掌局：内廷位强势，能短期压制宫廷风险。", "牝鸡司晨：储位和外朝矛盾可能扩大。"],
    宦官: ["宫禁耳目：内廷控制力强，短期可压制暗流。", "阉党乱政：君主或太子弱时风险极高。"],
    太子: ["国本可期：储位表现稳定，能降低继承风险。", "羽翼未丰：独当一面时上限有限。"],
    权臣: ["强臣控局：丞相、谋士、主帅位有短期收益。", "权臣压主：弱君主搭配时可能反客为主。"],
    叛将: ["乱世骁悍：主帅和先锋位战斗力可观。", "反复难制：后期极易触发兵变或割据。"],
    草莽: ["揭竿聚众：乱世开局有爆发。", "制度不足：统一后治理与继承压力较大。"],
    名士: ["清望文教：外交、谋士和文治事件略有收益。", "不耐繁剧：后勤和军职位置收益不足。"]
  };
  const HISTORICAL_RISK = {
    开国帝王: 24, 盛世明君: 14, 雄主: 24, 昏君: 70, 暴君: 62,
    名相: 18, 改革家: 28, 谋士: 18, 纵横家: 20, 统帅: 26, 猛将: 34, 儒将: 22,
    后勤: 16, 外交: 16, 贤后: 14, 太后: 34, 权后: 46, 宦官: 72,
    太子: 22, 权臣: 58, 叛将: 76, 草莽: 42, 名士: 12
  };
  function histId(name, dynasty) {
    return `hist_${hash(`${dynasty}-${name}`).toString(36)}`;
  }
  function R(name, dynasty, type, rarity, template, tags = [], adjust = {}, risk = null) {
    const text = HISTORICAL_TRAITS[template] || HISTORICAL_TRAITS.名士;
    return {
      id: histId(name, dynasty),
      name,
      dynasty,
      type,
      rarity,
      tags,
      trait: text[0],
      bad: text[1],
      risk: clamp(risk ?? HISTORICAL_RISK[template] ?? 20),
      scores: score(template, adjust),
      sourceTier: "史实扩展"
    };
  }
  function G(dynasty, type, rarity, template, tags, names, adjust = {}, risk = null) {
    return names.trim().split(/[、，,\s]+/).filter(Boolean).map(name => R(name, dynasty, type, rarity, template, tags, adjust, risk));
  }

  const REAL_EXTENSION_PEOPLE = [
    ...G("夏商周", "上古君主", "史诗", "雄主", ["上古", "王朝"], "禹 启 太康 仲康 相 少康 孔甲"),
    ...G("商", "殷商君臣", "史诗", "名相", ["殷商", "辅政"], "仲虺 伊陟 傅说 甘盘 比干 箕子 微子启 胶鬲"),
    ...G("商", "殷商君主", "传说", "雄主", ["殷商", "王朝"], "成汤 太甲 盘庚 武丁 祖乙 祖辛 祖丁 祖甲 帝乙 武庚"),
    ...G("西周", "周室君臣", "传说", "名相", ["西周", "礼制"], "召公奭 伯禽 毕公高 君陈 尹吉甫 仲山甫 南仲 史佚 祭公谋父"),
    ...G("西周", "周室君主", "史诗", "盛世明君", ["西周", "礼制"], "周成王 周康王 周昭王 周穆王 周共王 周懿王 周孝王 周夷王 周厉王 周宣王 周幽王"),

    ...G("春秋", "诸侯霸主", "传说", "雄主", ["春秋", "争霸"], "齐桓公 晋文公 秦穆公 楚庄王 宋襄公 郑庄公 吴王阖闾 吴王夫差 越王勾践 晋襄公 晋悼公 楚灵王 楚昭王 齐景公"),
    ...G("春秋", "名相贤臣", "传说", "名相", ["春秋", "辅政"], "管仲 鲍叔牙 介子推 狐偃 赵衰 先轸 百里奚 蹇叔 由余 子产 晏婴 华元 伍奢 申包胥 伯嚭 孙叔敖 令尹子文 士会 范宣子 栾书 羊舌肸"),
    ...G("春秋", "兵家武将", "史诗", "统帅", ["春秋", "军事"], "司马穰苴 养由基 夫概 先且居 赵盾 赵鞅 智瑶 专诸 要离 庆忌"),
    ...G("战国", "变法名臣", "传说", "改革家", ["战国", "变法"], "李悝 吴起 商鞅 申不害 邹忌 西门豹 尸佼 乐羊 公仲朋 赵成 公孙龙 慎到 韩非 李斯"),
    ...G("战国", "纵横谋臣", "史诗", "纵横家", ["战国", "合纵", "连横"], "苏秦 张仪 公孙衍 陈轸 张仪 犀首 甘茂 范雎 蔡泽 顿弱 鲁仲连 毛遂 虞卿 唐雎"),
    ...G("战国", "诸侯君主", "史诗", "雄主", ["战国", "诸侯"], "魏文侯 魏武侯 魏惠王 齐威王 齐宣王 燕昭王 赵武灵王 秦孝公 秦惠文王 秦昭襄王 楚威王 楚怀王 韩昭侯 赵惠文王"),
    ...G("战国", "名将统帅", "传说", "统帅", ["战国", "名将"], "白起 王翦 廉颇 李牧 赵奢 乐毅 田单 司马错 蒙骜 蒙武 王贲 庞涓 孙膑 田忌 匡章 樗里疾 魏冉 剧辛 骑劫"),
    ...G("战国", "公子游侠", "史诗", "外交", ["战国", "四公子"], "魏无忌 赵胜 黄歇 田文 荆轲 高渐离 豫让 聂政 侯嬴 朱亥"),

    ...G("秦", "秦朝君臣", "史诗", "名相", ["秦", "法度"], "子婴 扶苏 蒙毅 冯去疾 冯劫 章邯 王离 李由 赵高 胡亥"),
    ...G("秦末楚汉", "起义诸侯", "史诗", "草莽", ["秦末", "起义"], "陈胜 吴广 项梁 项伯 田荣 田横 田儋 魏豹 韩王信 臧荼 司马欣 董翳 章平"),
    ...G("秦末楚汉", "西楚群雄", "传说", "统帅", ["秦末", "楚汉"], "项羽 范增 龙且 钟离昧 季布 英布 彭越 曹咎 周殷"),
    ...G("西汉", "汉初功臣", "传说", "名相", ["西汉", "开国"], "曹参 陈平 周勃 灌婴 樊哙 夏侯婴 郦食其 陆贾 叔孙通 周昌 申屠嘉 傅宽 靳歙 郦商 卢绾 纪信"),
    ...G("西汉", "文景武宣名臣", "史诗", "名相", ["西汉", "文治"], "贾谊 晁错 袁盎 周亚夫 窦婴 田蚡 主父偃 汲黯 公孙弘 桑弘羊 张汤 杜周 赵禹 儿宽 卜式 霍光 金日磾 上官桀 丙吉 于定国 萧望之 魏相 丙吉 韦贤 韦玄成 匡衡 贡禹"),
    ...G("西汉", "开边将领", "传说", "统帅", ["西汉", "开边"], "卫青 霍去病 李广 程不识 李息 公孙贺 公孙敖 路博德 赵破奴 赵充国 冯奉世 陈汤 甘延寿 李陵 苏建"),
    ...G("西汉", "使节学者", "史诗", "外交", ["西汉", "使节"], "张骞 苏武 常惠 傅介子 解忧公主 冯嫽 陆贾 司马迁 司马相如 东方朔 刘向 刘歆 扬雄"),
    ...G("新莽", "新朝人物", "风险", "权臣", ["新莽", "改制"], "王莽 王邑 王寻 刘歆 甄丰 王舜 甄邯"),
    ...G("东汉", "光武云台", "传说", "统帅", ["东汉", "中兴"], "邓禹 吴汉 贾复 耿弇 寇恂 岑彭 冯异 祭遵 景丹 盖延 铫期 耿纯 臧宫 马武 刘隆 马成 王梁 陈俊 杜茂 傅俊 坚镡 王霸 任光 李忠 万脩 邳彤 刘植"),
    ...G("东汉", "东汉名臣", "史诗", "名相", ["东汉", "士族"], "宋弘 伏湛 侯霸 卓茂 桓谭 班彪 班固 班超 班昭 窦固 窦宪 马援 梁冀 陈蕃 窦武 李膺 杨震 胡广 黄琬 卢植 蔡邕 蔡琰 郑玄 许慎 张衡 王充"),
    ...G("东汉", "东汉后妃", "史诗", "贤后", ["东汉", "内廷"], "阴丽华 郭圣通 明德马皇后 邓绥 梁妠 窦妙 何皇后"),
    ...G("东汉末", "群雄诸侯", "史诗", "雄主", ["东汉末", "割据"], "董卓 王允 袁绍 袁术 公孙瓒 陶谦 刘表 刘璋 张鲁 马腾 韩遂 刘焉 吕布 张燕 孔融 何进 皇甫嵩 朱儁"),

    ...G("三国", "魏国宗室将领", "传说", "统帅", ["三国", "魏"], "曹丕 曹叡 曹仁 曹洪 曹纯 曹真 曹休 曹爽 夏侯惇 夏侯渊 夏侯尚 夏侯霸 张辽 乐进 于禁 徐晃 张郃 典韦 许褚 李典 臧霸 文聘 满宠 郭淮 陈泰 王基 毌丘俭 诸葛诞 邓艾 钟会"),
    ...G("三国", "魏国谋臣", "史诗", "谋士", ["三国", "魏"], "程昱 刘晔 蒋济 董昭 华歆 王朗 陈群 司马朗 杨修 许攸 娄圭 贾逵 辛毗 辛评 刘放 孙资 钟繇 王粲 嵇康 山涛"),
    ...G("三国", "司马氏人物", "风险", "权臣", ["三国", "晋魏"], "司马懿 司马师 司马昭 司马炎 贾充 钟会 邓艾 王凌 何晏 邓飏 丁谧"),
    ...G("三国", "蜀汉君臣", "传说", "名相", ["三国", "蜀"], "诸葛亮 庞统 法正 马良 蒋琬 费祎 董允 黄权 李严 刘巴 杨仪 邓芝 谯周 许靖 秦宓 费诗"),
    ...G("三国", "蜀汉将领", "传说", "统帅", ["三国", "蜀"], "关羽 张飞 赵云 马超 黄忠 魏延 姜维 王平 霍峻 陈到 吴懿 张嶷 廖化 马岱 关平 关兴 张苞 马谡 李恢 句扶"),
    ...G("三国", "吴国君臣", "传说", "名相", ["三国", "吴"], "孙策 周瑜 鲁肃 吕蒙 陆逊 陆抗 顾雍 张昭 张纮 诸葛瑾 步骘 虞翻 陆绩 诸葛恪 孙峻 孙綝 孙皓 孙登 孙和"),
    ...G("三国", "吴国将领", "史诗", "统帅", ["三国", "吴"], "太史慈 甘宁 周泰 黄盖 程普 韩当 丁奉 徐盛 朱然 朱桓 凌统 潘璋 蒋钦 董袭 贺齐 吕岱 全琮 留赞"),

    ...G("西晋", "晋朝君臣", "史诗", "名相", ["西晋", "门阀"], "羊祜 杜预 王濬 贾充 裴秀 荀勖 张华 卫瓘 何曾 山涛 王戎 裴頠 陆机 陆云 左思 刘琨 祖逖"),
    ...G("西晋", "八王乱政", "风险", "权臣", ["西晋", "内乱"], "司马衷 贾南风 司马亮 司马玮 司马伦 司马冏 司马颖 司马颙 司马乂 司马越 张方"),
    ...G("东晋", "江左门阀", "传说", "名相", ["东晋", "江左"], "王导 谢安 谢玄 桓温 桓玄 庾亮 庾翼 温峤 陶侃 郗鉴 王敦 周顗 殷浩 刘牢之 何无忌 刘毅 刘穆之"),
    ...G("东晋", "文化名士", "史诗", "名士", ["东晋", "文教"], "王羲之 王献之 顾恺之 陶渊明 谢灵运 孙恩 葛洪 支遁 郭璞 干宝"),
    ...G("十六国", "北方君主", "史诗", "雄主", ["十六国", "胡汉"], "刘渊 石勒 石虎 苻坚 姚苌 姚兴 慕容皝 慕容垂 慕容恪 赫连勃勃 吕光 李暠 沮渠蒙逊 张轨 张寔"),
    ...G("十六国", "十六国名臣", "传说", "名相", ["十六国", "辅政"], "王猛 苻融 崔浩 索綝 游子远 张宾 申钟"),
    ...G("南朝", "宋齐梁陈君臣", "传说", "雄主", ["南朝", "江南"], "刘裕 刘义隆 檀道济 萧道成 萧衍 萧统 陈霸先 陈蒨 陈顼 沈约 范云 王僧辩 侯景 陈庆之 裴子野 徐陵 江总"),
    ...G("北朝", "北魏君臣", "传说", "雄主", ["北朝", "北魏"], "拓跋珪 拓跋焘 拓跋宏 冯太后 崔浩 寇谦之 长孙嵩 尔朱荣 贺拔岳 高欢 高澄 高洋 宇文泰 宇文护 宇文邕 独孤信 杨忠 韦孝宽 斛律光 高长恭"),

    ...G("隋", "隋朝君臣", "传说", "名相", ["隋", "统一"], "杨素 高颎 苏威 贺若弼 韩擒虎 史万岁 宇文述 宇文化及 裴矩 虞世基 萧皇后 独孤伽罗 杨勇 杨玄感 来护儿 麦铁杖"),
    ...G("唐", "唐初君臣", "神话", "名相", ["唐", "贞观"], "李渊 李建成 李元吉 长孙无忌 房玄龄 杜如晦 魏征 李靖 李勣 秦琼 尉迟敬德 程知节 侯君集 高士廉 萧瑀 岑文本 褚遂良 马周 戴胄 温彦博"),
    ...G("唐", "盛唐将相", "传说", "统帅", ["唐", "盛唐"], "苏定方 薛仁贵 裴行俭 郭孝恪 黑齿常之 王玄策 张仁愿 王忠嗣 高仙芝 封常清 哥舒翰 安思顺 李光弼 郭子仪 仆固怀恩 李晟 马燧 浑瑊"),
    ...G("唐", "武周开元名臣", "传说", "名相", ["唐", "开元"], "武则天 狄仁杰 张柬之 姚崇 宋璟 张说 张九龄 李泌 陆贽 裴度 李德裕 牛僧孺 李绛 武元衡 元载 杨炎 刘晏 第五琦"),
    ...G("唐", "中晚唐人物", "史诗", "权臣", ["唐", "藩镇"], "李林甫 杨国忠 高力士 安禄山 史思明 颜杲卿 张巡 许远 南霁云 李愬 李希烈 朱泚 田承嗣 王建 黄巢 朱温 李克用 李存勖"),
    ...G("唐", "唐代后妃公主", "史诗", "贤后", ["唐", "内廷"], "长孙皇后 太平公主 上官婉儿 韦后 杨贵妃 武惠妃 郭贵妃"),
    ...G("唐", "唐代文教", "史诗", "名士", ["唐", "文教"], "韩愈 柳宗元 李白 杜甫 王维 白居易 刘禹锡 元稹 李商隐 杜牧 颜真卿 柳公权 吴道子 张旭 怀素 孙思邈 一行 鉴真 玄奘"),

    ...G("五代十国", "五代君主", "史诗", "雄主", ["五代", "乱世"], "朱温 李存勖 李嗣源 石敬瑭 刘知远 郭威 柴荣 李煜 钱镠 王审知 孟知祥 刘龑 马殷 高季兴"),
    ...G("五代十国", "五代将相", "史诗", "统帅", ["五代", "藩镇"], "敬翔 赵岩 郭崇韬 李克用 李嗣源 周德威 符存审 史弘肇 王峻 冯道 赵匡胤 赵普"),
    ...G("北宋", "宋初君臣", "传说", "名相", ["北宋", "文治"], "赵光义 赵恒 赵祯 赵曙 赵顼 赵煦 赵佶 赵桓 赵普 吕端 寇准 王旦 丁谓 范仲淹 富弼 韩琦 欧阳修 包拯 文彦博 司马光 王安石 吕惠卿 曾布 蔡京 章惇"),
    ...G("北宋", "宋代武臣", "史诗", "统帅", ["北宋", "边防"], "曹彬 潘美 杨业 杨延昭 狄青 种世衡 种师道 折德扆 王韶 童贯"),
    ...G("北宋", "宋代文教科技", "史诗", "名士", ["北宋", "文教"], "苏轼 苏辙 曾巩 黄庭坚 秦观 米芾 李清照 沈括 毕昇 周敦颐 程颢 程颐 张载 邵雍"),
    ...G("南宋", "南宋君臣", "传说", "名相", ["南宋", "江南"], "赵构 李纲 宗泽 岳飞 韩世忠 张俊 刘光世 吴玠 吴璘 虞允文 赵昚 赵惇 赵扩 赵昀 史弥远 贾似道 文天祥 陆秀夫 张世杰"),
    ...G("南宋", "南宋文臣名士", "史诗", "名士", ["南宋", "理学"], "朱熹 陆九渊 叶适 陈亮 辛弃疾 陆游 范成大 杨万里 姜夔 洪适 马远 夏圭"),
    ...G("辽", "契丹君臣", "传说", "雄主", ["辽", "契丹"], "耶律阿保机 耶律德光 耶律贤 耶律隆绪 萧绰 耶律休哥 耶律斜轸 韩德让 耶律大石"),
    ...G("西夏", "西夏君臣", "史诗", "雄主", ["西夏", "党项"], "李元昊 李继迁 李德明 野利仁荣 没藏讹庞 梁太后 仁多保忠 嵬名令公"),
    ...G("金", "金朝君臣", "传说", "统帅", ["金", "女真"], "完颜阿骨打 完颜吴乞买 完颜宗望 完颜宗弼 完颜亮 完颜雍 完颜璟 完颜守绪 完颜陈和尚 徒单镒 张浩 纥石烈志宁"),
    ...G("元", "蒙古元朝君臣", "传说", "统帅", ["元", "蒙古"], "铁木真 窝阔台 拖雷 蒙哥 忽必烈 术赤 察合台 速不台 哲别 木华黎 伯颜 阿术 阿里海牙 史天泽 张弘范 阿合马 桑哥 脱脱"),
    ...G("元", "元代文臣学者", "史诗", "名相", ["元", "行省"], "耶律楚材 刘秉忠 郭守敬 赵孟頫 关汉卿 马致远 张养浩 许衡 廉希宪 郝经 王恽 姚枢 虞集 黄公望 倪瓒 王冕"),

    ...G("明", "明初君臣", "传说", "名相", ["明", "洪武"], "朱棣 朱高炽 朱瞻基 刘伯温 李善长 徐达 常遇春 汤和 蓝玉 傅友德 胡惟庸 宋濂 方孝孺 姚广孝 解缙 杨士奇 杨荣 杨溥 蹇义 夏原吉"),
    ...G("明", "明代帝王", "史诗", "雄主", ["明", "帝王"], "朱祁镇 朱祁钰 朱见深 朱祐樘 朱厚照 朱厚熜 朱载垕 朱翊钧 朱常洛 朱由校 朱由检"),
    ...G("明", "明代名臣", "传说", "名相", ["明", "文治"], "于谦 王守仁 张居正 海瑞 徐阶 高拱 杨廷和 杨慎 李东阳 刘健 谢迁 丘濬 顾炎武 黄宗羲 王夫之"),
    ...G("明", "明代武臣", "传说", "统帅", ["明", "边防"], "戚继光 俞大猷 李成梁 袁崇焕 熊廷弼 孙承宗 卢象升 孙传庭 史可法 郑成功 郑芝龙 秦良玉 毛文龙 洪承畴 祖大寿 祖大乐 李定国"),
    ...G("明", "明末民变", "风险", "草莽", ["明末", "民变"], "李自成 张献忠 高迎祥 罗汝才 刘宗敏 李岩 牛金星 宋献策 张可望 孙可望 艾能奇"),
    ...G("明", "明代内廷", "风险", "宦官", ["明", "内廷"], "王振 汪直 刘瑾 魏忠贤 冯保 张永 田尔耕 许显纯"),
    ...G("明", "明代文教科技", "史诗", "名士", ["明", "文教"], "徐霞客 宋应星 徐光启 李时珍 汤显祖 冯梦龙 施耐庵 罗贯中 吴承恩 唐寅 文徵明 董其昌 祝允明 李贽 袁宏道"),

    ...G("清", "清初君臣", "传说", "雄主", ["清", "入关"], "努尔哈赤 皇太极 福临 多尔衮 豪格 阿济格 多铎 鳌拜 索尼 遏必隆 苏克萨哈 明珠 索额图 于成龙 施琅 姚启圣 靳辅"),
    ...G("清", "清代帝王", "传说", "盛世明君", ["清", "帝王"], "旻宁 奕詝 载淳 载湉 溥仪"),
    ...G("清", "康雍乾臣僚", "传说", "名相", ["清", "盛世"], "年羹尧 隆科多 张廷玉 陈廷敬 纪昀 刘墉 和珅 福康安 阿桂 兆惠 傅恒 鄂尔泰 田文镜 李卫 刘统勋 尹继善"),
    ...G("清", "清代内廷后妃", "史诗", "太后", ["清", "内廷"], "孝庄太后 慈安太后 慈禧太后 孝贤皇后 继皇后 孝圣宪皇后"),
    ...G("清末", "晚清名臣", "传说", "名相", ["清末", "洋务"], "林则徐 龚自珍 魏源 曾国藩 左宗棠 李鸿章 张之洞 沈葆桢 刘铭传 丁日昌 郭嵩焘 薛福成 曾纪泽 恭亲王奕訢 翁同龢 荣禄"),
    ...G("清末", "晚清将领", "史诗", "统帅", ["清末", "海防"], "丁汝昌 邓世昌 冯子材 聂士成 叶志超 左宝贵 刘永福 关天培 陈化成 僧格林沁 多隆阿 鲍超 彭玉麟"),

  ];

  const people = [];
  const usedIds = new Set();
  const usedNames = new Set();
  function add(person) {
    if (!person || !person.id || !person.name || usedIds.has(person.id) || usedNames.has(person.name)) return;
    usedIds.add(person.id);
    usedNames.add(person.name);
    people.push(person);
  }

  for (const p of CUSTOM_PEOPLE) add(p);
  for (const p of CURATED_PEOPLE) add(p);
  for (const p of REAL_EXTENSION_PEOPLE) add(p);

  // 近现代敏感人物屏蔽：按用户要求，清理孙中山等近现代政治/军政人物。
  // 处理方式：不进入抽卡池，也不参与羁绊结算。
  const SENSITIVE_MODERN_NAMES = new Set(`孙中山 载湉 溥仪 慈禧 慈禧太后 黄兴 宋教仁 章太炎 蔡元培 秋瑾 邹容 陈天华 袁世凯 唐绍仪 康有为 梁启超 谭嗣同 严复 张謇 盛宣怀 黎元洪 段祺瑞 冯国璋 曹锟 吴佩孚 孙传芳 张作霖 张学良 阎锡山 冯玉祥 李宗仁 白崇禧 蔡锷 唐继尧 龙云 卢汉 鲁迅 胡适 陈独秀 李大钊 梁漱溟 王国维 陈寅恪 钱穆 梅贻琦 傅斯年 闻一多 徐志摩 林徽因 梁思成 詹天佑 蒋介石 何应钦 陈诚 薛岳 张自忠 杜聿明 孙立人 戴安澜 卫立煌 傅作义 宋哲元 佟麟阁 赵登禹 郝梦龄`.split(" "));
  function isSensitiveModern(person) {
    const name = person.name || "";
    const dynasty = person.dynasty || "";
    const type = person.type || "";
    const tags = (person.tags || []).join(" ");
    if (SENSITIVE_MODERN_NAMES.has(name)) return true;
    if (dynasty === "民国") return true;
    if (dynasty === "清末" && (type.includes("维新") || type.includes("革命") || tags.includes("变革"))) return true;
    if (tags.includes("近代") || tags.includes("抗战")) return true;
    return false;
  }
  for (let i = people.length - 1; i >= 0; i--) {
    if (isSensitiveModern(people[i])) people.splice(i, 1);
  }

  // 历史人物等级校准器 V2：按“知名度 + 九项数据总和”重新分级。
  // 公式：综合分 = 九职总分 + 知名度分。
  // 风险人物仍作为单独等级保留；但不再因为整组模板而把普通史实人物全部抬高。
  const HIGH_RISK_NAMES = new Set(`杨广 刘禅 李煜 慈禧 慈禧太后 赵高 魏忠贤 胡亥 夏桀 帝辛 周幽王 褒姒 妲己 王莽 王邑 王寻 甄丰 王舜 甄邯 梁冀 董卓 何进 夫差 吴王夫差 贾充 王凌 何晏 邓飏 丁谧 司马衷 贾南风 司马伦 司马冏 司马颖 司马颙 司马越 张方 侯景 桓玄 宇文化及 杨国忠 李林甫 安禄山 史思明 朱泚 李希烈 黄巢 朱温 石敬瑭 赵佶 赵桓 蔡京 童贯 贾似道 孙皓 李自成 张献忠 高迎祥 罗汝才 刘宗敏 牛金星 宋献策 张可望 孙可望 艾能奇 王振 汪直 刘瑾 冯保 田尔耕 许显纯 和珅 阿合马 桑哥`.split(" "));

  const FAME_SCORE = new Map();
  function fame(names, value) {
    names.trim().split(/[、，,\s]+/).filter(Boolean).forEach(name => FAME_SCORE.set(name, value));
  }
  fame(`嬴政 刘邦 李世民 朱元璋 曹操 诸葛亮 韩信 项羽 岳飞 孙武 孔子 孟子 老子 铁木真 成吉思汗`, 270);
  fame(`刘秀 杨坚 赵匡胤 忽必烈 朱棣 武则天 刘备 孙权 司马懿 张良 萧何 商鞅 白起 王翦 霍去病 卫青 李靖 张居正 王安石 苏轼 李白 杜甫 司马迁 李时珍 戚继光 郑成功 关羽 张飞 赵云`, 235);
  fame(`姜尚 周公旦 管仲 吴起 范蠡 勾践 廉颇 李牧 孙膑 李斯 范增 陈平 霍光 班超 张骞 马援 周瑜 鲁肃 陆逊 邓艾 姜维 王猛 谢安 刘裕 杨素 房玄龄 杜如晦 魏征 长孙无忌 李勣 苏定方 郭子仪 李光弼 狄仁杰 姚崇 宋璟 赵普 范仲淹 欧阳修 司马光 包拯 辛弃疾 文天祥 朱熹 耶律阿保机 萧绰 完颜阿骨打 速不台 刘伯温 徐达 常遇春 于谦 王守仁 海瑞 徐光启 努尔哈赤 皇太极 多尔衮 孝庄太后 玄烨 胤禛 弘历 曾国藩 左宗棠 李鸿章 林则徐`, 200);
  fame(`成汤 武丁 齐桓公 晋文公 秦穆公 楚庄王 子产 晏婴 伍子胥 孙叔敖 魏文侯 秦孝公 秦昭襄王 乐毅 田单 魏无忌 荆轲 章邯 英布 彭越 曹参 周勃 贾谊 晁错 周亚夫 桑弘羊 苏武 赵充国 陈汤 班固 班昭 张衡 王充 郑玄 董卓 吕布 袁绍 荀彧 郭嘉 贾诩 荀攸 程昱 张辽 徐晃 张郃 典韦 许褚 庞统 法正 魏延 黄忠 马超 吕蒙 甘宁 太史慈 陆抗 羊祜 杜预 王濬 王导 谢玄 桓温 陶渊明 石勒 苻坚 慕容垂 崔浩 檀道济 萧衍 陈霸先 拓跋宏 高欢 宇文泰 韦孝宽 高长恭 独孤伽罗 高颎 贺若弼 韩擒虎 秦琼 尉迟敬德 程知节 薛仁贵 王玄策 高仙芝 哥舒翰 张巡 许远 李晟 裴度 韩愈 柳宗元 白居易 王维 李商隐 杜牧 颜真卿 柳公权 玄奘 孙思邈 柴荣 郭威 李煜 寇准 韩琦 富弼 王旦 蔡京 曹彬 杨业 杨延昭 狄青 沈括 毕昇 李清照 陆游 岳云 韩世忠 张世杰 陆秀夫 陆九渊 耶律大石 李元昊 完颜宗弼 郭守敬 关汉卿 朱高炽 朱瞻基 姚广孝 杨士奇 杨荣 杨溥 方孝孺 解缙 张居正 徐阶 高拱 戚继光 俞大猷 袁崇焕 卢象升 孙传庭 史可法 李定国 李自成 张献忠 魏忠贤 宋应星 徐霞客 汤显祖 罗贯中 吴承恩 施耐庵 唐寅 文徵明 和珅 张廷玉 纪昀 刘墉 福康安 阿桂 年羹尧`, 165);
  fame(`禹 启 少康 比干 箕子 微子启 召公奭 伯禽 毕公高 周成王 周康王 周宣王 郑庄公 宋襄公 百里奚 蹇叔 由余 鲍叔牙 介子推 狐偃 先轸 邹忌 田忌 张仪 苏秦 范雎 蔡泽 鲁仲连 毛遂 唐雎 赵胜 黄歇 田文 王离 陈胜 吴广 项梁 项伯 龙且 钟离昧 季布 叔孙通 郦食其 陆贾 东方朔 刘向 刘歆 扬雄 邓禹 吴汉 贾复 耿弇 寇恂 岑彭 冯异 窦宪 蔡邕 蔡琰 皇甫嵩 朱儁 曹仁 曹洪 曹真 曹休 满宠 郭淮 陈泰 钟会 蒋琬 费祎 董允 黄权 李严 王平 廖化 孙策 程普 黄盖 韩当 周泰 丁奉 顾雍 张昭 张纮 诸葛瑾 王羲之 王献之 祖逖 刘琨 赫连勃勃 姚苌 姚兴 冯太后 宇文邕 斛律光 李渊 李建成 李元吉 侯君集 褚遂良 马周 戴胄 裴行俭 王忠嗣 封常清 李泌 陆贽 李德裕 刘晏 杨炎 牛僧孺 高力士 安禄山 史思明 朱温 李克用 李存勖 石敬瑭 冯道 吕端 赵祯 赵顼 吕惠卿 章惇 童贯 种师道 王韶 虞允文 吴玠 吴璘 史弥远 贾似道 叶适 陈亮 杨万里 范成大 姜夔 耶律德光 耶律隆绪 韩德让 完颜亮 完颜雍 窝阔台 蒙哥 拖雷 哲别 木华黎 伯颜 张弘范 耶律楚材 刘秉忠 许衡 赵孟頫 黄公望 倪瓒 朱祁镇 朱祁钰 朱由检 李善长 蓝玉 胡惟庸 宋濂 夏原吉 杨廷和 刘健 谢迁 李东阳 顾炎武 黄宗羲 王夫之 秦良玉 熊廷弼 孙承宗 洪承畴 祖大寿 郑芝龙 王振 刘瑾 冯保 徐霞客 冯梦龙 李贽 袁宏道 施琅 于成龙 明珠 索额图 鳌拜 龚自珍 魏源 张之洞 沈葆桢 刘铭传 丁汝昌 邓世昌 冯子材 关天培 陈化成 僧格林沁`, 125);

  function textHasAny(text, words) {
    text = String(text || "");
    return words.some(w => text.includes(w));
  }
  function scoreTotal(person) {
    return Object.values(person.scores || {}).reduce((sum, n) => sum + (Number(n) || 0), 0);
  }
  function fameScore(person) {
    const explicit = FAME_SCORE.get(person.name);
    let value = explicit ?? 55;
    const type = person.type || "";
    const tags = (person.tags || []).join(" ");
    if (!explicit && person.sourceTier === "核心校准") value += 70;
    if (!explicit && textHasAny(type, ["帝王", "君主", "皇帝", "霸主", "雄主"])) value += 42;
    if (!explicit && textHasAny(type, ["名相", "名臣", "将", "帅", "统帅", "改革", "谋臣", "谋士"])) value += 32;
    if (!explicit && textHasAny(type, ["文教", "名士", "学者", "科技", "后妃", "内廷"])) value += 18;
    if (!explicit && textHasAny(tags, ["开国", "统一", "盛世", "中兴", "名将", "文治", "变法", "边防"])) value += 18;
    return Math.min(280, value);
  }
  function recalibrateRarity(person) {
    if (HIGH_RISK_NAMES.has(person.name) || (person.risk || 0) >= 74 || person.rarity === "风险") return "风险";
    const total = scoreTotal(person);
    const fame = fameScore(person);
    const composite = total + fame;
    person.powerTotal = total;
    person.fameScore = fame;
    person.rarityScore = composite;

    if ((composite >= 860 && total >= 580 && fame >= 235) || (composite >= 910 && total >= 620 && fame >= 200)) return "神话";
    if ((composite >= 805 && total >= 560 && fame >= 125) || (composite >= 760 && total >= 520 && fame >= 200)) return "传说";
    if (composite >= 700 && total >= 500) return "史诗";
    if (composite >= 585) return "稀有";
    return "普通";
  }

  for (const p of people) p.rarity = recalibrateRarity(p);

  // 推荐位置：按每个人九职数据自动计算。
  // 主推荐取最高分职位；副推荐取与最高分差距不超过 6 分的职位，最多保留两个。
  // 这样每张人物卡都带有可展示的 recommendedPosition / recommendedPositions 字段，
  // 后续补人物时只要有 scores，就会自动生成推荐位置。
  const ROLE_NAME_MAP = {
    ruler: "君主",
    strategy: "谋士",
    chancellor: "丞相",
    marshal: "主帅",
    vanguard: "先锋",
    inner: "后宫 / 内廷",
    heir: "太子",
    logistics: "后勤",
    diplomacy: "外交"
  };
  function calibrateRecommendedPositions(person) {
    const ranked = ROLE_KEYS.map(key => ({
      key,
      name: ROLE_NAME_MAP[key] || key,
      score: Number(person.scores?.[key] || 0)
    })).sort((a, b) => b.score - a.score);
    const primary = ranked[0] || { key: "ruler", name: "君主", score: 0 };
    let alternatives = ranked
      .slice(1)
      .filter(item => primary.score - item.score <= 6)
      .slice(0, 2);
    if (!alternatives.length && ranked[1]) alternatives = [ranked[1]];
    const recommended = [primary, ...alternatives];
    person.recommendedRole = primary.key;
    person.recommendedPosition = primary.name;
    person.recommendedPositions = recommended;
    person.recommendedPositionText = recommended.map(item => item.name).join(" / ");
  }
  for (const p of people) calibrateRecommendedPositions(p);

  window.PEOPLE_DATA = people;
  window.PEOPLE_META = {
    count: window.PEOPLE_DATA.length,
    curated: window.PEOPLE_DATA.filter(p => p.sourceTier === "核心校准").length,
    historicalExtension: window.PEOPLE_DATA.filter(p => p.sourceTier === "史实扩展").length,
    custom: window.PEOPLE_DATA.filter(p => p.sourceTier === "手动新增").length,
    generated: 0,
    roles: ROLE_KEYS
  };
})();
