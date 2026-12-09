import {
  buildCanvasToneFilter,
  createDefaultImageAdjustments,
  drawStyledTextLine,
  isDarkTextColor,
  measureStyledTextWidth,
  normalizeCharColors,
  normalizeHexColor,
  renderLocalGradientAndVignette,
  splitStyledTextLines,
} from "./canvas-effects.mjs?v=0.1.89"
import { PROMO_FONT_FAMILIES, PROMO_LOGO_VARIANTS, clampNumber } from "./promo-composer.mjs?v=0.1.89"

export const COVER_SPEC = Object.freeze({
  width: 1200,
  height: 1600,
  maxJpegBytes: 780_000, // High-definition 1200x1600 JPG strictly < 800 KB
  safeMargin: Object.freeze({
    left: 48,
    right: 48,
    top: 48,
    bottom: 48,
  }),
  safeBox: Object.freeze({
    x0: 48,
    y0: 48,
    x1: 1152,
    y1: 1552,
    width: 1104,
    height: 1504,
  }),
  titleSize: Object.freeze({ min: 56, max: 148, default: 104 }),
  subtitleSize: Object.freeze({ min: 24, max: 84, default: 56 }),
  dualPillSize: Object.freeze({ min: 24, max: 52, default: 36 }),
  priceSize: Object.freeze({ min: 72, max: 168, default: 132 }),
  highlightSize: Object.freeze({ min: 22, max: 46, default: 34 }),
})

export const COVER_BG_ZOOM = Object.freeze({
  min: 0.5,
  max: 3.0,
  default: 1.0,
  buttonStep: 0.1,
})

const ID_PREFIX_RE = /^\s*(?:ID|id|Id)\s*[:：]?\s*/

export function formatCoverProductId(raw) {
  const text = String(raw ?? "").trim()
  if (!text) {
    return ""
  }
  const stripped = text.replace(ID_PREFIX_RE, "").trim()
  if (!stripped) {
    return ""
  }
  return `ID: ${stripped.slice(0, 32)}`
}

export function clampCoverBgZoom(value) {
  return Number(clampNumber(value, COVER_BG_ZOOM.min, COVER_BG_ZOOM.max, COVER_BG_ZOOM.default).toFixed(4))
}

export function clampCoverTitleSize(size) {
  return Math.round(
    clampNumber(size, COVER_SPEC.titleSize.min, COVER_SPEC.titleSize.max, COVER_SPEC.titleSize.default),
  )
}

export function clampCoverSubtitleSize(size, fallback = COVER_SPEC.subtitleSize.default) {
  return Math.round(clampNumber(size, COVER_SPEC.subtitleSize.min, COVER_SPEC.subtitleSize.max, fallback))
}

export function clampCoverHighlightSize(size) {
  return Math.round(
    clampNumber(size, COVER_SPEC.highlightSize.min, COVER_SPEC.highlightSize.max, COVER_SPEC.highlightSize.default),
  )
}

export function normalizeCoverFontKey(value) {
  return value === "sans" ? "sans" : "serif"
}

export function createDefaultCoverState(preset = "editorial") {
  const base = {
    templateStyle: "editorial", // "editorial" (1200.png) | "showcase" (1200-2.png)
    bgPrompt: "西双版纳原始热带雨林溪谷，阳光穿透树冠洒在苔藓巨木上，自然秘境探险氛围",
    compositionHint: "editorial-sandwich",
    bgZoom: 1,
    bgPanX: 0,
    bgPanY: 0,
    scrimMode: "editorial",
    adjustments: createDefaultImageAdjustments({
      defaultMaskMode: "dual-vertical",
      defaultStrength: 38,
      defaultSecondaryStrength: 48,
      defaultReach: 50,
    }),
    showGuides: true,
    linkTitleGroup: false,
    selectedLayer: "title", // "title" | "dualPill" | "subtitles" | "price" | "highlights" | "bg"
    logo: {
      position: "top-left", // "top-left" | "top-right"
      variant: "auto", // "auto" | "plain-white" | "plain-dark" | "badge-white" | "badge-dark"
    },
    productId: {
      text: "232945",
      tone: "auto", // "auto" | "light" | "dark"
    },
    eyebrow: {
      enabled: false,
      text: "Italy",
    },
    title: {
      text: "傣族风情 边境探秘",
      y: 304,
      fontSize: 104,
      fontFamily: "serif",
      color: "#FAF4E4",
      charColors: [],
      align: "center",
      shadow: true,
      effect: "soft-shadow", // "soft-shadow" | "strong-shadow" | "outline" | "none"
      letterSpacing: "normal", // "tight" | "normal" | "wide"
    },
    dualPill: {
      enabled: false,
      leftText: "1v1定制",
      rightText: "0鸡肋都是此生必去！第1次去必选经典",
      theme: "bronze", // "bronze" | "forest" | "dark"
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
      rows: [
        { text: "西双版纳 + 普洱 5 日", fontSize: 60 },
        { text: "深入雨林秘境，读懂版纳的另一面", fontSize: 40 },
      ],
    },
    price: {
      enabled: false,
      topTag: "不含机票",
      bottomTag: "4人出行",
      amount: "31800",
      unit: "元",
      suffixTop: "起",
      suffixBottom: "人",
      y: 1246,
      fontSize: 132,
      color: "#FFFFFF",
    },
    highlights: {
      style: "divider", // "divider" (1200.png) | "cards" (1200-2.png)
      y: 1404,
      fontSize: 34,
      fontFamily: "serif",
      color: "#FAF4E4",
      badgeEnabled: true,
      badgeText: "特别体验",
      items: ["曼掌村傣文化体验", "植物园百花探秘", "基诺山雨林徒步", "夜观虫谷"],
      cards: [
        { title: "13年累计服务30w+家庭", desc: "精选奢华酒店+豪华专车" },
        { title: "200+名顾问团队", desc: "从头到尾全程0操心" },
        { title: "迪拜新加坡等多地办事处", desc: "远在他乡也有安全保障" },
      ],
    },
  }

  if (preset === "showcase") {
    applyCoverTemplatePreset(base, "showcase")
  }
  return base
}

