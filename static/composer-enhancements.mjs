// Pure, zero-dependency ES Module providing intelligent copy parsing, travel & ad-law compliance
// pre-flight scanning, WCAG 2.1 contrast auditing, bounded undo/redo history, cross-format
// Cover (3:4) <-> Promo (16:9) & multi-aspect suite conversion, multi-photo collage layouts,
// and 6renyou vector marketing badges + custom QR/sticker rendering.

const SANS_FONT_STACK =
  '"Source Han Sans SC", "Source Han Sans CN", "Noto Sans SC", "Noto Sans CJK SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
const SERIF_FONT_STACK =
  '"Source Han Serif SC", "Source Han Serif CN", "Noto Serif SC", "Noto Serif CJK SC", "Songti SC", "STSong", serif'

function clamp(value, min, max, fallback = min) {
  const num = Number(value)
  if (!Number.isFinite(num)) {
    return fallback
  }
  return Math.min(max, Math.max(min, num))
}

function normalizeHex(value, fallback = "#FFFFFF") {
  const raw = String(value ?? "").trim()
  const m6 = /^#([0-9a-fA-F]{6})$/.exec(raw)
  if (m6) {
    return `#${m6[1].toUpperCase()}`
  }
  const m3 = /^#([0-9a-fA-F]{3})$/.exec(raw)
  if (m3) {
    const [r, g, b] = m3[1].toUpperCase().split("")
    return `#${r}${r}${g}${g}${b}${b}`
  }
  return fallback
}

function hexToRgb(hex, fallback = [255, 255, 255]) {
  const clean = normalizeHex(hex, "")
  if (!clean) {
    return fallback
  }
  return [
    Number.parseInt(clean.slice(1, 3), 16),
    Number.parseInt(clean.slice(3, 5), 16),
    Number.parseInt(clean.slice(5, 7), 16),
  ]
}

