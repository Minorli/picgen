import {
  buildCanvasToneFilter,
  createDefaultImageAdjustments,
  drawStyledTextLine,
  measureStyledLineMetrics,
  measureStyledTextWidth,
  normalizeHexColor,
  renderLocalGradientAndVignette,
  splitStyledTextLines,
} from "./canvas-effects.mjs?v=0.1.93"
import {
  computeCustomStickerRect,
  computeMarketingBadgeRect,
  renderCollageBackground,
  renderCustomSticker,
  renderMarketingBadge,
} from "./composer-enhancements.mjs?v=0.1.93"

export const PROMO_SPEC = Object.freeze({
  width: 1280,
  height: 720,
  maxJpegBytes: 490_000, // Strictly < 500,000 B (500 kB) and < 512,000 B (500 KiB)
  safeMargin: Object.freeze({
    left: 60,
    right: 60,
    top: 76,
    bottom: 67,
  }),
  safeBox: Object.freeze({
    x0: 60,
    y0: 76,
    x1: 1220,
    y1: 653,
    width: 1160,
    height: 577,
  }),
  titleSize: Object.freeze({ min: 72, max: 150, default: 84 }),
  subtitleSize: Object.freeze({ min: 30, max: 60, default: 34 }),
  ctaSize: Object.freeze({ min: 30, max: 52, default: 32 }),
  license: Object.freeze({
    text: "北京六人游国际旅行社股份有限公司/许可文号:旅发(2016)22号",
    fontFamily: "sans",
    fontSize: 25,
    y: 662,
  }),
})

export const PROMO_FONT_FAMILIES = Object.freeze({
  sans: '"Source Han Sans SC", "Source Han Sans CN", "Noto Sans SC", "Noto Sans CJK SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
  serif: '"Source Han Serif SC", "Source Han Serif CN", "Noto Serif SC", "Noto Serif CJK SC", "Songti SC", "STSong", serif',
  xiaowei: '"PicGen ZCOOL XiaoWei", "ZCOOL XiaoWei", "Source Han Serif SC", "Noto Serif CJK SC", serif',
  huangyou: '"PicGen ZCOOL HuangYou", "ZCOOL QingKe HuangYou", "Source Han Sans SC", "Noto Sans CJK SC", sans-serif',
  shufa: '"PicGen Ma Shan Zheng", "Ma Shan Zheng", "Kaiti SC", "STKaiti", "Source Han Serif SC", serif',
})

export const PROMO_LOGO_VARIANTS = Object.freeze({
  "badge-white": Object.freeze({
    id: "badge-white",
    label: "白底圆角框 · 白字（模板默认）",
    src: "logos/promo/promo-logo-badge-white.png",
    svgSrc: "logos/promo/promo-logo-badge-white.svg",
    aspect: 2194 / 498,
    defaultHeight: 54,
  }),
  "badge-dark": Object.freeze({
    id: "badge-dark",
    label: "白底圆角框 · 深色字（浅色天空）",
    src: "logos/promo/promo-logo-badge-dark.png",
    svgSrc: "logos/promo/promo-logo-badge-dark.svg",
    aspect: 2195 / 498,
    defaultHeight: 54,
  }),
  "plain-white": Object.freeze({
    id: "plain-white",
    label: "透明图标 · 白字",
    src: "logos/promo/promo-logo-plain-white.png",
    svgSrc: "logos/promo/promo-logo-plain-white.svg",
    aspect: 2208 / 684,
    defaultHeight: 58,
  }),
  "plain-dark": Object.freeze({
    id: "plain-dark",
    label: "透明图标 · 深色字",
    src: "logos/promo/promo-logo-plain-dark.png",
    svgSrc: "logos/promo/promo-logo-plain-dark.svg",
    aspect: 2208 / 684,
    defaultHeight: 58,
  }),
})

export function clampNumber(value, min, max, fallback = min) {
  const num = Number(value)
  if (!Number.isFinite(num)) {
    return fallback
  }
  return Math.min(max, Math.max(min, num))
}

export function clampTitleFontSize(size) {
  return Math.round(
    clampNumber(size, PROMO_SPEC.titleSize.min, PROMO_SPEC.titleSize.max, PROMO_SPEC.titleSize.default),
  )
}

export function clampSubtitleFontSize(size) {
  return Math.round(
    clampNumber(size, PROMO_SPEC.subtitleSize.min, PROMO_SPEC.subtitleSize.max, PROMO_SPEC.subtitleSize.default),
  )
}

export function clampCtaFontSize(size) {
  return Math.round(
    clampNumber(size, PROMO_SPEC.ctaSize.min, PROMO_SPEC.ctaSize.max, PROMO_SPEC.ctaSize.default),
  )
}

export function normalizePromoFontKey(value) {
  return Object.prototype.hasOwnProperty.call(PROMO_FONT_FAMILIES, value) ? value : "sans"
}

export function normalizeLogoPosition(value) {
  if (value === "top-center" || value === "top-right") {
    return value
  }
  return "top-left"
}

export function normalizeLicensePosition(value) {
  return value === "bottom-right" ? "bottom-right" : "bottom-left"
}

