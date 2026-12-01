export const BRAND_SPEC_VERSION = "1.9.2"

const DESTINATION_COLOR_PALETTES = [
  [["英国", "伦敦", "爱丁堡", "苏格兰", "牛津", "剑桥", "温莎"], "英伦藏青 + 暖白米金低饱和点缀"],
  [["瑞士", "少女峰", "采尔马特", "卢塞恩", "苏黎世", "因特拉肯"], "瑞士暖红点缀 + 阿尔卑斯冰蓝与雪白"],
  [["摩洛哥", "马拉喀什", "菲斯", "舍夫沙万", "撒哈拉", "卡萨布兰卡"], "摩洛哥橄榄绿 + 沙金与暖陶土"],
  [["澳洲", "澳大利亚", "悉尼", "墨尔本", "大堡礁", "黄金海岸", "塔斯马尼亚"], "明快海蓝 + 浅米暖沙"],
  [["加拿大", "班夫", "温哥华", "多伦多", "魁北克", "落基山"], "枫红点缀 + 雪白冰蓝"],
  [["泰国", "曼谷", "清迈", "普吉", "苏梅"], "暖金棕 + 深棕与热带自然绿"],
  [["阿联酋", "迪拜", "阿布扎比"], "沙金 + 暖棕与米白"],
  [["马来西亚", "吉隆坡", "仙本那", "槟城", "兰卡威"], "椰绿 + 暖沙米白"],
  [["坦桑尼亚", "肯尼亚", "塞伦盖蒂", "马赛马拉", "纳米比亚", "非洲"], "暖金 + 赭石 + 深棕 + 落日橙"],
  [["冰岛", "挪威", "芬兰", "极光", "极地", "南极", "北极", "北海道", "长白山"], "冰蓝 + 雪白 + 灰蓝 + 柔和暖金"],
  [["马尔代夫", "巴厘岛", "斐济", "毛里求斯", "塞舌尔", "冲绳", "三亚", "海岛"], "海洋蓝 + 浅青 + 自然白 + 沙滩金"],
  [["巴黎", "罗马", "京都", "东京", "佛罗伦萨", "巴塞罗那", "里斯本", "布拉格"], "石灰暖白 + 建筑原色 + 低饱和人文复古色"],
  [["喀纳斯", "禾木", "赛里木湖", "林芝", "云南", "腾冲", "桂林", "森林", "山野"], "自然苔藓绿 + 木质暖棕 + 晨雾灰与秋金"],
  [["敦煌", "青海", "宁夏", "中亚", "约旦", "埃及", "沙漠"], "沙金 + 暖橙 + 深褐 + 低饱和日落紫"],
]

export function matchDestinationPalette(text = "") {
  const source = String(text || "")
  for (const [keywords, palette] of DESTINATION_COLOR_PALETTES) {
    if (keywords.some((kw) => source.includes(kw))) {
      return palette
    }
  }
  return ""
}

export function isCompactCoverSize(size = "") {
  const match = /^\s*(\d{2,5})x(\d{2,5})\s*$/.exec(String(size || ""))
  if (!match) {
    return false
  }
  const width = Number(match[1])
  const height = Number(match[2])
  return width > 0 && height > 0 && height / width < 1.55
}

function cleanList(raw) {
  return (Array.isArray(raw) ? raw : [])
    .map((item) => String(item || "").trim())
    .filter(Boolean)
}

function splitTwoLayerEntry(entry) {
  const text = String(entry || "").trim()
  const parts = text.split(/\s*[｜|]\s*/)
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return { heading: parts[0].trim(), detail: parts.slice(1).join(" · ").trim() }
  }
  return { heading: text, detail: "" }
}

export function validateBrandScenarioValues(recipe, values = {}) {
  if (!recipe || recipe.id !== "product-compare-poster") {
    return { ok: true, message: "" }
  }
  const ourItems = cleanList(values.our_items)
  const otherItems = cleanList(values.other_items)
  if (ourItems.length !== otherItems.length) {
    return {
      ok: false,
      fieldName: ourItems.length < otherItems.length ? "our_items" : "other_items",
      message: `对比海报红线：左栏我方条目（当前 ${ourItems.length} 条）与右栏对照方条目（当前 ${otherItems.length} 条）必须数量相等、逐行一一配对。`,
    }
  }
  return { ok: true, message: "" }
}