function escapeRegExp(raw) {
  return String(raw ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function deepCloneJson(value, fallback = null) {
  if (value === undefined) {
    return fallback
  }
  try {
    return JSON.parse(JSON.stringify(value))
  } catch {
    return fallback
  }
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  if (typeof ctx.arcTo === "function") {
    ctx.arcTo(x + w, y, x + w, y + h, radius)
    ctx.arcTo(x + w, y + h, x, y + h, radius)
    ctx.arcTo(x, y + h, x, y, radius)
    ctx.arcTo(x, y, x + w, y, radius)
  } else {
    ctx.lineTo(x + w, y)
    ctx.lineTo(x + w, y + h)
    ctx.lineTo(x, y + h)
    ctx.lineTo(x, y)
  }
  ctx.closePath()
}

function normalizeSafeBox(cw, ch, safeBox) {
  const width = Math.max(1, Math.round(Number(cw) || 1200))
  const height = Math.max(1, Math.round(Number(ch) || 1600))
  if (safeBox && Number.isFinite(Number(safeBox.x0)) && Number.isFinite(Number(safeBox.y0))) {
    const x0 = clamp(Math.round(Number(safeBox.x0)), 0, width - 1, 0)
    const y0 = clamp(Math.round(Number(safeBox.y0)), 0, height - 1, 0)
    const x1 = clamp(Math.round(Number(safeBox.x1 ?? width)), x0 + 1, width, width)
    const y1 = clamp(Math.round(Number(safeBox.y1 ?? height)), y0 + 1, height, height)
    return { x0, y0, x1, y1, width: x1 - x0, height: y1 - y0 }
  }
  if (
    safeBox &&
    Number.isFinite(Number(safeBox.x)) &&
    Number.isFinite(Number(safeBox.y)) &&
    Number.isFinite(Number(safeBox.width)) &&
    Number.isFinite(Number(safeBox.height))
  ) {
    const x0 = clamp(Math.round(Number(safeBox.x)), 0, width - 1, 0)
    const y0 = clamp(Math.round(Number(safeBox.y)), 0, height - 1, 0)
    const x1 = clamp(Math.round(x0 + Number(safeBox.width)), x0 + 1, width, width)
    const y1 = clamp(Math.round(y0 + Number(safeBox.height)), y0 + 1, height, height)
    return { x0, y0, x1, y1, width: x1 - x0, height: y1 - y0 }
  }
  const marginX = Math.round(width * 0.04)
  const marginY = Math.round(height * 0.03)
  return {
    x0: marginX,
    y0: marginY,
    x1: width - marginX,
    y1: height - marginY,
    width: Math.max(1, width - marginX * 2),
    height: Math.max(1, height - marginY * 2),
  }
}

function measureTextApprox(ctx, text, fontSize) {
  const str = String(text ?? "")
  if (!str) {
    return 0
  }
  if (ctx && typeof ctx.measureText === "function") {
    const measured = Number(ctx.measureText(str)?.width)
    if (Number.isFinite(measured) && measured > 0) {
      return Math.ceil(measured)
    }
  }
  let units = 0
  for (const ch of Array.from(str)) {
    units += ch.charCodeAt(0) > 255 ? 1.0 : 0.56
  }
  return Math.ceil(units * fontSize)
}

// ============================================================================
// 1. Smart Travel Copy Parser (`parseTravelCopyToFields`)
// ============================================================================

const DESTINATION_SCENIC_PROMPTS = Object.freeze([
  {
    keywords: ["意大利", "托斯卡纳", "五渔村", "比萨", "罗马", "佛罗伦萨", "阿马尔菲", "威尼斯", "多洛米蒂"],
    prompt:
      "意大利托斯卡纳阳光庄园与五渔村蔚蓝悬崖海岸风光，晴朗通透自然光，高级旅行杂志封面大片摄影，画面干净留白适合排版，无文字无水印",
  },
  {
    keywords: ["瑞士", "阿尔卑斯", "少女峰", "采尔马特", "卢塞恩", "因特拉肯", "冰川快车"],
    prompt:
      "瑞士阿尔卑斯雪山草甸与碧蓝湖泊全景，阳光通透纯净，远景雪峰巍峨，高级定制旅行摄影大片，画面留白自然，无文字无水印",
  },
  {
    keywords: ["冰岛", "雷克雅未克", "蓝湖", "冰河湖", "黑沙滩"],
    prompt:
      "冰岛极地冰川泻湖与玄武岩海岸极光星空风光，冷冽纯净电影级光影，高级旅行杂志大片质感，无文字无水印",
  },
  {
    keywords: ["挪威", "峡湾", "罗弗敦", "特罗姆瑟"],
    prompt:
      "挪威罗弗敦群岛峡湾雪山与海岸渔村晨曦，壮阔纯净北欧风光摄影，高级定制旅行海报底图，无文字无水印",
  },
  {
    keywords: ["日本", "京都", "北海道", "富士山", "箱根", "奈良", "冲绳", "镰仓"],
    prompt:
      "日本富士山远景与京都古韵庭院枫叶晨光，静谧雅致东方美学光影，高级定制度假摄影大片，无文字无水印",
  },
  {
    keywords: ["法国", "巴黎", "南法", "普罗旺斯", "尼斯", "蔚蓝海岸"],
    prompt:
      "南法普罗旺斯薰衣草庄园与蔚蓝海岸阳光海湾，浪漫温暖法式度假大片光影，高级旅行杂志质感，无文字无水印",
  },
  {
    keywords: ["西班牙", "葡萄牙", "巴塞罗那", "塞维利亚", "里斯本"],
    prompt:
      "伊比利亚阳光海岸与摩尔风情古典建筑庭院，温暖金色夕阳，高级定制人文旅行摄影大片，无文字无水印",
  },
  {
    keywords: ["肯尼亚", "坦桑尼亚", "塞伦盖蒂", "马赛马拉", "东非"],
    prompt:
      "东非大草原金色日落与乞力马扎罗雪山远景，金合欢树剪影壮阔野奢氛围，国家地理级旅行摄影大片，无文字无水印",
  },
  {
    keywords: ["新西兰", "皇后镇", "米尔福德", "库克山", "特卡波"],
    prompt:
      "新西兰南岛雪山冰川湖泊与鲁冰花草甸，澄澈蓝天纯净自然光影，高级户外度假旅行大片，无文字无水印",
  },
  {
    keywords: ["马尔代夫", "巴厘岛", "普吉", "毛里求斯", "塞舌尔", "斐济"],
    prompt:
      "热带奢华海岛玻璃海泻湖与水屋日落晚霞，椰林微风静谧度假氛围，高定海岛旅行杂志封面大片，无文字无水印",
  },
  {
    keywords: ["新疆", "伊犁", "喀纳斯", "禾木", "赛里木湖", "阿勒泰", "喀什", "独库"],
    prompt:
      "新疆赛里木湖湛蓝湖水与雪山云杉草原花海，辽阔通透金色晨光，高级风光旅行摄影大片，无文字无水印",
  },
  {
    keywords: ["云南", "西双版纳", "普洱", "大理", "丽江", "香格里拉", "腾冲", "雨崩"],
    prompt:
      "云南原始热带雨林溪谷与雪山古镇晨雾，阳光穿透树冠洒下丁达尔光束，秘境人文自然旅行大片，无文字无水印",
  },
  {
    keywords: ["西藏", "林芝", "拉萨", "南迦巴瓦", "纳木措", "珠峰"],
    prompt:
      "西藏南迦巴瓦日照金山与高原湛蓝湖泊雪域风光，神圣澄澈高反差自然光影，高级旅行摄影大片，无文字无水印",
  },
  {
    keywords: ["敦煌", "青海", "甘南", "茶卡", "鸣沙山", "莫高窟", "河西走廊"],
    prompt:
      "西北丝路鸣沙山月牙泉大漠落日驼队剪影，金黄沙丘柔美曲线，史诗感人文风光旅行大片，无文字无水印",
  },
  {
    keywords: ["新加坡", "马来西亚", "曼谷", "清迈"],
    prompt:
      "新加坡滨海湾花园热带绿洲与现代天际线暮色，通透明亮亲子度假氛围，高级城市旅行大片，无文字无水印",
  },
])

const PILL_LEFT_TAG_PATTERNS = Object.freeze([
  { re: /1[vV]1(?:私人|专属)?定制/, label: "1v1定制" },
  { re: /私家小团|私家团/, label: "私家小团" },
  { re: /一价全[包含]/, label: "一价全包" },
  { re: /专车专导/, label: "专车专导" },
  { re: /高定私享|高定甄选/, label: "高定私享" },
  { re: /亲子(?:研学|定制)/, label: "亲子定制" },
  { re: /蜜月定制/, label: "蜜月定制" },
  { re: /独立成团/, label: "独立成团" },
  { re: /纯玩(?:0自费|无购物)/, label: "纯玩0自费" },
])

function extractPriceFromCopy(text) {
  const def = {
    enabled: false,
    amount: "",
    unit: "元",
    suffixTop: "起",
    suffixBottom: "人",
    topTag: "",
    bottomTag: "",
    matchedSpan: null,
  }

  let topTag = ""
  if (/不含(?:国际|往返)?机票|不含大交通/.test(text)) {
    topTag = "不含机票"
  } else if (/一价全[包含]/.test(text)) {
    topTag = "一价全包"
  } else if (/机酒全[包含]/.test(text)) {
    topTag = "机酒全含"
  } else if (/含(?:国际|往返)?机票/.test(text)) {
    topTag = "含机票"
  } else if (/落地成团/.test(text)) {
    topTag = "落地成团"
  }

  let bottomTag = ""
  const mDirectGroup = /(\d+)\s*人(出行|起订|成团|成行|同行)/.exec(text)
  const mPrivateCount = /(\d+)\s*人(?:私家小?团|小团|定制|精品团)/.exec(text)
  if (mDirectGroup) {
    bottomTag = `${mDirectGroup[1]}人${mDirectGroup[2]}`
  } else if (mPrivateCount) {
    bottomTag = `${mPrivateCount[1]}人出行`
  } else if (/私家小?团/.test(text)) {
    bottomTag = "私家小团"
  } else if (/独立成团/.test(text)) {
    bottomTag = "独立成团"
  }

  // Price is the one field where a wrong guess ends up on a customer-facing poster.
  // Collect EVERY price mention first, then only auto-fill when the copy states exactly
  // one headline amount with an explicit per-unit basis. Never invent "起" or "/人".
  const candidates = collectPriceCandidates(text)
  const base = {
    ...def,
    suffixTop: "",
    suffixBottom: "",
    topTag,
    bottomTag,
    needsReview: false,
    reviewReason: "",
    detectedAmounts: [],
    priceSpans: candidates.map((c) => c.span),
  }
  if (!candidates.length) {
    return base
  }

  const distinctAmounts = [...new Set(candidates.map((c) => c.amount))]
  const review = (reviewReason) => ({
    ...base,
    needsReview: true,
    reviewReason,
    detectedAmounts: distinctAmounts,
  })

  if (distinctAmounts.length > 1) {
    return review("multi-amount")
  }
  if (candidates.some((c) => c.secondaryLabel)) {
    return review("secondary-label")
  }
  const units = [...new Set(candidates.map((c) => c.unit).filter(Boolean))]
  const rawUnits = [...new Set(candidates.map((c) => c.rawUnit).filter(Boolean))]
  if (rawUnits.length > 0 && units.length !== rawUnits.length) {
    // e.g. "/团" "/车" "/天": billing basis isn't per person -> consultant decides
    return review("unclear-unit")
  }
  if (units.length > 1) {
    return review("unclear-unit")
  }
  const unitTarget = units[0] || (candidates.some((c) => c.perCapitaPrefix) ? "人" : "")
  if (!unitTarget) {
    return review("missing-unit")
  }
  const first = candidates[0]
  return {
    ...base,
    enabled: true,
    amount: first.amount,
    unit: "元",
    suffixTop: candidates.some((c) => c.hasQi) ? "起" : "",
    suffixBottom: unitTarget,
    matchedSpan: first.span,
    detectedAmounts: distinctAmounts,
  }
}

const PRICE_UNIT_NORMALIZATION = Object.freeze({
  人: "人",
  位: "人",
  成人: "人",
  晚: "晚",
  间夜: "晚",
  套: "套",
  份: "份",
})

// Per-unit tokens we recognise after "/" or "每". Anything not in PRICE_UNIT_NORMALIZATION
// (团/单/车/台/家庭/户/组/间/天/日) is a real but non-per-person basis -> needs review.
const PRICE_TAIL_RE =
  /^\s*(起)?\s*(?:[/／每]\s*(成人|间夜|家庭|人|位|晚|套|份|团|单|车|台|户|组|间|天|日))?\s*(起)?/
const PRICE_NUMBER_RE =
  /(?:([¥￥]|RMB)\s*)?(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s*(万|w|W)?\s*(元)?/g
// A bare number (no ¥/元/unit) still counts as a price when it directly follows a price label,
// so "团费3980元，单房差1200" is recognised as two amounts instead of silently picking one.
const PRICE_LABEL_BEFORE_RE =
  /(?:价格?|费用?|房差|差价|定金|订金|押金|尾款|成人|儿童|小童|婴儿|老人|长者|学生)\s*[:：]?\s*(?:为|是|约|仅|只要|低至)?\s*$/
const SECONDARY_PRICE_LABEL_RE =
  /(?:儿童|小童|童价|婴儿|单房差|房差|补差|差价|定金|订金|押金|尾款|小费|签证费?|附加费?|自费|升级)[^\d¥￥]{0,6}$/

function collectPriceCandidates(text) {
  const out = []
  PRICE_NUMBER_RE.lastIndex = 0
  let m = PRICE_NUMBER_RE.exec(text)
  while (m) {
    const [whole, currency, numRaw, wan, yuan] = m
    const start = m.index
    const prevChar = start > 0 ? text[start - 1] : ""
    const end = start + whole.length
    const tail = PRICE_TAIL_RE.exec(text.slice(end)) || ["", undefined, undefined, undefined]
    const before = text.slice(Math.max(0, start - 10), start)
    const rawUnit = tail[2] || ""
    const hasQi = Boolean(tail[1] || tail[3] || /起价\s*[:：]?\s*$/.test(before))
    const labelled = PRICE_LABEL_BEFORE_RE.test(before)
    // Skip digits glued to letters/IDs (e.g. "ICE-7788", "1v1") unless explicitly priced.
    const gluedToToken = /[A-Za-z0-9#_-]/.test(prevChar) && !currency

    let amount = 0
    let isMoney = false
    const num = Number.parseFloat(numRaw.replace(/,/g, ""))
    if (wan) {
      isMoney = Boolean(currency || yuan || hasQi || rawUnit)
      amount = Number.isFinite(num) && num > 0 && num < 500 ? Math.round(num * 10000) : 0
    } else {
      isMoney = Boolean(currency || yuan || rawUnit || labelled)
      amount = Number.isFinite(num) ? Math.round(num) : 0
    }

    if (isMoney && !gluedToToken && amount >= 199 && amount <= 9_999_999) {
      const tailLen = tail[0] ? tail[0].length : 0
      out.push({
        amount: String(amount),
        rawUnit,
        unit: PRICE_UNIT_NORMALIZATION[rawUnit] || "",
        hasQi,
        perCapitaPrefix: /人均\s*[:：]?\s*$/.test(before),
        secondaryLabel: SECONDARY_PRICE_LABEL_RE.test(before),
        span: [start, end + tailLen],
      })
    }
    m = PRICE_NUMBER_RE.exec(text)
  }
  return out
}

function extractProductIdFromCopy(text, priceSpans) {
  const explicitRe =
    /(?:^|[^A-Za-z0-9])(?:产品编号|线路编号|编号|产品ID|ID)\s*[:：#]\s*([A-Za-z0-9_-]{3,20})|(?:^|[^A-Za-z0-9])ID\s*([0-9][A-Za-z0-9_-]{2,19})/i
  const mExplicit = explicitRe.exec(text)
  if (mExplicit) {
    return String(mExplicit[1] || mExplicit[2] || "").trim()
  }

  let masked = text
  for (const span of Array.isArray(priceSpans) ? priceSpans : []) {
    if (Array.isArray(span) && span.length === 2) {
      masked =
        masked.slice(0, span[0]) + " ".repeat(Math.max(1, span[1] - span[0])) + masked.slice(span[1])
    }
  }

  const standaloneRe = /(?:^|[^\d¥￥$€.-])(\d{5,8})(?![\d.元人天晚日万折年月+%a-zA-Z]|km|公里)/gi
  let match = standaloneRe.exec(masked)
  while (match) {
    const candidate = match[1]
    if (!/^20[2-3]\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$/.test(candidate)) {
      return candidate
    }
    match = standaloneRe.exec(masked)
  }
  return ""
}

function cleanHeadlineTitle(rawClause) {
  let cleaned = String(rawClause ?? "")
    .replace(/(?:产品编号|线路编号|编号|产品ID|ID)\s*[:：#]?\s*[A-Za-z0-9_-]{3,20}/gi, " ")
    .replace(/(?:[¥￥]|RMB\s*)?\d+(?:\.\d+)?\s*(?:万|w|W|元)[^\s，,。｜|]*/gi, " ")
    .replace(/^[\s•·✦★☆✓✔\-*#\d.、①②③④⑤⑥]+/, "")
    .trim()

  cleaned = cleaned.split(/\s*[｜|—–：:]\s*/)[0].trim()
  cleaned = cleaned.replace(/\s+/g, " ").trim()

  const chars = Array.from(cleaned)
  if (chars.length <= 16) {
    return cleaned
  }
  const subClause = cleaned.split(/[，,。！!？?\s]+/)[0] || ""
  const subChars = Array.from(subClause)
  if (subChars.length >= 4 && subChars.length <= 16) {
    return subClause
  }
  return chars.slice(0, 16).join("")
}

function inferScenicBgPrompt(fullText, title, highlights) {
  const safeCombined = stripRestrictedTermsForPrompt([title, ...(highlights || []), fullText].join(" "))
  for (const entry of DESTINATION_SCENIC_PROMPTS) {
    if (entry.keywords.some((kw) => safeCombined.includes(kw))) {
      return entry.prompt
    }
  }
  const subject = stripRestrictedTermsForPrompt(
    [title, ...(highlights || []).slice(0, 3)].filter(Boolean).join("、"),
  )
    .replace(/\d+\s*[日天晚人]/g, "")
    .trim()
  if (!subject) {
    return "晴朗自然光下的壮丽山海与人文度假风光，通透电影级光影，高级定制旅行杂志封面摄影，画面干净留白，无文字无水印"
  }
  return `${subject}自然与人文风光实景摄影，晴朗通透光影，高级定制旅行杂志大片质感，画面干净留白适合排版，无文字无水印`
}

export function parseTravelCopyToFields(rawText) {
  const raw = String(rawText ?? "").replace(/\r\n?/g, "\n").trim()
  if (!raw) {
    return {
      productId: "",
      title: "",
      subtitles: [],
      dualPill: { enabled: false, leftText: "", rightText: "" },
      price: {
        enabled: false,
        amount: "",
        unit: "元",
        suffixTop: "",
        suffixBottom: "",
        topTag: "",
        bottomTag: "",
        needsReview: false,
        reviewReason: "",
        detectedAmounts: [],
      },
      highlights: [],
      promoCtaText: "找 6 人游定制  →",
      suggestedBgPrompt: "",
      matchedFieldsCount: 0,
    }
  }

  const priceInfo = extractPriceFromCopy(raw)
  const productId = extractProductIdFromCopy(raw, priceInfo.priceSpans)

  // 1. Title: prefer 【...】 / 《...》 / 「...」, else first clean headline clause
  let title = ""
  const bracketMatch = /[【《「『]([^】》」』]{2,24})[】》」』]/.exec(raw)
  if (bracketMatch) {
    title = cleanHeadlineTitle(bracketMatch[1])
    if (Array.from(title).length < 4) {
      const dur = /(\d+\s*[日天](?:\s*\d+\s*晚)?)/.exec(raw)
      if (dur) {
        title = cleanHeadlineTitle(`${title}${dur[1].replace(/\s+/g, "")}`)
      }
    }
  }
  if (!title) {
    const lines = raw
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
    for (const line of lines) {
      const candidate = cleanHeadlineTitle(line)
      if (Array.from(candidate).length >= 3) {
        title = candidate
        break
      }
    }
  }

  // 2. Dual-pill extraction (e.g. "1v1定制｜0鸡肋经典全含")
  let pillLeft = ""
  let pillRight = ""
  const explicitPairRe =
    /(1[vV]1(?:私人)?定制|私家小?团|一价全[包含]|专车专导|高定私享|亲子定制|蜜月定制|独立成团|纯玩0自费)\s*[｜|：:]\s*([^\n｜|]{3,80})/
  const mPair = explicitPairRe.exec(raw)
  if (mPair) {
    pillLeft = /^1v1/i.test(mPair[1]) ? "1v1定制" : mPair[1].trim()
    const rightRaw = mPair[2].trim()
    // Stop before trailing space-separated "+/+" route chain if on a single line; if the whole right clause is a + chain, join with ·
    const plusChainSplit = rightRaw.split(/\s+(?=[^\s+]+\s*\+\s*[^\s+]+)/)[0].trim()
    const formattedRight = plusChainSplit.includes("+")
      ? plusChainSplit.split(/\s*\+\s*/).slice(0, 3).join(" · ")
      : plusChainSplit
    pillRight = Array.from(formattedRight).slice(0, 22).join("")
  } else {
    for (const item of PILL_LEFT_TAG_PATTERNS) {
      if (item.re.test(raw)) {
        pillLeft = item.label
        break
      }
    }
  }

  // 3. Highlights extraction (+ chains, bullet lines, 、 / · lists)
  const highlights = []
  const pushHighlight = (token) => {
    const cleaned = String(token ?? "")
      .replace(/^[\s•·✦★☆✓✔\-*#①②③④⑤⑥⑦⑧\d.、]+/, "")
      .replace(/[。！!；;，,]+$/, "")
      .trim()
    if (!cleaned) {
      return
    }
    const len = Array.from(cleaned).length
    if (len < 2 || len > 18) {
      return
    }
    if (cleaned === title || cleaned === productId || cleaned === pillLeft) {
      return
    }
    if (/^(?:ID|编号)[:：#]?/i.test(cleaned) || /(?:\d{3,}\s*元|[¥￥]\s*\d+)/.test(cleaned)) {
      return
    }
    if (/^(?:不含机票|含机票|含往返机票|\d+人私家团|\d+人出行)$/.test(cleaned)) {
      return
    }
    if (!highlights.includes(cleaned) && highlights.length < 6) {
      highlights.push(cleaned)
    }
  }

  // Check "+" joined scenic route chains first (e.g. "比萨斜塔+托斯卡纳庄园+五渔村+罗马深度")
  const plusSegments = raw.match(/[^\s【】《》｜|，,。\n+]{2,16}(?:\s*\+\s*[^\s【】《》｜|，,。\n+]{2,16}){1,7}/g)
  if (plusSegments) {
    for (const chain of plusSegments) {
      for (const piece of chain.split(/\s*\+\s*/)) {
        pushHighlight(piece)
      }
    }
  }

  // Check bullet lines
  const rawLines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
  for (const line of rawLines) {
    if (/^(?:[•·✦★☆✓✔\-*①②③④⑤⑥]|\d+[.、])\s*\S+/.test(line)) {
      pushHighlight(line)
    }
  }

  // Check · or 、 or ｜ or | separated lists if still < 3 highlights
  if (highlights.length < 3) {
    const listMatches = raw.match(/[^\s【】｜|，,。\n·、+]{2,14}(?:\s*[·、]\s*[^\s【】｜|，,。\n·、+]{2,14}){2,6}/g)
    if (listMatches) {
      for (const chain of listMatches) {
        for (const piece of chain.split(/\s*[·、]\s*/)) {
          pushHighlight(piece)
        }
      }
    }
  }

  if (highlights.length < 3) {
    const pipeChains = raw.match(/[^\s【】《》，,。\n｜|+]{2,16}(?:\s*[｜|]\s*[^\s【】《》，,。\n｜|+]{2,16}){2,6}/g)
    if (pipeChains) {
      for (const chain of pipeChains) {
        for (const piece of chain.split(/\s*[｜|]\s*/)) {
          pushHighlight(piece)
        }
      }
    }
    if (highlights.length < 3) {
      for (const line of rawLines) {
        if (/[｜|]/.test(line)) {
          const parts = line.split(/\s*[｜|]\s*/)
          if (parts.length >= 3) {
            for (const piece of parts) {
              pushHighlight(piece)
            }
          }
        }
      }
    }
  }

  // Complete dualPill rightText if pillLeft matched without explicit pipe
  if (pillLeft && !pillRight) {
    const sellingMatch =
      /([^\s【】，,。｜|\n]*(?:0鸡肋|经典|深度|甄选|纯玩|秘境|必去|奢华|五星|庄园|私享|全程)[^\s【】，,。｜|+\n]{0,16})/.exec(
        raw,
      )
    if (sellingMatch && sellingMatch[1] !== title) {
      pillRight = Array.from(sellingMatch[1].trim()).slice(0, 22).join("")
    } else if (highlights.length >= 2) {
      pillRight = highlights.slice(0, 3).join(" · ")
    }
  }

  const dualPill = {
    enabled: Boolean(pillLeft && pillRight),
    leftText: pillLeft && pillRight ? pillLeft : pillLeft || "",
    rightText: pillRight || "",
  }

  // 4. Subtitles (1-3 concise strings summarizing route/duration & core service)
  const subtitles = []
  const addSubtitle = (candidate) => {
    const s = String(candidate ?? "").trim()
    if (!s || s === title || subtitles.includes(s)) {
      return
    }
    const len = Array.from(s).length
    if (len >= 4 && len <= 30 && subtitles.length < 3) {
      subtitles.push(s)
    }
  }

  if (highlights.length >= 2) {
    addSubtitle(highlights.slice(0, 4).join(" + "))
  }

  const durationMatch = /(\d+\s*[日天](?:\s*\d+\s*晚)?)/.exec(raw)
  const serviceBits = [
    priceInfo.bottomTag,
    priceInfo.topTag,
    dualPill.leftText,
    dualPill.rightText,
  ].filter(Boolean)
  if (serviceBits.length >= 2) {
    addSubtitle(serviceBits.slice(0, 3).join(" · "))
  } else if (dualPill.rightText) {
    addSubtitle(dualPill.rightText)
  } else if (durationMatch && !title.includes(durationMatch[1].replace(/\s+/g, ""))) {
    addSubtitle(`精选深度行程 · ${durationMatch[1].replace(/\s+/g, "")}`)
  }

  for (const line of rawLines) {
    if (subtitles.length >= 3) {
      break
    }
    if (/^(?:[•·✦★☆✓✔\-*①②③④⑤⑥]|\d+[.、])/.test(line)) {
      continue
    }
    const stripped = line
      .replace(/[【《「『][^】》」』]+[】》」』]/g, "")
      .replace(/(?:产品编号|线路编号|编号|产品ID|ID)\s*[:：#]?\s*[A-Za-z0-9_-]{3,20}/gi, "")
      .replace(/(?:[¥￥]|RMB\s*)?\d+(?:\.\d+)?\s*(?:万|w|W|元)[^\s，,。｜|]*/gi, "")
      .trim()
    if (stripped && stripped !== title && !stripped.includes("+")) {
      addSubtitle(stripped)
    }
  }

  if (subtitles.length === 0 && title) {
    addSubtitle(`${title} · 私人定制甄选`)
  }

  // 5. CTA & Scenic background prompt
  const explicitCta = /(?:CTA|按钮文案)\s*[:：]\s*([^\n]{2,18})/i.exec(raw)
  const promoCtaText = explicitCta ? explicitCta[1].trim() : "找 6 人游定制  →"
  const suggestedBgPrompt = inferScenicBgPrompt(raw, title, highlights)

  const price = {
    enabled: priceInfo.enabled,
    amount: priceInfo.amount,
    unit: priceInfo.unit,
    suffixTop: priceInfo.suffixTop,
    suffixBottom: priceInfo.suffixBottom,
    topTag: priceInfo.topTag,
    bottomTag: priceInfo.bottomTag,
    needsReview: Boolean(priceInfo.needsReview),
    reviewReason: priceInfo.reviewReason || "",
    detectedAmounts: priceInfo.detectedAmounts || [],
  }

  let matchedFieldsCount = 0
  if (productId) matchedFieldsCount += 1
  if (title) matchedFieldsCount += 1
  if (subtitles.length > 0) matchedFieldsCount += 1
  if (dualPill.enabled) matchedFieldsCount += 1
  if (price.enabled) matchedFieldsCount += 1
  if (highlights.length > 0) matchedFieldsCount += 1

  return {
    productId,
    title,
    subtitles,
    dualPill,
    price,
    highlights,
    promoCtaText,
    suggestedBgPrompt,
    matchedFieldsCount,
  }
}

// ============================================================================
// 2. Travel Compliance & Advertising Law Pre-flight Scanner
//    (Exact parity with `src/picgen/restricted_destinations.py`)
// ============================================================================

export const RESTRICTED_DESTINATION_ERROR = "请求包含受限目的地或受限地标，已按平台规则阻止。"

const RESTRICTED_DESTINATION_GUARD_TEXT =
  "硬性目的地限制：成图、地图、路线、标题、标签、图例、装饰、背景地标、AI 自行补充的推荐点和任何可见文字中，" +
  "都不得出现 Vatican City / Holy See / 梵蒂冈 / 圣座，" +
  "也不得出现梵蒂冈博物馆、圣彼得大教堂、圣彼得广场、西斯廷教堂、宗座宫等相关地标或符号。" +
  "即使这些元素是模型自行联想到的热门景点，也必须完全排除，不要画出、标注或暗示。"

const RESTRICTED_TEXT_PATTERNS = Object.freeze([
  /梵\s*蒂\s*[冈岡]/i,
  /vatican(?:\s+city)?/i,
  /vaticano/i,
  /holy\s+see/i,
  /圣\s*座/i,
  /羅馬\s*教廷/i,
  /罗马\s*教廷/i,
  /西\s*斯\s*廷/i,
  /sistine/i,
  /梵\s*蒂\s*[冈岡]\s*博物馆/i,
  /musei\s+vaticani/i,
  /vatican\s+museums?/i,
  /圣\s*彼\s*得\s*(?:大教堂|广场|廣場|宗座圣殿|宗座聖殿)/i,
  /st\.?\s*peter'?s\s*(?:basilica|square)/i,
  /basilica\s+di\s+san\s+pietro/i,
  /piazza\s+san\s+pietro/i,
  /apostolic\s+palace/i,
  /papal\s+palace/i,
  /教\s*皇\s*宫/i,
  /宗\s*座\s*宫/i,
])

const RESTRICTED_EXCLUSION_VERB_RE =
  /(?:不得出现|不得包含|不能出现|不能包含|不要出现|不要画出|不要标注|禁止出现|禁止包含|完全排除|必须完全排除|必须排除)/i

const RESTRICTED_EXCLUSION_SENTENCE_RE =
  /[^。！？.!?\n，,；;]*(?:不得出现|不得包含|不能出现|不能包含|不要出现|不要画出|不要标注|禁止出现|禁止包含|完全排除|必须完全排除|必须排除)[^。！？.!?\n，,；;]*(?:[。！？.!?\n，,；;]|$)/gi

function normalizeRestrictedScanText(value) {
  const raw = String(value ?? "")
  if (!raw) {
    return ""
  }
  return raw.normalize("NFKC").replace(/\p{Cf}/gu, "")
}

function containsRestrictedRaw(text) {
  return RESTRICTED_TEXT_PATTERNS.some((re) => re.test(text))
}

function withoutRestrictedDestinationGuard(value) {
  const text = normalizeRestrictedScanText(value)
  if (!text) {
    return ""
  }
  const normalizedGuard = normalizeRestrictedScanText(RESTRICTED_DESTINATION_GUARD_TEXT)
  const cleaned = text.split(normalizedGuard).join("")
  return cleaned.replace(RESTRICTED_EXCLUSION_SENTENCE_RE, (clause) => {
    const verbMatch = RESTRICTED_EXCLUSION_VERB_RE.exec(clause)
    if (!verbMatch) {
      return clause
    }
    const prefix = clause.slice(0, verbMatch.index)
    const suffix = clause.slice(verbMatch.index + verbMatch[0].length)
    if (!containsRestrictedRaw(prefix) && containsRestrictedRaw(suffix)) {
      return ""
    }
    return clause
  })
}

function stripRestrictedTermsForPrompt(value) {
  let out = withoutRestrictedDestinationGuard(value)
  for (const re of RESTRICTED_TEXT_PATTERNS) {
    out = out.replace(new RegExp(re.source, "gi"), " ")
  }
  return out.replace(/\s+/g, " ").trim()
}

// Ordered longest/most-specific first so compound terms match cleanly without double-reporting sub-spans
const AD_LAW_COMPLIANCE_RULES = Object.freeze([
  { term: "全网最低", re: /全网最低/g, replacement: "高性价比甄选", category: "极限价格词" },
  { term: "最便宜", re: /最便宜/g, replacement: "高性价比甄选", category: "极限价格词" },
  { term: "最低价", re: /最低价/g, replacement: "高性价比甄选", category: "极限价格词" },
  { term: "最划算", re: /最划算/g, replacement: "超值甄选", category: "极限价格词" },
  { term: "最顶级", re: /最顶级/g, replacement: "高定甄选", category: "绝对化用语" },
  { term: "顶奢", re: /顶奢/g, replacement: "高定甄选", category: "绝对化用语" },
  { term: "顶级", re: /顶级/g, replacement: "甄选高定", category: "绝对化用语" },
  { term: "极致", re: /极致/g, replacement: "纯粹深度", category: "绝对化用语" },
  { term: "国家级", re: /国家级/g, replacement: "高规格典藏", category: "绝对化用语" },
  { term: "世界级", re: /世界级/g, replacement: "享誉全球", category: "绝对化用语" },
  { term: "全网第一", re: /全网第一/g, replacement: "口碑甄选", category: "绝对化排名" },
  { term: "行业第一", re: /行业第一/g, replacement: "口碑甄选", category: "绝对化排名" },
  { term: "排名第一", re: /排名第一/g, replacement: "口碑甄选", category: "绝对化排名" },
  { term: "第一品牌", re: /第一品牌/g, replacement: "口碑定制品牌", category: "绝对化排名" },
  {
    term: "第一",
    re: /第一(?!天|次|站|晚|日|程|视角|时间|印象|眼)/g,
    replacement: "口碑甄选",
    category: "绝对化排名",
  },
  { term: "唯一", re: /唯一/g, replacement: "独具特色", category: "绝对化用语" },
  { term: "首选", re: /首选/g, replacement: "口碑之选", category: "绝对化用语" },
  { term: "100%出签", re: /100%\s*出签/gi, replacement: "资深签证团队1v1指导", category: "签证承诺风险" },
  { term: "百分百出签", re: /百分百出签/g, replacement: "资深签证团队1v1指导", category: "签证承诺风险" },
  { term: "必出签", re: /必出签/g, replacement: "资深签证团队1v1指导", category: "签证承诺风险" },
  { term: "保签", re: /保签/g, replacement: "资深签证团队1v1指导", category: "签证承诺风险" },
  { term: "包过", re: /包过/g, replacement: "专业材料把关指导", category: "签证承诺风险" },
  { term: "保过", re: /保过/g, replacement: "资深签证团队1v1指导", category: "签证承诺风险" },
  { term: "零风险", re: /零风险/g, replacement: "全程安心保障", category: "绝对安全承诺" },
  { term: "绝对安全", re: /绝对安全/g, replacement: "全程安心保障", category: "绝对安全承诺" },
])

function normalizeComplianceItems(textItems) {
  if (typeof textItems === "string") {
    return [{ field: "text", label: "文案", text: textItems }]
  }
  if (!Array.isArray(textItems)) {
    return []
  }
  return textItems.map((item, idx) => {
    if (typeof item === "string") {
      return { field: `field_${idx}`, label: `文本 ${idx + 1}`, text: item }
    }
    return {
      field: String(item?.field || `field_${idx}`),
      label: String(item?.label || item?.field || `文本 ${idx + 1}`),
      text: String(item?.text ?? ""),
    }
  })
}

export function scanTravelCompliance(textItems) {
  const items = normalizeComplianceItems(textItems)
  const blockedMatches = []
  const warnings = []

  for (const item of items) {
    if (!item.text.trim()) {
      continue
    }

    // 1. Hard-blocking restricted destination scan (parity with restricted_destinations.py)
    const scanText = withoutRestrictedDestinationGuard(item.text)
    if (scanText) {
      for (const pattern of RESTRICTED_TEXT_PATTERNS) {
        const m = pattern.exec(scanText)
        if (m) {
          blockedMatches.push({
            term: m[0],
            pattern: pattern.source,
            field: item.field,
            label: item.label,
          })
        }
      }
    }

    // 2. Soft non-blocking China Advertising Law & travel guarantee yellow-card scan
    const occupiedSpans = []
    for (const rule of AD_LAW_COMPLIANCE_RULES) {
      const re = new RegExp(rule.re.source, rule.re.flags)
      let m = re.exec(item.text)
      while (m) {
        const start = m.index
        const end = start + m[0].length
        const overlaps = occupiedSpans.some(([s, e]) => start < e && end > s)
        if (!overlaps) {
          occupiedSpans.push([start, end])
          const matchedTerm = m[0]
          warnings.push({
            term: matchedTerm,
            ruleTerm: rule.term,
            field: item.field,
            label: item.label,
            replacement: rule.replacement,
            category: rule.category,
            message: `【${item.label}】含《广告法》/旅行承诺敏感词「${matchedTerm}」，建议替换为「${rule.replacement}」`,
          })
        }
        m = re.exec(item.text)
      }
    }
  }

  const blocked = blockedMatches.length > 0
  return {
    blocked,
    blockedReason: blocked ? RESTRICTED_DESTINATION_ERROR : "",
    blockedMatches,
    warnings,
    hasWarnings: warnings.length > 0,
    clean: !blocked && warnings.length === 0,
  }
}

export function applyComplianceReplacement(text, term, replacement) {
  const src = String(text ?? "")
  const needle = String(term ?? "")
  const rep = String(replacement ?? "")
  if (!src || !needle) {
    return src
  }
  if (needle === "第一") {
    return src.replace(/第一(?!天|次|站|晚|日|程|视角|时间|印象|眼)/g, rep)
  }
  return src.replace(new RegExp(escapeRegExp(needle), "gi"), rep)
}

// ============================================================================
// 3. WCAG 2.1 Contrast & Multi-Zone Readability Guard
// ============================================================================

export function computeRelativeLuminance(hex) {
  const [r8, g8, b8] = hexToRgb(hex, [255, 255, 255])
  const linearize = (channel8) => {
    const c = clamp(channel8, 0, 255, 0) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linearize(r8) + 0.7152 * linearize(g8) + 0.0722 * linearize(b8)
}

function resolveBackgroundLuminance(bgLuminanceOrHex) {
  if (typeof bgLuminanceOrHex === "number" && Number.isFinite(bgLuminanceOrHex)) {
    return clamp(bgLuminanceOrHex, 0, 1, 0.25)
  }
  const str = String(bgLuminanceOrHex ?? "").trim()
  if (str.startsWith("#")) {
    return computeRelativeLuminance(str)
  }
  const parsed = Number(str)
  if (str !== "" && Number.isFinite(parsed)) {
    return clamp(parsed, 0, 1, 0.25)
  }
  return 0.25
}

export function computeWcagContrastRatio(fgHex, bgLuminanceOrHex) {
  const fgLum = computeRelativeLuminance(normalizeHex(fgHex, "#FFFFFF"))
  const bgLum = resolveBackgroundLuminance(bgLuminanceOrHex)
  const lMax = Math.max(fgLum, bgLum)
  const lMin = Math.min(fgLum, bgLum)
  const ratio = (lMax + 0.05) / (lMin + 0.05)
  return Number(ratio.toFixed(4))
}

export function auditTextLayersContrast(layers) {
  const list = Array.isArray(layers) ? layers : []
  const lowLayers = []

  for (const layer of list) {
    if (!layer) {
      continue
    }
    const fgHex = normalizeHex(layer.fgHex || layer.color, "#FFFFFF")
    const bgRef = layer.bgLuminance ?? layer.bgHex ?? 0.25
    const effect = String(layer.effect || "none")
    const ratio = computeWcagContrastRatio(fgHex, bgRef)

    const isProtectedOutline = effect === "outline"
    const isStrongShadow = effect === "strong-shadow"
    const isLow =
      !isProtectedOutline && ((ratio < 3.0 && !isStrongShadow) || (isStrongShadow && ratio < 2.1))

    if (isLow) {
      const threshold = isStrongShadow ? 2.1 : 3.0
      lowLayers.push({
        key: String(layer.key || ""),
        label: String(layer.label || layer.key || "文字图层"),
        fgHex,
        bgLuminance: Number(resolveBackgroundLuminance(bgRef).toFixed(4)),
        effect,
        ratio: Number(ratio.toFixed(2)),
        threshold,
        suggestion:
          ratio < 2.1
            ? "背景与文字撞色严重，建议切换反差字色、开启「反差描边护字」或加深局部渐变蒙版"
            : "对比度低于 3.0:1，建议开启「立体托字影 / 描边护字」或增强渐变蒙版",
      })
    }
  }

  const hasLowContrast = lowLayers.length > 0
  const summary = hasLowContrast
    ? `检测到 ${lowLayers.length} 处文字对比度偏低（${lowLayers.map((l) => `${l.label} ${l.ratio}:1`).join("、")}），建议开启描边护字或加深蒙版`
    : "所有文字图层对比度达标"

  return {
    hasLowContrast,
    lowLayers,
    summary,
  }
}

// ============================================================================
// 4. Bounded Undo/Redo History Stack (`createComposerHistoryStack`)
// ============================================================================

const COALESCE_WINDOW_MS = 260

export function createComposerHistoryStack(maxDepth = 30) {
  const limit = Math.max(1, Math.round(Number(maxDepth) || 30))
  let undoStack = []
  let redoStack = []

  function serialize(snapshot) {
    if (snapshot === undefined) {
      return null
    }
    const json = JSON.stringify(snapshot)
    return typeof json === "string" ? json : null
  }

  return {
    record(snapshot, { coalesceKey = "", now = Date.now() } = {}) {
      const json = serialize(snapshot)
      if (json === null) {
        return false
      }
      const ts = Number.isFinite(Number(now)) ? Number(now) : Date.now()
      const key = String(coalesceKey || "")
      const top = undoStack.length > 0 ? undoStack[undoStack.length - 1] : null

      // Deduplicate identical consecutive snapshots
      if (top && top.json === json) {
        if (key && top.coalesceKey === key) {
          top.timestamp = ts
        }
        return false
      }

      // Coalesce rapid slider drags with identical non-empty coalesceKey within 260ms in-place
      if (key && top && top.coalesceKey === key && ts - top.timestamp >= 0 && ts - top.timestamp <= COALESCE_WINDOW_MS) {
        top.json = json
        top.timestamp = ts
        redoStack = []
        return true
      }

      undoStack.push({ json, coalesceKey: key, timestamp: ts })
      if (undoStack.length > limit) {
        undoStack.shift()
      }
      redoStack = []
      return true
    },

    undo(currentSnapshot) {
      if (undoStack.length === 0) {
        return null
      }
      const currentJson = serialize(currentSnapshot)

      // Handle both recording styles seamlessly:
      // - Style A (before-mutation record): top !== currentSnapshot -> push currentSnapshot to redo, pop & return top.
      // - Style B (after-mutation checkpoint record): top === currentSnapshot -> move top to redo, pop & return previous.
      if (currentJson !== null && undoStack[undoStack.length - 1].json === currentJson) {
        if (undoStack.length < 2) {
          return null
        }
        const latest = undoStack.pop()
        redoStack.push({ json: latest.json, coalesceKey: "", timestamp: Date.now() })
        const target = undoStack.pop()
        return JSON.parse(target.json)
      }

      if (currentJson !== null) {
        redoStack.push({ json: currentJson, coalesceKey: "", timestamp: Date.now() })
        if (redoStack.length > limit) {
          redoStack.shift()
        }
      }
      const entry = undoStack.pop()
      return JSON.parse(entry.json)
    },

    redo(currentSnapshot) {
      if (redoStack.length === 0) {
        return null
      }
      const currentJson = serialize(currentSnapshot)
      if (currentJson !== null) {
        const top = undoStack.length > 0 ? undoStack[undoStack.length - 1] : null
        if (!top || top.json !== currentJson) {
          undoStack.push({ json: currentJson, coalesceKey: "", timestamp: Date.now() })
          if (undoStack.length > limit) {
            undoStack.shift()
          }
        }
      }
      const next = redoStack.pop()
      return JSON.parse(next.json)
    },

    canUndo() {
      return undoStack.length > 0
    },

    canRedo() {
      return redoStack.length > 0
    },

    clear() {
      undoStack = []
      redoStack = []
    },

    size() {
      return undoStack.length
    },
  }
}

// ============================================================================
// 5. Cross-Format Cover (3:4) <-> Promo (16:9) & Multi-Aspect Suite Converter
// ============================================================================

export const MULTI_SPEC_PRESETS = Object.freeze({
  "cover-3x4": Object.freeze({
    id: "cover-3x4",
    label: "3:4 商城/小红书首图",
    aspectRatio: "3:4",
    width: 1200,
    height: 1600,
    maxJpegBytes: 780_000,
    safeBox: Object.freeze({ x0: 48, y0: 48, x1: 1152, y1: 1552, width: 1104, height: 1504 }),
    platformSafeZone: null,
  }),
  "promo-16x9": Object.freeze({
    id: "promo-16x9",
    label: "16:9 横版推广图 <500KB",
    aspectRatio: "16:9",
    width: 1280,
    height: 720,
    maxJpegBytes: 490_000,
    safeBox: Object.freeze({ x0: 60, y0: 76, x1: 1220, y1: 653, width: 1160, height: 577 }),
    platformSafeZone: null,
  }),
  "square-1x1": Object.freeze({
    id: "square-1x1",
    label: "1:1 朋友圈/社群方图",
    aspectRatio: "1:1",
    width: 1080,
    height: 1080,
    maxJpegBytes: 680_000,
    safeBox: Object.freeze({ x0: 54, y0: 54, x1: 1026, y1: 1026, width: 972, height: 972 }),
    platformSafeZone: null,
  }),
  "story-9x16": Object.freeze({
    id: "story-9x16",
    label: "9:16 视频号/抖音竖版封面",
    aspectRatio: "9:16",
    width: 1080,
    height: 1920,
    maxJpegBytes: 880_000,
    safeBox: Object.freeze({ x0: 54, y0: 140, x1: 936, y1: 1540, width: 882, height: 1400 }),
    platformSafeZone: Object.freeze({
      topStatusBar: Object.freeze({ x: 0, y: 0, width: 1080, height: 140, label: "顶部状态栏与搜索框避让区" }),
      rightActionRail: Object.freeze({
        x: 936,
        y: 760,
        width: 144,
        height: 780,
        label: "右侧头像/点赞/评论/转发交互栏",
      }),
      bottomCaptionBar: Object.freeze({
        x: 0,
        y: 1540,
        width: 1080,
        height: 380,
        label: "底部账号名/文案描述/进度条遮挡区",
      }),
      usableBox: Object.freeze({ x0: 54, y0: 140, x1: 936, y1: 1540, width: 882, height: 1400 }),
    }),
  }),
})

function cloneCollagePreservingImages(collage) {
  if (!collage || typeof collage !== "object") {
    return { layoutKey: "single", gapPx: 8, gapColor: "rgba(255,255,255,0.88)", slots: [] }
  }
  const slots = Array.isArray(collage.slots)
    ? collage.slots.map((slot) => ({
        ...(slot ? deepCloneJson({ ...slot, image: undefined }, {}) : {}),
        image: slot?.image ?? null,
        zoom: clamp(slot?.zoom, 0.5, 3.0, 1.0),
        panX: clamp(slot?.panX, -1, 1, 0),
        panY: clamp(slot?.panY, -1, 1, 0),
        label: String(slot?.label || ""),
      }))
    : []
  return {
    layoutKey: String(collage.layoutKey || "single"),
    gapPx: clamp(Math.round(Number(collage.gapPx ?? 8)), 0, 40, 8),
    gapColor: String(collage.gapColor || "rgba(255,255,255,0.88)"),
    slots,
  }
}

function cloneStickerPreservingImage(sticker) {
  if (!sticker || typeof sticker !== "object") {
    return { enabled: false, size: 148, qrFrame: true, caption: "", position: "bottom-right" }
  }
  const cloned = deepCloneJson({ ...sticker, image: undefined }, {}) || {}
  if (sticker.image !== undefined) {
    cloned.image = sticker.image
  }
  return cloned
}

function buildFallbackPromoBase() {
  return {
    bgPrompt: "",
    compositionHint: "left-copy",
    bgZoom: 1,
    bgPanX: 0,
    bgPanY: 0,
    scrimMode: "left",
    adjustments: {
      preset: "original",
      brightness: 0,
      contrast: 0,
      saturation: 0,
      bgBlur: 0,
      vignette: 0,
      maskMode: "left",
      maskTone: "dark",
      maskCustomColor: "#0F241D",
      maskStrength: 42,
      maskSecondaryStrength: 44,
      maskReach: 62,
    },
    showGuides: true,
    linkCopyGroup: false,
    selectedLayer: "title",
    logo: { position: "top-left", variant: "auto" },
    title: {
      text: "",
      x: 88,
      y: 208,
      fontSize: 84,
      fontFamily: "sans",
      color: "#FFFFFF",
      charColors: [],
      charScales: [],
      charDecos: [],
      align: "left",
      shadow: true,
      effect: "soft-shadow",
      letterSpacing: "normal",
    },
    subtitle: {
      text: "",
      x: 90,
      y: 430,
      fontSize: 34,
      fontFamily: "sans",
      color: "#FFFFFF",
      charColors: [],
      charScales: [],
      charDecos: [],
      followTitleColor: true,
      align: "left",
      shadow: true,
      effect: "soft-shadow",
      letterSpacing: "normal",
    },
    cta: {
      enabled: true,
      text: "找 6 人游定制  →",
      x: 88,
      y: 516,
      fontSize: 32,
      fontFamily: "sans",
      style: "pill",
      bgColor: "#E64106",
      textColor: "#FFFFFF",
    },
    license: { position: "bottom-left", tone: "light" },
  }
}

function buildFallbackCoverBase() {
  return {
    templateStyle: "editorial",
    bgPrompt: "",
    compositionHint: "editorial-sandwich",
    bgZoom: 1,
    bgPanX: 0,
    bgPanY: 0,
    scrimMode: "editorial",
    adjustments: {
      preset: "original",
      brightness: 0,
      contrast: 0,
      saturation: 0,
      bgBlur: 0,
      vignette: 0,
      maskMode: "dual-vertical",
      maskTone: "dark",
      maskCustomColor: "#0F241D",
      maskStrength: 38,
      maskSecondaryStrength: 48,
      maskReach: 50,
    },
    showGuides: true,
    linkTitleGroup: false,
    selectedLayer: "title",
    logo: { position: "top-left", variant: "auto" },
    productId: { text: "", tone: "auto" },
    eyebrow: { enabled: false, text: "" },
    title: {
      text: "",
      y: 304,
      fontSize: 104,
      fontFamily: "serif",
      color: "#FAF4E4",
      charColors: [],
      charScales: [],
      charDecos: [],
      align: "center",
      shadow: true,
      effect: "soft-shadow",
      letterSpacing: "normal",
    },
    dualPill: {
      enabled: false,
      leftText: "1v1定制",
      rightText: "",
      theme: "bronze",
      y: 338,
      fontSize: 36,
    },
    subtitles: {
      y: 454,
      fontFamily: "serif",
      color: "#FAF4E4",
      followTitleColor: true,
      align: "center",
      gap: 20,
      shadow: true,
      effect: "soft-shadow",
      letterSpacing: "normal",
      rows: [],
    },
    price: {
      enabled: false,
      topTag: "不含机票",
      bottomTag: "4人出行",
      amount: "",
      unit: "元",
      suffixTop: "起",
      suffixBottom: "人",
      y: 1246,
      fontSize: 132,
      color: "#FFFFFF",
    },
    highlights: {
      style: "divider",
      y: 1404,
      fontSize: 34,
      fontFamily: "serif",
      color: "#FAF4E4",
      badgeEnabled: true,
      badgeText: "特别体验",
      items: [],
      cards: [],
    },
  }
}

export function convertCoverToPromoState(coverState, basePromoState) {
  const src = coverState || {}
  const next = deepCloneJson(basePromoState, null) || buildFallbackPromoBase()

  next.bgPrompt = String(src.bgPrompt ?? next.bgPrompt ?? "")

  // Adjustments: adapt dual-vertical -> left when Promo text is left-aligned; keep text-cushion/top/bottom
  if (src.adjustments && typeof src.adjustments === "object") {
    const clonedAdj = deepCloneJson(src.adjustments, {}) || {}
    const promoAlign = next.title?.align || "left"
    let maskMode = String(clonedAdj.maskMode || "left")
    if (maskMode === "dual-vertical") {
      maskMode = promoAlign === "left" ? "left" : promoAlign === "right" ? "right" : "top"
    }
    next.adjustments = {
      ...next.adjustments,
      ...clonedAdj,
      maskMode,
    }
  }

  // Title: carry over rich per-character arrays & typography, clamping fontSize into Promo 72..150
  const srcTitle = src.title || {}
  const titleColor = normalizeHex(srcTitle.color, next.title?.color || "#FFFFFF")
  next.title = {
    ...next.title,
    text: String(srcTitle.text ?? next.title?.text ?? ""),
    color: titleColor,
    charColors: Array.isArray(srcTitle.charColors) ? [...srcTitle.charColors] : [],
    charScales: Array.isArray(srcTitle.charScales) ? [...srcTitle.charScales] : [],
    charDecos: Array.isArray(srcTitle.charDecos) ? [...srcTitle.charDecos] : [],
    fontFamily: String(srcTitle.fontFamily || "").trim() || next.title?.fontFamily || "sans",
    effect: String(srcTitle.effect || next.title?.effect || "soft-shadow"),
    letterSpacing: String(srcTitle.letterSpacing || next.title?.letterSpacing || "normal"),
    fontSize: Math.round(clamp(srcTitle.fontSize, 72, 150, next.title?.fontSize || 84)),
  }

  // Subtitle: join coverState.subtitles.rows[0] (and row[1] if compact) or dualPill.rightText, preserving independent color
  const srcSubs = src.subtitles || {}
  const activeRows = (Array.isArray(srcSubs.rows) ? srcSubs.rows : [])
    .map((r) => String(r?.text || "").trim())
    .filter(Boolean)
  const pillRight = String(src.dualPill?.rightText || "").trim()
  const usePillPrimary = src.templateStyle === "showcase" && src.dualPill?.enabled && Boolean(pillRight)

  let promoSubText = ""
  if (usePillPrimary) {
    promoSubText = pillRight
  } else if (activeRows.length > 0) {
    promoSubText = activeRows.length >= 2 && Array.from(activeRows[0] + activeRows[1]).length <= 26
      ? `${activeRows[0]} · ${activeRows[1]}`
      : activeRows[0]
  } else if (pillRight) {
    promoSubText = pillRight
  } else {
    promoSubText = String(next.subtitle?.text || "")
  }

  const rawSubColor = srcSubs.color ? normalizeHex(srcSubs.color, titleColor) : titleColor
  const hasIndependentSubColor =
    srcSubs.followTitleColor === false || (Boolean(srcSubs.color) && rawSubColor !== titleColor)
  const firstRowSize = Array.isArray(srcSubs.rows) && srcSubs.rows[0]?.fontSize ? srcSubs.rows[0].fontSize : next.subtitle?.fontSize

  next.subtitle = {
    ...next.subtitle,
    text: promoSubText,
    color: hasIndependentSubColor ? rawSubColor : titleColor,
    followTitleColor: !hasIndependentSubColor,
    fontFamily: String(srcSubs.fontFamily || "").trim() || next.title.fontFamily,
    effect: String(srcSubs.effect || next.subtitle?.effect || next.title.effect),
    letterSpacing: String(srcSubs.letterSpacing || next.subtitle?.letterSpacing || "normal"),
    fontSize: Math.round(clamp(firstRowSize, 30, 60, next.subtitle?.fontSize || 34)),
    charColors: Array.isArray(srcSubs.charColors) ? [...srcSubs.charColors] : [],
    charScales: Array.isArray(srcSubs.charScales) ? [...srcSubs.charScales] : [],
    charDecos: Array.isArray(srcSubs.charDecos) ? [...srcSubs.charDecos] : [],
  }

  if (src.collage !== undefined) {
    next.collage = cloneCollagePreservingImages(src.collage)
  }
  if (src.badge !== undefined) {
    next.badge = deepCloneJson(src.badge, { key: "none" })
  }
  if (src.sticker !== undefined) {
    next.sticker = cloneStickerPreservingImage(src.sticker)
  }

  return next
}

export function convertPromoToCoverState(promoState, baseCoverState) {
  const src = promoState || {}
  const next = deepCloneJson(baseCoverState, null) || buildFallbackCoverBase()

  next.bgPrompt = String(src.bgPrompt ?? next.bgPrompt ?? "")

  if (src.adjustments && typeof src.adjustments === "object") {
    const clonedAdj = deepCloneJson(src.adjustments, {}) || {}
    const coverAlign = next.title?.align || "center"
    let maskMode = String(clonedAdj.maskMode || "dual-vertical")
    if ((maskMode === "left" || maskMode === "right") && coverAlign === "center") {
      maskMode = "dual-vertical"
    }
    next.adjustments = {
      ...next.adjustments,
      ...clonedAdj,
      maskMode,
    }
  }

  const srcTitle = src.title || {}
  const titleColor = normalizeHex(srcTitle.color, next.title?.color || "#FAF4E4")
  next.title = {
    ...next.title,
    text: String(srcTitle.text ?? next.title?.text ?? ""),
    color: titleColor,
    charColors: Array.isArray(srcTitle.charColors) ? [...srcTitle.charColors] : [],
    charScales: Array.isArray(srcTitle.charScales) ? [...srcTitle.charScales] : [],
    charDecos: Array.isArray(srcTitle.charDecos) ? [...srcTitle.charDecos] : [],
    fontFamily: String(srcTitle.fontFamily || "").trim() || next.title?.fontFamily || "serif",
    effect: String(srcTitle.effect || next.title?.effect || "soft-shadow"),
    letterSpacing: String(srcTitle.letterSpacing || next.title?.letterSpacing || "normal"),
    fontSize: Math.round(clamp(srcTitle.fontSize, 56, 148, next.title?.fontSize || 104)),
  }

  const srcSub = src.subtitle || {}
  const rawSubText = String(srcSub.text ?? "").trim()
  const subParts = rawSubText
    ? rawSubText
        .split(/\r?\n|\s*·\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3)
    : []
  const baseSubFontSize = Math.round(clamp(srcSub.fontSize, 24, 84, 48))
  const rows = subParts.map((line, idx) => ({
    text: line,
    fontSize: idx === 0 ? baseSubFontSize : Math.max(24, Math.round(baseSubFontSize * 0.78)),
  }))

  const rawSubColor = srcSub.color ? normalizeHex(srcSub.color, titleColor) : titleColor
  const hasIndependentSubColor =
    srcSub.followTitleColor === false || (Boolean(srcSub.color) && rawSubColor !== titleColor)

  next.subtitles = {
    ...next.subtitles,
    color: hasIndependentSubColor ? rawSubColor : titleColor,
    followTitleColor: !hasIndependentSubColor,
    fontFamily: String(srcSub.fontFamily || "").trim() || next.title.fontFamily,
    effect: String(srcSub.effect || next.subtitles?.effect || next.title.effect),
    letterSpacing: String(srcSub.letterSpacing || next.subtitles?.letterSpacing || "normal"),
    rows: rows.length > 0 ? rows : next.subtitles?.rows || [],
  }

  if (src.collage !== undefined) {
    next.collage = cloneCollagePreservingImages(src.collage)
  }
  if (src.badge !== undefined) {
    next.badge = deepCloneJson(src.badge, { key: "none" })
  }
  if (src.sticker !== undefined) {
    next.sticker = cloneStickerPreservingImage(src.sticker)
  }

  return next
}

// ============================================================================
// 6. Multi-Photo Collage Grid Engine
// ============================================================================

export const COLLAGE_LAYOUTS = Object.freeze({
  single: Object.freeze({
    id: "single",
    label: "单图全屏",
    slotCount: 1,
    defaultLabels: Object.freeze(["主视觉大片"]),
  }),
  "hero-bottom-2": Object.freeze({
    id: "hero-bottom-2",
    label: "上主景 + 下双实拍图",
    slotCount: 3,
    defaultLabels: Object.freeze(["主视觉大片", "实拍图 ② 酒店/专车", "实拍图 ③ 特色体验"]),
  }),
  "hero-right-2": Object.freeze({
    id: "hero-right-2",
    label: "左主景 + 右双实拍图",
    slotCount: 3,
    defaultLabels: Object.freeze(["主视觉大片", "实拍图 ② 酒店/专车", "实拍图 ③ 特色体验"]),
  }),
  "split-2": Object.freeze({
    id: "split-2",
    label: "双景对比拼图",
    slotCount: 2,
    defaultLabels: Object.freeze(["实拍主景 ①", "实拍图 ② 酒店/专车"]),
  }),
})

export function computeCollageSlotRects(cw, ch, layoutKey = "single", gapPx = 8) {
  const w = Math.max(1, Math.round(Number(cw) || 1200))
  const h = Math.max(1, Math.round(Number(ch) || 1600))
  const key = Object.prototype.hasOwnProperty.call(COLLAGE_LAYOUTS, layoutKey) ? layoutKey : "single"
  const maxGap = Math.max(0, Math.floor(Math.min(w, h) * 0.12))
  const gap = key === "single" ? 0 : clamp(Math.round(Number(gapPx ?? 8)), 0, maxGap, 8)

  if (key === "hero-bottom-2") {
    const topH = Math.max(1, Math.round((h - gap) * 0.66))
    const botY = topH + gap
    const botH = Math.max(1, h - botY)
    const leftW = Math.max(1, Math.round((w - gap) / 2))
    const rightX = leftW + gap
    const rightW = Math.max(1, w - rightX)
    return [
      { index: 0, x: 0, y: 0, width: w, height: topH, role: "hero" },
      { index: 1, x: 0, y: botY, width: leftW, height: botH, role: "sub-1" },
      { index: 2, x: rightX, y: botY, width: rightW, height: botH, role: "sub-2" },
    ]
  }

  if (key === "hero-right-2") {
    const leftW = Math.max(1, Math.round((w - gap) * 0.62))
    const rightX = leftW + gap
    const rightW = Math.max(1, w - rightX)
    const topH = Math.max(1, Math.round((h - gap) / 2))
    const botY = topH + gap
    const botH = Math.max(1, h - botY)
    return [
      { index: 0, x: 0, y: 0, width: leftW, height: h, role: "hero" },
      { index: 1, x: rightX, y: 0, width: rightW, height: topH, role: "sub-1" },
      { index: 2, x: rightX, y: botY, width: rightW, height: botH, role: "sub-2" },
    ]
  }

  if (key === "split-2") {
    if (h > w) {
      const topH = Math.max(1, Math.round((h - gap) / 2))
      const botY = topH + gap
      const botH = Math.max(1, h - botY)
      return [
        { index: 0, x: 0, y: 0, width: w, height: topH, role: "split-top" },
        { index: 1, x: 0, y: botY, width: w, height: botH, role: "split-bottom" },
      ]
    }
    const leftW = Math.max(1, Math.round((w - gap) / 2))
    const rightX = leftW + gap
    const rightW = Math.max(1, w - rightX)
    return [
      { index: 0, x: 0, y: 0, width: leftW, height: h, role: "split-left" },
      { index: 1, x: rightX, y: 0, width: rightW, height: h, role: "split-right" },
    ]
  }

  return [{ index: 0, x: 0, y: 0, width: w, height: h, role: "hero" }]
}

export function hitTestCollageSlot(cw, ch, layoutKey, x, y, gapPx = 8) {
  const px = Number(x)
  const py = Number(y)
  if (!Number.isFinite(px) || !Number.isFinite(py) || px < 0 || py < 0 || px > cw || py > ch) {
    return -1
  }
  const rects = computeCollageSlotRects(cw, ch, layoutKey, gapPx)
  for (const r of rects) {
    if (px >= r.x && px <= r.x + r.width && py >= r.y && py <= r.y + r.height) {
      return r.index
    }
  }
  return -1
}

function getDrawableImageSize(img) {
  if (!img || typeof img !== "object") {
    return null
  }
  if (img.complete === false) {
    return null
  }
  const w = Number(img.naturalWidth || img.videoWidth || img.width || 0)
  const h = Number(img.naturalHeight || img.videoHeight || img.height || 0)
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return null
  }
  return { width: w, height: h }
}

function drawCollagePlaceholderCard(ctx, rect, labelText, placeholderTone = "emerald") {
  const isSlate = placeholderTone === "slate"
  const c0 = isSlate ? "#1A2330" : "#0F2620"
  const c1 = isSlate ? "#111822" : "#091814"

  if (typeof ctx.createLinearGradient === "function") {
    const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.width, rect.y + rect.height)
    if (grad && typeof grad.addColorStop === "function") {
      grad.addColorStop(0, c0)
      grad.addColorStop(1, c1)
      ctx.fillStyle = grad
    } else {
      ctx.fillStyle = c0
    }
  } else {
    ctx.fillStyle = c0
  }
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height)

  const inset = Math.max(10, Math.round(Math.min(rect.width, rect.height) * 0.055))
  if (rect.width > inset * 3 && rect.height > inset * 3 && typeof ctx.stroke === "function") {
    ctx.strokeStyle = "rgba(245, 223, 176, 0.28)"
    ctx.lineWidth = 1.5
    drawRoundedRectPath(ctx, rect.x + inset, rect.y + inset, rect.width - inset * 2, rect.height - inset * 2, 10)
    ctx.stroke()
  }

  const fontSize = clamp(Math.round(Math.min(rect.width, rect.height) * 0.085), 16, 32, 24)
  ctx.font = `600 ${fontSize}px ${SANS_FONT_STACK}`
  ctx.fillStyle = "#F5DFB0"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  const cx = Math.round(rect.x + rect.width / 2)
  const cy = Math.round(rect.y + rect.height / 2)
  ctx.fillText(labelText, cx, cy)
}

export function renderCollageBackground(
  ctx,
  {
    width = 1200,
    height = 1600,
    layoutKey = "single",
    slots = [],
    gapPx = 8,
    gapColor = "rgba(255,255,255,0.88)",
    toneFilter = "none",
    placeholderTone = "emerald",
    includePlaceholders = true,
  } = {},
) {
  const w = Math.max(1, Math.round(Number(width) || 1200))
  const h = Math.max(1, Math.round(Number(height) || 1600))
  const key = Object.prototype.hasOwnProperty.call(COLLAGE_LAYOUTS, layoutKey) ? layoutKey : "single"
  const layoutSpec = COLLAGE_LAYOUTS[key]
  const gap = key === "single" ? 0 : clamp(Math.round(Number(gapPx ?? 8)), 0, Math.floor(Math.min(w, h) * 0.12), 8)
  const rects = computeCollageSlotRects(w, h, key, gap)
  const slotList = Array.isArray(slots) ? slots : []
  const renderedSlots = []

  // Base backdrop
  ctx.save()
  ctx.fillStyle = "#0C1513"
  ctx.fillRect(0, 0, w, h)
  ctx.restore()

  for (const rect of rects) {
    const slot = slotList[rect.index] || {}
    const imgDims = getDrawableImageSize(slot.image)
    const fallbackLabel =
      layoutSpec.defaultLabels[rect.index] ||
      (rect.index === 1 ? "实拍图 ② 酒店/专车" : `实拍图 ${rect.index + 1}`)
    const label = String(slot.label || fallbackLabel)

    ctx.save()
    ctx.beginPath()
    if (typeof ctx.rect === "function") {
      ctx.rect(rect.x, rect.y, rect.width, rect.height)
    } else {
      drawRoundedRectPath(ctx, rect.x, rect.y, rect.width, rect.height, 0)
    }
    if (typeof ctx.clip === "function") {
      ctx.clip()
    }

    if (imgDims) {
      const safeZoom = clamp(slot.zoom, 0.5, 3.0, 1.0)
      const baseScale = Math.max(rect.width / imgDims.width, rect.height / imgDims.height)
      const dw = imgDims.width * baseScale * safeZoom
      const dh = imgDims.height * baseScale * safeZoom
      const maxOffsetX = Math.abs(dw - rect.width) / 2
      const maxOffsetY = Math.abs(dh - rect.height) / 2
      const panX = clamp(slot.panX, -1, 1, 0)
      const panY = clamp(slot.panY, -1, 1, 0)
      const dx = rect.x + (rect.width - dw) / 2 + panX * maxOffsetX
      const dy = rect.y + (rect.height - dh) / 2 + panY * maxOffsetY

      if (safeZoom < 1) {
        ctx.fillStyle = "#0C1513"
        ctx.fillRect(rect.x, rect.y, rect.width, rect.height)
      }
      if (toneFilter && toneFilter !== "none") {
        ctx.filter = toneFilter
      }
      ctx.drawImage(slot.image, dx, dy, dw, dh)
      ctx.filter = "none"
      renderedSlots.push({ index: rect.index, type: "image", rect, dx, dy, dw, dh })
    } else if (includePlaceholders !== false) {
      drawCollagePlaceholderCard(ctx, rect, label, placeholderTone)
      renderedSlots.push({ index: rect.index, type: "placeholder", rect, label })
    } else {
      renderedSlots.push({ index: rect.index, type: "empty", rect })
    }

    ctx.restore()
  }

  // Crisp separator lines between cells
  if (key !== "single" && gap > 0) {
    ctx.save()
    ctx.fillStyle = gapColor || "rgba(255,255,255,0.88)"
    if (key === "hero-bottom-2") {
      ctx.fillRect(0, rects[0].height, w, gap)
      ctx.fillRect(rects[1].width, rects[1].y, gap, rects[1].height)
    } else if (key === "hero-right-2") {
      ctx.fillRect(rects[0].width, 0, gap, h)
      ctx.fillRect(rects[1].x, rects[1].height, rects[1].width, gap)
    } else if (key === "split-2") {
      if (h > w) {
        ctx.fillRect(0, rects[0].height, w, gap)
      } else {
        ctx.fillRect(rects[0].width, 0, gap, h)
      }
    }
    ctx.restore()
  }

  return { layoutKey: key, gapPx: gap, rects, renderedSlots }
}

// ============================================================================
// 7. 6renyou Vector Marketing Corner Badges & Custom Sticker / WeChat QR Layer
// ============================================================================

export const BADGE_FONT_SIZE = Object.freeze({
  min: 18,
  max: 56,
  default: 26,
})

export function clampBadgeFontSize(size, fallback = BADGE_FONT_SIZE.default) {
  if (size === null || size === undefined || size === "") {
    return Math.round(clamp(fallback, BADGE_FONT_SIZE.min, BADGE_FONT_SIZE.max, BADGE_FONT_SIZE.default))
  }
  return Math.round(clamp(size, BADGE_FONT_SIZE.min, BADGE_FONT_SIZE.max, fallback))
}

export const MARKETING_BADGES = Object.freeze({
  none: Object.freeze({
    id: "none",
    label: "无角标",
    text: "",
    shape: "none",
    bgColor: "transparent",
    borderColor: "transparent",
    textColor: "#FFFFFF",
    accentColor: "#F0B94B",
  }),
  "private-group": Object.freeze({
    id: "private-group",
    label: "私家小团",
    text: "私家小团 · 2人成行",
    shape: "plaque",
    bgColor: "#102A22",
    borderColor: "#F5DFB0",
    textColor: "#FAF4E4",
    accentColor: "#F0B94B",
  }),
  "all-inclusive": Object.freeze({
    id: "all-inclusive",
    label: "一价全包",
    text: "一价全包 · 0自费",
    shape: "plaque",
    bgColor: "#231911",
    borderColor: "#F0B94B",
    textColor: "#FAF4E4",
    accentColor: "#F0B94B",
  }),
  "early-bird": Object.freeze({
    id: "early-bird",
    label: "早鸟特惠",
    text: "早鸟立减 · 限时特惠",
    shape: "plaque",
    bgColor: "#8E2916",
    borderColor: "#FFDCC8",
    textColor: "#FFFFFF",
    accentColor: "#F5DFB0",
  }),
  "visa-free": Object.freeze({
    id: "visa-free",
    label: "免签直飞",
    text: "免签直飞 · 说走就走",
    shape: "plaque",
    bgColor: "#122C46",
    borderColor: "#D9ECFF",
    textColor: "#FFFFFF",
    accentColor: "#8CCBFF",
  }),
  "cinnabar-seal": Object.freeze({
    id: "cinnabar-seal",
    label: "东方朱砂闲章",
    text: "秘境私享",
    shape: "seal",
    bgColor: "#A62B2B",
    borderColor: "#FAF4E4",
    textColor: "#FAF4E4",
    accentColor: "#A62B2B",
  }),
  custom: Object.freeze({
    id: "custom",
    label: "自定义企业角标",
    text: "6人游高定 · 专属定制",
    shape: "plaque",
    bgColor: "#142620",
    borderColor: "#F0B94B",
    textColor: "#FAF4E4",
    accentColor: "#F0B94B",
  }),
})

function resolveBadgeKey(badge) {
  if (!badge || typeof badge !== "object" || badge.enabled === false) {
    return "none"
  }
  const rawKey = String(badge.key || badge.type || badge.style || badge.preset || badge.id || "none").trim()
  return Object.prototype.hasOwnProperty.call(MARKETING_BADGES, rawKey) ? rawKey : "none"
}

export function computeMarketingBadgeRect(cw, ch, safeBox, badge) {
  const key = resolveBadgeKey(badge)
  if (key === "none") {
    return null
  }
  const spec = MARKETING_BADGES[key]
  const box = normalizeSafeBox(cw, ch, safeBox)
  const shortSide = Math.min(Math.max(320, Number(cw) || 1200), Math.max(320, Number(ch) || 1600))
  const baseScale = clamp(shortSide / 1080, 0.65, 1.35, 1) * clamp(badge?.scale, 0.65, 1.6, 1)

  const overrideText = String(badge?.customText ?? "").trim()
  const displayText = overrideText || spec.text
  const rawExplicitSize = badge?.fontSize
  const hasExplicitFontSize =
    rawExplicitSize !== null &&
    rawExplicitSize !== undefined &&
    rawExplicitSize !== "" &&
    Number.isFinite(Number(rawExplicitSize)) &&
    Number(rawExplicitSize) > 0

  let width = 0
  let height = 0
  let fontSize = 26

  if (spec.shape === "seal") {
    if (hasExplicitFontSize) {
      const requestedSize = clampBadgeFontSize(rawExplicitSize)
      const targetSide = Math.round(requestedSize / 0.34)
      const side = Math.min(box.width, box.height, Math.max(52, targetSide))
      width = side
      height = side
      fontSize = Math.min(requestedSize, Math.max(16, Math.round(width * 0.34)))
    } else {
      const side = Math.min(box.width, box.height, Math.round(112 * baseScale))
      width = Math.max(64, side)
      height = width
      fontSize = Math.round(width * 0.34)
    }
  } else if (hasExplicitFontSize) {
    fontSize = clampBadgeFontSize(rawExplicitSize)
    while (
      fontSize > 16 &&
      measureTextApprox(null, displayText, fontSize) + Math.round(fontSize * 2.5) > box.width
    ) {
      fontSize -= 1
    }
    const textW = measureTextApprox(null, displayText, fontSize)
    height = Math.max(36, Math.round(fontSize * 2.05))
    width = Math.min(box.width, Math.max(120, textW + Math.round(fontSize * 2.5)))
  } else {
    fontSize = Math.max(18, Math.round(26 * baseScale))
    const textW = measureTextApprox(null, displayText, fontSize)
    height = Math.max(40, Math.round(fontSize * 2.05))
    width = Math.min(box.width, Math.max(132, textW + Math.round(fontSize * 2.5)))
  }

  const pos = String(badge?.position || "top-right")
  let targetX = box.x1 - width
  let targetY = box.y0
  if (pos === "top-left") {
    targetX = box.x0
    targetY = box.y0
  } else if (pos === "bottom-right") {
    targetX = box.x1 - width
    targetY = box.y1 - height
  } else if (pos === "bottom-left") {
    targetX = box.x0
    targetY = box.y1 - height
  } else if (pos === "custom") {
    targetX = Number.isFinite(Number(badge?.x)) ? Number(badge.x) : box.x1 - width
    targetY = Number.isFinite(Number(badge?.y)) ? Number(badge.y) : box.y0
  }

  const maxX = Math.max(box.x0, box.x1 - width)
  const maxY = Math.max(box.y0, box.y1 - height)
  const x = Math.round(clamp(targetX, box.x0, maxX, box.x1 - width))
  const y = Math.round(clamp(targetY, box.y0, maxY, box.y0))

  return {
    x,
    y,
    width,
    height,
    fontSize,
    key,
    shape: spec.shape,
    text: displayText,
    position: ["top-right", "top-left", "bottom-right", "bottom-left", "custom"].includes(pos) ? pos : "top-right",
  }
}

export function renderMarketingBadge(ctx, cw, ch, safeBox, badge) {
  const rect = computeMarketingBadgeRect(cw, ch, safeBox, badge)
  if (!rect) {
    return null
  }
  const spec = MARKETING_BADGES[rect.key]

  ctx.save()

  if (rect.shape === "seal") {
    // Traditional 2x2 carved Eastern cinnabar square seal (#A62B2B)
    ctx.shadowColor = "rgba(8, 10, 14, 0.36)"
    ctx.shadowBlur = 14
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 4
    ctx.fillStyle = "#A62B2B"
    drawRoundedRectPath(ctx, rect.x, rect.y, rect.width, rect.height, 8)
    ctx.fill()

    ctx.shadowColor = "transparent"
    const inset = Math.max(5, Math.round(rect.width * 0.065))
    const innerX = rect.x + inset
    const innerY = rect.y + inset
    const innerW = rect.width - inset * 2
    const innerH = rect.height - inset * 2

    ctx.strokeStyle = "rgba(250, 244, 228, 0.92)"
    ctx.lineWidth = Math.max(2, Math.round(rect.width * 0.024))
    drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, 4)
    ctx.stroke()

    // Subtle carved quadrant crosshairs
    ctx.strokeStyle = "rgba(250, 244, 228, 0.28)"
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(innerX + innerW / 2, innerY + 4)
    ctx.lineTo(innerX + innerW / 2, innerY + innerH - 4)
    ctx.moveTo(innerX + 4, innerY + innerH / 2)
    ctx.lineTo(innerX + innerW - 4, innerY + innerH / 2)
    ctx.stroke()

    const sealChars = Array.from(rect.text.replace(/\s+/g, "")).slice(0, 4)
    while (sealChars.length < 4) {
      sealChars.push(["秘", "境", "私", "享"][sealChars.length])
    }
    ctx.fillStyle = spec.textColor
    ctx.font = `700 ${rect.fontSize}px ${SERIF_FONT_STACK}`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    // Traditional right-column top->bottom, then left-column top->bottom (or readable 2x2)
    const qx1 = innerX + innerW * 0.27
    const qx2 = innerX + innerW * 0.73
    const qy1 = innerY + innerH * 0.28
    const qy2 = innerY + innerH * 0.73
    ctx.fillText(sealChars[0], qx1, qy1)
    ctx.fillText(sealChars[1], qx2, qy1)
    ctx.fillText(sealChars[2], qx1, qy2)
    ctx.fillText(sealChars[3], qx2, qy2)

    ctx.restore()
    return rect
  }

  // Editorial 6renyou vector corner plaque / pill
  const radius = Math.round(rect.height / 2)
  ctx.shadowColor = "rgba(6, 10, 16, 0.34)"
  ctx.shadowBlur = 16
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 4
  ctx.fillStyle = spec.bgColor
  drawRoundedRectPath(ctx, rect.x, rect.y, rect.width, rect.height, radius)
  ctx.fill()

  ctx.shadowColor = "transparent"
  ctx.strokeStyle = spec.borderColor
  ctx.lineWidth = 1.6
  drawRoundedRectPath(ctx, rect.x + 1.5, rect.y + 1.5, rect.width - 3, rect.height - 3, radius - 1.5)
  ctx.stroke()

  // Vector 4-point diamond accent emblem on left
  const emblemCx = rect.x + Math.round(rect.fontSize * 0.95)
  const emblemCy = rect.y + Math.round(rect.height / 2)
  const diamondR = Math.max(4, Math.round(rect.fontSize * 0.24))
  ctx.fillStyle = spec.accentColor
  ctx.beginPath()
  ctx.moveTo(emblemCx, emblemCy - diamondR)
  ctx.lineTo(emblemCx + diamondR, emblemCy)
  ctx.lineTo(emblemCx, emblemCy + diamondR)
  ctx.lineTo(emblemCx - diamondR, emblemCy)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = spec.textColor
  ctx.font = `600 ${rect.fontSize}px ${SANS_FONT_STACK}`
  ctx.textAlign = "left"
  ctx.textBaseline = "middle"
  const textX = emblemCx + diamondR + Math.round(rect.fontSize * 0.42)
  ctx.fillText(rect.text, textX, emblemCy)

  ctx.restore()
  return rect
}

export function computeCustomStickerRect(cw, ch, safeBox, sticker) {
  if (!sticker || typeof sticker !== "object" || sticker.enabled === false) {
    return null
  }
  const box = normalizeSafeBox(cw, ch, safeBox)
  const size = Math.round(clamp(sticker.size, 72, 280, 148))
  const rawAspect = Number(sticker.aspectRatio)
  const aspect = Number.isFinite(rawAspect) && rawAspect > 0.1 && rawAspect < 10 ? rawAspect : 1

  let imageWidth = size
  let imageHeight = size
  if (aspect > 1) {
    imageHeight = Math.max(36, Math.round(size / aspect))
  } else if (aspect < 1) {
    imageWidth = Math.max(36, Math.round(size * aspect))
  }

  const caption = String(sticker.caption ?? "").trim()
  const qrFrame = Boolean(sticker.qrFrame ?? sticker.whiteFrame ?? sticker.frame ?? caption.length > 0)

  const pad = qrFrame ? Math.max(10, Math.round(size * 0.09)) : 0
  const captionFontSize = qrFrame && caption ? clamp(Math.round(size * 0.135), 14, 26, 18) : 0
  const captionHeight = captionFontSize > 0 ? Math.round(captionFontSize * 1.6) : 0
  const minCaptionW = captionFontSize > 0 ? measureTextApprox(null, caption, captionFontSize) + pad * 2 : 0

  const width = Math.min(box.width, Math.max(imageWidth + pad * 2, minCaptionW))
  const height = Math.min(box.height, imageHeight + pad * 2 + captionHeight)

  const pos = String(sticker.position || "bottom-right")
  let defaultX = box.x1 - width
  let defaultY = box.y1 - height
  if (pos === "bottom-left") {
    defaultX = box.x0
    defaultY = box.y1 - height
  } else if (pos === "top-right") {
    defaultX = box.x1 - width
    defaultY = box.y0
  } else if (pos === "top-left") {
    defaultX = box.x0
    defaultY = box.y0
  }

  const rawX = Number.isFinite(Number(sticker.x)) ? Number(sticker.x) : defaultX
  const rawY = Number.isFinite(Number(sticker.y)) ? Number(sticker.y) : defaultY
  const maxX = Math.max(box.x0, box.x1 - width)
  const maxY = Math.max(box.y0, box.y1 - height)
  const x = Math.round(clamp(rawX, box.x0, maxX, defaultX))
  const y = Math.round(clamp(rawY, box.y0, maxY, defaultY))

  const imageX = Math.round(x + (width - imageWidth) / 2)
  const imageY = y + pad

  return {
    x,
    y,
    width,
    height,
    size,
    qrFrame,
    caption,
    captionFontSize,
    pad,
    imageRect: {
      x: imageX,
      y: imageY,
      width: imageWidth,
      height: imageHeight,
    },
  }
}

export function renderCustomSticker(ctx, cw, ch, safeBox, sticker, stickerImg = null) {
  const resolvedImg = stickerImg || sticker?.image || null
  const imgDims = getDrawableImageSize(resolvedImg)
  const stickerWithAspect =
    imgDims && !Number.isFinite(Number(sticker?.aspectRatio))
      ? { ...sticker, aspectRatio: imgDims.width / imgDims.height }
      : sticker

  const rect = computeCustomStickerRect(cw, ch, safeBox, stickerWithAspect)
  if (!rect) {
    return null
  }
  if (!imgDims && !sticker?.placeholder) {
    return null
  }

  ctx.save()

  if (rect.qrFrame) {
    const cardRadius = Math.max(10, Math.round(rect.size * 0.08))
    ctx.shadowColor = "rgba(6, 12, 20, 0.28)"
    ctx.shadowBlur = 18
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 5
    ctx.fillStyle = "rgba(255, 255, 255, 0.96)"
    drawRoundedRectPath(ctx, rect.x, rect.y, rect.width, rect.height, cardRadius)
    ctx.fill()

    ctx.shadowColor = "transparent"
    ctx.strokeStyle = "rgba(16, 42, 34, 0.14)"
    ctx.lineWidth = 1
    drawRoundedRectPath(ctx, rect.x + 0.5, rect.y + 0.5, rect.width - 1, rect.height - 1, cardRadius)
    ctx.stroke()
  }

  if (imgDims) {
    ctx.drawImage(
      resolvedImg,
      rect.imageRect.x,
      rect.imageRect.y,
      rect.imageRect.width,
      rect.imageRect.height,
    )
  }

  if (rect.qrFrame && rect.caption && rect.captionFontSize > 0) {
    ctx.fillStyle = "#18221F"
    ctx.font = `600 ${rect.captionFontSize}px ${SANS_FONT_STACK}`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    const captionY = rect.imageRect.y + rect.imageRect.height + Math.round((rect.height - (rect.imageRect.y - rect.y) - rect.imageRect.height) / 2)
    ctx.fillText(rect.caption, Math.round(rect.x + rect.width / 2), captionY)
  }

  ctx.restore()
  return rect
}
