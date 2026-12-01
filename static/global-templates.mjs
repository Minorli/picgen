export const GLOBAL_TEMPLATE_CATEGORIES = [
  { id: "all", label: "全部样板 (20)" },
  { id: "polar", label: "极地 / 邮轮" },
  { id: "east", label: "日本 / 东方四时" },
  { id: "silk", label: "丝路 / 古文明" },
  { id: "safari", label: "非洲荒野游猎" },
  { id: "europe", label: "欧洲雪山庄园" },
  { id: "island", label: "海岛顶奢酒店" },
  { id: "study", label: "名校亲子 / 澳新" },
  { id: "china-compare", label: "秘境山居 / 对比" },
]

export const TITLE_FONT_STYLES = {
  "magazine-serif": {
    label: "高定杂志切面衬线字",
    spec: "修长高挑的现代高定旅行杂志封面衬线艺术变形字，笔画兼具利落切面感与纤细连笔弧度，冰川银白或暖米白微泛淡金质感，字距舒展高级",
  },
  "eastern-calligraphy": {
    label: "东方行楷书法美术字",
    spec: "苍劲灵动的东方行楷书法笔意与宋刻刀锋结合，带有细腻宣纸飞白金石肌理与错落有致的字阶大小节奏，拒绝呆板电脑印刷体",
  },
  "tablet-mineral": {
    label: "碑刻泥金岩彩美术字",
    spec: "融合古典碑刻风骨与丝路飘带灵动笔意的定制书法衬线艺术字，泥金微泛矿物岩彩质感，主副笔画收放有度、气韵深厚",
  },
  "airy-resort": {
    label: "轻盈呼吸感度假艺术字",
    spec: "现代奢华度假杂志纤巧艺术衬线字，珍珠纯白温润光泽，笔画舒展飘逸、富有海风与自然松弛呼吸感",
  },
  "epic-carved": {
    label: "史诗宽体鎏金雕刻字",
    spec: "国家地理与探险史诗杂志封面级宽体加粗雕刻衬线艺术字，暖沙鎏金或纯白镶极细香槟金肌理，字势沉稳开阔、视觉记忆点极强",
  },
}

export const LIGHTING_MOODS = {
  "template-default": {
    label: "跟随样板黄金光影",
    spec: "",
  },
  "dawn-alpenglow": {
    label: "破晓晨雾 · 日照金山",
    spec: "光影与空气感：破晓第一缕柔和暖金晨光染亮远峰或建筑飞檐，低谷薄雾轻盈流淌，近景清冽细腻、远景通透空灵。",
  },
  "crisp-daylight": {
    label: "晴空画报 · 清澈高明度",
    spec: "光影与空气感：晴朗高明度自然日光贯通全幅，天空与水体清澈透光，草木建筑色彩干净明快，松弛通透不压暗。",
  },
  "golden-sunset": {
    label: "黄金落日 · 琥珀逆光",
    spec: "光影与空气感：黄金日落时分低角度柔和侧逆光，景物轮廓泛温暖琥珀金边，前中远景电影感空间层次分明。",
  },
  "blue-hour-glow": {
    label: "蓝调暮色 · 冷暖星火",
    spec: "光影与空气感：日落后清澈宝石蓝暮色天空初现微光星辰，与地面温暖人文灯火形成高级冷暖碰撞，暗部通透绝不死黑。",
  },
  "aerial-grandeur": {
    label: "低空航拍 · 壮阔纵深",
    spec: "光影与空气感：柔和低空航拍大纵深透视视角，展现海岸线、雪山公路或冰峡蜿蜒的几何韵律与辽阔空间震撼力。",
  },
}

function formatHighlightPair(raw = "") {
  const cleaned = String(raw || "").trim()
  if (!cleaned) {
    return ""
  }
  const parts = cleaned.split(/\s*[｜|]\s*/)
  if (parts.length >= 2) {
    const head = parts[0].trim()
    const desc = parts.slice(1).join(" · ").trim()
    return `主项“${head}”（下行配细字说明：“${desc}”，注意画面不要印出竖线符号）`
  }
  return `“${cleaned}”`
}

export const LOWER_LAYOUT_MODES = {
  "minimal-editorial": {
    label: "① 杂志无框留白（零小图遮挡）",
    shortTag: "杂志无框留白",
    render: (v) => {
      const items = [v.hl1, v.hl2, v.hl3].filter(Boolean).map(formatHighlightPair)
      return (
        `画面下半部不放置任何小照片框（100% 完整保留主视觉前景纵深与通透呼吸感），仅以局部柔和同源渐层承托，用极细金色或米白短横线优雅分隔排布 ${items.length} 组双层精炼文案（每组上方粗宋体体验名，下方细黑体说明，绝不套孤立白色大底板）：\n`
        + items.map((item) => `· ${item}`).join("\n")
      )
    },
  },
  "asymmetric-feature": {
    label: "② 左图右文不对称混排",
    shortTag: "单图+文字混排",
    render: (v) => {
      const rest = [v.hl2, v.hl3].filter(Boolean).map(formatHighlightPair)
      const rightText = rest.length
        ? `\n- 【右侧纯文字体验栏】：\n${rest.map((item) => `  · ${item}`).join("\n")}`
        : "\n- 【右侧留白区域】：不堆叠多余小图，保持主视觉通透呼吸感。"
      return (
        "画面中下部采用高定旅行杂志「左图右文不对称混排」（打破三等分排排坐的呆板对称）：左侧仅放置 1 张圆角核心特写实景图呈现第1项稀缺体验（景别与主背景错开不重复），右侧留白区域清爽分栏排布纯文字体验（粗宋标题+细黑说明）：\n"
        + `- 【左侧单张焦点特写图】：${formatHighlightPair(v.hl1)}`
        + rightText
      )
    },
  },
  "line-icon-strip": {
    label: "③ 极简细线描徽章带",
    shortTag: "极简线描图标带",
    render: (v) => {
      const items = [v.hl1, v.hl2, v.hl3].filter(Boolean).map(formatHighlightPair)
      return (
        "画面下部不堆叠照片小卡片，改用精致统一的「单色极细线描定制小图标 + 横向分栏文字卖点带」（禁用彩色 emoji 与实心色块底板，保持主画面宏大开阔）：\n"
        + items.map((item, idx) => `- 第${idx + 1}栏（配极细单色线描图标）：${item}`).join("\n")
      )
    },
  },
  "scroll-callouts": {
    label: "④ 东方书简偏侧错落排布",
    shortTag: "东方书简错落",
    render: (v) => {
      const items = [v.hl1, v.hl2, v.hl3].filter(Boolean).map(formatHighlightPair)
      return (
        `画面中下部顺应构图空隙偏一侧采用「东方书简式错落排版」（把另一侧前景建筑/自然意境完整让出来，不放照片小框），以纤细序号与细横线承托 ${items.length} 条精选体验：\n`
        + items.map((item, idx) => `${idx + 1}. ${item}`).join("\n")
      )
    },
  },
  "triptych-cards": {
    label: "⑤ 三联实景画廊小卡",
    shortTag: "三联实景小卡",
    render: (v) => {
      const items = [v.hl1, v.hl2, v.hl3].filter(Boolean).map(formatHighlightPair)
      return (
        `画面下部排布 ${items.length} 张圆角实景小图卡并列展示（适合多场景强反差线路；小图景别与主背景严格错开不重复，上图下文配低透明同源渐层）：\n`
        + items.map((item) => `- ${item}`).join("\n")
      )
    },
  },
}