export function createDefaultPromoState() {
  return {
    bgPrompt: "挪威极光与冰原海岸，星空下绿紫色极光漫舞",
    compositionHint: "left-copy",
    bgZoom: 1,
    bgPanX: 0,
    bgPanY: 0,
    scrimMode: "left", // legacy compatibility
    adjustments: createDefaultImageAdjustments({
      defaultMaskMode: "left",
      defaultStrength: 42,
      defaultSecondaryStrength: 44,
      defaultReach: 62,
    }),
    showGuides: true,
    linkCopyGroup: false,
    selectedLayer: "title", // "title" | "subtitle" | "cta" | "bg"
    logo: {
      position: "top-left", // "top-left" | "top-center" | "top-right"
      variant: "auto", // "auto" | "badge-white" | "badge-dark" | "plain-white" | "plain-dark"
    },
    title: {
      text: "定制旅行这件事\n我们做了13年",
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
      effect: "soft-shadow", // "soft-shadow" | "strong-shadow" | "outline" | "none"
      letterSpacing: "normal", // "tight" | "normal" | "wide"
    },
    subtitle: {
      text: "IATA认证 · Virtuoso全球奢华旅游联盟成员",
      x: 90,
      y: 430,
      fontSize: 34,
      fontFamily: "sans",
      color: "#FFFFFF",
      charColors: [],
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
      style: "pill", // "pill" | "glass" | "text"
      bgColor: "#E64106",
      textColor: "#FFFFFF",
    },
    license: {
      position: "bottom-left", // "bottom-left" | "bottom-right"
      tone: "auto", // "auto" | "light" | "dark"
    },
    collage: {
      layoutKey: "single",
      gapPx: 8,
      gapColor: "rgba(255,255,255,0.88)",
      slots: [],
    },
    badge: {
      key: "none",
      position: "top-right",
      customText: "",
      scale: 1,
      fontSize: null,
    },
    sticker: {
      enabled: false,
      position: "bottom-right",
      size: 128,
      qrFrame: true,
      caption: "扫码咨询定制师",
    },
  }
}

/**
 * Apply one "✦ 懒人一键填表" parse result onto the promo (1280x720) state.
 * Title / subtitle not found in the new copy are cleared rather than inherited from the previous
 * paste. Returns `cleared` labels for the status message.
 */
export function applySmartCopyToPromoState(promoState, parsed) {
  const p = promoState
  const src = parsed || {}
  const text = (v) => String(v ?? "").trim()
  const cleared = []
  const hadTitle = Boolean(text(p.title?.text))
  const hadSubtitle = Boolean(text(p.subtitle?.text))

  p.title = { ...p.title, text: text(src.title), charColors: [], charScales: [], charDecos: [] }
  if (!p.title.text && hadTitle) cleared.push("大标题")

  let subtitle = ""
  if (text(src.dualPill?.rightText)) {
    subtitle = [text(src.dualPill.leftText), text(src.dualPill.rightText)].filter(Boolean).join(" · ")
  } else if (Array.isArray(src.subtitles) && src.subtitles.some((s) => text(s))) {
    subtitle = src.subtitles.map(text).filter(Boolean).join(" · ").slice(0, 96)
  } else if (Array.isArray(src.highlights) && src.highlights.some((s) => text(s))) {
    subtitle = src.highlights.map(text).filter(Boolean).slice(0, 3).join(" · ").slice(0, 96)
  }
  p.subtitle = { ...p.subtitle, text: subtitle }
  if (!subtitle && hadSubtitle) cleared.push("副标题")

  if (text(src.suggestedBgPrompt)) {
    p.bgPrompt = text(src.suggestedBgPrompt)
  }
  return { cleared }
}

export function computeLogoPlacementRect(position, variantKey = "badge-white") {
  const spec = PROMO_LOGO_VARIANTS[variantKey] || PROMO_LOGO_VARIANTS["badge-white"]
  const height = spec.defaultHeight
  const width = Math.round(height * spec.aspect)
  const y = PROMO_SPEC.safeBox.y0
  const normPos = normalizeLogoPosition(position)
  let x = PROMO_SPEC.safeBox.x0
  if (normPos === "top-center") {
    x = Math.round((PROMO_SPEC.width - width) / 2)
  } else if (normPos === "top-right") {
    x = PROMO_SPEC.safeBox.x1 - width
  }
  return { x, y, width, height, variantId: spec.id }
}

export function clampBoxToSafeArea(x, y, boxWidth, boxHeight) {
  const { x0, y0, x1, y1 } = PROMO_SPEC.safeBox
  const safeW = Math.max(1, boxWidth)
  const safeH = Math.max(1, boxHeight)
  const maxX = Math.max(x0, x1 - safeW)
  const maxY = Math.max(y0, y1 - safeH)
  return {
    x: Math.round(clampNumber(x, x0, maxX, x0)),
    y: Math.round(clampNumber(y, y0, maxY, y0)),
  }
}