export function applyCoverTemplatePreset(coverState, presetKey) {
  if (presetKey === "showcase") {
    coverState.templateStyle = "showcase"
    coverState.compositionHint = "top-open"
    coverState.scrimMode = "editorial"
    if (coverState.bgPrompt.includes("西双版纳")) {
      coverState.bgPrompt = "晴朗蓝天下的意大利比萨斜塔与绿茵草坪，阳光明媚通透，旅行度假大片"
    }
    const prevText = coverState.title?.text || ""
    const nextText = prevText === "傣族风情 边境探秘" ? "初见意大利10日" : prevText || "初见意大利10日"
    coverState.title = {
      ...coverState.title,
      text: nextText,
      y: 186,
      fontSize: 122,
      fontFamily: "serif",
      color: "#FFFFFF",
      charColors: nextText === prevText ? normalizeCharColors(nextText, coverState.title?.charColors, "#FFFFFF") : [],
      align: "center",
    }
    delete coverState.title.x
    coverState.dualPill = {
      ...coverState.dualPill,
      enabled: true,
      leftText: coverState.dualPill?.leftText || "1v1定制",
      rightText:
        coverState.dualPill?.rightText === "0鸡肋都是此生必去！第1次去必选经典"
          ? "0鸡肋都是此生必去！第1次去意大利必选"
          : coverState.dualPill?.rightText || "0鸡肋都是此生必去！第1次去意大利必选",
      y: 338,
      fontSize: 36,
      theme: "bronze",
    }
    delete coverState.dualPill.x
    coverState.price = {
      ...coverState.price,
      enabled: true,
      y: 1242,
      fontSize: 132,
    }
    delete coverState.price.x
    coverState.highlights = {
      ...coverState.highlights,
      style: "cards",
      x: 48,
      y: 1438,
    }
  } else {
    coverState.templateStyle = "editorial"
    coverState.compositionHint = "editorial-sandwich"
    coverState.scrimMode = "editorial"
    const prevText = coverState.title?.text || ""
    const nextText = prevText === "初见意大利10日" ? "傣族风情 边境探秘" : prevText || "傣族风情 边境探秘"
    coverState.title = {
      ...coverState.title,
      text: nextText,
      y: 304,
      fontSize: 104,
      fontFamily: "serif",
      color: "#FAF4E4",
      charColors: nextText === prevText ? normalizeCharColors(nextText, coverState.title?.charColors, "#FAF4E4") : [],
      align: "center",
    }
    delete coverState.title.x
    coverState.dualPill = {
      ...coverState.dualPill,
      enabled: false,
    }
    coverState.subtitles = {
      ...coverState.subtitles,
      y: 454,
      rows:
        Array.isArray(coverState.subtitles?.rows) && coverState.subtitles.rows.some((r) => String(r?.text || "").trim())
          ? coverState.subtitles.rows
          : [
              { text: "西双版纳 + 普洱 5 日", fontSize: 60 },
              { text: "深入雨林秘境，读懂版纳的另一面", fontSize: 40 },
            ],
    }
    delete coverState.subtitles.x
    coverState.price = {
      ...coverState.price,
      enabled: false,
    }
    coverState.highlights = {
      ...coverState.highlights,
      style: "divider",
      y: 1404,
    }
    delete coverState.highlights.x
  }
  return coverState
}

export function clampCoverBoxToSafeArea(x, y, boxWidth, boxHeight) {
  const { x0, y0, x1, y1 } = COVER_SPEC.safeBox
  const safeW = Math.max(1, boxWidth)
  const safeH = Math.max(1, boxHeight)
  const maxX = Math.max(x0, x1 - safeW)
  const maxY = Math.max(y0, y1 - safeH)
  return {
    x: Math.round(clampNumber(x, x0, maxX, x0)),
    y: Math.round(clampNumber(y, y0, maxY, y0)),
  }
}

export function computeCoverSnapPosition(x, y, boxWidth, boxHeight, threshold = 10) {
  const clamped = clampCoverBoxToSafeArea(x, y, boxWidth, boxHeight)
  let snappedX = clamped.x
  let snappedY = clamped.y
  const guides = []

  const centerTargetX = Math.round((COVER_SPEC.width - boxWidth) / 2)
  const safeLeftX = COVER_SPEC.safeBox.x0
  const safeRightX = Math.max(safeLeftX, COVER_SPEC.safeBox.x1 - boxWidth)

  if (Math.abs(clamped.x - centerTargetX) <= threshold) {
    snappedX = centerTargetX
    guides.push({ axis: "x", pos: COVER_SPEC.width / 2 })
  } else if (Math.abs(clamped.x - safeLeftX) <= threshold) {
    snappedX = safeLeftX
  } else if (Math.abs(clamped.x - safeRightX) <= threshold) {
    snappedX = safeRightX
  }

  const centerTargetY = Math.round((COVER_SPEC.height - boxHeight) / 2)
  if (Math.abs(clamped.y - centerTargetY) <= threshold) {
    snappedY = centerTargetY
    guides.push({ axis: "y", pos: COVER_SPEC.height / 2 })
  }

  const finalPos = clampCoverBoxToSafeArea(snappedX, snappedY, boxWidth, boxHeight)
  return { ...finalPos, guides }
}

export function computeCoverBgDrawRect(imgWidth, imgHeight, zoom = 1, panX = 0, panY = 0) {
  const cw = COVER_SPEC.width
  const ch = COVER_SPEC.height
  if (!imgWidth || !imgHeight) {
    return { dx: 0, dy: 0, dw: cw, dh: ch, maxOffsetX: 0, maxOffsetY: 0, zoom: 1, needsBackdrop: false }
  }
  const safeZoom = clampCoverBgZoom(zoom)
  const baseScale = Math.max(cw / imgWidth, ch / imgHeight)
  const dw = imgWidth * baseScale * safeZoom
  const dh = imgHeight * baseScale * safeZoom
  const maxOffsetX = Math.abs(dw - cw) / 2
  const maxOffsetY = Math.abs(dh - ch) / 2
  const clampedPanX = clampNumber(panX, -1, 1, 0)
  const clampedPanY = clampNumber(panY, -1, 1, 0)
  const dx = (cw - dw) / 2 + clampedPanX * maxOffsetX
  const dy = (ch - dh) / 2 + clampedPanY * maxOffsetY
  const needsBackdrop = dx > 0.5 || dy > 0.5 || dx + dw < cw - 0.5 || dy + dh < ch - 0.5
  return { dx, dy, dw, dh, maxOffsetX, maxOffsetY, zoom: safeZoom, needsBackdrop }
}

export function computeCoverPixelPanTransform({
  imgWidth,
  imgHeight,
  zoom = 1,
  initPanX = 0,
  initPanY = 0,
  deltaX = 0,
  deltaY = 0,
}) {
  const rect = computeCoverBgDrawRect(
    imgWidth || COVER_SPEC.width,
    imgHeight || COVER_SPEC.height,
    zoom,
    initPanX,
    initPanY,
  )
  const nextPanX = rect.maxOffsetX > 0.5 ? clampNumber(initPanX + deltaX / rect.maxOffsetX, -1, 1, 0) : 0
  const nextPanY = rect.maxOffsetY > 0.5 ? clampNumber(initPanY + deltaY / rect.maxOffsetY, -1, 1, 0) : 0
  return {
    panX: Number(nextPanX.toFixed(5)),
    panY: Number(nextPanY.toFixed(5)),
  }
}