function standardPosterSlots(defaults) {
  return [
    { key: "title", label: "主标题（建议4字）", hint: "美术字视觉核心", value: defaults.title },
    { key: "en", label: "英文装饰", hint: "随标题对齐", value: defaults.en },
    { key: "subtitle", label: "副标题（路线+天数团型）", hint: "端正衬线", value: defaults.subtitle, full: true },
    {
      key: "scene",
      label: "主视觉核心实景画面",
      hint: "前/中/远景真实摄影",
      value: defaults.scene,
      kind: "textarea",
      full: true,
    },
    { key: "hl1", label: "核心体验亮点 1", hint: "体验名｜一句话说明", value: defaults.hl1, full: true },
    { key: "hl2", label: "核心体验亮点 2", hint: "体验名｜一句话说明", value: defaults.hl2, full: true },
    { key: "hl3", label: "核心体验亮点 3", hint: "体验名｜一句话说明", value: defaults.hl3, full: true },
    { key: "group", label: "团型说明", hint: "带标签上屏", value: defaults.group },
    { key: "date", label: "出发日期", hint: "团期范围", value: defaults.date },
    { key: "price", label: "参考起步价（纯数字或含单位）", hint: "自动补 元/人起", value: defaults.price },
  ]
}

function normalizePriceText(rawPrice = "") {
  const cleaned = String(rawPrice || "").trim()
  if (!cleaned) {
    return ""
  }
  return /(?:元|起|\/人)/.test(cleaned) ? cleaned : `${cleaned} 元/人起`
}

function compileStandardPoster(tpl, values, options = {}) {
  const fontKey = options.fontStyle || tpl.defaultFont || "magazine-serif"
  const layoutKey = options.lowerLayout || tpl.defaultLayout || "minimal-editorial"
  const lightingKey = options.lightingMood || "template-default"
  const fontSpec = (TITLE_FONT_STYLES[fontKey] || TITLE_FONT_STYLES["magazine-serif"]).spec
  const lightingSpec = (LIGHTING_MOODS[lightingKey] || LIGHTING_MOODS["template-default"]).spec
  const lowerBlock = (LOWER_LAYOUT_MODES[layoutKey] || LOWER_LAYOUT_MODES["minimal-editorial"]).render(values)
  const priceText = normalizePriceText(values.price)

  const footerParts = [
    values.group ? `团型：${values.group}` : "",
    values.date ? `出发日期：${values.date}` : "",
    priceText ? `价格：${priceText}` : "",
  ].filter(Boolean)

  return [
    `设计一张高定旅行杂志封面感商业海报，主题为${values.subtitle}。`,
    "",
    "【主视觉画面】",
    `一张连续贯通全版的真实目的地摄影实景：${values.scene}（保留自然光影层次与真实材质细节，拒绝死黑压暗、过度HDR与塑料滤镜感）。`
      + (lightingSpec ? `${lightingSpec}` : "")
      + "画面顶部天空与底部前景自然留出充足干净的品牌留白安全区。",
    "",
    "【主标题美术字（视觉核心）】",
    `画面中上部居中设计极具艺术记忆点的定制商业美术字主标题：“${values.title}”`,
    `- 字形要求：${fontSpec}，主标题左右各留足安全边距；`
      + (values.en ? `正上方居中配细雅英文装饰“${values.en}”，` : "")
      + `正下方配端正雅致衬线副标题“—— ${values.subtitle} ——”。`,
    "",
    "【核心亮点与落款信息】",
    lowerBlock,
    footerParts.length ? `\n底部信息栏清晰并排展示（带字段标签、细竖线分栏）：\n${footerParts.join(" ｜ ")}` : "",
  ].filter(Boolean).join("\n")
}