export function computeSnapPosition(x, y, boxWidth, boxHeight, threshold = 8) {
  const clamped = clampBoxToSafeArea(x, y, boxWidth, boxHeight)
  let snappedX = clamped.x
  let snappedY = clamped.y
  const guides = []

  const centerTargetX = Math.round((PROMO_SPEC.width - boxWidth) / 2)
  const leftAnchorX = 88
  const safeLeftX = PROMO_SPEC.safeBox.x0
  const safeRightX = Math.max(safeLeftX, PROMO_SPEC.safeBox.x1 - boxWidth)

  if (Math.abs(clamped.x - centerTargetX) <= threshold) {
    snappedX = centerTargetX
    guides.push({ axis: "x", pos: PROMO_SPEC.width / 2 })
  } else if (Math.abs(clamped.x - leftAnchorX) <= threshold) {
    snappedX = leftAnchorX
    guides.push({ axis: "x", pos: leftAnchorX })
  } else if (Math.abs(clamped.x - safeLeftX) <= threshold) {
    snappedX = safeLeftX
  } else if (Math.abs(clamped.x - safeRightX) <= threshold) {
    snappedX = safeRightX
  }

  const centerTargetY = Math.round((PROMO_SPEC.height - boxHeight) / 2)
  if (Math.abs(clamped.y - centerTargetY) <= threshold) {
    snappedY = centerTargetY
    guides.push({ axis: "y", pos: PROMO_SPEC.height / 2 })
  }

  const finalPos = clampBoxToSafeArea(snappedX, snappedY, boxWidth, boxHeight)
  return { ...finalPos, guides }
}

export const PROMO_BG_ZOOM = Object.freeze({
  min: 0.5,
  max: 3.0,
  default: 1.0,
  buttonStep: 0.1,
})

export function clampBgZoom(value) {
  return Number(clampNumber(value, PROMO_BG_ZOOM.min, PROMO_BG_ZOOM.max, PROMO_BG_ZOOM.default).toFixed(4))
}

export function computeCoverImageDrawRect(imgWidth, imgHeight, zoom = 1, panX = 0, panY = 0) {
  const cw = PROMO_SPEC.width
  const ch = PROMO_SPEC.height
  if (!imgWidth || !imgHeight) {
    return { dx: 0, dy: 0, dw: cw, dh: ch, maxOffsetX: 0, maxOffsetY: 0, zoom: 1, needsBackdrop: false }
  }
  const safeZoom = clampBgZoom(zoom)
  const baseScale = Math.max(cw / imgWidth, ch / imgHeight)
  const dw = imgWidth * baseScale * safeZoom
  const dh = imgHeight * baseScale * safeZoom
  // Works seamlessly for both zoom >= 1 (cover crop pan) and zoom < 1 (contain placement pan)
  const maxOffsetX = Math.abs(dw - cw) / 2
  const maxOffsetY = Math.abs(dh - ch) / 2
  const clampedPanX = clampNumber(panX, -1, 1, 0)
  const clampedPanY = clampNumber(panY, -1, 1, 0)
  const dx = (cw - dw) / 2 + clampedPanX * maxOffsetX
  const dy = (ch - dh) / 2 + clampedPanY * maxOffsetY
  const needsBackdrop = dx > 0.5 || dy > 0.5 || dx + dw < cw - 0.5 || dy + dh < ch - 0.5
  return { dx, dy, dw, dh, maxOffsetX, maxOffsetY, zoom: safeZoom, needsBackdrop }
}

export function computePixelPanTransform({
  imgWidth,
  imgHeight,
  zoom = 1,
  initPanX = 0,
  initPanY = 0,
  deltaX = 0,
  deltaY = 0,
}) {
  const rect = computeCoverImageDrawRect(imgWidth || PROMO_SPEC.width, imgHeight || PROMO_SPEC.height, zoom, initPanX, initPanY)
  const nextPanX =
    rect.maxOffsetX > 0.5 ? clampNumber(initPanX + deltaX / rect.maxOffsetX, -1, 1, 0) : 0
  const nextPanY =
    rect.maxOffsetY > 0.5 ? clampNumber(initPanY + deltaY / rect.maxOffsetY, -1, 1, 0) : 0
  return {
    panX: Number(nextPanX.toFixed(5)),
    panY: Number(nextPanY.toFixed(5)),
  }
}