export function resolveEffectiveScenarioSize(recipe, values = {}) {
  const rawSize = String(values.size || recipe?.scene_card?.default_size || recipe?.default_size || "1088x2240").trim()
  if (recipe?.id === "vehicle-guide-poster") {
    const tiers = cleanList(values.tiers)
    if (tiers.length >= 4 && rawSize === "1152x1536") {
      return "1088x2240"
    }
  }
  return rawSize || "1088x2240"
}

function resolveHeroTitleStyleSpec(titleStyle = "artistic-serif") {
  if (titleStyle === "calligraphy") {
    return "东方书法行楷商业美术字（富有毛笔飞白、顿挫笔锋与洒脱气韵的定制手写艺术大标题，逐字清晰易认，视觉冲击力强，绝非呆板印刷体）"
  }
  if (titleStyle === "editorial-song") {
    return "典雅宋刻高定衬线标题字（端庄修长衬线笔锋与杂志级字距编排）"
  }
  return "国际旅行杂志封面级定制商业美术字（结合高级宋刻衬线笔锋变形、错落字阶节奏与艺术化结构设计，极具视觉记忆点与审美张力，绝不排成呆板平庸的普通电脑宋体）"
}

export function compileBrandScenarioPrompt(recipe, values = {}) {
  if (!recipe?.id) {
    return ""
  }
  const size = resolveEffectiveScenarioSize(recipe, values)

  if (recipe.id === "travel-poster-premium") {
    const title = String(values.title || "").trim()
    const titleStyle = String(values.title_style || "artistic-serif").trim()
    const subtitle = String(values.subtitle || "").trim()
    const englishDecor = String(values.english_decor || "").trim()
    const highlights = cleanList(values.highlights)
    const specials = cleanList(values.special_arrangements)
    const groupType = String(values.group_type || "").trim()
    const departureDate = String(values.departure_date || "").trim()
    const price = String(values.price || "").trim()
    const atmosphere = cleanList(values.atmosphere).join("、")
    const compact = isCompactCoverSize(size)
    const palette = matchDestinationPalette([title, subtitle, ...highlights, ...specials].join(" "))
    const heroFontSpec = resolveHeroTitleStyleSpec(titleStyle)

    const lines = [
      `【6人游海报设计规范 v${BRAND_SPEC_VERSION} · 产品营销海报】`,
      `画幅与媒介：${size} ${compact ? "紧凑视觉封面（非长清单海报）" : "竖版全幅商业旅行海报"}，国际奢华旅行杂志封面级电影感实景摄影与高定美术字海报设计。`,
      "主视觉与空间戏剧张力：一张极具光影层次与黄金时刻氛围的真实目的地大片贯通全版（前景自然框景、中景核心人文/地标主体、远景壮阔地貌与天际流云），主背景通透明亮不压黑，严禁上半截照片+下半截纯色底板两段割裂；主视觉场景不得与下方任何体验小图重复同一机位。",
      "顶部与底部品牌留白：画面顶部与底部固定预留干净低纹理品牌安全区，严禁模型自行绘制任何 Logo、伪图标、二维码或品牌文字占位。",
      `标题视觉核心区（压在天空/远景开阔净区，成为全图第一艺术焦点）：中文大标题 “${title}” —— 采用${heroFontSpec}（留足左右各5%安全边距，禁止廉价五彩描边或爆炸贴）`
        + (englishDecor
          ? `；精致装饰英文 “${englishDecor}” 与主标题组形成高低错落或中轴/左对齐呼应（绝不死板贴右上角）`
          : "")
        + (subtitle ? `；副标题 “${subtitle}”（雅致轻量衬线体，字号明显收小烘托主标题）` : "") + "。",
    ]

    if (specials.length > 0 && highlights.length > 0) {
      lines.push(
        "体验模块（两组并存，严格遵循「两组卖点只配一组」与「栏目标题区分」规则）：",
        `- 尊享价值组保留上屏小标题 “特别安排”（细描边轻量胶囊或宋体加粗小标题），${
          compact
            ? "配极简统一细线描小图标横向排列"
            : "横向并排实景小图卡片（上图下文，低透明同源渐层承托，色调与主视觉统一但景别不重复）"
        }：`,
        ...specials.map((item, idx) => {
          const { heading, detail } = splitTwoLayerEntry(item)
          return detail
            ? `  ${idx + 1}) 条目名（宋体加粗单独成行）：“${heading}” ／ 说明（思源黑体细字下一行）：“${detail}”`
            : `  ${idx + 1}) “${heading}”（宋体加粗）`
        }),
        "- 行程亮点组隐藏「行程亮点」分组标题字样（不印出该栏目名），保持纯文字横向分栏排列，不配照片卡片以免杂乱：",
        ...highlights.map((item) => {
          const { heading, detail } = splitTwoLayerEntry(item)
          return detail ? `  · “${heading}” —— “${detail}”` : `  · “${heading}”`
        }),
      )
    } else if (specials.length > 0) {
      lines.push(
        `尊享体验区（保留上屏标题 “特别安排”，${compact ? "纯文字或极简细线描横向卖点带" : "横向并排上图下文小卡片"}）：`,
        ...specials.map((item) => {
          const { heading, detail } = splitTwoLayerEntry(item)
          return detail ? `- 体验名（粗宋单独成行）：“${heading}” ／ 说明（细黑下一行）：“${detail}”` : `- “${heading}”`
        }),
      )
    } else if (highlights.length > 0) {
      lines.push(
        `核心体验区（默认省略「行程亮点」内部栏目标题，仅完整呈现全部条目，一条不删；${
          compact
            ? "紧凑封面采用纯文字或极简细线描横向卖点带，不堆照片卡片"
            : "横向并排卡片或整齐分栏，每条拆为粗宋体验名在上 + 细黑说明在下"
        }）：`,
        ...highlights.map((item) => {
          const { heading, detail } = splitTwoLayerEntry(item)
          return detail ? `- 体验名（粗宋）：“${heading}” ／ 说明（细黑）：“${detail}”` : `- “${heading}”`
        }),
      )
    }

    const bottomCols = []
    if (groupType) {
      bottomCols.push(`团型标签栏：轻量细描边胶囊或上下成栏 “团型” ／ “${groupType}”`)
    }
    if (departureDate) {
      bottomCols.push(`日期栏（必须带标签，禁止裸放日期）：“出发日期” ／ “${departureDate}”`)
    }
    if (price) {
      const m = /^([¥￥]?\s*\d[\d,.]*)\s*(.*)$/.exec(price)
      if (m) {
        const numPart = m[1].trim()
        const unitPart = m[2].trim() || "元/人起"
        bottomCols.push(
          `价格锚点栏：金额数字 “${numPart}”（粗宋体暖金，字号不超过大标题约 0.68）就近紧随细无衬线小字单位 “${unitPart}”`,
        )
      } else {
        bottomCols.push(`价格栏：“价格” ／ “${price}”（粗宋体暖金，不超过大标题 0.68）`)
      }
    }
    if (bottomCols.length) {
      lines.push(`底部统一信息条（细竖线分栏、基线对齐，局部同源暗部渐层兜底，不堆巨型字）：${bottomCols.join(" ｜ ")}。`)
    }
    if (atmosphere) {
      lines.push(`画面氛围关键词：${atmosphere}。`)
    }
    if (palette) {
      lines.push(`目的地配色策略：${palette}（低饱和高级克制）。`)
    }
    return lines.join("\n")
  }

  if (recipe.id === "itinerary-overview-poster") {
    const variant = String(values.variant || "map-overview").trim()
    const title = String(values.title || "").trim()
    const subtitle = String(values.subtitle || "").trim()
    const cities = String(values.cities || "").trim()
    const itinerary = String(values.itinerary || "").trim()
    const palette = matchDestinationPalette(`${title} ${subtitle} ${cities} ${itinerary}`)

    const lines = [`【6人游海报设计规范 v${BRAND_SPEC_VERSION} · 行程概览/路线图纯图海报】`]
    if (variant === "standalone-map") {
      lines.push(
        `版式变体：独立路线图（单地图整版形式，画幅 ${size}）。`,
        "底图与构图：整版采用真实国家/区域地理轮廓底图（陆地浅米或雪白、海洋浅蓝或冰蓝，海岸线与城市相对方位准确，干净克制不堆卫星纹理），不展开逐日行程卡片，不含价格日期。",
        `上部留白标题组：主标题 “${title}”（思源宋体加粗），副标题 “${subtitle}”（小一号宋体）；上方预留干净品牌留白。`,
        cities ? `途经城市点位与连线（一点一名纯中文，不附英文译名、不标序号圆圈；陆路用实线曲线、航空段用虚线配小飞机图标，严禁画箭头或双向箭头）：${cities}。` : "",
        itinerary ? `路线补充说明：${itinerary}` : "",
      )
    } else if (variant === "pure-overview") {
      lines.push(
        `版式变体：纯行程概览版（去掉整张地图层，画幅 ${size}）。`,
        "背景与卡片：单一焦点目的地代表地标或自然实景贯通全版（通透不压暗，不做两段割裂）；不画任何地图点位或连线，上部标题组下方直接紧接一张大圆角半透明均匀浅色行程卡片（冷暖跟随背景，无毛玻璃、无厚渐变、极柔微阴影，不印「每日行程概览/ITINERARY」等内部标题）。",
        `标题组：主标题 “${title}”（粗宋体衬线），副标题 “${subtitle}”（轻量宋体）；顶部与底部预留干净品牌留白。`,
        `逐日行程卡片内容（每日条目间留半行呼吸间距并以细横线居中分隔，折行行高 1.4–1.6 倍，Day 1 / Day 2 单行细黑标签，景点间以圆点 · 连接，逐字准确不删改）：\n${itinerary || cities}`,
      )
    } else {
      lines.push(
        `版式变体：带地图概览版（上部标题组 + 紧凑内嵌路线小地图 + 下部大圆角行程卡片，画幅 ${size}）。`,
        "背景与衔接：单一焦点目的地实景贯通全版不压暗；内嵌小地图直接叠在背景实景上（不另起卡片底板、不画网格或省界轮廓、不印「ROUTE MAP」标题），地图下缘到行程卡片上缘紧凑衔接（间距不超过一行高，不留空带）。",
        `标题组：主标题 “${title}”（粗宋体衬线），副标题 “${subtitle}”（轻量宋体）；顶部与底部预留干净品牌留白。`,
        cities ? `紧凑内嵌示意地图：仅按顺序标出纯中文城市点位（实心圆点，不标序号 1/2/3、不附英文），陆路实线、航空虚线，严禁箭头与双向箭头 —— 途经：${cities}。` : "",
        itinerary ? `下部半透明冷暖跟随大圆角行程卡片（无毛玻璃、行高 1.4–1.6 倍、细横线分隔每日行程，Day 1 单行标签，逐字保留）：\n${itinerary}` : "",
      )
    }
    if (palette) {
      lines.push(`目的地主色与线条点位配色：${palette}。`)
    }
    return lines.filter(Boolean).join("\n")
  }

  if (recipe.id === "vehicle-guide-poster") {
    const title = String(values.title || "").trim()
    const subtitle = String(values.subtitle || "").trim()
    const badgeTag = String(values.badge_tag || "").trim()
    const bgTone = String(values.bg_tone || "light").trim()
    const tiers = cleanList(values.tiers)
    const disclaimer = String(values.disclaimer || "").trim()
    const effectiveSize = size

    const lines = [
      `【6人游海报设计规范 v${BRAND_SPEC_VERSION} · 对客用车/车型介绍图】`,
      `画幅与背景：${effectiveSize} 竖版，${
        bgTone === "dark"
          ? "深色沉稳版（低细节城市黄昏/夜景天际线贯通全版，配反白/米白标题文字，通透不死黑）"
          : "浅色通透版（晴日低细节目的地地标全景从顶部自然延伸到底部水面/路面，明度舒适不抢车辆焦点，无两段割裂）"
      }。`,
      "顶部品牌安全区红线：标题区上方预留充足干净空间供后期左上角叠加标准 Logo；默认不加任何目的地英文装饰，右上角绝不放置任何产品编号 ID。",
      `头部标题组：大标题 “${title}”（思源宋体 Bold 加粗衬线）`
        + (subtitle ? `；副标题 “${subtitle}”（宋体轻量一档）` : "")
        + (badgeTag ? `；旁侧轻量细描边胶囊标签 “${badgeTag}”（严禁编造其他未提供资质）` : "") + "。",
      `车型档位卡片区（共 ${tiers.length} 档，采用统一「左文右图」不透明轻渐变圆角实底卡片纵向等距排列，底色以米白、浅冰蓝、暖米杏低饱和穿插轮换，严禁半透明毛玻璃）：`,
      ...tiers.map((tier, idx) => {
        const segs = tier.split(/\s*[｜|]\s*/).filter(Boolean)
        const tierTitle = segs[0] || tier
        const details = segs.slice(1).join(" ｜ ")
        return `- 第 ${idx + 1} 档卡片：左侧顶部档位/车型名 “${tierTitle}”（座位数置浅金胶囊内，车型名粗宋体），下方配统一细线描人像/行李小图标与黑体细字参数 ${details ? `“${details}”` : ""}；右侧配对应级别真实商务/SUV 车辆前 45 度外观摄影（色调干净统一，不虚构伪造车标，禁用彩色 emoji）。`
      }),
      disclaimer ? `底部免责提示（思源黑体小号细字居中，清晰不抢焦点）：“${disclaimer}”。` : "",
      "底部保留干净品牌留白，画面无乱码、无多余英文、无伪水印。",
    ]
    return lines.filter(Boolean).join("\n")
  }

  if (recipe.id === "product-compare-poster") {
    const title = String(values.title || "").trim()
    const subtitle = String(values.subtitle || "").trim()
    const colorRoute = String(values.color_route || "warm").trim()
    const ourHeader = String(values.our_header || "6人游私家定制小团").trim()
    const otherHeader = String(values.other_header || "传统常规跟团游").trim()
    const ourItems = cleanList(values.our_items)
    const otherItems = cleanList(values.other_items)
    const footerNote = String(values.footer_note || "").trim()
    const pairCount = Math.max(ourItems.length, otherItems.length)

    const colorSpec = colorRoute === "cool"
      ? "冷色路线：左卡采用不透明深海军蓝实底（顶部独立标题栏更深一档海军蓝 + 内容区微渐变深蓝，米白正文），右卡采用不透明极浅冷灰白实底（浅灰蓝标题栏 + 极浅冷灰内容区，灰蓝细字）"
      : "暖色路线：左卡采用不透明暖红/赭陶土实底（顶部独立标题栏深一档赭陶土 + 内容区微渐变陶土红，米白正文），右卡采用不透明奶油浅米实底（浅暖灰米标题栏 + 奶油米内容区，暖灰细字）"

    const pairedLines = []
    for (let i = 0; i < pairCount; i += 1) {
      const leftText = ourItems[i] || ""
      const rightText = otherItems[i] || ""
      pairedLines.push(`- 第 ${i + 1} 对照行（共享同一行带、首行基线水平对齐、横向细分隔线左右贯通）：【左栏我方 · 前置浅米白实心圆底座+主题色对勾徽章】“${leftText}”  ⟷  【右栏对照方 · 无图标灰字】“${rightText}”`)
    }

    const lines = [
      `【6人游海报设计规范 v${BRAND_SPEC_VERSION} · 产品对比海报 A1 实色双卡基准版式】`,
      `画幅与背景：${size} 竖版，明快通透的同色系柔渐变背景仅带极淡柔焦目的地剪影，顶部与底部预留干净品牌留白。`,
      `居中标题组：大标题 “${title}”（思源宋体大字）` + (subtitle ? `，下方配细描边圆角胶囊副标题 “${subtitle}”` : "") + "。",
      "A1 双卡结构与 VS 固定红线：左右两张大圆角完全不透明实色卡片紧贴排列、中间零缝隙（无白色空隙）；左卡宽度与高度均大于右卡（左高右低，视觉绝对主体）；圆形浅米白底细描边衬线 “VS” 徽章严格固定在两张头卡标题栏接缝正中间（垂直居中于标题带高度，严禁掉入正文区）。",
      colorSpec + "。",
      `头卡标题栏：左卡头卡标题 “${ourHeader}”（宋体衬线米白字，文字左侧前置一枚扁平小巧暖金点赞手势图标，无发光、不用钻石或对勾）；右卡头卡标题 “${otherHeader}”（弱化无饰件）。`,
      `逐行严格一一对应条目（共 ${pairCount} 行，每行高度以内容多的一侧为准，矮侧顶部对齐，补充说明收在本行内绝不拆行错位）：`,
      ...pairedLines,
      footerNote ? `底部小字细无衬线居中说明：“${footerNote}”。` : "",
    ]
    return lines.filter(Boolean).join("\n")
  }

  if (recipe.id === "image-edit") {
    const instruction = String(values.instruction || "").trim()
    const quickActions = cleanList(values.quick_actions)
    if (quickActions.some((item) => item.includes("无字底图") || item.includes("去字留底")) || instruction.includes("无字底图")) {
      return [
        "【6人游无字底图（去字留底）专项指令】",
        instruction,
        "严格保留整张主视觉背景（风景、建筑、人物、自然光影与色调）以及全部非文字细线描装饰小图标原位不动；",
        "彻底去除主标题、副标题、体验条目文字、价格、日期、团型、英文装饰、标签与编号等全部可见文字，原文字区域按周围背景纹理自然无痕填补，不留字痕或重影，不新增任何文字、Logo 或水印。",
      ].filter(Boolean).join("\n")
    }
  }

  return ""
}