export const GLOBAL_POSTER_TEMPLATES = [
  {
    id: "gt01-iceland-aurora",
    num: "01",
    category: "polar",
    title: "冰岛蓝冰洞与极光奇观",
    subtitle: "冰洞望极光 · 冰晶切面高定衬线字",
    regions: "冰岛环岛、瓦特纳冰川、芬兰极光玻璃屋、格陵兰冰峡湾",
    keywords: ["冰岛", "蓝冰洞", "极光", "雷克雅未克", "瓦特纳", "格陵兰", "芬兰", "拉普兰"],
    defaultSize: "1088x2240",
    defaultFont: "magazine-serif",
    defaultLayout: "triptych-cards",
    slots: standardPosterSlots({
      title: "冰火极境",
      en: "ICELAND ODYSSEY",
      subtitle: "冰岛环岛·蓝冰洞极光 9天7晚私家团",
      scene: "冰岛瓦特纳冰川晶莹深邃的天然蓝冰洞向外望去，洞外夜空翠绿与淡紫极光如绸缎轻盈流淌，远处雪原与冰川轮廓清澈通透",
      hl1: "瓦特纳蓝冰洞探秘｜专业冰川向导带领深入天然幽蓝冰穹",
      hl2: "全景极光玻璃屋连住｜躺在温暖床榻静候北极光划过雪原",
      hl3: "蓝湖硅泥私享温泉｜黑色火山熔岩原上的温暖疗愈时刻",
      group: "私家定制 · 全程四驱越野专车",
      date: "11月 - 次年3月",
      price: "39800",
    }),
  },
  {
    id: "gt02-norway-fjord",
    num: "02",
    category: "polar",
    title: "挪威罗弗敦与北极峡湾",
    subtitle: "雪峰红木渔屋 · 杂志无框留白大片",
    regions: "挪威罗弗敦群岛、特罗姆瑟观鲸、松恩/盖朗厄尔峡湾、法罗群岛",
    keywords: ["挪威", "罗弗敦", "峡湾", "特罗姆瑟", "北欧", "法罗群岛", "斯堪的纳维亚"],
    defaultSize: "1088x2240",
    defaultFont: "magazine-serif",
    defaultLayout: "minimal-editorial",
    slots: standardPosterSlots({
      title: "峡湾孤屿",
      en: "LOFOTEN FJORDS",
      subtitle: "挪威罗弗敦·特罗姆瑟追鲸极光 10天8晚私家团",
      scene: "蓝调时刻的挪威罗弗敦雷讷峡湾，前景清澈镜面海水倒映岸边暖灯点点的红色木质渔屋，中景蜿蜒海湾栈桥，远景险峻覆雪花岗岩尖峰直插澄澈暮色天空",
      hl1: "特罗姆瑟双体游艇出海追鲸｜静候虎鲸与座头鲸跃出北极海面",
      hl2: "罗弗敦海岬传统红木渔屋连住｜推窗即享雪峰峡湾绝美晨昏",
      hl3: "哈士奇雪原拉雪橇穿越｜极夜篝火木屋品尝现捕帝王蟹晚宴",
      group: "2人起订 · 北欧华人专车司导",
      date: "11月 - 次年3月",
      price: "41800",
    }),
  },
  {
    id: "gt03-antarctica-cruise",
    num: "03",
    category: "polar",
    title: "南极破冰与奢华探险邮轮",
    subtitle: "浮冰企鹅与邮轮 · 极简航海细线描带",
    regions: "南极半岛/三岛探险邮轮、北极斯瓦尔巴群岛、莱茵河/多瑙河奢华游轮",
    keywords: ["南极", "北极", "邮轮", "游轮", "破冰", "夏古号", "斯瓦尔巴", "乌斯怀亚"],
    defaultSize: "1088x2240",
    defaultFont: "epic-carved",
    defaultLayout: "line-icon-strip",
    slots: standardPosterSlots({
      title: "远征南极",
      en: "ANTARCTICA EXPEDITION",
      subtitle: "庞洛指挥官夏古号·南极半岛破冰奢享 17天15晚定制航程",
      scene: "清澈极昼晨光下的南极利马水道巨型幽蓝冰山与镜面海湾，前景浮冰上几只企鹅伫立，中景高定破冰探险邮轮稳健航行于冰峡之间，远景连绵雪峰恢弘圣洁",
      hl1: "每日冲锋艇巡游与登陆｜极地博物学家带队探访企鹅栖息地",
      hl2: "全海景私人阳台套房连住｜船上法式米其林星厨美馔与露天温水池",
      hl3: "布宜诺斯艾利斯无缝衔接｜往返包机直飞乌斯怀亚省心护航",
      group: "全包式奢华探险邮轮 · 中文领队随行",
      date: "11月 - 次年2月",
      price: "98000",
    }),
  },
  {
    id: "gt04-kyoto-autumn",
    num: "04",
    category: "east",
    title: "京都红叶古刹与庭院私汤",
    subtitle: "岚山青苔红枫 · 东方行楷书法错落排版",
    regions: "日本京都岚山、奈良古寺、箱根私汤、修善寺温泉、镰仓",
    keywords: ["京都", "红叶", "枫叶", "岚山", "关西", "奈良", "大阪", "日本秋"],
    defaultSize: "1088x2240",
    defaultFont: "eastern-calligraphy",
    defaultLayout: "scroll-callouts",
    slots: standardPosterSlots({
      title: "红叶京都",
      en: "KYOTO AUTUMN",
      subtitle: "关西岚山·私汤庭院 6天5晚私家团",
      scene: "清晨薄雾中的京都岚山古刹庭院与层林尽染的红枫，前景是青苔石阶与温润木质廊檐，中景红叶掩映日式庭院汀步与袅袅温泉水汽，晨光斜照呈琥珀金红质感",
      hl1: "琉璃光院晨间静赏 · 避开人潮独享名庭红枫漆桌倒影",
      hl2: "岚山百年料亭怀石晚宴 · 主厨时令松叶蟹与夜枫私享",
      hl3: "琵琶湖畔古汤旅馆连住 · 客房独立露天风吕直面山林秋色",
      group: "2人起订 · 1单1团专车司导",
      date: "11月10日 - 12月05日",
      price: "26800",
    }),
  },
  {
    id: "gt05-japan-sakura",
    num: "05",
    category: "east",
    title: "春日樱吹雪与富士名园",
    subtitle: "古桥樱花富士山 · 左图右文不对称混排",
    regions: "日本东京千鸟渊、富士山河口湖、京都哲学之道、吉野山、伊豆半岛",
    keywords: ["樱花", "赏樱", "富士山", "河口湖", "东京", "箱根", "伊豆", "九州"],
    defaultSize: "1088x2240",
    defaultFont: "eastern-calligraphy",
    defaultLayout: "asymmetric-feature",
    slots: standardPosterSlots({
      title: "樱舞扶桑",
      en: "SAKURA BLOSSOM",
      subtitle: "富士山河口湖·京都私密赏樱 6天5晚私家团",
      scene: "柔和晨光中的河口湖畔满开染井吉野樱花林，前景淡粉樱花枝自然垂落框景、水面飘浮几瓣落樱，中景宁静湖湾日式木栈，远景覆雪富士山轮廓优雅清晰",
      hl1: "河口湖虹夕诺雅景观房连住｜私享露台直面富士山与春樱盛景",
      hl2: "京都古寺早樱茶席私享｜抹茶和果子慢品千年庭院春意",
      hl3: "箱根山林美术馆与私汤｜全程阿尔法商务专车轻松随行",
      group: "1家1车私家定制 · 绿牌专车司导",
      date: "3月下旬 - 4月中旬",
      price: "28800",
    }),
  },
  {
    id: "gt06-hokkaido-snow",
    num: "06",
    category: "east",
    title: "北海道粉雪秘汤与冬日浪漫",
    subtitle: "雪林露天风吕 · 杂志无框留白纯净感",
    regions: "北海道二世谷、坐忘林/星野、小樽运河、洞爷湖、阿寒湖鹤雅、东北银山温泉",
    keywords: ["北海道", "二世谷", "小樽", "粉雪", "滑雪", "札幌", "洞爷湖", "银山温泉", "冬日温泉"],
    defaultSize: "1088x2240",
    defaultFont: "airy-resort",
    defaultLayout: "minimal-editorial",
    slots: standardPosterSlots({
      title: "粉雪秘汤",
      en: "HOKKAIDO WINTER",
      subtitle: "北海道二世谷·小樽雪灯与隐世私汤 6天5晚私家团",
      scene: "黄昏微蓝雪色中的北海道白桦林隐世露天风吕，前景覆满蓬松白雪的岩石汤池升起温暖袅袅水汽与柔和木灯笼暖光，中景静谧白桦雪林，远景羊蹄山雪峰清澈静美",
      hl1: "二世谷坐忘林或同级隐世私汤连住｜每间客房独享原生态森林雪见温泉",
      hl2: "二世谷粉雪私教体验｜含全套雪具礼遇与雪山景观咖啡歇息",
      hl3: "小樽运河八音盒工坊与活蟹会席｜专车暖心护航不惧风雪换乘",
      group: "2人起订 · 冬季雪胎商务专车",
      date: "12月 - 次年3月",
      price: "32800",
    }),
  },
  {
    id: "gt07-dunhuang-grotto",
    num: "07",
    category: "silk",
    title: "敦煌莫高特窟与鸣沙星空",
    subtitle: "盛唐碑刻泥金字 · 左特窟图右文字混排",
    regions: "敦煌莫高窟、鸣沙山月牙泉、榆林窟、嘉峪关、张掖丹霞、青甘环线",
    keywords: ["敦煌", "莫高窟", "鸣沙山", "月牙泉", "河西走廊", "甘肃", "青海", "张掖", "丝路"],
    defaultSize: "1088x2240",
    defaultFont: "tablet-mineral",
    defaultLayout: "asymmetric-feature",
    slots: standardPosterSlots({
      title: "大漠敦煌",
      en: "DUNHUANG ODYSSEY",
      subtitle: "河西走廊·莫高特窟 6天5晚私家团",
      scene: "黄昏蓝调时刻的鸣沙山月牙泉全景，前景柔和起伏的金色沙脊线与细微风纹，中景月牙泉映出暖金阁楼灯火，远景沙山天际线通透辽阔、初现微光星辰",
      hl1: "莫高窟特窟专场精讲｜资深文博学者带队近距离品鉴盛唐壁画",
      hl2: "鸣沙山腹地星空晚宴｜避开人潮私享大漠烛光定制晚宴",
      hl3: "东驿敦煌艺术酒店连住｜推窗即见沙海日落与静谧戈壁剧场",
      group: "2人起订 · 1单1团独立专车",
      date: "5月 - 10月",
      price: "19800",
    }),
  },
  {
    id: "gt08-xinjiang-kanas",
    num: "08",
    category: "silk",
    title: "新疆喀纳斯与伊犁山野牧歌",
    subtitle: "禾木晨雾白桦林 · 杂志无框全幅风光",
    regions: "北疆喀纳斯禾木、赛里木湖、阿勒泰、伊犁那拉提夏塔、南疆喀什帕米尔",
    keywords: ["新疆", "喀纳斯", "禾木", "赛里木湖", "阿勒泰", "伊犁", "那拉提", "喀什", "独库", "夏塔"],
    defaultSize: "1088x2240",
    defaultFont: "eastern-calligraphy",
    defaultLayout: "minimal-editorial",
    slots: standardPosterSlots({
      title: "牧歌北疆",
      en: "KANAS & ILI",
      subtitle: "北疆喀纳斯·禾木晨雾与赛里木湖 8天7晚私家团",
      scene: "破晓晨光中的新疆禾木村与喀纳斯翡翠河湾，前景木栅栏草甸与两匹骏马悠然吃草，中景图瓦人原木小屋升起轻柔炊烟与金黄白桦林，远景雪峰与晨雾如画卷展开",
      hl1: "景区内景观木屋美宿连住｜免早起排队直达神仙湾与禾木晨雾观景台",
      hl2: "赛里木湖VIP自驾环湖｜天鹅栖息岸畔私享雪山湖景野奢下午茶",
      hl3: "全程7座豪华头等舱商务车｜随车配备无人机航拍记录旅途大片",
      group: "2人起订 · 1单1团随走随停",
      date: "6月 - 10月",
      price: "16800",
    }),
  },
  {
    id: "gt09-egypt-civilization",
    num: "09",
    category: "silk",
    title: "埃及尼罗河与佩特拉古文明",
    subtitle: "神庙金色晨光 · 碑刻金石字配细线描带",
    regions: "埃及开罗卢克索阿斯旺、尼罗河奢华河轮、约旦佩特拉死海、摩洛哥、乌兹别克斯坦",
    keywords: ["埃及", "尼罗河", "金字塔", "卢克索", "阿斯旺", "约旦", "佩特拉", "摩洛哥", "迪拜", "土耳其", "中东"],
    defaultSize: "1088x2240",
    defaultFont: "tablet-mineral",
    defaultLayout: "line-icon-strip",
    slots: standardPosterSlots({
      title: "千年尼罗",
      en: "EGYPT ETERNAL",
      subtitle: "埃及金字塔·卢克索河轮与红海隐奢 10天8晚私家团",
      scene: "清晨暖金色阳光斜照下的尼罗河与卢克索古神庙巨型石柱廊，前景宁静河面一艘白色传统三角帆船轻盈滑过，中景千年浮雕石柱光影深邃，远景沙漠天际澄澈通透",
      hl1: "埃及考古学者级中文精讲｜深度解读大埃及博物馆与帝王谷秘辛",
      hl2: "五星奢华尼罗河全景河轮连住｜甲板下午茶慢赏两岸绿洲与古迹",
      hl3: "阿斯旺老瀑布传奇酒店下午茶｜红海私属沙滩度假村松弛收官",
      group: "私家定制 · 全程埃航内陆段衔接",
      date: "10月 - 次年4月",
      price: "34800",
    }),
  },
  {
    id: "gt10-tanzania-safari",
    num: "10",
    category: "safari",
    title: "东非塞伦盖蒂动物大迁徙",
    subtitle: "金色草原落日 · 三联野奢奇观画廊卡",
    regions: "坦桑尼亚塞伦盖蒂、恩戈罗恩戈罗火山口、肯尼亚马赛马拉、安波塞利",
    keywords: ["肯尼亚", "坦桑尼亚", "塞伦盖蒂", "马赛马拉", "游猎", "大迁徙", "东非", "乞力马扎罗", "非洲动物"],
    defaultSize: "1088x2240",
    defaultFont: "epic-carved",
    defaultLayout: "triptych-cards",
    slots: standardPosterSlots({
      title: "狂野东非",
      en: "SERENGETI SAFARI",
      subtitle: "坦桑尼亚·塞伦盖蒂大迁徙 9天7晚野奢私家团",
      scene: "黄金日落时分的塞伦盖蒂辽阔稀树草原，前景合欢树剪影与金黄草浪摇曳，中景象群与长颈鹿从容漫步，远景乞力马扎罗雪峰与晚霞天空通透壮丽",
      hl1: "马拉河天国之渡守候｜私人改装陆巡敞篷顶近距离追踪迁徙兽群",
      hl2: "草原清晨热气球飞行｜降落后享合欢树下香槟定制丛林早餐",
      hl3: "四季野奢帐篷酒店连住｜私人露台直面动物饮水塘自然奇观",
      group: "私家越野专车 · 含内陆轻型飞机接驳",
      date: "7月 - 10月（迁徙季）",
      price: "56800",
    }),
  },
  {
    id: "gt11-namibia-dunes",
    num: "11",
    category: "safari",
    title: "纳米比亚红沙漠与倒沙入海",
    subtitle: "S型红沙丘与大西洋 · 无框留白史诗大片",
    regions: "纳米比亚苏丝斯黎红沙漠、鲸湾港倒沙入海、死亡谷、南非开普敦花园大道、博茨瓦纳",
    keywords: ["纳米比亚", "红沙漠", "倒沙入海", "鲸湾", "南非", "开普敦", "博茨瓦纳", "津巴布韦"],
    defaultSize: "1088x2240",
    defaultFont: "epic-carved",
    defaultLayout: "minimal-editorial",
    slots: standardPosterSlots({
      title: "沙海交响",
      en: "NAMIBIA DUNES",
      subtitle: "纳米比亚苏丝斯黎红沙漠·鲸湾奇观 11天9晚野奢私家团",
      scene: "低角度晨光下的纳米比亚大西洋倒沙入海奇景，左边是高达百米线条如刀锋般优美的赤金色巨大沙丘，右边是蔚蓝大西洋洁白海浪拍岸，海天沙三色交汇震撼纯净",
      hl1: "四驱越野深入三明治湾｜亲历一半赤金沙漠一半蔚蓝海洋的地球奇观",
      hl2: "苏丝斯黎红沙漠保护区内野奢营地｜抢先一步日出登顶45号沙丘",
      hl3: "箭袋树庄园暗夜星空守候｜埃托沙国家公园敞篷车追踪沙漠象与犀牛",
      group: "2人起订 · 资深越野向导全程护航",
      date: "5月 - 11月",
      price: "52800",
    }),
  },
  {
    id: "gt12-swiss-alps",
    num: "12",
    category: "europe",
    title: "瑞士雪山湖泊与冰川快车",
    subtitle: "马特洪峰全景列车 · 极简细线描徽章带",
    regions: "瑞士采尔马特、少女峰格林德瓦、卢塞恩湖、因特拉肯、奥地利哈尔施塔特",
    keywords: ["瑞士", "采尔马特", "马特洪峰", "少女峰", "格林德瓦", "因特拉肯", "卢塞恩", "冰川快车", "阿尔卑斯", "奥地利"],
    defaultSize: "1088x2240",
    defaultFont: "magazine-serif",
    defaultLayout: "line-icon-strip",
    slots: standardPosterSlots({
      title: "湖光瑞士",
      en: "SWISS ALPS",
      subtitle: "瑞士采尔马特·冰川快车与雪山湖区 9天7晚私家团",
      scene: "晴朗通透的瑞士阿尔卑斯高山草甸与马特洪峰倒影湖畔，前景野花草坡与木屋小径，中景翡翠色高山湖泊与红色全景列车蜿蜒驶过，远景雪峰与蓝天白云清澈明快",
      hl1: "冰川快车全景头等舱景观席｜270度天窗纵览阿尔卑斯冰河峡谷",
      hl2: "采尔马特雪山木屋酒店连住｜私人阳台直面马特洪峰日照金山",
      hl3: "卢塞恩湖私人复古游艇｜雪山湖畔香槟下午茶慢享时光",
      group: "2人起订 · 奔驰商务专车中文司导",
      date: "5月 - 10月",
      price: "36800",
    }),
  },
  {
    id: "gt13-italy-dolomites",
    num: "13",
    category: "europe",
    title: "意大利多洛米蒂与托斯卡纳",
    subtitle: "白云岩山谷与酒庄 · 左图右文文艺画报",
    regions: "意大利多洛米蒂富内斯山谷、科莫湖、托斯卡纳丝柏树庄园、罗马佛罗伦萨、阿马尔菲",
    keywords: ["意大利", "多洛米蒂", "托斯卡纳", "科莫湖", "罗马", "佛罗伦萨", "威尼斯", "阿马尔菲", "西西里"],
    defaultSize: "1088x2240",
    defaultFont: "magazine-serif",
    defaultLayout: "asymmetric-feature",
    slots: standardPosterSlots({
      title: "意境山庄",
      en: "ITALIA CLASSICA",
      subtitle: "北意多洛米蒂山居·科莫湖与托斯卡纳 11天9晚私家团",
      scene: "夕阳暖金余晖下的意大利多洛米蒂富内斯山谷，前景起伏如丝绒般的翠绿高山草坡与静谧小教堂，远景锯齿状白云岩群峰染上瑰丽玫瑰金色，天空澄澈柔美",
      hl1: "多洛米蒂森林水疗木屋酒店连住｜恒温无边泳池直面群峰暮色",
      hl2: "科莫湖私人古典木船巡游｜探访百年湖畔名园与水上露台午餐",
      hl3: "托斯卡纳百年贵族酒庄私访｜丝柏树大道日落品鉴布鲁奈罗陈酿",
      group: "1家1车私家团 · 意大利艺术向导",
      date: "5月 - 10月",
      price: "38800",
    }),
  },
  {
    id: "gt14-spain-france-coast",
    num: "14",
    category: "europe",
    title: "西葡建筑艺术与南法蔚蓝海岸",
    subtitle: "地中海悬崖海景 · 无框留白松弛阳光感",
    regions: "西班牙巴塞罗那安达卢西亚、葡萄牙里斯本辛特拉、南法尼斯埃兹摩纳哥、希腊圣托里尼",
    keywords: ["西班牙", "葡萄牙", "巴塞罗那", "马德里", "南法", "法国", "普罗旺斯", "尼斯", "摩纳哥", "希腊", "圣托里尼", "克罗地亚"],
    defaultSize: "1088x2240",
    defaultFont: "airy-resort",
    defaultLayout: "minimal-editorial",
    slots: standardPosterSlots({
      title: "蔚蓝南欧",
      en: "MEDITERRANEAN SUN",
      subtitle: "南法埃兹悬崖海景·巴塞罗那高迪艺术 10天8晚私家团",
      scene: "明媚地中海阳光下的南法埃兹山顶植物园悬崖露台，前景石砌拱廊与盛放三角梅花枝，中景红瓦中世纪石屋层叠向下，远景宝石蓝地中海海湾与白色帆船清澈耀眼",
      hl1: "圣家堂与阿尔罕布拉宫VIP免排队｜官方持证学者深度艺术导览",
      hl2: "蔚蓝海岸海景露台精品酒店连住｜私享埃兹悬崖米其林海景午宴",
      hl3: "格拉斯百年香水工坊私调体验｜敞篷沿海公路慢游阳光小镇",
      group: "2人起订 · 奔驰专车中文司导",
      date: "4月 - 11月",
      price: "34800",
    }),
  },
  {
    id: "gt15-maldives-villa",
    num: "15",
    category: "island",
    title: "马尔代夫顶奢水屋与玻璃海",
    subtitle: "白马/索尼娃级水屋 · 零小图遮挡无框封面",
    regions: "马尔代夫一岛一酒店、大溪地波拉波拉、塞舌尔、毛里求斯、斐济",
    keywords: ["马尔代夫", "马代", "水屋", "白马庄园", "索尼娃", "大溪地", "塞舌尔", "毛里求斯", "斐济", "海岛"],
    defaultSize: "1088x2240",
    defaultFont: "airy-resort",
    defaultLayout: "minimal-editorial",
    slots: standardPosterSlots({
      title: "蔚蓝私屿",
      en: "MALDIVES RETREAT",
      subtitle: "马尔代夫白马庄园·水上私人泳池别墅 6天4晚定制游",
      scene: "低空柔和航拍视角的马尔代夫渐层果冻玻璃海泻湖与拖尾白沙滩，前景清澈浅滩水波纹与细腻白沙，中景原木茅草顶水上私人无边泳池别墅优雅延伸入海，海天通透松弛",
      hl1: "专属定制水飞直达登岛｜24小时私人岛屿管家贴心侍奉",
      hl2: "独栋泻湖水上泳池别墅连住｜12米私人无边泳池直通果冻海",
      hl3: "海上日落多尼船香槟巡航｜星空沙滩主厨定制烛光晚宴",
      group: "2人即可成行 · 含早晚餐与水飞接驳",
      date: "全年可订 · 蜜月家庭甄选",
      price: "42800",
    }),
  },
  {
    id: "gt16-bali-rainforest",
    num: "16",
    category: "island",
    title: "巴厘岛乌布雨林悬崖与南洋秘境",
    subtitle: "峡谷无边泳池 · 东方书简错落静奢排版",
    regions: "巴厘岛乌布阿勇河谷与乌鲁瓦图悬崖、普吉岛安缦、苏梅岛、斯里兰卡古堡茶园、三亚高定酒店",
    keywords: ["巴厘岛", "乌布", "普吉岛", "苏梅岛", "斯里兰卡", "安缦", "三亚", "泰国", "东南亚", "雨林"],
    defaultSize: "1088x2240",
    defaultFont: "airy-resort",
    defaultLayout: "scroll-callouts",
    slots: standardPosterSlots({
      title: "山海隐屿",
      en: "BALI SANCTUARY",
      subtitle: "巴厘岛乌布雨林河谷·乌鲁瓦图悬崖顶奢双酒店 6天5晚私家团",
      scene: "清晨薄雾笼罩的巴厘岛乌布阿勇河谷翡翠热带雨林，前景静谧石材无边泳池倒映椰林晨光与漂浮花瓣，中景层叠梯田与原木凉亭，远景山谷薄雾幽静治愈",
      hl1: "乌布雨林河谷顶奢别墅 + 乌鲁瓦图印度洋悬崖海景酒店双体验连住",
      hl2: "阿勇河谷晨间私享漂浮早餐 · 传统巴厘岛草本热石水疗SPA礼遇",
      hl3: "乌鲁瓦图悬崖日落晚宴 · 全程专属私家车与中文管家随行",
      group: "2人独立成团 · 纯玩零购物慢度假",
      date: "全年可订 · 免签说走就走",
      price: "18800",
    }),
  },
  {
    id: "gt17-uk-academy",
    num: "17",
    category: "study",
    title: "英伦牛津剑桥与世界博物馆研学",
    subtitle: "康河学院书卷暖光 · 左特写右文字混排",
    regions: "英国伦敦牛津剑桥爱丁堡、美东常春藤名校、新加坡科学馆生态亲子、欧洲艺术博物馆研学",
    keywords: ["英国", "伦敦", "牛津", "剑桥", "苏格兰", "爱丁堡", "美国", "常春藤", "研学", "游学", "博物馆", "新加坡"],
    defaultSize: "1088x2240",
    defaultFont: "magazine-serif",
    defaultLayout: "asymmetric-feature",
    slots: standardPosterSlots({
      title: "英伦寻知",
      en: "BRITISH ACADEMY",
      subtitle: "英国牛津剑桥·大英博物馆深度研学 10天8晚亲子私家团",
      scene: "金色午后阳光下的剑桥康河与国王学院哥特式石砌礼拜堂，前景翠绿草坪与柳枝轻拂清澈河面，中景传统平底木船缓行河上，古老石材建筑细节温润真实、充满书卷气息",
      hl1: "大英博物馆学者级精讲｜手绘研学任务卡解锁世界文明密码",
      hl2: "牛津剑桥优秀学长带队｜私享古老学院入内参访与康河撑船",
      hl3: "科茨沃尔德蜂蜜石庄园下午茶｜伦敦西区经典音乐剧VIP席观演",
      group: "1家1车亲子私家团 · 资深双语司导",
      date: "7月 - 8月暑期 / 寒假档",
      price: "35800",
    }),
  },
  {
    id: "gt18-nz-nature",
    num: "18",
    category: "study",
    title: "新西兰南岛冰川观鲸与银河牧场",
    subtitle: "库克山鲁冰花与观星 · 极简细线描徽章带",
    regions: "新西兰皇后镇库克山特卡波凯库拉、澳大利亚悉尼大堡礁塔斯马尼亚、成都熊猫/版纳自然亲子",
    keywords: ["新西兰", "皇后镇", "库克山", "特卡波", "凯库拉", "奥克兰", "澳大利亚", "悉尼", "大堡礁", "塔斯马尼亚", "观鲸", "熊猫"],
    defaultSize: "1088x2240",
    defaultFont: "magazine-serif",
    defaultLayout: "line-icon-strip",
    slots: standardPosterSlots({
      title: "纯净南岛",
      en: "NEW ZEALAND PURE",
      subtitle: "新西兰库克山直升机冰川·凯库拉观鲸观星 11天9晚私家团",
      scene: "澄澈晴空下的新西兰特卡波湖与库克山雪峰全景，前景岸边盛放紫粉色鲁冰花丛与清澈牛奶蓝冰川湖水，中景古朴石砌牧羊人小教堂，远景南阿尔卑斯雪峰纯净辽阔",
      hl1: "库克山景观直升机雪降｜向导带领踏上塔斯曼万年纯净蓝冰川",
      hl2: "凯库拉私享舱位出海观鲸｜近距离邂逅巨型抹香鲸与海豚群",
      hl3: "特卡波国际暗夜保护区观星｜皇后镇瓦卡蒂普湖景套房连住",
      group: "1家1车私家定制 · 中文自然向导司导",
      date: "11月 - 次年4月（反季暖春）",
      price: "39800",
    }),
  },
  {
    id: "gt19-tibet-yunnan",
    num: "19",
    category: "china-compare",
    title: "藏东南林芝桃花与滇西北山居",
    subtitle: "南迦巴瓦日照金山 · 宋刻笔意无框留白",
    regions: "西藏林芝波密索松村、云南梅里雪山松赞环线、腾冲和顺、川西稻城亚丁、不丹虎穴寺",
    keywords: ["林芝", "西藏", "南迦巴瓦", "桃花", "云南", "梅里雪山", "松赞", "香格里拉", "腾冲", "川西", "稻城", "不丹", "尼泊尔", "江南"],
    defaultSize: "1088x2240",
    defaultFont: "eastern-calligraphy",
    defaultLayout: "minimal-editorial",
    slots: standardPosterSlots({
      title: "桃源林芝",
      en: "HIMALAYA SPRING",
      subtitle: "藏东南林芝野桃谷·南迦巴瓦日照金山 7天6晚隐奢私家团",
      scene: "破晓日照金山时刻的林芝索松村雅鲁藏布大峡谷，前景盛放的野生百年古桃树花枝与青稞田，中景云雾缭绕的藏式石木院落，远景南迦巴瓦雪峰尖顶染上璀璨金光，天空澄澈圣洁",
      hl1: "索松村直面雪峰景观美宿连住｜足不出户静赏南迦巴瓦日照金山",
      hl2: "波密古桃林雪山野奢茶歇｜私享野生桃谷花树下藏式下午茶",
      hl3: "全程随车弥散供氧专车护航｜由低海拔河谷循序渐进安心赏春",
      group: "2人起订 · 全程供氧商务专车",
      date: "3月20日 - 4月15日",
      price: "18800",
    }),
  },
  {
    id: "gt20-compare-a1",
    num: "20",
    category: "china-compare",
    title: "私家定制 vs 传统跟团（A1转化对比图）",
    subtitle: "实色双卡左强右弱 · 接缝VS徽章逼单神器",
    regions: "全球任意目的地通用（顾问朋友圈科普定制优势、对客方案逼单转化）",
    keywords: ["对比", "跟团", "拼团", "为什么选", "优势对比"],
    defaultSize: "1088x2240",
    defaultFont: "magazine-serif",
    defaultLayout: "compare-a1",
    isCompare: true,
    slots: [
      { key: "title", label: "对比主标题", hint: "直击客户痛点", value: "带家人出国旅行怎么选？" },
      { key: "subtitle", label: "副标题胶囊", hint: "点明对比双方", value: "6人游私家定制 vs 传统常规大巴团" },
      { key: "ourHeader", label: "左卡我方标题（突出放大）", hint: "深勃艮第红主卡", value: "6人游 · 1单1团私家定制" },
      { key: "otherHeader", label: "右卡对照标题（灰调弱化）", hint: "浅冷灰对照卡", value: "传统常规大巴拼团" },
      {
        key: "row1",
        label: "第 1 组对比（左：我方优势 ｜｜ 右：跟团痛点）",
        hint: "出行私密度",
        value: "左栏：1家1车独立成团，不与陌生人拼车，随走随停自由掌控节奏 ｜｜ 右栏：30人以上大巴团，每天早起集合等人，行程赶鸭子",
        full: true,
      },
      {
        key: "row2",
        label: "第 2 组对比",
        hint: "住宿品质",
        value: "左栏：甄选市中心五钻与景观特色美宿，位置优越少折腾 ｜｜ 右栏：偏远郊区团餐酒店，往返市区耗时长、体验千篇一律",
        full: true,
      },
      {
        key: "row3",
        label: "第 3 组对比",
        hint: "司导与餐饮",
        value: "左栏：资深华人司导贴心陪伴，地道风味推荐与深度讲解 ｜｜ 右栏：走马观花拍照打卡，固定团餐八菜一汤、进店耗精力",
        full: true,
      },
      {
        key: "row4",
        label: "第 4 组对比",
        hint: "行程灵活度",
        value: "左栏：按老人孩子体力1对1量身定制，松弛舒适不留遗憾 ｜｜ 右栏：固定模板不可改动，老人孩子吃不消也得硬跟",
        full: true,
      },
      {
        key: "footer",
        label: "底部服务承诺说明",
        hint: "温和专业收尾",
        value: "*支持全球目的地1对1专属定制 · 旅行顾问行中24小时实时护航",
        full: true,
      },
    ],
  },
]