export function computeFocalZoomTransform({
  imgWidth,
  imgHeight,
  currentZoom = 1,
  currentPanX = 0,
  currentPanY = 0,
  nextZoom = 1,
  focalX = PROMO_SPEC.width / 2,
  focalY = PROMO_SPEC.height / 2,
  snapToUnit = false,
}) {
  const cw = PROMO_SPEC.width
  const ch = PROMO_SPEC.height
  const iw = imgWidth || cw
  const ih = imgHeight || ch
  let targetZoom = clampBgZoom(nextZoom)
  if (snapToUnit && Math.abs(targetZoom - 1) <= 0.016) {
    targetZoom = 1
  }
  const prevRect = computeCoverImageDrawRect(iw, ih, currentZoom, currentPanX, currentPanY)
  const fx = clampNumber(focalX, 0, cw, cw / 2)
  const fy = clampNumber(focalY, 0, ch, ch / 2)
  const u = prevRect.dw > 0 ? (fx - prevRect.dx) / prevRect.dw : 0.5
  const v = prevRect.dh > 0 ? (fy - prevRect.dy) / prevRect.dh : 0.5

  const nextBase = computeCoverImageDrawRect(iw, ih, targetZoom, 0, 0)
  const desiredDx = fx - u * nextBase.dw
  const desiredDy = fy - v * nextBase.dh
  const centerDx = (cw - nextBase.dw) / 2
  const centerDy = (ch - nextBase.dh) / 2

  const panX =
    nextBase.maxOffsetX > 0.5
      ? clampNumber((desiredDx - centerDx) / nextBase.maxOffsetX, -1, 1, 0)
      : 0
  const panY =
    nextBase.maxOffsetY > 0.5
      ? clampNumber((desiredDy - centerDy) / nextBase.maxOffsetY, -1, 1, 0)
      : 0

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

function resolveAdjustedPromoBadge(promoState, logoRect) {
  const rawBadge = promoState?.badge
  if (!rawBadge || typeof rawBadge !== "object") {
    return rawBadge
  }
  const badgePos = String(rawBadge.position || "top-right")
  if (badgePos === "custom") {
    return rawBadge
  }
  const logoPos = normalizeLogoPosition(promoState?.logo?.position)
  if (
    (badgePos === "top-left" && logoPos === "top-left") ||
    (badgePos === "top-right" && logoPos === "top-right")
  ) {
    const baseRect = computeMarketingBadgeRect(
      PROMO_SPEC.width,
      PROMO_SPEC.height,
      PROMO_SPEC.safeBox,
      rawBadge,
    )
    if (baseRect) {
      return {
        ...rawBadge,
        position: "custom",
        x: baseRect.x,
        y: PROMO_SPEC.safeBox.y0 + logoRect.height + 14,
      }
    }
  }
  return rawBadge
}

export function measurePromoLayers(ctx, promoState) {
  const boxes = {}

  // 1. Main Title
  const titleFontSize = clampTitleFontSize(promoState.title?.fontSize)
  const titleFontKey = normalizePromoFontKey(promoState.title?.fontFamily)
  const titleWeight = "700"
  const titleSpacing = promoState.title?.letterSpacing || "normal"
  const parsedTitleLines = splitStyledTextLines(
    promoState.title?.text || "",
    promoState.title?.charColors,
    {
      trimMode: "end",
      dropEmpty: true,
      keepSingleEmpty: true,
      charScales: promoState.title?.charScales,
      charDecos: promoState.title?.charDecos,
    },
  )
  const titleLines = parsedTitleLines.map((item) => item.text)
  const titleLineCharColors = parsedTitleLines.map((item) => item.charColors)
  const titleLineCharScales = parsedTitleLines.map((item) => item.charScales)
  const titleLineCharDecos = parsedTitleLines.map((item) => item.charDecos)
  ctx.save()
  const titleFontFamily = PROMO_FONT_FAMILIES[titleFontKey]
  ctx.font = `${titleWeight} ${titleFontSize}px ${titleFontFamily}`
  const titleLineHeight = Math.round(titleFontSize * 1.22)
  const titleLineMetrics = titleLines.map((line, idx) =>
    measureStyledLineMetrics(ctx, line || " ", titleFontSize, titleSpacing, {
      fontWeight: titleWeight,
      fontFamily: titleFontFamily,
      charScales: titleLineCharScales[idx],
      charDecos: titleLineCharDecos[idx],
    }),
  )
  const titleWidths = titleLineMetrics.map((m) => m.width)
  const titleLineOffsetsY = []
  const titleLineHeights = []
  let titleCursorY = 0
  titleLineMetrics.forEach((m, idx) => {
    const lineMaxSz = Math.round(titleFontSize * (m.maxScale || 1))
    const hasPill =
      Array.isArray(titleLineCharDecos[idx]) &&
      titleLineCharDecos[idx].some((d) => d?.type === "pill")
    const topPad = hasPill ? Math.round(lineMaxSz * 0.06) : 0
    titleCursorY += topPad
    titleLineOffsetsY.push(titleCursorY)
    const visualBottom = Math.round(lineMaxSz * (hasPill ? 1.08 : 1.06))
    titleLineHeights.push(topPad + visualBottom)
    if (idx < titleLineMetrics.length - 1) {
      titleCursorY += Math.round(lineMaxSz * 1.22) + (hasPill ? Math.round(lineMaxSz * 0.06) : 0)
    } else {
      titleCursorY += visualBottom
    }
  })
  const titleW = Math.min(PROMO_SPEC.safeBox.width, Math.max(40, ...titleWidths))
  const titleH = Math.max(titleFontSize, titleCursorY)
  const clampedTitle = clampBoxToSafeArea(promoState.title?.x ?? 88, promoState.title?.y ?? 208, titleW, titleH)
  boxes.title = {
    x: clampedTitle.x,
    y: clampedTitle.y,
    width: titleW,
    height: titleH,
    fontSize: titleFontSize,
    fontKey: titleFontKey,
    fontWeight: titleWeight,
    letterSpacing: titleSpacing,
    lineHeight: titleLineHeight,
    lineHeights: titleLineHeights,
    lineOffsetsY: titleLineOffsetsY,
    lineWidths: titleWidths,
    lines: titleLines,
    lineCharColors: titleLineCharColors,
    lineCharScales: titleLineCharScales,
    lineCharDecos: titleLineCharDecos,
  }
  ctx.restore()

  // 2. Subtitle
  const subText = String(promoState.subtitle?.text || "").trim()
  if (subText) {
    const subFontSize = clampSubtitleFontSize(promoState.subtitle?.fontSize)
    const subFontKey = normalizePromoFontKey(promoState.subtitle?.fontFamily)
    const subSpacing = promoState.subtitle?.letterSpacing || "normal"
    const parsedSubLines = splitStyledTextLines(
      promoState.subtitle?.text || "",
      promoState.subtitle?.charColors,
      { trimMode: "both", dropEmpty: true },
    )
    const subLines = parsedSubLines.map((item) => item.text)
    const subLineCharColors = parsedSubLines.map((item) => item.charColors)
    ctx.save()
    ctx.font = `500 ${subFontSize}px ${PROMO_FONT_FAMILIES[subFontKey]}`
    const subLineHeight = Math.round(subFontSize * 1.32)
    const subW = Math.min(
      PROMO_SPEC.safeBox.width,
      Math.max(40, ...subLines.map((l) => measureStyledTextWidth(ctx, l, subFontSize, subSpacing))),
    )
    const subH = (subLines.length - 1) * subLineHeight + Math.round(subFontSize * 1.12)
    const clampedSub = clampBoxToSafeArea(promoState.subtitle?.x ?? 90, promoState.subtitle?.y ?? 430, subW, subH)
    boxes.subtitle = {
      x: clampedSub.x,
      y: clampedSub.y,
      width: subW,
      height: subH,
      fontSize: subFontSize,
      fontKey: subFontKey,
      letterSpacing: subSpacing,
      lineHeight: subLineHeight,
      lines: subLines,
      lineCharColors: subLineCharColors,
    }
    ctx.restore()
  } else {
    boxes.subtitle = null
  }

  // 3. CTA ("找 6 人游定制 →")
  const ctaText = String(promoState.cta?.text || "").trim()
  if (promoState.cta?.enabled !== false && ctaText) {
    const ctaFontSize = clampCtaFontSize(promoState.cta?.fontSize)
    const ctaFontKey = normalizePromoFontKey(promoState.cta?.fontFamily)
    const ctaStyle = promoState.cta?.style || "pill"
    ctx.save()
    ctx.font = `600 ${ctaFontSize}px ${PROMO_FONT_FAMILIES[ctaFontKey]}`
    const textW = Math.ceil(ctx.measureText(ctaText).width)
    const padX = ctaStyle === "text" ? 4 : Math.round(ctaFontSize * 1.05)
    const ctaH = ctaStyle === "text" ? Math.round(ctaFontSize * 1.2) : Math.round(ctaFontSize * 1.88)
    const ctaW = Math.min(PROMO_SPEC.safeBox.width, textW + padX * 2)
    const clampedCta = clampBoxToSafeArea(promoState.cta?.x ?? 88, promoState.cta?.y ?? 516, ctaW, ctaH)
    boxes.cta = {
      x: clampedCta.x,
      y: clampedCta.y,
      width: ctaW,
      height: ctaH,
      fontSize: ctaFontSize,
      fontKey: ctaFontKey,
      style: ctaStyle,
      text: ctaText,
    }
    ctx.restore()
  } else {
    boxes.cta = null
  }

  // 4. Fixed License (strictly 25px Source Han Sans, bottom-left or bottom-right)
  ctx.save()
  ctx.font = `400 ${PROMO_SPEC.license.fontSize}px ${PROMO_FONT_FAMILIES.sans}`
  const licW = Math.ceil(ctx.measureText(PROMO_SPEC.license.text).width)
  const licPos = normalizeLicensePosition(promoState.license?.position)
  const licX = licPos === "bottom-right" ? PROMO_SPEC.safeBox.x1 - licW : PROMO_SPEC.safeBox.x0 + 4
  boxes.license = {
    x: licX,
    y: PROMO_SPEC.license.y,
    width: licW,
    height: 28,
    text: PROMO_SPEC.license.text,
    position: licPos,
  }
  ctx.restore()

  // 5. Optional Vector Corner Badge & Custom Sticker / QR Rects
  const probeVariant =
    promoState.logo?.variant && promoState.logo.variant !== "auto"
      ? promoState.logo.variant
      : "badge-white"
  const probeLogoRect = computeLogoPlacementRect(promoState.logo?.position, probeVariant)
  boxes.badge = computeMarketingBadgeRect(
    PROMO_SPEC.width,
    PROMO_SPEC.height,
    PROMO_SPEC.safeBox,
    resolveAdjustedPromoBadge(promoState, probeLogoRect),
  )
  boxes.sticker = computeCustomStickerRect(
    PROMO_SPEC.width,
    PROMO_SPEC.height,
    PROMO_SPEC.safeBox,
    promoState.sticker,
  )

  return boxes
}

function sampleRegionAverageLuminance(ctx, x, y, w, h) {
  try {
    const sx = clampNumber(Math.round(x), 0, PROMO_SPEC.width - 1, 0)
    const sy = clampNumber(Math.round(y), 0, PROMO_SPEC.height - 1, 0)
    const sw = clampNumber(Math.round(w), 1, PROMO_SPEC.width - sx, 1)
    const sh = clampNumber(Math.round(h), 1, PROMO_SPEC.height - sy, 1)
    const data = ctx.getImageData(sx, sy, sw, sh).data
    let sum = 0
    let count = 0
    for (let i = 0; i < data.length; i += 16) {
      const r = data[i] / 255
      const g = data[i + 1] / 255
      const b = data[i + 2] / 255
      sum += 0.2126 * r + 0.7152 * g + 0.0722 * b
      count += 1
    }
    return count ? sum / count : 0.25
  } catch {
    return 0.25
  }
}

export function renderPromoCanvas(ctx, promoState, assets = {}, options = {}) {
  const { width: cw, height: ch, safeBox } = PROMO_SPEC
  const includeGuides = Boolean(options.includeGuides)
  const activeSnapGuides = Array.isArray(options.snapGuides) ? options.snapGuides : []

  ctx.save()
  ctx.clearRect(0, 0, cw, ch)

  const adj =
    promoState.adjustments ||
    createDefaultImageAdjustments({
      defaultMaskMode: promoState.scrimMode || "left",
      defaultStrength: 40,
      defaultReach: 64,
    })
  const toneFilter = buildCanvasToneFilter(adj)
  const blurOverscan = Math.ceil((Number(adj.bgBlur) || 0) * 2.5)

  // 1. Background Layer (Multi-Photo Collage Grid OR Single AI/Uploaded Image + Aurora Placeholder)
  const bgImg = assets.backgroundImage
  if (promoState.collage?.layoutKey && promoState.collage.layoutKey !== "single") {
    const rawSlots = Array.isArray(promoState.collage.slots) ? promoState.collage.slots : []
    const slots = [
      {
        ...(rawSlots[0] || {}),
        image: bgImg || rawSlots[0]?.image || null,
        zoom: promoState.bgZoom,
        panX: promoState.bgPanX,
        panY: promoState.bgPanY,
      },
    ]
    for (let i = 1; i <= 2; i += 1) {
      const srcSlot = rawSlots[i] || {}
      slots.push({
        ...srcSlot,
        image: assets.extraBgImages?.[i - 1] || srcSlot.image || null,
      })
    }
    renderCollageBackground(ctx, {
      width: cw,
      height: ch,
      layoutKey: promoState.collage.layoutKey,
      slots,
      gapPx: promoState.collage.gapPx ?? 8,
      gapColor: promoState.collage.gapColor,
      toneFilter,
      includePlaceholders: includeGuides,
    })
  } else {
    ctx.save()
    if (toneFilter !== "none" && "filter" in ctx) {
      ctx.filter = toneFilter
    }
    if (bgImg && (bgImg.naturalWidth || bgImg.width)) {
      const iw = bgImg.naturalWidth || bgImg.width
      const ih = bgImg.naturalHeight || bgImg.height
      const { dx, dy, dw, dh, needsBackdrop } = computeCoverImageDrawRect(
        iw,
        ih,
        promoState.bgZoom,
        promoState.bgPanX,
        promoState.bgPanY,
      )
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "high"
      if (needsBackdrop) {
        const backdropRect = computeCoverImageDrawRect(iw, ih, 1.08, 0, 0)
        ctx.save()
        ctx.fillStyle = "#0b1526"
        ctx.fillRect(0, 0, cw, ch)
        if ("filter" in ctx) {
          ctx.filter = "blur(26px) brightness(0.68) saturate(1.08)"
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
      const z = clampBgZoom(promoState.bgZoom)
      const cxGlow = cw * 0.68 + clampNumber(promoState.bgPanX, -1, 1, 0) * 180
      const cyGlow = ch * 0.28 + clampNumber(promoState.bgPanY, -1, 1, 0) * 110
      const grad = ctx.createLinearGradient(0, 0, cw, ch)
      grad.addColorStop(0, "#0b192e")
      grad.addColorStop(0.48, "#103c4a")
      grad.addColorStop(1, "#1d2536")
      ctx.fillStyle = grad
      ctx.fillRect(-blurOverscan, -blurOverscan, cw + blurOverscan * 2, ch + blurOverscan * 2)
      const aurora = ctx.createRadialGradient(cxGlow, cyGlow, 28, cxGlow, cyGlow, Math.round(520 * z))
      aurora.addColorStop(0, "rgba(38, 224, 166, 0.34)")
      aurora.addColorStop(0.6, "rgba(56, 132, 214, 0.14)")
      aurora.addColorStop(1, "rgba(16, 28, 48, 0)")
      ctx.fillStyle = aurora
      ctx.fillRect(-blurOverscan, -blurOverscan, cw + blurOverscan * 2, ch + blurOverscan * 2)
    }
    ctx.restore()
  }

  // Measure copy layers ahead of gradient mask so "text-cushion" auto-follows text!
  const boxes = measurePromoLayers(ctx, promoState)

  // 2. Fine-Grained Local Gradient Mask & Vignette
  renderLocalGradientAndVignette(ctx, cw, ch, adj, [boxes.title, boxes.subtitle, boxes.cta])

  // 3. Official 6renyou® Top Logo (Top-Left / Top-Center / Top-Right)
  let resolvedVariantKey = promoState.logo?.variant || "auto"
  if (resolvedVariantKey === "auto") {
    const probeRect = computeLogoPlacementRect(promoState.logo?.position, "badge-white")
    const lum = sampleRegionAverageLuminance(ctx, probeRect.x, probeRect.y, probeRect.width, probeRect.height)
    resolvedVariantKey = lum > 0.62 ? "badge-dark" : "badge-white"
  }
  const logoRect = computeLogoPlacementRect(promoState.logo?.position, resolvedVariantKey)
  const logoImg = assets.logoImages?.[logoRect.variantId]
  if (logoImg && (logoImg.naturalWidth || logoImg.width)) {
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(logoImg, logoRect.x, logoRect.y, logoRect.width, logoRect.height)
  }
  boxes.logo = logoRect

  // 4. Draw Draggable Copy Layers with PS Anti-Clash Effects & Custom Colors
  const titleEffect =
    promoState.title?.shadow === false ? "none" : promoState.title?.effect || "soft-shadow"
  if (boxes.title) {
    const t = boxes.title
    const align = promoState.title?.align || "left"
    const tColor = normalizeHexColor(promoState.title?.color, "#FFFFFF")
    const titleFontFamily = PROMO_FONT_FAMILIES[t.fontKey]
    ctx.save()
    ctx.font = `${t.fontWeight} ${t.fontSize}px ${titleFontFamily}`
    ctx.textBaseline = "top"
    t.lines.forEach((line, idx) => {
      const lw = line
        ? (t.lineWidths?.[idx] ??
          measureStyledTextWidth(ctx, line, t.fontSize, t.letterSpacing, {
            fontWeight: t.fontWeight,
            fontFamily: titleFontFamily,
            charScales: t.lineCharScales?.[idx],
            charDecos: t.lineCharDecos?.[idx],
          }))
        : 0
      let drawX = t.x
      if (align === "center") {
        drawX = t.x + Math.round((t.width - lw) / 2)
      } else if (align === "right") {
        drawX = t.x + Math.round(t.width - lw)
      }
      const lineY = t.y + (t.lineOffsetsY?.[idx] ?? idx * t.lineHeight)
      drawStyledTextLine(ctx, line, drawX, lineY, {
        color: tColor,
        charColors: t.lineCharColors?.[idx] || null,
        charScales: t.lineCharScales?.[idx] || null,
        charDecos: t.lineCharDecos?.[idx] || null,
        fontSize: t.fontSize,
        fontWeight: t.fontWeight,
        fontFamily: titleFontFamily,
        effect: titleEffect,
        letterSpacing: t.letterSpacing,
      })
    })
    ctx.restore()
  }

  // Subtitle
  if (boxes.subtitle) {
    const s = boxes.subtitle
    const align = promoState.subtitle?.align || "left"
    const sColor = normalizeHexColor(promoState.subtitle?.color, "#FFFFFF")
    const subEffect =
      promoState.subtitle?.shadow === false
        ? "none"
        : promoState.subtitle?.effect || titleEffect
    ctx.save()
    ctx.font = `500 ${s.fontSize}px ${PROMO_FONT_FAMILIES[s.fontKey]}`
    ctx.textBaseline = "top"
    s.lines.forEach((line, idx) => {
      const lw = measureStyledTextWidth(ctx, line, s.fontSize, s.letterSpacing)
      let drawX = s.x
      if (align === "center") {
        drawX = s.x + Math.round((s.width - lw) / 2)
      } else if (align === "right") {
        drawX = s.x + Math.round(s.width - lw)
      }
      drawStyledTextLine(ctx, line, drawX, s.y + idx * s.lineHeight, {
        color: sColor,
        charColors: s.lineCharColors?.[idx] || null,
        fontSize: s.fontSize,
        effect: subEffect,
        letterSpacing: s.letterSpacing,
      })
    })
    ctx.restore()
  }

  // CTA ("找 6 人游定制 →")
  if (boxes.cta) {
    const c = boxes.cta
    ctx.save()
    if (c.style === "pill") {
      ctx.shadowColor = "rgba(12, 16, 24, 0.28)"
      ctx.shadowBlur = 12
      ctx.shadowOffsetY = 4
      drawRoundedRectPath(ctx, c.x, c.y, c.width, c.height, c.height / 2)
      ctx.fillStyle = promoState.cta?.bgColor || "#E64106"
      ctx.fill()
      ctx.shadowColor = "transparent"
    } else if (c.style === "glass") {
      drawRoundedRectPath(ctx, c.x, c.y, c.width, c.height, c.height / 2)
      ctx.fillStyle = "rgba(255, 255, 255, 0.18)"
      ctx.fill()
      ctx.lineWidth = 2
      ctx.strokeStyle = "rgba(255, 255, 255, 0.82)"
      ctx.stroke()
    }
    ctx.font = `600 ${c.fontSize}px ${PROMO_FONT_FAMILIES[c.fontKey]}`
    ctx.fillStyle = promoState.cta?.textColor || "#FFFFFF"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(c.text, c.x + c.width / 2, c.y + c.height / 2 + 1)
    ctx.restore()
  }

  // 5. Locked 25px Source Han Sans Compliance License (Bottom-Left or Bottom-Right)
  if (boxes.license) {
    const lic = boxes.license
    const rawTone = promoState.license?.tone
    let tone = rawTone === "light" || rawTone === "dark" ? rawTone : "auto"
    if (tone === "auto") {
      const lum = sampleRegionAverageLuminance(ctx, lic.x, lic.y - 18, lic.width, 32)
      tone = lum > 0.6 ? "dark" : "light"
    }
    lic.resolvedTone = tone
    ctx.save()
    ctx.font = `400 ${PROMO_SPEC.license.fontSize}px ${PROMO_FONT_FAMILIES.sans}`
    ctx.textBaseline = "top"
    if (tone === "dark") {
      ctx.shadowColor = "rgba(255, 255, 255, 0.85)"
      ctx.shadowBlur = 4
      ctx.lineWidth = 2.5
      ctx.lineJoin = "round"
      ctx.strokeStyle = "rgba(255, 255, 255, 0.72)"
      ctx.strokeText(lic.text, lic.x, lic.y)
      ctx.fillStyle = "rgba(24, 30, 40, 0.74)"
    } else {
      ctx.shadowColor = "rgba(0, 0, 0, 0.62)"
      ctx.shadowBlur = 4
      ctx.lineWidth = 2.5
      ctx.lineJoin = "round"
      ctx.strokeStyle = "rgba(0, 0, 0, 0.45)"
      ctx.strokeText(lic.text, lic.x, lic.y)
      ctx.fillStyle = "rgba(255, 255, 255, 0.68)"
    }
    ctx.fillText(lic.text, lic.x, lic.y)
    ctx.restore()
  }

  // 6. Optional Vector Marketing Corner Badge & Custom Sticker / WeChat QR Layer
  const adjustedBadge = resolveAdjustedPromoBadge(promoState, logoRect)
  boxes.badge = renderMarketingBadge(ctx, cw, ch, safeBox, adjustedBadge)
  boxes.sticker = renderCustomSticker(
    ctx,
    cw,
    ch,
    safeBox,
    promoState.sticker,
    assets.stickerImage || null,
  )

  // 7. Designer Red Safety Frame Overlay & Selection Handles (ONLY on interactive preview, NEVER exported!)
  if (includeGuides && promoState.showGuides !== false) {
    ctx.save()
    ctx.fillStyle = "rgba(196, 28, 28, 0.24)"
    // Top band
    ctx.fillRect(0, 0, cw, safeBox.y0)
    // Bottom band
    ctx.fillRect(0, safeBox.y1, cw, ch - safeBox.y1)
    // Left band
    ctx.fillRect(0, safeBox.y0, safeBox.x0, safeBox.height)
    // Right band
    ctx.fillRect(safeBox.x1, safeBox.y0, cw - safeBox.x1, safeBox.height)

    // Crisp dashed safety border
    ctx.strokeStyle = "rgba(248, 82, 82, 0.85)"
    ctx.lineWidth = 1.5
    ctx.setLineDash([8, 6])
    ctx.strokeRect(safeBox.x0 + 0.5, safeBox.y0 + 0.5, safeBox.width - 1, safeBox.height - 1)
    ctx.setLineDash([])

    // Margin dimension labels matching designer template ("76px" / "60px")
    ctx.font = `600 18px ${PROMO_FONT_FAMILIES.sans}`
    ctx.fillStyle = "rgba(255, 255, 255, 0.86)"
    ctx.textBaseline = "middle"
    ctx.fillText("76px", 86, safeBox.y0 / 2)
    ctx.fillText("76px", cw - 134, safeBox.y0 / 2)
    ctx.fillText("60px", 10, ch / 2)
    ctx.fillText("60px", safeBox.x1 + 10, ch / 2)

    // Active Snap Guide lines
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

    // Highlight currently selected draggable layer
    const selKey = promoState.selectedLayer
    const selBox = selKey ? boxes[selKey] : null
    if (selBox) {
      ctx.strokeStyle = "rgba(52, 211, 153, 0.95)"
      ctx.lineWidth = 2
      ctx.setLineDash([5, 4])
      ctx.strokeRect(selBox.x - 6, selBox.y - 6, selBox.width + 12, selBox.height + 12)
    }
    ctx.restore()
  }

  ctx.restore()
  return boxes
}

export function hitTestPromoLayer(boxes, canvasX, canvasY) {
  for (const key of ["sticker", "badge", "cta", "subtitle", "title"]) {
    const b = boxes?.[key]
    if (!b) {
      continue
    }
    if (
      canvasX >= b.x - 8 &&
      canvasX <= b.x + b.width + 8 &&
      canvasY >= b.y - 8 &&
      canvasY <= b.y + b.height + 8
    ) {
      return key
    }
  }
  return null
}

function canvasToJpegBlob(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("浏览器导出 JPG 失败"))
          return
        }
        resolve(blob)
      },
      "image/jpeg",
      quality,
    )
  })
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ""))
    reader.onerror = () => reject(new Error("读取 JPG 数据失败"))
    reader.readAsDataURL(blob)
  })
}

export async function exportPromoCanvasToJpegUnder500KB(
  promoState,
  assets,
  maxBytes = PROMO_SPEC.maxJpegBytes,
) {
  const offscreen = document.createElement("canvas")
  offscreen.width = PROMO_SPEC.width
  offscreen.height = PROMO_SPEC.height
  const ctx = offscreen.getContext("2d")
  // Render strictly WITHOUT red safety guides or selection handles!
  renderPromoCanvas(ctx, promoState, assets, { includeGuides: false })

  let chosenBlob = null
  let chosenQuality = 0.92
  for (const q of [0.94, 0.91, 0.88, 0.85, 0.82, 0.78, 0.74, 0.68, 0.62, 0.54, 0.45, 0.36, 0.28, 0.2]) {
    const blob = await canvasToJpegBlob(offscreen, q)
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
    width: PROMO_SPEC.width,
    height: PROMO_SPEC.height,
  }
}