export function computeCoverFocalZoomTransform({
  imgWidth,
  imgHeight,
  currentZoom = 1,
  currentPanX = 0,
  currentPanY = 0,
  nextZoom = 1,
  focalX = COVER_SPEC.width / 2,
  focalY = COVER_SPEC.height / 2,
  snapToUnit = false,
}) {
  const cw = COVER_SPEC.width
  const ch = COVER_SPEC.height
  const iw = imgWidth || cw
  const ih = imgHeight || ch
  let targetZoom = clampCoverBgZoom(nextZoom)
  if (snapToUnit && Math.abs(targetZoom - 1) <= 0.016) {
    targetZoom = 1
  }
  const prevRect = computeCoverBgDrawRect(iw, ih, currentZoom, currentPanX, currentPanY)
  const fx = clampNumber(focalX, 0, cw, cw / 2)
  const fy = clampNumber(focalY, 0, ch, ch / 2)
  const u = prevRect.dw > 0 ? (fx - prevRect.dx) / prevRect.dw : 0.5
  const v = prevRect.dh > 0 ? (fy - prevRect.dy) / prevRect.dh : 0.5

  const nextBase = computeCoverBgDrawRect(iw, ih, targetZoom, 0, 0)
  const desiredDx = fx - u * nextBase.dw
  const desiredDy = fy - v * nextBase.dh
  const centerDx = (cw - nextBase.dw) / 2
  const centerDy = (ch - nextBase.dh) / 2

  const panX = nextBase.maxOffsetX > 0.5 ? clampNumber((desiredDx - centerDx) / nextBase.maxOffsetX, -1, 1, 0) : 0
  const panY = nextBase.maxOffsetY > 0.5 ? clampNumber((desiredDy - centerDy) / nextBase.maxOffsetY, -1, 1, 0) : 0

  return {
    zoom: targetZoom,
    panX: Number(panX.toFixed(5)),
    panY: Number(panY.toFixed(5)),
  }
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

export function computeCoverLogoPlacementRect(position = "top-left", variantKey = "plain-white") {
  const spec = PROMO_LOGO_VARIANTS[variantKey] || PROMO_LOGO_VARIANTS["plain-white"]
  const height = spec.id.startsWith("badge-") ? 58 : 64
  const width = Math.round(height * spec.aspect)
  const y = COVER_SPEC.safeBox.y0
  const x = position === "top-right" ? COVER_SPEC.safeBox.x1 - width : COVER_SPEC.safeBox.x0
  return { x, y, width, height, variantId: spec.id, position: position === "top-right" ? "top-right" : "top-left" }
}

function sampleLuminance(ctx, x, y, w, h) {
  try {
    const sx = clampNumber(Math.round(x), 0, COVER_SPEC.width - 1, 0)
    const sy = clampNumber(Math.round(y), 0, COVER_SPEC.height - 1, 0)
    const sw = clampNumber(Math.round(w), 1, COVER_SPEC.width - sx, 1)
    const sh = clampNumber(Math.round(h), 1, COVER_SPEC.height - sy, 1)
    const data = ctx.getImageData(sx, sy, sw, sh).data
    let sum = 0
    let count = 0
    for (let i = 0; i < data.length; i += 16) {
      sum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255
      count += 1
    }
    return count ? sum / count : 0.25
  } catch {
    return 0.25
  }
}

function fitFontSizeToMaxWidth(
  ctx,
  text,
  weight,
  initialSize,
  minSize,
  fontFamily,
  maxWidth,
  letterSpacing = "normal",
) {
  let size = initialSize
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${fontFamily}`
    if (measureStyledTextWidth(ctx, text, size, letterSpacing) <= maxWidth) {
      break
    }
    size -= 2
  }
  return size
}

export function measureCoverLayers(ctx, coverState) {
  const boxes = {}
  const maxSafeW = COVER_SPEC.safeBox.width

  // 1. Main Title
  const parsedTitleLines = splitStyledTextLines(
    coverState.title?.text || "",
    coverState.title?.charColors,
    { trimMode: "both", dropEmpty: true },
  )
  const rawTitleLines = parsedTitleLines.map((item) => item.text)
  const titleLineCharColors = parsedTitleLines.map((item) => item.charColors)
  if (rawTitleLines.length) {
    const requestedSize = clampCoverTitleSize(coverState.title?.fontSize)
    const fontKey = normalizeCoverFontKey(coverState.title?.fontFamily)
    const fontFamily = PROMO_FONT_FAMILIES[fontKey]
    const titleSpacing = coverState.title?.letterSpacing || "normal"
    ctx.save()
    let fittedSize = requestedSize
    for (const line of rawTitleLines) {
      fittedSize = Math.min(
        fittedSize,
        fitFontSizeToMaxWidth(ctx, line, "700", fittedSize, 42, fontFamily, maxSafeW, titleSpacing),
      )
    }
    ctx.font = `700 ${fittedSize}px ${fontFamily}`
    const lineHeight = Math.round(fittedSize * 1.2)
    const widths = rawTitleLines.map((l) => measureStyledTextWidth(ctx, l, fittedSize, titleSpacing))
    const titleW = Math.min(maxSafeW, Math.max(60, ...widths))
    const titleH = (rawTitleLines.length - 1) * lineHeight + Math.round(fittedSize * 1.08)
    const defaultX = Math.round((COVER_SPEC.width - titleW) / 2)
    const rawX = Number.isFinite(Number(coverState.title?.x)) ? Number(coverState.title.x) : defaultX
    const clamped = clampCoverBoxToSafeArea(rawX, coverState.title?.y ?? 304, titleW, titleH)
    boxes.title = {
      x: clamped.x,
      y: clamped.y,
      width: titleW,
      height: titleH,
      fontSize: fittedSize,
      fontKey,
      letterSpacing: titleSpacing,
      lineHeight,
      lines: rawTitleLines,
      lineCharColors: titleLineCharColors,
    }
    ctx.restore()
  } else {
    boxes.title = null
  }

  // 2. Dual-Segment Showcase Pill ("[ 1v1定制 | 0鸡肋都是此生必去！... ]", 1200-2.png style)
  const leftPillText = String(coverState.dualPill?.leftText || "").trim()
  const rightPillText = String(coverState.dualPill?.rightText || "").trim()
  if (coverState.dualPill?.enabled && (leftPillText || rightPillText)) {
    const baseSize = Math.round(
      clampNumber(
        coverState.dualPill?.fontSize,
        COVER_SPEC.dualPillSize.min,
        COVER_SPEC.dualPillSize.max,
        COVER_SPEC.dualPillSize.default,
      ),
    )
    const fontFamily = PROMO_FONT_FAMILIES.sans
    ctx.save()
    let sz = baseSize
    let leftW = 0
    let rightW = 0
    let totalW = 0
    let pillH = 0
    while (sz >= 20) {
      ctx.font = `700 ${sz}px ${fontFamily}`
      const lw = leftPillText ? Math.ceil(ctx.measureText(leftPillText).width) + Math.round(sz * 1.25) : 0
      ctx.font = `600 ${sz}px ${fontFamily}`
      const rw = rightPillText ? Math.ceil(ctx.measureText(rightPillText).width) + Math.round(sz * 1.45) : 0
      pillH = Math.round(sz * 2.12)
      totalW = lw + rw
      leftW = lw
      rightW = rw
      if (totalW <= maxSafeW) {
        break
      }
      sz -= 2
    }
    totalW = Math.min(maxSafeW, Math.max(120, totalW))
    const defaultX = Math.round((COVER_SPEC.width - totalW) / 2)
    const rawX = Number.isFinite(Number(coverState.dualPill?.x)) ? Number(coverState.dualPill.x) : defaultX
    const clamped = clampCoverBoxToSafeArea(rawX, coverState.dualPill?.y ?? 316, totalW, pillH)
    boxes.dualPill = {
      x: clamped.x,
      y: clamped.y,
      width: totalW,
      height: pillH,
      fontSize: sz,
      leftText: leftPillText,
      rightText: rightPillText,
      leftWidth: leftW,
      rightWidth: rightW,
      theme: coverState.dualPill?.theme || "bronze",
    }
    ctx.restore()
  } else {
    boxes.dualPill = null
  }

  // 3. Multi-Row Subtitles ("小标题若干", 1-4 rows, 1200.png style)
  const rawSubRows = Array.isArray(coverState.subtitles?.rows) ? coverState.subtitles.rows : []
  const activeSubRows = rawSubRows
    .map((row) => ({
      text: String(row?.text || "").trim(),
      fontSize: clampCoverSubtitleSize(row?.fontSize, 44),
    }))
    .filter((row) => row.text.length > 0)

  if (activeSubRows.length > 0) {
    const subFontKey = normalizeCoverFontKey(coverState.subtitles?.fontFamily)
    const fontFamily = PROMO_FONT_FAMILIES[subFontKey]
    const gap = Math.round(clampNumber(coverState.subtitles?.gap, 8, 48, 20))
    ctx.save()
    const measuredRows = []
    let currentOffsetY = 0
    let maxRowW = 60
    activeSubRows.forEach((row, idx) => {
      const weight = idx === 0 && activeSubRows.length > 1 ? "600" : "500"
      const fitted = fitFontSizeToMaxWidth(ctx, row.text, weight, row.fontSize, 20, fontFamily, maxSafeW)
      ctx.font = `${weight} ${fitted}px ${fontFamily}`
      const w = Math.ceil(ctx.measureText(row.text).width)
      const h = Math.round(fitted * 1.16)
      maxRowW = Math.max(maxRowW, Math.min(maxSafeW, w))
      measuredRows.push({
        text: row.text,
        fontSize: fitted,
        weight,
        width: w,
        height: h,
        offsetY: currentOffsetY,
      })
      currentOffsetY += h + (idx < activeSubRows.length - 1 ? gap : 0)
    })
    const totalH = Math.max(32, currentOffsetY)
    const defaultX = Math.round((COVER_SPEC.width - maxRowW) / 2)
    const rawX = Number.isFinite(Number(coverState.subtitles?.x)) ? Number(coverState.subtitles.x) : defaultX
    const clamped = clampCoverBoxToSafeArea(rawX, coverState.subtitles?.y ?? 454, maxRowW, totalH)
    boxes.subtitles = {
      x: clamped.x,
      y: clamped.y,
      width: maxRowW,
      height: totalH,
      fontKey: subFontKey,
      rows: measuredRows,
    }
    ctx.restore()
  } else {
    boxes.subtitles = null
  }

  // 4. Optional Editorial Price Callout ("不含机票 / [4人出行] 31800 元 起/人", 1200-2.png style)
  const priceAmount = String(coverState.price?.amount || "").trim()
  if (coverState.price?.enabled && priceAmount) {
    const numSize = Math.round(
      clampNumber(
        coverState.price?.fontSize,
        COVER_SPEC.priceSize.min,
        COVER_SPEC.priceSize.max,
        COVER_SPEC.priceSize.default,
      ),
    )
    const topTag = String(coverState.price?.topTag || "").trim()
    const bottomTag = String(coverState.price?.bottomTag || "").trim()
    const unit = String(coverState.price?.unit || "元").trim()
    const suffixTop = String(coverState.price?.suffixTop || "").trim()
    const suffixBottom = String(coverState.price?.suffixBottom || "").trim()

    ctx.save()
    const tagSize = Math.max(22, Math.round(numSize * 0.25))
    ctx.font = `600 ${tagSize}px ${PROMO_FONT_FAMILIES.sans}`
    const leftBlockW =
      topTag || bottomTag
        ? Math.max(
            topTag ? Math.ceil(ctx.measureText(topTag).width) : 0,
            bottomTag ? Math.ceil(ctx.measureText(bottomTag).width) + 24 : 0,
          ) + 18
        : 0

    ctx.font = `600 ${numSize}px ${PROMO_FONT_FAMILIES.serif}`
    const amountW = Math.ceil(ctx.measureText(priceAmount).width)

    const unitSize = Math.max(36, Math.round(numSize * 0.56))
    ctx.font = `600 ${unitSize}px ${PROMO_FONT_FAMILIES.serif}`
    const unitW = unit ? Math.ceil(ctx.measureText(unit).width) + 8 : 0

    const suffixSize = Math.max(22, Math.round(numSize * 0.25))
    const suffixBlockW = suffixTop || suffixBottom ? Math.round(suffixSize * 1.9) : 0

    const totalW = Math.min(maxSafeW, leftBlockW + amountW + unitW + suffixBlockW)
    const totalH = Math.round(numSize * 1.05)
    const defaultX = Math.round((COVER_SPEC.width - totalW) / 2)
    const rawX = Number.isFinite(Number(coverState.price?.x)) ? Number(coverState.price.x) : defaultX
    const clamped = clampCoverBoxToSafeArea(rawX, coverState.price?.y ?? 1244, totalW, totalH)
    boxes.price = {
      x: clamped.x,
      y: clamped.y,
      width: totalW,
      height: totalH,
      numSize,
      tagSize,
      unitSize,
      suffixSize,
      leftBlockW,
      amountW,
      unitW,
      suffixBlockW,
      topTag,
      bottomTag,
      amount: priceAmount,
      unit,
      suffixTop,
      suffixBottom,
    }
    ctx.restore()
  } else {
    boxes.price = null
  }

  // 5. Bottom Highlights Section ("divider" 1200.png style OR "cards" 1200-2.png style)
  const hStyle = coverState.highlights?.style === "cards" ? "cards" : "divider"
  if (hStyle === "cards") {
    const rawCards = Array.isArray(coverState.highlights?.cards) ? coverState.highlights.cards : []
    const activeCards = rawCards
      .map((c) => ({
        title: String(c?.title || "").trim(),
        desc: String(c?.desc || "").trim(),
      }))
      .filter((c) => c.title || c.desc)
      .slice(0, 4)

    if (activeCards.length > 0) {
      const totalW = maxSafeW
      const cardGap = 16
      const colW = Math.floor((totalW - cardGap * (activeCards.length - 1)) / activeCards.length)
      const pillH = 38
      const bodyH = 104
      const totalH = Math.round(pillH / 2) + bodyH
      const clamped = clampCoverBoxToSafeArea(
        COVER_SPEC.safeBox.x0,
        coverState.highlights?.y ?? 1438,
        totalW,
        totalH,
      )
      boxes.highlights = {
        style: "cards",
        x: clamped.x,
        y: clamped.y,
        width: totalW,
        height: totalH,
        cardGap,
        colW,
        pillH,
        bodyH,
        cards: activeCards,
      }
    } else {
      boxes.highlights = null
    }
  } else {
    const items = (Array.isArray(coverState.highlights?.items) ? coverState.highlights.items : [])
      .map((s) => String(s || "").trim())
      .filter(Boolean)
      .slice(0, 8)
    const badgeText = coverState.highlights?.badgeEnabled !== false ? String(coverState.highlights?.badgeText || "").trim() : ""

    if (items.length > 0 || badgeText) {
      const hFontKey = normalizeCoverFontKey(coverState.highlights?.fontFamily)
      const fontFamily = PROMO_FONT_FAMILIES[hFontKey]
      const requestedSize = clampCoverHighlightSize(coverState.highlights?.fontSize)
      ctx.save()

      let badgeW = 0
      let badgeH = 0
      const badgeFontSize = Math.min(38, Math.max(26, Math.round(requestedSize * 1.05)))
      if (badgeText) {
        ctx.font = `600 ${badgeFontSize}px ${fontFamily}`
        badgeW = Math.max(186, Math.ceil(ctx.measureText(badgeText).width) + 64)
        badgeH = Math.round(badgeFontSize * 1.54)
      }

      // Build 1 row if all items fit within maxSafeW, else balanced 2 rows
      let itemRows = items.length ? [items] : []
      let itemFontSize = requestedSize
      const sepGap = 36 // 18px left + '|' + 18px right

      const measureRowWidth = (rowItems, sz) => {
        ctx.font = `500 ${sz}px ${fontFamily}`
        const wordsW = rowItems.reduce((acc, item) => acc + Math.ceil(ctx.measureText(item).width), 0)
        return wordsW + Math.max(0, rowItems.length - 1) * sepGap
      }

      if (items.length > 1 && measureRowWidth(items, itemFontSize) > maxSafeW) {
        // Try stepping down slightly first (down to 28px) to keep 1 iconic row if close
        let oneRowSize = itemFontSize
        while (oneRowSize > 28 && measureRowWidth(items, oneRowSize) > maxSafeW) {
          oneRowSize -= 1
        }
        if (measureRowWidth(items, oneRowSize) <= maxSafeW) {
          itemFontSize = oneRowSize
        } else {
          // Split cleanly into 2 balanced rows
          const splitIdx = Math.ceil(items.length / 2)
          itemRows = [items.slice(0, splitIdx), items.slice(splitIdx)]
          while (
            itemFontSize > 22 &&
            Math.max(...itemRows.map((r) => measureRowWidth(r, itemFontSize))) > maxSafeW
          ) {
            itemFontSize -= 1
          }
        }
      } else if (items.length === 1) {
        itemFontSize = fitFontSizeToMaxWidth(ctx, items[0], "500", itemFontSize, 22, fontFamily, maxSafeW)
      }

      const rowWidths = itemRows.map((r) => measureRowWidth(r, itemFontSize))
      const lineH = Math.round(itemFontSize * 1.38)
      const itemsBlockH = itemRows.length ? (itemRows.length - 1) * lineH + Math.round(itemFontSize * 1.15) : 0
      const gapAfterBadge = badgeText && itemRows.length ? 26 : 0
      const totalW = Math.min(maxSafeW, Math.max(120, badgeW, ...rowWidths))
      const totalH = badgeH + gapAfterBadge + itemsBlockH

      const defaultX = Math.round((COVER_SPEC.width - totalW) / 2)
      const rawX = Number.isFinite(Number(coverState.highlights?.x)) ? Number(coverState.highlights.x) : defaultX
      const clamped = clampCoverBoxToSafeArea(rawX, coverState.highlights?.y ?? 1404, totalW, totalH)

      boxes.highlights = {
        style: "divider",
        x: clamped.x,
        y: clamped.y,
        width: totalW,
        height: totalH,
        fontKey: hFontKey,
        badgeText,
        badgeW,
        badgeH,
        badgeFontSize,
        gapAfterBadge,
        itemRows,
        itemFontSize,
        lineH,
        sepGap,
      }
      ctx.restore()
    } else {
      boxes.highlights = null
    }
  }

  return boxes
}

export function renderCoverCanvas(ctx, coverState, assets = {}, options = {}) {
  const { width: cw, height: ch, safeBox } = COVER_SPEC
  const includeGuides = Boolean(options.includeGuides)
  const activeSnapGuides = Array.isArray(options.snapGuides) ? options.snapGuides : []

  ctx.save()
  ctx.clearRect(0, 0, cw, ch)

  const legacyMaskMap = {
    editorial: "dual-vertical",
    top: "top",
    bottom: "bottom",
    none: "none",
  }
  const adj =
    coverState.adjustments ||
    createDefaultImageAdjustments({
      defaultMaskMode: legacyMaskMap[coverState.scrimMode] || "dual-vertical",
      defaultStrength: 38,
      defaultSecondaryStrength: 48,
      defaultReach: 50,
    })
  const toneFilter = buildCanvasToneFilter(adj)
  const blurOverscan = Math.ceil((Number(adj.bgBlur) || 0) * 2.5)

  // 1. Background Photo Layer (or lush rainforest editorial gradient placeholder) + Global Tone Filter
  const bgImg = assets.backgroundImage
  ctx.save()
  if (toneFilter !== "none" && "filter" in ctx) {
    ctx.filter = toneFilter
  }
  if (bgImg && (bgImg.naturalWidth || bgImg.width)) {
    const iw = bgImg.naturalWidth || bgImg.width
    const ih = bgImg.naturalHeight || bgImg.height
    const { dx, dy, dw, dh, needsBackdrop } = computeCoverBgDrawRect(
      iw,
      ih,
      coverState.bgZoom,
      coverState.bgPanX,
      coverState.bgPanY,
    )
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    if (needsBackdrop) {
      const backdropRect = computeCoverBgDrawRect(iw, ih, 1.08, 0, 0)
      ctx.save()
      ctx.fillStyle = "#101a17"
      ctx.fillRect(0, 0, cw, ch)
      if ("filter" in ctx) {
        ctx.filter = "blur(28px) brightness(0.68) saturate(1.08)"
      }
      ctx.drawImage(bgImg, backdropRect.dx, backdropRect.dy, backdropRect.dw, backdropRect.dh)
      ctx.restore()
    }
    ctx.drawImage(
      bgImg,
      dx - blurOverscan,
      dy - blurOverscan,
      dw + blurOverscan * 2,
      dh + blurOverscan * 2,
    )
  } else {
    const z = clampCoverBgZoom(coverState.bgZoom)
    const cxGlow = cw * 0.5 + clampNumber(coverState.bgPanX, -1, 1, 0) * 180
    const cyGlow = ch * 0.56 + clampNumber(coverState.bgPanY, -1, 1, 0) * 180
    const grad = ctx.createLinearGradient(0, 0, cw * 0.4, ch)
    if (coverState.templateStyle === "showcase") {
      grad.addColorStop(0, "#0b547d")
      grad.addColorStop(0.55, "#237ba8")
      grad.addColorStop(1, "#3f5f24")
    } else {
      grad.addColorStop(0, "#12211a")
      grad.addColorStop(0.52, "#1c3528")
      grad.addColorStop(1, "#251d17")
    }
    ctx.fillStyle = grad
    ctx.fillRect(-blurOverscan, -blurOverscan, cw + blurOverscan * 2, ch + blurOverscan * 2)
    const glow = ctx.createRadialGradient(cxGlow, cyGlow, 40, cxGlow, cyGlow, Math.round(640 * z))
    glow.addColorStop(0, "rgba(132, 198, 146, 0.24)")
    glow.addColorStop(0.65, "rgba(56, 118, 92, 0.1)")
    glow.addColorStop(1, "rgba(12, 20, 16, 0)")
    ctx.fillStyle = glow
    ctx.fillRect(-blurOverscan, -blurOverscan, cw + blurOverscan * 2, ch + blurOverscan * 2)
  }
  ctx.restore()

  // Measure editable content layers ahead of gradient mask so "text-cushion" auto-follows text!
  const boxes = measureCoverLayers(ctx, coverState)

  // 2. Fine-Grained Local Gradient Mask & Vignette
  renderLocalGradientAndVignette(ctx, cw, ch, adj, [
    boxes.title,
    boxes.dualPill,
    boxes.subtitles,
    boxes.price,
    boxes.highlights,
  ])

  // 3. Top-Left Official 6人游® Logo + Top-Right Product ID ("ID: xxxxxx") + Optional Eyebrow
  const logoPos = coverState.logo?.position === "top-right" ? "top-right" : "top-left"
  let resolvedVariant = coverState.logo?.variant || "auto"
  if (resolvedVariant === "auto") {
    const probe = computeCoverLogoPlacementRect(logoPos, "plain-white")
    const lum = sampleLuminance(ctx, probe.x, probe.y, probe.width, probe.height)
    resolvedVariant = lum > 0.62 ? "plain-dark" : "plain-white"
  }
  const logoRect = computeCoverLogoPlacementRect(logoPos, resolvedVariant)
  const logoImg = assets.logoImages?.[logoRect.variantId]
  if (logoImg && (logoImg.naturalWidth || logoImg.width)) {
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(logoImg, logoRect.x, logoRect.y, logoRect.width, logoRect.height)
  }

  // Top-Right (or opposite corner) Product ID: "ID: 232945"
  const formattedId = formatCoverProductId(coverState.productId?.text)
  let idRect = null
  if (formattedId) {
    ctx.save()
    ctx.font = `400 24px ${PROMO_FONT_FAMILIES.sans}`
    const idW = Math.ceil(ctx.measureText(formattedId).width)
    const idX = logoPos === "top-left" ? safeBox.x1 - idW : safeBox.x0
    const idY = safeBox.y0 + 10
    let idTone = coverState.productId?.tone || "auto"
    if (idTone === "auto") {
      const lum = sampleLuminance(ctx, idX, idY, idW, 28)
      idTone = lum > 0.72 ? "dark" : "light"
    }
    if (idTone === "dark") {
      ctx.fillStyle = "rgba(24, 30, 36, 0.78)"
    } else {
      ctx.shadowColor = "rgba(0, 0, 0, 0.38)"
      ctx.shadowBlur = 5
      ctx.fillStyle = "rgba(255, 255, 255, 0.86)"
    }
    ctx.textBaseline = "top"
    ctx.fillText(formattedId, idX, idY)
    ctx.restore()
    idRect = { x: idX, y: idY, width: idW, height: 26, text: formattedId }
  }

  // Optional Italic Destination Eyebrow (e.g. "Italy" from 1200-2.png)
  const eyebrowText = coverState.eyebrow?.enabled ? String(coverState.eyebrow?.text || "").trim() : ""
  if (eyebrowText) {
    ctx.save()
    ctx.font = `italic 600 50px Georgia, "Times New Roman", ${PROMO_FONT_FAMILIES.serif}`
    const ebX = safeBox.x0 + 4
    const ebY = logoPos === "top-left" ? logoRect.y + logoRect.height + 14 : safeBox.y0 + 4
    ctx.fillStyle = "rgba(255, 255, 255, 0.48)"
    ctx.textBaseline = "top"
    ctx.fillText(eyebrowText, ebX, ebY)
    ctx.restore()
  }

  // 4. Render Editable Content Layers with PS Anti-Clash Effects & Custom Colors
  boxes.logo = logoRect
  boxes.productId = idRect
  const titleEffect =
    coverState.title?.shadow === false ? "none" : coverState.title?.effect || "soft-shadow"

  // 4a. Main Title
  if (boxes.title) {
    const t = boxes.title
    const align = coverState.title?.align || "center"
    const tColor = normalizeHexColor(coverState.title?.color, "#FAF4E4")
    ctx.save()
    ctx.font = `700 ${t.fontSize}px ${PROMO_FONT_FAMILIES[t.fontKey]}`
    ctx.textBaseline = "top"
    t.lines.forEach((line, idx) => {
      const lw = measureStyledTextWidth(ctx, line, t.fontSize, t.letterSpacing)
      let drawX = t.x
      if (align === "center") {
        drawX = t.x + Math.round((t.width - lw) / 2)
      } else if (align === "right") {
        drawX = t.x + Math.round(t.width - lw)
      }
      drawStyledTextLine(ctx, line, drawX, t.y + idx * t.lineHeight, {
        color: tColor,
        charColors: t.lineCharColors?.[idx] || null,
        fontSize: t.fontSize,
        effect: titleEffect,
        letterSpacing: t.letterSpacing,
      })
    })
    ctx.restore()
  }

  // 4b. Dual-Segment Showcase Pill ("[ 1v1定制 | 0鸡肋都是此生必去！... ]")
  if (boxes.dualPill) {
    const dp = boxes.dualPill
    const themeColors = {
      bronze: "rgba(130, 108, 72, 0.92)",
      forest: "rgba(28, 86, 66, 0.92)",
      dark: "rgba(24, 30, 38, 0.88)",
    }
    ctx.save()
    ctx.shadowColor = "rgba(10, 16, 24, 0.26)"
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 4
    drawRoundedRectPath(ctx, dp.x, dp.y, dp.width, dp.height, dp.height / 2)
    ctx.fillStyle = themeColors[dp.theme] || themeColors.bronze
    ctx.fill()
    ctx.shadowColor = "transparent"

    if (dp.leftText && dp.leftWidth > 0) {
      const capW = dp.rightText ? Math.min(dp.width, dp.leftWidth + 10) : dp.width
      drawRoundedRectPath(ctx, dp.x, dp.y, capW, dp.height, dp.height / 2)
      ctx.fillStyle = "#FFFFFF"
      ctx.fill()

      ctx.font = `800 ${dp.fontSize}px ${PROMO_FONT_FAMILIES.sans}`
      ctx.fillStyle = "#181C22"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(dp.leftText, dp.x + capW / 2, dp.y + dp.height / 2 + 1)
    }

    if (dp.rightText) {
      const rightStart = dp.leftText ? dp.x + dp.leftWidth + 4 : dp.x
      const rightSpan = dp.x + dp.width - rightStart
      ctx.font = `600 ${dp.fontSize}px ${PROMO_FONT_FAMILIES.sans}`
      ctx.fillStyle = "#FFFFFF"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(dp.rightText, rightStart + rightSpan / 2 - 4, dp.y + dp.height / 2 + 1)
    }
    ctx.restore()
  }

  // 4c. Multi-Row Subtitles ("小标题若干")
  if (boxes.subtitles) {
    const sub = boxes.subtitles
    const align = coverState.subtitles?.align || "center"
    const sColor = normalizeHexColor(coverState.subtitles?.color, "#FAF4E4")
    const subEffect =
      coverState.subtitles?.shadow === false ? "none" : coverState.subtitles?.effect || titleEffect
    ctx.save()
    ctx.textBaseline = "top"
    sub.rows.forEach((row) => {
      ctx.font = `${row.weight} ${row.fontSize}px ${PROMO_FONT_FAMILIES[sub.fontKey]}`
      const rw = ctx.measureText(row.text).width
      let drawX = sub.x
      if (align === "center") {
        drawX = sub.x + Math.round((sub.width - rw) / 2)
      } else if (align === "right") {
        drawX = sub.x + Math.round(sub.width - rw)
      }
      drawStyledTextLine(ctx, row.text, drawX, sub.y + row.offsetY, {
        color: sColor,
        fontSize: row.fontSize,
        effect: subEffect,
        letterSpacing: "normal",
      })
    })
    ctx.restore()
  }

  // 4d. Optional Price Callout Block ("不含机票 / [4人出行] 31800 元 起/人")
  if (boxes.price) {
    const p = boxes.price
    const fg = coverState.price?.color || "#FFFFFF"
    ctx.save()
    const baselineY = p.y + Math.round(p.height * 0.88)

    // Left stacked tags ("不含机票" + "[4人出行]")
    if (p.leftBlockW > 0) {
      const leftRightEdge = p.x + p.leftBlockW - 12
      ctx.font = `600 ${p.tagSize}px ${PROMO_FONT_FAMILIES.sans}`
      if (p.topTag) {
        ctx.save()
        ctx.shadowColor = "rgba(0, 0, 0, 0.45)"
        ctx.shadowBlur = 8
        ctx.fillStyle = fg
        ctx.textAlign = "right"
        ctx.textBaseline = "bottom"
        ctx.fillText(p.topTag, leftRightEdge - 4, baselineY - Math.round(p.tagSize * 1.48))
        ctx.restore()
      }
      if (p.bottomTag) {
        const tagW = Math.ceil(ctx.measureText(p.bottomTag).width) + 22
        const tagH = Math.round(p.tagSize * 1.38)
        const tagX = leftRightEdge - tagW
        const tagY = baselineY - tagH + 2
        drawRoundedRectPath(ctx, tagX, tagY, tagW, tagH, 6)
        ctx.fillStyle = "rgba(92, 68, 32, 0.9)"
        ctx.fill()
        ctx.fillStyle = "#FFFFFF"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(p.bottomTag, tagX + tagW / 2, tagY + tagH / 2 + 1)
      }
    }

    // Center giant editorial serif numerals ("31800")
    const numX = p.x + p.leftBlockW
    ctx.save()
    ctx.shadowColor = "rgba(0, 0, 0, 0.44)"
    ctx.shadowBlur = 16
    ctx.shadowOffsetY = 3
    ctx.font = `600 ${p.numSize}px ${PROMO_FONT_FAMILIES.serif}`
    ctx.fillStyle = fg
    ctx.textAlign = "left"
    ctx.textBaseline = "alphabetic"
    ctx.fillText(p.amount, numX, baselineY)

    // Unit ("元")
    const unitX = numX + p.amountW + 4
    if (p.unit) {
      ctx.font = `600 ${p.unitSize}px ${PROMO_FONT_FAMILIES.serif}`
      ctx.fillText(p.unit, unitX, baselineY - 2)
    }

    // Diagonal slash suffix ("起 ╱ 人")
    if (p.suffixBlockW > 0) {
      const sx = unitX + p.unitW + 6
      const syTop = baselineY - Math.round(p.unitSize * 0.95)
      ctx.font = `500 ${p.suffixSize}px ${PROMO_FONT_FAMILIES.sans}`
      ctx.textBaseline = "top"
      if (p.suffixTop) {
        ctx.fillText(p.suffixTop, sx + 2, syTop)
      }
      // Crisp diagonal divider line
      ctx.strokeStyle = fg
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(sx + Math.round(p.suffixSize * 1.38), syTop + Math.round(p.suffixSize * 0.95))
      ctx.lineTo(sx, syTop + Math.round(p.suffixSize * 1.45))
      ctx.stroke()
      if (p.suffixBottom) {
        ctx.fillText(p.suffixBottom, sx + Math.round(p.suffixSize * 0.25), syTop + Math.round(p.suffixSize * 1.38))
      }
    }
    ctx.restore()
    ctx.restore()
  }

  // 4e. Bottom Highlights ("divider" 1200.png style OR "cards" 1200-2.png style)
  if (boxes.highlights) {
    const h = boxes.highlights
    if (h.style === "cards") {
      ctx.save()
      h.cards.forEach((card, idx) => {
        const cx0 = h.x + idx * (h.colW + h.cardGap)
        const cardTopY = h.y + Math.round(h.pillH / 2)

        // Rounded translucent outline card body
        drawRoundedRectPath(ctx, cx0, cardTopY, h.colW, h.bodyH, 14)
        ctx.fillStyle = "rgba(16, 22, 16, 0.24)"
        ctx.fill()
        ctx.lineWidth = 1.6
        ctx.strokeStyle = "rgba(255, 255, 255, 0.78)"
        ctx.stroke()

        // Top white stadium plaque straddling the card top edge
        if (card.title) {
          const maxPlaqueW = h.colW - 22
          const pFont = fitFontSizeToMaxWidth(
            ctx,
            card.title,
            "700",
            23,
            15,
            PROMO_FONT_FAMILIES.sans,
            maxPlaqueW - 24,
          )
          ctx.font = `700 ${pFont}px ${PROMO_FONT_FAMILIES.sans}`
          const plaqueW = Math.min(maxPlaqueW, Math.max(120, Math.ceil(ctx.measureText(card.title).width) + 30))
          const plaqueX = cx0 + Math.round((h.colW - plaqueW) / 2)
          drawRoundedRectPath(ctx, plaqueX, h.y, plaqueW, h.pillH, 10)
          ctx.fillStyle = "#FFFFFF"
          ctx.fill()

          ctx.fillStyle = "#1E2228"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillText(card.title, cx0 + h.colW / 2, h.y + h.pillH / 2 + 1)
        }

        // Card inner description
        if (card.desc) {
          const dFont = fitFontSizeToMaxWidth(
            ctx,
            card.desc,
            "500",
            25,
            16,
            PROMO_FONT_FAMILIES.sans,
            h.colW - 24,
          )
          ctx.save()
          ctx.shadowColor = "rgba(0, 0, 0, 0.45)"
          ctx.shadowBlur = 8
          ctx.font = `500 ${dFont}px ${PROMO_FONT_FAMILIES.sans}`
          ctx.fillStyle = "#FAF8F2"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillText(card.desc, cx0 + h.colW / 2, cardTopY + Math.round(h.bodyH * 0.6))
          ctx.restore()
        }
      })
      ctx.restore()
    } else {
      const fontFamily = PROMO_FONT_FAMILIES[h.fontKey]
      const fg = normalizeHexColor(coverState.highlights?.color, "#FAF4E4")
      const darkFg = isDarkTextColor(fg)
      ctx.save()

      // Centered outline stadium capsule ("[ 特别体验 ]")
      if (h.badgeText) {
        const bx = h.x + Math.round((h.width - h.badgeW) / 2)
        const by = h.y
        drawRoundedRectPath(ctx, bx, by, h.badgeW, h.badgeH, h.badgeH / 2)
        ctx.fillStyle = darkFg ? "rgba(255, 255, 255, 0.52)" : "rgba(14, 20, 18, 0.24)"
        ctx.fill()
        ctx.lineWidth = 1.8
        ctx.strokeStyle = darkFg ? "rgba(24, 30, 38, 0.62)" : "rgba(255, 255, 255, 0.82)"
        ctx.stroke()

        ctx.font = `600 ${h.badgeFontSize}px ${fontFamily}`
        ctx.fillStyle = fg
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(h.badgeText, bx + h.badgeW / 2, by + h.badgeH / 2 + 1)
      }

      // Pipe-separated highlight items ("曼掌村傣文化体验 | 植物园百花探秘 | ...")
      if (h.itemRows.length) {
        const startY = h.y + h.badgeH + h.gapAfterBadge
        ctx.font = `500 ${h.itemFontSize}px ${fontFamily}`
        ctx.textBaseline = "top"
        ctx.textAlign = "left"

        h.itemRows.forEach((rowItems, rIdx) => {
          const itemWidths = rowItems.map((it) => Math.ceil(ctx.measureText(it).width))
          const rowTotalW =
            itemWidths.reduce((a, b) => a + b, 0) + Math.max(0, rowItems.length - 1) * h.sepGap
          let cursorX = h.x + Math.round((h.width - rowTotalW) / 2)
          const rowY = startY + rIdx * h.lineH

          rowItems.forEach((itemText, iIdx) => {
            drawStyledTextLine(ctx, itemText, cursorX, rowY, {
              color: fg,
              fontSize: h.itemFontSize,
              effect: titleEffect === "none" ? "none" : titleEffect,
              letterSpacing: "normal",
            })

            cursorX += itemWidths[iIdx]
            if (iIdx < rowItems.length - 1) {
              const barX = cursorX + Math.round(h.sepGap / 2)
              ctx.save()
              ctx.strokeStyle = darkFg ? "rgba(24, 30, 38, 0.48)" : "rgba(255, 255, 255, 0.62)"
              ctx.lineWidth = 1.8
              ctx.beginPath()
              ctx.moveTo(barX, rowY + Math.round(h.itemFontSize * 0.14))
              ctx.lineTo(barX, rowY + Math.round(h.itemFontSize * 0.94))
              ctx.stroke()
              ctx.restore()
              cursorX += h.sepGap
            }
          })
        })
      }
      ctx.restore()
    }
  }

  // 5. Interactive Safe-Area Reference Frame & Snap Guides (NEVER rendered in exported image!)
  if (includeGuides && coverState.showGuides !== false) {
    ctx.save()
    ctx.strokeStyle = "rgba(248, 113, 113, 0.72)"
    ctx.lineWidth = 1.5
    ctx.setLineDash([8, 6])
    ctx.strokeRect(safeBox.x0 + 0.5, safeBox.y0 + 0.5, safeBox.width - 1, safeBox.height - 1)
    ctx.setLineDash([])

    ctx.strokeStyle = "rgba(56, 189, 248, 0.92)"
    ctx.lineWidth = 1.5
    activeSnapGuides.forEach((g) => {
      ctx.beginPath()
      if (g.axis === "x") {
        ctx.moveTo(g.pos, safeBox.y0)
        ctx.lineTo(g.pos, safeBox.y1)
      } else {
        ctx.moveTo(safeBox.x0, g.pos)
        ctx.lineTo(safeBox.x1, g.pos)
      }
      ctx.stroke()
    })

    const selKey = coverState.selectedLayer
    const selBox = selKey ? boxes[selKey] : null
    if (selBox) {
      ctx.strokeStyle = "rgba(52, 211, 153, 0.95)"
      ctx.lineWidth = 2
      ctx.setLineDash([5, 4])
      ctx.strokeRect(selBox.x - 8, selBox.y - 8, selBox.width + 16, selBox.height + 16)
    }
    ctx.restore()
  }

  ctx.restore()
  return boxes
}

export function hitTestCoverLayer(boxes, canvasX, canvasY) {
  for (const key of ["highlights", "price", "subtitles", "dualPill", "title"]) {
    const b = boxes?.[key]
    if (!b) {
      continue
    }
    if (
      canvasX >= b.x - 10 &&
      canvasX <= b.x + b.width + 10 &&
      canvasY >= b.y - 10 &&
      canvasY <= b.y + b.height + 10
    ) {
      return key
    }
  }
  return null
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`浏览器导出 ${mimeType} 失败`))
          return
        }
        resolve(blob)
      },
      mimeType,
      quality,
    )
  })
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ""))
    reader.onerror = () => reject(new Error("读取封面图像数据失败"))
    reader.readAsDataURL(blob)
  })
}

export async function exportCoverCanvasToJpeg(
  coverState,
  assets,
  maxBytes = COVER_SPEC.maxJpegBytes,
) {
  const offscreen = document.createElement("canvas")
  offscreen.width = COVER_SPEC.width
  offscreen.height = COVER_SPEC.height
  const ctx = offscreen.getContext("2d")
  renderCoverCanvas(ctx, coverState, assets, { includeGuides: false })

  let chosenBlob = null
  let chosenQuality = 0.94
  for (const q of [0.95, 0.92, 0.89, 0.86, 0.82, 0.78, 0.74, 0.68, 0.62, 0.54, 0.45, 0.36]) {
    const blob = await canvasToBlob(offscreen, "image/jpeg", q)
    chosenBlob = blob
    chosenQuality = q
    if (blob.size <= maxBytes) {
      break
    }
  }
  const dataUrl = await blobToDataUrl(chosenBlob)
  return {
    blob: chosenBlob,
    dataUrl,
    bytes: chosenBlob.size,
    quality: chosenQuality,
    width: COVER_SPEC.width,
    height: COVER_SPEC.height,
  }
}

export async function exportCoverCanvasToPng(coverState, assets) {
  const offscreen = document.createElement("canvas")
  offscreen.width = COVER_SPEC.width
  offscreen.height = COVER_SPEC.height
  const ctx = offscreen.getContext("2d")
  renderCoverCanvas(ctx, coverState, assets, { includeGuides: false })
  const blob = await canvasToBlob(offscreen, "image/png")
  const dataUrl = await blobToDataUrl(blob)
  return {
    blob,
    dataUrl,
    bytes: blob.size,
    width: COVER_SPEC.width,
    height: COVER_SPEC.height,
  }
}