export function getGlobalTemplateById(id) {
  return GLOBAL_POSTER_TEMPLATES.find((tpl) => tpl.id === id) || null
}

export function compileGlobalTemplate(templateOrId, slotValues = {}, options = {}) {
  const tpl = typeof templateOrId === "string" ? getGlobalTemplateById(templateOrId) : templateOrId
  if (!tpl) {
    return ""
  }
  const sourceValues = slotValues && typeof slotValues === "object" ? slotValues : {}
  const opts = options && typeof options === "object" ? options : {}
  const merged = {}
  for (const slot of tpl.slots) {
    const raw = sourceValues[slot.key]
    const text = raw === undefined ? slot.value : String(raw).trim()
    merged[slot.key] = text || (opts.fallbackToExample ? slot.value : "")
  }

  if (tpl.isCompare) {
    return [
      "制作一张6人游产品对比竖版海报（A1 实色双卡紧贴基准版式）。",
      "",
      "【全局背景与留白】",
      "明快浅暖米渐变底板带极淡旅行地标肌理，画面顶部左上角与底部预留充足干净的品牌留白安全区。",
      "",
      "【顶部标题组】",
      `居中排布思源宋体加粗主标题：“${merged.title}”，正下方配轻量精致副标题胶囊：“${merged.subtitle}”。`,
      "",
      "【核心 A1 实色双卡紧贴版式（严禁分开悬浮或毛玻璃）】",
      "左右两张实色大卡片内侧无缝紧贴（左卡宽度约占56%且高度略高于右卡，呈左强右弱视觉对比），两张头卡标题栏接缝正中固定一枚浅米白实心圆形衬线“VS”徽章：",
      `- 左侧主推大卡（深勃艮第红微渐变实底 + 暖白清晰文字）：头卡标题为“${merged.ourHeader}”（标题左侧配一枚扁平暖金点赞小图标）；每条优势前置浅米白圆底对勾图标。`,
      `- 右侧对照弱化卡（浅冷灰实底 + 深灰弱化细黑体文字）：头卡标题为“${merged.otherHeader}”（无任何图标装饰）。`,
      "",
      "【逐行严格一一配对内容（共4行，同行等高、横向细分隔线左右贯通）】",
      `1. ${merged.row1}`,
      `2. ${merged.row2}`,
      `3. ${merged.row3}`,
      `4. ${merged.row4}`,
      merged.footer ? `\n【底部说明】\n卡片下方居中排布清晰细黑体小字：“${merged.footer}”` : "",
    ].filter(Boolean).join("\n")
  }

  return compileStandardPoster(tpl, merged, options)
}

export function pickRandomVisualCombination(current = {}) {
  const fonts = Object.keys(TITLE_FONT_STYLES)
  const layouts = Object.keys(LOWER_LAYOUT_MODES)
  const lights = Object.keys(LIGHTING_MOODS).filter((k) => k !== "template-default")

  const pickDifferent = (arr, prev) => {
    const candidates = arr.filter((item) => item !== prev)
    const pool = candidates.length ? candidates : arr
    return pool[Math.floor(Math.random() * pool.length)]
  }

  return {
    fontStyle: pickDifferent(fonts, current.fontStyle),
    lowerLayout: pickDifferent(layouts, current.lowerLayout),
    lightingMood: pickDifferent(lights, current.lightingMood),
  }
}

export function matchGlobalTemplateByText(text = "") {
  const normalized = String(text || "").trim()
  if (!normalized) {
    return null
  }
  let best = null
  let bestScore = 0
  for (const tpl of GLOBAL_POSTER_TEMPLATES) {
    let score = 0
    for (const kw of tpl.keywords || []) {
      if (normalized.includes(kw)) {
        score += kw.length >= 3 ? 3 : 2
      }
    }
    if (score > bestScore) {
      bestScore = score
      best = tpl
    }
  }
  return best
}

const VISUAL_DIRECTION_MARKERS = [
  "【主视觉",
  "前景",
  "中景",
  "远景",
  "美术字",
  "衬线",
  "书法",
  "留白安全区",
  "光影",
  "构图",
  "A1 实色双卡",
  "版式变体",
]

export function analyzeWishfulPrompt(prompt = "") {
  const cleaned = String(prompt || "").trim()
  if (!cleaned) {
    return { isWishful: false, matchedTemplate: null }
  }
  const hasVisualDirection = VISUAL_DIRECTION_MARKERS.some((marker) => cleaned.includes(marker))
  const lineCount = cleaned.split(/\n+/).filter((line) => line.trim()).length
  const isShortWishful = !hasVisualDirection && cleaned.length < 115 && lineCount <= 4
  const matchedTemplate = isShortWishful ? matchGlobalTemplateByText(cleaned) : null
  return {
    isWishful: isShortWishful,
    matchedTemplate,
  }
}

export function upgradeWishfulPromptText(rawPrompt = "") {
  const cleaned = String(rawPrompt || "").trim()
  if (!cleaned) {
    return ""
  }
  const matched = matchGlobalTemplateByText(cleaned)
  const fontKey = matched?.defaultFont || "magazine-serif"
  const fontSpec = (TITLE_FONT_STYLES[fontKey] || TITLE_FONT_STYLES["magazine-serif"]).spec
  const sceneAnchor = matched
    ? `参考高定实拍意境（围绕用户主题自然演绎，不偏离用户目的地）：${matched.slots.find((s) => s.key === "scene")?.value || ""}`
    : "前/中/远景空间层次分明的真实目的地风光大片，黄金时刻柔和自然光影贯通全版，空气感清澈通透"

  return [
    `请将以下旅行主题演绎为国际奢华旅行杂志封面级商业海报：${cleaned}`,
    "",
    "【画面与光影导演要求】",
    `- 一张连续贯通全版的真实自然摄影实景（${sceneAnchor}），保留天空与环境通透明度，拒绝死黑压暗、两段式底板割裂与廉价旅行社拼贴风；顶部与底部预留充足干净的品牌留白安全区。`,
    "",
    "【主标题美术字与文案克制原则】",
    `- 画面中上部将核心主题词排布为定制商业美术字主标题（${fontSpec}），视觉记忆点鲜明；`,
    "- 仅将用户上述原文中明确提及的路线名、天数、价格、卖点清晰排入画面（采用杂志无框极简留白排版，严禁凭空编造用户未提供的虚假景点、虚假日期或虚假价格）。",
  ].join("\n")
}
