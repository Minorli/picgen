// Shared PS-grade foolproof photo tone, local feathered gradient mask, curated color swatches,
// and anti-clash typography effects for Promo (1280x720) and Cover Hero (1200x1600) workbenches.

export const DESIGNER_TEXT_SWATCHES = Object.freeze([
  Object.freeze({ hex: "#FFFFFF", label: "纯白" }),
  Object.freeze({ hex: "#FAF4E4", label: "暖象牙白" }),
  Object.freeze({ hex: "#F5DFB0", label: "香槟流金" }),
  Object.freeze({ hex: "#F0B94B", label: "琥珀璀璨金" }),
  Object.freeze({ hex: "#FFDCC8", label: "暮光暖杏" }),
  Object.freeze({ hex: "#D8F5E8", label: "冰川薄荷" }),
  Object.freeze({ hex: "#D9ECFF", label: "极地冰蓝" }),
  Object.freeze({ hex: "#F25F29", label: "6人游活力橙" }),
  Object.freeze({ hex: "#00A876", label: "6人游翡翠绿" }),
  Object.freeze({ hex: "#8C2D2D", label: "东方朱砂红" }),
  Object.freeze({ hex: "#1D3B5C", label: "普鲁士深蓝" }),
  Object.freeze({ hex: "#181C22", label: "宣纸浓墨黑" }),
])

export const GRADIENT_TONE_PALETTES = Object.freeze({
  dark: Object.freeze({ rgb: [10, 15, 22], label: "深邃黑（衬白字/金字）" }),
  "light-mist": Object.freeze({ rgb: [250, 248, 243], label: "柔白晨雾（提亮衬黑字）" }),
  forest: Object.freeze({ rgb: [10, 28, 22], label: "秘境森绿（自然人文）" }),
  navy: Object.freeze({ rgb: [10, 22, 44], label: "午夜深蓝（雪山海岛）" }),
  bronze: Object.freeze({ rgb: [36, 24, 14], label: "复古暖棕（秋色古建）" }),
})

export const LETTER_SPACING_PRESETS = Object.freeze({
  tight: -0.03,
  normal: 0,
  wide: 0.08,
})

export const CHAR_SCALE_PRESETS = Object.freeze([
  Object.freeze({ scale: 1, label: "标准" }),
  Object.freeze({ scale: 1.25, label: "大 1.25x" }),
  Object.freeze({ scale: 1.42, label: "特大 1.4x" }),
])

export const CHAR_DECO_PRESETS = Object.freeze([
  Object.freeze({ id: "none", label: "无底色", type: "none", bg: "" }),
  Object.freeze({ id: "marker-gold", label: "鎏金半高荧光条", type: "marker", bg: "#F0B94B" }),
  Object.freeze({ id: "marker-emerald", label: "翡翠半高荧光条", type: "marker", bg: "#00A876" }),
  Object.freeze({ id: "marker-coral", label: "珊瑚半高荧光条", type: "marker", bg: "#F25F29" }),
  Object.freeze({ id: "pill-orange", label: "活力橙圆角签", type: "pill", bg: "#E64106" }),
  Object.freeze({ id: "pill-gold", label: "香槟金圆角签", type: "pill", bg: "#F0B94B" }),
  Object.freeze({ id: "pill-dark", label: "暗夜黑圆角签", type: "pill", bg: "#181C22" }),
])

function clamp(value, min, max, fallback = min) {
  const n = Number(value)
  if (!Number.isFinite(n)) {
    return fallback
  }
  return Math.min(max, Math.max(min, n))
}

export function normalizeHexColor(value, fallback = "#FFFFFF") {
  const raw = String(value || "").trim()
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

export function hexToRgbTuple(hex, fallback = [10, 15, 22]) {
  const clean = normalizeHexColor(hex, "")
  if (!clean) {
    return fallback
  }
  return [
    Number.parseInt(clean.slice(1, 3), 16),
    Number.parseInt(clean.slice(3, 5), 16),
    Number.parseInt(clean.slice(5, 7), 16),
  ]
}

export function isDarkTextColor(hex) {
  const [r, g, b] = hexToRgbTuple(hex, [255, 255, 255])
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return lum < 0.45
}

export function createDefaultImageAdjustments({
  defaultMaskMode = "left",
  defaultStrength = 42,
  defaultSecondaryStrength = 48,
  defaultReach = 52,
} = {}) {
  return {
    preset: "original", // "original" | "white-text-guard" | "dark-text-mist" | "cinema-mood" | "soft-focus"
    brightness: 0, // -50 .. +50
    contrast: 0, // -40 .. +40
    saturation: 0, // -50 .. +40
    bgBlur: 0, // 0 .. 8 px
    vignette: 0, // 0 .. 80 %
    maskMode: defaultMaskMode, // "left" | "right" | "top" | "bottom" | "dual-vertical" | "text-cushion" | "radial-center" | "none"
    maskTone: "dark", // "dark" | "light-mist" | "forest" | "navy" | "bronze" | "custom"
    maskCustomColor: "#0F241D",
    maskStrength: defaultStrength, // 0 .. 95 % (primary or top/left zone)
    maskSecondaryStrength: defaultSecondaryStrength, // 0 .. 95 % (bottom zone when maskMode === "dual-vertical")
    maskReach: defaultReach, // 15 .. 90 % (feather distance)
  }
}

export function applyFoolproofTonePreset(
  adjustments,
  presetKey,
  { defaultMaskMode = "left" } = {},
) {
  const target = adjustments || createDefaultImageAdjustments({ defaultMaskMode })
  const activeMask = target.maskMode === "none" ? defaultMaskMode : target.maskMode || defaultMaskMode
  target.preset = presetKey

  if (presetKey === "white-text-guard") {
    target.brightness = -12
    target.contrast = 6
    target.saturation = -4
    target.bgBlur = 0
    target.vignette = 22
    target.maskMode = activeMask
    target.maskTone = "dark"
    target.maskStrength = 68
    target.maskSecondaryStrength = 70
    target.maskReach = 58
    return { adjustments: target, suggestedTextColor: "#FFFFFF", suggestedEffect: "strong-shadow" }
  }

  if (presetKey === "dark-text-mist") {
    target.brightness = 10
    target.contrast = -10
    target.saturation = -12
    target.bgBlur = 0
    target.vignette = 0
    target.maskMode = activeMask
    target.maskTone = "light-mist"
    target.maskStrength = 82
    target.maskSecondaryStrength = 80
    target.maskReach = 62
    return { adjustments: target, suggestedTextColor: "#181C22", suggestedEffect: "outline" }
  }

  if (presetKey === "cinema-mood") {
    target.brightness = -18
    target.contrast = 16
    target.saturation = -8
    target.bgBlur = 0
    target.vignette = 42
    target.maskMode = activeMask
    target.maskTone = "navy"
    target.maskStrength = 64
    target.maskSecondaryStrength = 68
    target.maskReach = 56
    return { adjustments: target, suggestedTextColor: "#FAF4E4", suggestedEffect: "strong-shadow" }
  }

  if (presetKey === "soft-focus") {
    target.brightness = -8
    target.contrast = -14
    target.saturation = -18
    target.bgBlur = 2.5
    target.vignette = 18
    target.maskMode = activeMask
    target.maskTone = "forest"
    target.maskStrength = 60
    target.maskSecondaryStrength = 62
    target.maskReach = 55
    return { adjustments: target, suggestedTextColor: "#FAF4E4", suggestedEffect: "outline" }
  }

  // "original" reset
  target.preset = "original"
  target.brightness = 0
  target.contrast = 0
  target.saturation = 0
  target.bgBlur = 0
  target.vignette = 0
  target.maskMode = defaultMaskMode
  target.maskTone = "dark"
  target.maskStrength = 42
  target.maskSecondaryStrength = 48
  target.maskReach = 52
  return { adjustments: target, suggestedTextColor: null, suggestedEffect: "soft-shadow" }
}

export function buildCanvasToneFilter(adj = {}) {
  const brightness = clamp(adj.brightness, -50, 50, 0)
  const contrast = clamp(adj.contrast, -40, 40, 0)
  const saturation = clamp(adj.saturation, -50, 40, 0)
  const bgBlur = clamp(adj.bgBlur, 0, 8, 0)

  if (brightness === 0 && contrast === 0 && saturation === 0 && bgBlur === 0) {
    return "none"
  }
  const parts = []
  if (brightness !== 0) {
    parts.push(`brightness(${(1 + brightness / 100).toFixed(3)})`)
  }
  if (contrast !== 0) {
    parts.push(`contrast(${(1 + contrast / 100).toFixed(3)})`)
  }
  if (saturation !== 0) {
    parts.push(`saturate(${(1 + saturation / 100).toFixed(3)})`)
  }
  if (bgBlur > 0) {
    parts.push(`blur(${bgBlur.toFixed(1)}px)`)
  }
  return parts.join(" ")
}

export function resolveMaskRgb(adj = {}) {
  const tone = String(adj.maskTone || "dark")
  if (tone === "custom") {
    return hexToRgbTuple(adj.maskCustomColor, [15, 36, 29])
  }
  return GRADIENT_TONE_PALETTES[tone]?.rgb || GRADIENT_TONE_PALETTES.dark.rgb
}

function addSmoothGradientStops(grad, rgb, maxAlpha) {
  const [r, g, b] = rgb
  const a = clamp(maxAlpha, 0, 0.96, 0)
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`)
  grad.addColorStop(0.36, `rgba(${r}, ${g}, ${b}, ${(a * 0.72).toFixed(3)})`)
  grad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, ${(a * 0.26).toFixed(3)})`)
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
}

function drawEllipticalCushion(ctx, cx, cy, rx, ry, rgb, alpha) {
  if (rx < 4 || ry < 4 || alpha <= 0.005) {
    return
  }
  const [r, g, b] = rgb
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(rx, ry)
  const grad = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1)
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`)
  grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.72).toFixed(3)})`)
  grad.addColorStop(0.56, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.36).toFixed(3)})`)
  grad.addColorStop(0.82, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.1).toFixed(3)})`)
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, 1, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function mergeNearbyTextClusters(boxes, gapThreshold = 130) {
  const sorted = [...boxes].sort((a, b) => a.y - b.y)
  const clusters = []
  sorted.forEach((box) => {
    const last = clusters[clusters.length - 1]
    if (last && box.y <= last.y1 + gapThreshold) {
      last.x0 = Math.min(last.x0, box.x)
      last.y0 = Math.min(last.y0, box.y)
      last.x1 = Math.max(last.x1, box.x + box.width)
      last.y1 = Math.max(last.y1, box.y + box.height)
    } else {
      clusters.push({
        x0: box.x,
        y0: box.y,
        x1: box.x + box.width,
        y1: box.y + box.height,
      })
    }
  })
  return clusters.map((c) => ({
    x: c.x0,
    y: c.y0,
    width: c.x1 - c.x0,
    height: c.y1 - c.y0,
  }))
}

export function renderLocalGradientAndVignette(ctx, width, height, adj = {}, textBoxes = []) {
  const mode = String(adj.maskMode || "none")
  const rgb = resolveMaskRgb(adj)
  const strength = clamp(adj.maskStrength, 0, 95, 42) / 100
  const secondaryStrength = clamp(adj.maskSecondaryStrength ?? adj.maskStrength, 0, 95, 48) / 100
  const reachRatio = clamp(adj.maskReach, 15, 92, 52) / 100

  ctx.save()

  if (mode === "left" && strength > 0.005) {
    const spanW = Math.round(width * reachRatio)
    const g = ctx.createLinearGradient(0, 0, spanW, 0)
    addSmoothGradientStops(g, rgb, strength)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, spanW, height)
  } else if (mode === "right" && strength > 0.005) {
    const spanW = Math.round(width * reachRatio)
    const g = ctx.createLinearGradient(width, 0, width - spanW, 0)
    addSmoothGradientStops(g, rgb, strength)
    ctx.fillStyle = g
    ctx.fillRect(width - spanW, 0, spanW, height)
  } else if (mode === "top" && strength > 0.005) {
    const spanH = Math.round(height * reachRatio)
    const g = ctx.createLinearGradient(0, 0, 0, spanH)
    addSmoothGradientStops(g, rgb, strength)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, width, spanH)
  } else if (mode === "bottom" && strength > 0.005) {
    const spanH = Math.round(height * reachRatio)
    const g = ctx.createLinearGradient(0, height, 0, height - spanH)
    addSmoothGradientStops(g, rgb, strength)
    ctx.fillStyle = g
    ctx.fillRect(0, height - spanH, width, spanH)
  } else if (mode === "dual-vertical") {
    const topSpan = Math.round(height * Math.min(0.68, reachRatio * 0.92))
    const botSpan = Math.round(height * Math.min(0.62, reachRatio * 0.76))
    if (strength > 0.005) {
      const gTop = ctx.createLinearGradient(0, 0, 0, topSpan)
      addSmoothGradientStops(gTop, rgb, strength)
      ctx.fillStyle = gTop
      ctx.fillRect(0, 0, width, topSpan)
    }
    if (secondaryStrength > 0.005) {
      const gBot = ctx.createLinearGradient(0, height, 0, height - botSpan)
      addSmoothGradientStops(gBot, rgb, secondaryStrength)
      ctx.fillStyle = gBot
      ctx.fillRect(0, height - botSpan, width, botSpan)
    }
  } else if (mode === "radial-center" && strength > 0.005) {
    drawEllipticalCushion(
      ctx,
      width / 2,
      height * 0.36,
      width * (0.35 + reachRatio * 0.42),
      height * (0.22 + reachRatio * 0.32),
      rgb,
      strength,
    )
  } else if (mode === "text-cushion" && strength > 0.005) {
    // Cluster nearby text blocks into unified wide Gaussian clouds so overlapping layers never form harsh double-oval seams!
    const validBoxes = (Array.isArray(textBoxes) ? textBoxes : []).filter(
      (b) => b && Number.isFinite(b.x) && Number.isFinite(b.y) && b.width > 8 && b.height > 8,
    )
    const clusters = mergeNearbyTextClusters(validBoxes, 135)
    const featherScale = 0.65 + reachRatio * 0.95
    clusters.forEach((b) => {
      const cx = b.x + b.width / 2
      const cy = b.y + b.height / 2
      const rx = (b.width / 2) * (1.28 + featherScale * 0.6) + 120
      const ry = (b.height / 2) * (1.42 + featherScale * 0.72) + 96
      drawEllipticalCushion(ctx, cx, cy, rx, ry, rgb, Math.min(0.88, strength * 0.88))
    })
  }

  // Independent optical corner vignette (0..80%)
  const vigAlpha = (clamp(adj.vignette, 0, 80, 0) / 100) * 0.85
  if (vigAlpha > 0.005) {
    ctx.save()
    ctx.translate(width / 2, height / 2)
    const outerR = Math.hypot(width / 2, height / 2)
    const vGrad = ctx.createRadialGradient(0, 0, outerR * 0.38, 0, 0, outerR * 1.02)
    vGrad.addColorStop(0, "rgba(6, 10, 16, 0)")
    vGrad.addColorStop(0.58, `rgba(6, 10, 16, ${(vigAlpha * 0.28).toFixed(3)})`)
    vGrad.addColorStop(1, `rgba(6, 10, 16, ${vigAlpha.toFixed(3)})`)
    ctx.fillStyle = vGrad
    ctx.fillRect(-width / 2, -height / 2, width, height)
    ctx.restore()
  }

  ctx.restore()
}

export function resolveLetterSpacingPx(fontSize, spacingKey = "normal") {
  const em = LETTER_SPACING_PRESETS[spacingKey] ?? 0
  return Math.round(fontSize * em * 10) / 10
}

function normalizeSingleCharScale(raw) {
  if (raw === null || raw === undefined || raw === "" || typeof raw === "boolean") {
    return null
  }
  const s = Number(raw)
  if (!Number.isFinite(s) || s < 0.7 || s > 2.0 || Math.abs(s - 1) < 0.04 - 1e-9) {
    return null
  }
  const rounded = Math.round(s * 100) / 100
  if (rounded < 0.7 || rounded > 2.0 || Math.abs(rounded - 1) < 0.04 - 1e-9) {
    return null
  }
  return rounded
}

function normalizeSingleCharDeco(raw) {
  if (!raw) {
    return null
  }
  if (typeof raw === "string") {
    const key = raw.trim()
    if (!key || key === "none") {
      return null
    }
    const preset = CHAR_DECO_PRESETS.find((p) => p.id === key)
    if (!preset || (preset.type !== "marker" && preset.type !== "pill")) {
      return null
    }
    const bg = normalizeHexColor(preset.bg, "")
    return bg ? { type: preset.type, bg } : null
  }
  if (typeof raw === "object") {
    if (raw.type === "none") {
      return null
    }
    if (raw.type === "marker" || raw.type === "pill") {
      const bg = normalizeHexColor(raw.bg, "")
      if (bg) {
        return { type: raw.type, bg }
      }
    }
    if (typeof raw.id === "string") {
      return normalizeSingleCharDeco(raw.id)
    }
  }
  return null
}

function areCharStyleValuesEqual(a, b) {
  if (a === b) {
    return true
  }
  if (!a || !b || typeof a !== "object" || typeof b !== "object") {
    return false
  }
  return a.type === b.type && a.bg === b.bg
}

function cloneCharStyleValue(val) {
  if (val && typeof val === "object") {
    return { ...val }
  }
  return val ?? null
}

function createFontSizer(ctx, baseFontSize, fontWeight = "700", fontFamily = "") {
  const origFont = typeof ctx?.font === "string" ? ctx.font : ""
  const cleanFamily = String(fontFamily || "").trim()
  const cleanWeight = String(fontWeight || "700").trim() || "700"

  if (cleanFamily) {
    return (px) => `${cleanWeight} ${px}px ${cleanFamily}`
  }

  const parsed = /^(.*?\b)(\d+(?:\.\d+)?)px(?:\s*\/\s*[^\s]+)?\s+(.+)$/i.exec(origFont.trim())
  if (parsed) {
    const prefix = parsed[1] || ""
    const family = parsed[3]
    return (px) => `${prefix}${px}px ${family}`
  }

  if (origFont) {
    return (px) =>
      px === Math.round(baseFontSize) ? origFont : `${cleanWeight} ${px}px sans-serif`
  }

  return (px) => `${cleanWeight} ${px}px sans-serif`
}

function resolveLineDecoGroups(lineChars, rawCharDecos) {
  const src =
    Array.isArray(rawCharDecos) || (rawCharDecos && typeof rawCharDecos === "object")
      ? rawCharDecos
      : null
  const effective = lineChars.map((ch, idx) =>
    !src || /\s/.test(ch) ? null : normalizeSingleCharDeco(src[idx]),
  )

  // Bridge internal whitespace runs sitting strictly between two identically decorated chars
  for (let i = 1; i < lineChars.length - 1; ) {
    if (!/\s/.test(lineChars[i])) {
      i += 1
      continue
    }
    let j = i
    while (j < lineChars.length && /\s/.test(lineChars[j])) {
      j += 1
    }
    if (j < lineChars.length) {
      const left = effective[i - 1]
      const right = effective[j]
      if (left && right && left.type === right.type && left.bg === right.bg) {
        for (let k = i; k < j; k += 1) {
          effective[k] = { type: left.type, bg: left.bg }
        }
      }
    }
    i = j
  }

  const groups = []
  const charGroupIds = new Array(lineChars.length).fill(-1)
  let i = 0
  while (i < lineChars.length) {
    const d = effective[i]
    if (!d) {
      i += 1
      continue
    }
    let j = i + 1
    while (
      j < lineChars.length &&
      effective[j] &&
      effective[j].type === d.type &&
      effective[j].bg === d.bg
    ) {
      j += 1
    }
    const groupId = groups.length
    groups.push({
      groupId,
      type: d.type,
      bg: d.bg,
      startIndex: i,
      endIndex: j - 1,
    })
    for (let k = i; k < j; k += 1) {
      charGroupIds[k] = groupId
    }
    i = j
  }

  return { effective, groups, charGroupIds }
}

function computeRichLineLayout(
  ctx,
  lineChars,
  startX,
  baseY,
  {
    fontSize = 64,
    fontWeight = "700",
    fontFamily = "",
    letterSpacing = "normal",
    baseColor = "#FFFFFF",
    charColors = null,
    charScales = null,
    charDecos = null,
  } = {},
) {
  const basePx = Math.round(fontSize)
  const extraPx = resolveLetterSpacingPx(fontSize, letterSpacing)
  const pillPadX = Math.round(fontSize * 0.12)
  const fillHex = normalizeHexColor(baseColor, "#FFFFFF")

  const scaleSrc =
    Array.isArray(charScales) || (charScales && typeof charScales === "object")
      ? charScales
      : null
  const scales = lineChars.map((ch, idx) =>
    !scaleSrc || /\s/.test(ch) ? null : normalizeSingleCharScale(scaleSrc[idx]),
  )
  const charSizes = scales.map((s) => Math.round(fontSize * (s || 1)))
  const maxScale = scales.reduce((acc, s) => (s && s > acc ? s : acc), 1)
  const maxSz = Math.max(basePx, ...charSizes)
  const lineAscentBoost = Math.max(0, Math.round((maxSz - basePx) * 0.82))

  let runningColor = null
  const resolvedColors = lineChars.map((ch, idx) => {
    const rawOverride = Array.isArray(charColors) ? charColors[idx] : null
    const resolved = /\s/.test(ch)
      ? runningColor || fillHex
      : normalizeHexColor(rawOverride, fillHex)
    runningColor = resolved
    return resolved
  })

  const { effective: effectiveDecos, groups: rawGroups, charGroupIds } = resolveLineDecoGroups(
    lineChars,
    charDecos,
  )

  const sizer = createFontSizer(ctx, fontSize, fontWeight, fontFamily)
  const hadFont = Boolean(ctx && "font" in ctx)
  const prevFont = hadFont ? ctx.font : undefined

  let cursorX = startX
  const positionedChars = []

  try {
    for (let i = 0; i < lineChars.length; i += 1) {
      const dec = effectiveDecos[i]
      const gid = charGroupIds[i]
      const isPillStart =
        dec?.type === "pill" && (i === 0 || charGroupIds[i - 1] !== gid)
      if (isPillStart) {
        cursorX += pillPadX
      }

      const sz = charSizes[i]
      const font = sizer(sz)
      if (ctx) {
        ctx.font = font
      }
      const w = ctx ? ctx.measureText(lineChars[i]).width : 0
      const yOffset = Math.round((maxSz - sz) * 0.82)
      const charX = cursorX
      cursorX += w

      const isPillEnd =
        dec?.type === "pill" &&
        (i === lineChars.length - 1 || charGroupIds[i + 1] !== gid)

      positionedChars.push({
        ch: lineChars[i],
        index: i,
        x: charX,
        endX: charX + w,
        y: baseY + yOffset,
        yOffset,
        width: w,
        sz,
        font,
        color: resolvedColors[i],
        groupId: gid,
        isPillStart,
        isPillEnd,
      })

      if (isPillEnd) {
        cursorX += pillPadX
      }
      if (i < lineChars.length - 1) {
        cursorX += extraPx
      }
    }
  } finally {
    if (ctx) {
      if (hadFont) {
        ctx.font = prevFont
      } else {
        delete ctx.font
      }
    }
  }

  const decoGroups = rawGroups.map((g) => {
    const first = positionedChars[g.startIndex]
    const last = positionedChars[g.endIndex]
    let groupMaxSz = basePx
    for (let k = g.startIndex; k <= g.endIndex; k += 1) {
      if (positionedChars[k].sz > groupMaxSz) {
        groupMaxSz = positionedChars[k].sz
      }
    }
    return {
      ...g,
      x: first.x,
      endX: last.endX,
      width: last.endX - first.x,
      maxSz: groupMaxSz,
      yOffset: Math.round((maxSz - groupMaxSz) * 0.82),
    }
  })

  const segments = []
  for (let i = 0; i < positionedChars.length; i += 1) {
    const c = positionedChars[i]
    const prev = segments[segments.length - 1]
    const prevChar = i > 0 ? positionedChars[i - 1] : null
    const hasPillJump = Boolean(prevChar?.isPillEnd || c.isPillStart)

    if (prev && !hasPillJump && prev.color === c.color && prev.sz === c.sz) {
      prev.chars.push(c.ch)
      prev.text += c.ch
      prev.endX = c.endX
    } else {
      segments.push({
        text: c.ch,
        chars: [c.ch],
        x: c.x,
        endX: c.endX,
        y: c.y,
        sz: c.sz,
        font: c.font,
        color: c.color,
        darkText: isDarkTextColor(c.color),
      })
    }
  }

  const totalWidth = lineChars.length ? Math.max(1, Math.ceil(cursorX - startX)) : 0
  return {
    width: totalWidth,
    maxScale,
    maxSz,
    lineAscentBoost,
    extraPx,
    pillPadX,
    decoGroups,
    segments,
  }
}

function fillRoundedRect(ctx, rx, ry, rw, rh, radius) {
  if (rw <= 0 || rh <= 0) {
    return
  }
  const r = Math.max(0, Math.min(radius, rw / 2, rh / 2))
  if (typeof ctx.beginPath === "function" && typeof ctx.fill === "function") {
    ctx.beginPath()
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(rx, ry, rw, rh, r)
    } else if (
      typeof ctx.moveTo === "function" &&
      typeof ctx.lineTo === "function" &&
      typeof ctx.quadraticCurveTo === "function"
    ) {
      ctx.moveTo(rx + r, ry)
      ctx.lineTo(rx + rw - r, ry)
      ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r)
      ctx.lineTo(rx + rw, ry + rh - r)
      ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh)
      ctx.lineTo(rx + r, ry + rh)
      ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r)
      ctx.lineTo(rx, ry + r)
      ctx.quadraticCurveTo(rx, ry, rx + r, ry)
      if (typeof ctx.closePath === "function") {
        ctx.closePath()
      }
    } else if (typeof ctx.rect === "function") {
      ctx.rect(rx, ry, rw, rh)
    }
    ctx.fill()
  } else if (typeof ctx.fillRect === "function") {
    ctx.fillRect(rx, ry, rw, rh)
  }
}

export function measureStyledTextWidth(
  ctx,
  text,
  fontSize,
  spacingKey = "normal",
  richOptions = {},
) {
  const str = String(text || "")
  if (!str) {
    return 0
  }
  const opts = richOptions && typeof richOptions === "object" ? richOptions : {}
  const hasScales = opts.charScales ? hasCustomCharScales(str, opts.charScales) : false
  const hasDecos = opts.charDecos ? hasCustomCharDecos(str, opts.charDecos) : false

  if (hasScales || hasDecos) {
    return computeRichLineLayout(ctx, Array.from(str), 0, 0, {
      fontSize,
      fontWeight: opts.fontWeight || "700",
      fontFamily: opts.fontFamily || "",
      letterSpacing: spacingKey,
      charScales: opts.charScales,
      charDecos: opts.charDecos,
    }).width
  }

  const extraPx = resolveLetterSpacingPx(fontSize, spacingKey)
  if (extraPx === 0) {
    return Math.ceil(ctx.measureText(str).width)
  }
  const chars = Array.from(str)
  const baseW = chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0)
  return Math.max(1, Math.ceil(baseW + Math.max(0, chars.length - 1) * extraPx))
}

export function measureStyledLineMetrics(
  ctx,
  text,
  fontSize,
  spacingKey = "normal",
  richOptions = {},
) {
  const str = String(text || "")
  if (!str) {
    return { width: 0, maxScale: 1, lineAscentBoost: 0 }
  }
  const opts = richOptions && typeof richOptions === "object" ? richOptions : {}
  const hasScales = opts.charScales ? hasCustomCharScales(str, opts.charScales) : false
  const hasDecos = opts.charDecos ? hasCustomCharDecos(str, opts.charDecos) : false

  if (hasScales || hasDecos) {
    const layout = computeRichLineLayout(ctx, Array.from(str), 0, 0, {
      fontSize,
      fontWeight: opts.fontWeight || "700",
      fontFamily: opts.fontFamily || "",
      letterSpacing: spacingKey,
      charScales: opts.charScales,
      charDecos: opts.charDecos,
    })
    return {
      width: layout.width,
      maxScale: layout.maxScale,
      lineAscentBoost: layout.lineAscentBoost,
    }
  }

  return {
    width: measureStyledTextWidth(ctx, str, fontSize, spacingKey),
    maxScale: 1,
    lineAscentBoost: 0,
  }
}

function fillOrStrokeTrackedText(ctx, mode, text, x, y, extraPx) {
  if (extraPx === 0) {
    if (mode === "stroke") {
      ctx.strokeText(text, x, y)
    } else {
      ctx.fillText(text, x, y)
    }
    return
  }
  let cursorX = x
  for (const ch of Array.from(String(text || ""))) {
    if (mode === "stroke") {
      ctx.strokeText(ch, cursorX, y)
    } else {
      ctx.fillText(ch, cursorX, y)
    }
    cursorX += ctx.measureText(ch).width + extraPx
  }
}

export function drawStyledTextLine(
  ctx,
  text,
  x,
  y,
  {
    color = "#FFFFFF",
    charColors = null,
    charScales = null,
    charDecos = null,
    fontSize = 64,
    fontWeight = "700",
    fontFamily = "",
    effect = "soft-shadow", // "soft-shadow" | "strong-shadow" | "outline" | "none"
    letterSpacing = "normal", // "tight" | "normal" | "wide"
  } = {},
) {
  const str = String(text || "")
  if (!str) {
    return
  }

  const hasScales = charScales ? hasCustomCharScales(str, charScales) : false
  const hasDecos = charDecos ? hasCustomCharDecos(str, charDecos) : false

  if (hasScales || hasDecos) {
    const lineChars = Array.from(str)
    const layout = computeRichLineLayout(ctx, lineChars, x, y, {
      fontSize,
      fontWeight,
      fontFamily,
      letterSpacing,
      baseColor: color,
      charColors,
      charScales,
      charDecos,
    })
    if (!layout.segments.length) {
      return
    }

    const hadFont = Boolean(ctx && "font" in ctx)
    const prevFont = hadFont ? ctx.font : undefined
    const hadAlpha = Boolean(ctx && "globalAlpha" in ctx)
    const prevAlpha = hadAlpha ? ctx.globalAlpha : undefined
    const baseAlpha = Number.isFinite(ctx.globalAlpha) ? ctx.globalAlpha : 1

    ctx.save()
    try {
      // Pass 0: Background Decorations (half-height marker highlighter bars & rounded solid pills)
      if (layout.decoGroups.length > 0) {
        ctx.shadowColor = "transparent"
        ctx.shadowBlur = 0
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 0
        for (const group of layout.decoGroups) {
          if (group.type === "marker") {
            const barH = Math.round(group.maxSz * 0.44)
            const barY = y + group.yOffset + Math.round(group.maxSz * 0.58)
            ctx.globalAlpha = Number((baseAlpha * 0.78).toFixed(4))
            ctx.fillStyle = group.bg
            fillRoundedRect(ctx, group.x, barY, group.width, barH, 6)
          } else if (group.type === "pill") {
            const padX = layout.pillPadX
            const pillH = Math.round(group.maxSz * 1.14)
            const pillY = y + group.yOffset - Math.round(group.maxSz * 0.06)
            const radius = Math.round(group.maxSz * 0.24)
            ctx.globalAlpha = Number((baseAlpha * 0.94).toFixed(4))
            ctx.fillStyle = group.bg
            fillRoundedRect(ctx, group.x - padX, pillY, group.width + padX * 2, pillH, radius)
          }
        }
        if (hadAlpha) {
          ctx.globalAlpha = prevAlpha
        } else {
          delete ctx.globalAlpha
        }
      }

      // Pass 1: Shadows / Anti-Clash Outline Strokes across all segments
      if (effect === "outline") {
        ctx.lineJoin = "round"
        ctx.miterLimit = 2
        for (const seg of layout.segments) {
          ctx.font = seg.font
          ctx.lineWidth = Math.max(2.6, Math.round(seg.sz * 0.065 * 10) / 10)
          ctx.strokeStyle = seg.darkText ? "rgba(255, 255, 255, 0.92)" : "rgba(12, 18, 26, 0.86)"
          ctx.shadowColor = seg.darkText ? "rgba(255, 255, 255, 0.45)" : "rgba(0, 0, 0, 0.45)"
          ctx.shadowBlur = Math.max(6, Math.round(seg.sz * 0.14))
          ctx.shadowOffsetX = 0
          ctx.shadowOffsetY = 2
          fillOrStrokeTrackedText(ctx, "stroke", seg.text, seg.x, seg.y, layout.extraPx)
        }
      } else if (effect === "strong-shadow") {
        for (const seg of layout.segments) {
          ctx.font = seg.font
          ctx.fillStyle = seg.color
          ctx.shadowColor = seg.darkText ? "rgba(255, 255, 255, 0.85)" : "rgba(4, 10, 18, 0.68)"
          ctx.shadowBlur = Math.max(18, Math.round(seg.sz * 0.28))
          ctx.shadowOffsetX = 0
          ctx.shadowOffsetY = Math.max(3, Math.round(seg.sz * 0.05))
          fillOrStrokeTrackedText(ctx, "fill", seg.text, seg.x, seg.y, layout.extraPx)

          ctx.shadowColor = seg.darkText ? "rgba(255, 255, 255, 0.92)" : "rgba(4, 10, 18, 0.78)"
          ctx.shadowBlur = Math.max(5, Math.round(seg.sz * 0.07))
          ctx.shadowOffsetY = 2
          fillOrStrokeTrackedText(ctx, "fill", seg.text, seg.x, seg.y, layout.extraPx)
        }
      } else if (effect !== "none") {
        for (const seg of layout.segments) {
          ctx.font = seg.font
          ctx.fillStyle = seg.color
          ctx.shadowColor = seg.darkText ? "rgba(255, 255, 255, 0.68)" : "rgba(6, 12, 20, 0.46)"
          ctx.shadowBlur = Math.max(10, Math.round(seg.sz * 0.16))
          ctx.shadowOffsetX = 0
          ctx.shadowOffsetY = Math.max(2, Math.round(seg.sz * 0.03))
          fillOrStrokeTrackedText(ctx, "fill", seg.text, seg.x, seg.y, layout.extraPx)
        }
      }

      // Pass 2: Crisp Foreground Glyph Fills across all segments with shadowColor = "transparent"
      ctx.shadowColor = "transparent"
      ctx.shadowBlur = 0
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = 0
      for (const seg of layout.segments) {
        ctx.font = seg.font
        ctx.fillStyle = seg.color
        fillOrStrokeTrackedText(ctx, "fill", seg.text, seg.x, seg.y, layout.extraPx)
      }
    } finally {
      if (hadFont) {
        ctx.font = prevFont
      } else {
        delete ctx.font
      }
      if (hadAlpha) {
        ctx.globalAlpha = prevAlpha
      } else {
        delete ctx.globalAlpha
      }
      ctx.restore()
    }
    return
  }

  const fillHex = normalizeHexColor(color, "#FFFFFF")
  const extraPx = resolveLetterSpacingPx(fontSize, letterSpacing)
  const runs = buildLineColorRuns(text, fillHex, charColors)

  if (!runs.length) {
    return
  }

  // Fast single-color path when the line uses a uniform color
  if (runs.length === 1) {
    const singleHex = runs[0].color
    const darkText = isDarkTextColor(singleHex)

    ctx.save()
    ctx.fillStyle = singleHex

    if (effect === "none") {
      ctx.shadowColor = "transparent"
      fillOrStrokeTrackedText(ctx, "fill", text, x, y, extraPx)
      ctx.restore()
      return
    }

    if (effect === "outline") {
      ctx.lineJoin = "round"
      ctx.miterLimit = 2
      ctx.lineWidth = Math.max(2.6, Math.round(fontSize * 0.065 * 10) / 10)
      ctx.strokeStyle = darkText ? "rgba(255, 255, 255, 0.92)" : "rgba(12, 18, 26, 0.86)"
      ctx.shadowColor = darkText ? "rgba(255, 255, 255, 0.45)" : "rgba(0, 0, 0, 0.45)"
      ctx.shadowBlur = Math.max(6, Math.round(fontSize * 0.14))
      ctx.shadowOffsetY = 2
      fillOrStrokeTrackedText(ctx, "stroke", text, x, y, extraPx)
      ctx.shadowColor = "transparent"
      fillOrStrokeTrackedText(ctx, "fill", text, x, y, extraPx)
      ctx.restore()
      return
    }

    if (effect === "strong-shadow") {
      ctx.shadowColor = darkText ? "rgba(255, 255, 255, 0.85)" : "rgba(4, 10, 18, 0.68)"
      ctx.shadowBlur = Math.max(18, Math.round(fontSize * 0.28))
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = Math.max(3, Math.round(fontSize * 0.05))
      fillOrStrokeTrackedText(ctx, "fill", text, x, y, extraPx)

      ctx.shadowColor = darkText ? "rgba(255, 255, 255, 0.92)" : "rgba(4, 10, 18, 0.78)"
      ctx.shadowBlur = Math.max(5, Math.round(fontSize * 0.07))
      ctx.shadowOffsetY = 2
      fillOrStrokeTrackedText(ctx, "fill", text, x, y, extraPx)
      ctx.restore()
      return
    }

    ctx.shadowColor = darkText ? "rgba(255, 255, 255, 0.68)" : "rgba(6, 12, 20, 0.46)"
    ctx.shadowBlur = Math.max(10, Math.round(fontSize * 0.16))
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = Math.max(2, Math.round(fontSize * 0.03))
    fillOrStrokeTrackedText(ctx, "fill", text, x, y, extraPx)
    ctx.restore()
    return
  }

  // Multi-color PS Two-Pass Renderer:
  // 1) Precompute kerning-preserving X offsets for every color run so total width matches measureStyledTextWidth 1:1.
  // 2) Pass 1 draws shadows/outlines for all runs underneath; Pass 2 draws crisp foreground fills on top so neighboring shadows/strokes never bleed over adjacent glyphs.
  const allChars = Array.from(String(text || ""))
  let trackedCursorX = x
  const positionedRuns = runs.map((run) => {
    let runX = x
    if (extraPx === 0) {
      const prefix = allChars.slice(0, run.startIndex).join("")
      runX = x + (prefix ? ctx.measureText(prefix).width : 0)
    } else {
      runX = trackedCursorX
      for (const ch of run.chars) {
        trackedCursorX += ctx.measureText(ch).width + extraPx
      }
    }
    return {
      ...run,
      x: runX,
      darkText: isDarkTextColor(run.color),
    }
  })

  ctx.save()

  // Pass 1: Underlay shadow / outline stroke across all runs
  if (effect === "outline") {
    ctx.lineJoin = "round"
    ctx.miterLimit = 2
    ctx.lineWidth = Math.max(2.6, Math.round(fontSize * 0.065 * 10) / 10)
    for (const run of positionedRuns) {
      ctx.strokeStyle = run.darkText ? "rgba(255, 255, 255, 0.92)" : "rgba(12, 18, 26, 0.86)"
      ctx.shadowColor = run.darkText ? "rgba(255, 255, 255, 0.45)" : "rgba(0, 0, 0, 0.45)"
      ctx.shadowBlur = Math.max(6, Math.round(fontSize * 0.14))
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = 2
      fillOrStrokeTrackedText(ctx, "stroke", run.text, run.x, y, extraPx)
    }
  } else if (effect === "strong-shadow") {
    for (const run of positionedRuns) {
      ctx.fillStyle = run.color
      ctx.shadowColor = run.darkText ? "rgba(255, 255, 255, 0.85)" : "rgba(4, 10, 18, 0.68)"
      ctx.shadowBlur = Math.max(18, Math.round(fontSize * 0.28))
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = Math.max(3, Math.round(fontSize * 0.05))
      fillOrStrokeTrackedText(ctx, "fill", run.text, run.x, y, extraPx)

      ctx.shadowColor = run.darkText ? "rgba(255, 255, 255, 0.92)" : "rgba(4, 10, 18, 0.78)"
      ctx.shadowBlur = Math.max(5, Math.round(fontSize * 0.07))
      ctx.shadowOffsetY = 2
      fillOrStrokeTrackedText(ctx, "fill", run.text, run.x, y, extraPx)
    }
  } else if (effect !== "none") {
    for (const run of positionedRuns) {
      ctx.fillStyle = run.color
      ctx.shadowColor = run.darkText ? "rgba(255, 255, 255, 0.68)" : "rgba(6, 12, 20, 0.46)"
      ctx.shadowBlur = Math.max(10, Math.round(fontSize * 0.16))
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = Math.max(2, Math.round(fontSize * 0.03))
      fillOrStrokeTrackedText(ctx, "fill", run.text, run.x, y, extraPx)
    }
  }

  // Pass 2: Clean crisp foreground glyph fill across all runs
  ctx.shadowColor = "transparent"
  ctx.shadowBlur = 0
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 0
  for (const run of positionedRuns) {
    ctx.fillStyle = run.color
    fillOrStrokeTrackedText(ctx, "fill", run.text, run.x, y, extraPx)
  }

  ctx.restore()
}

export function normalizeTextNewlines(text) {
  return String(text || "").replace(/\r\n?/g, "\n")
}

export function toCodePointChars(text) {
  return Array.from(normalizeTextNewlines(text))
}

export function normalizeCharColors(text, charColors, baseColor = null) {
  const chars = toCodePointChars(text)
  const baseHex = baseColor ? normalizeHexColor(baseColor, "") : ""
  const src = Array.isArray(charColors)
    ? charColors
    : charColors && typeof charColors === "object"
      ? charColors
      : null
  return chars.map((ch, idx) => {
    if (!src || /\s/.test(ch)) {
      return null
    }
    const hex = normalizeHexColor(src[idx], "")
    if (!hex || (baseHex && hex === baseHex)) {
      return null
    }
    return hex
  })
}

export function hasCustomCharColors(text, charColors, baseColor = null) {
  return normalizeCharColors(text, charColors, baseColor).some(Boolean)
}

export function applyColorToCharIndices(text, charColors, indices, hexColor, baseColor = null) {
  const next = normalizeCharColors(text, charColors, baseColor)
  const chars = toCodePointChars(text)
  const baseHex = baseColor ? normalizeHexColor(baseColor, "") : ""
  const paintedHex = hexColor ? normalizeHexColor(hexColor, "") : ""
  const resolved = !paintedHex || (baseHex && paintedHex === baseHex) ? null : paintedHex

  for (const rawIdx of indices || []) {
    const idx = Number(rawIdx)
    if (Number.isInteger(idx) && idx >= 0 && idx < chars.length && !/\s/.test(chars[idx])) {
      next[idx] = resolved
    }
  }
  return next
}

export function normalizeCharScales(text, charScales) {
  const chars = toCodePointChars(text)
  const src = Array.isArray(charScales)
    ? charScales
    : charScales && typeof charScales === "object"
      ? charScales
      : null
  return chars.map((ch, idx) => {
    if (!src || /\s/.test(ch)) {
      return null
    }
    return normalizeSingleCharScale(src[idx])
  })
}

export function hasCustomCharScales(text, charScales) {
  return normalizeCharScales(text, charScales).some((v) => v !== null)
}

export function applyScaleToCharIndices(text, charScales, indices, scaleValue) {
  const next = normalizeCharScales(text, charScales)
  const chars = toCodePointChars(text)
  const resolved = normalizeSingleCharScale(scaleValue)

  for (const rawIdx of indices || []) {
    const idx = Number(rawIdx)
    if (Number.isInteger(idx) && idx >= 0 && idx < chars.length && !/\s/.test(chars[idx])) {
      next[idx] = resolved
    }
  }
  return next
}

export function normalizeCharDecos(text, charDecos) {
  const chars = toCodePointChars(text)
  const src = Array.isArray(charDecos)
    ? charDecos
    : charDecos && typeof charDecos === "object"
      ? charDecos
      : null
  return chars.map((ch, idx) => {
    if (!src || /\s/.test(ch)) {
      return null
    }
    return normalizeSingleCharDeco(src[idx])
  })
}

export function hasCustomCharDecos(text, charDecos) {
  return normalizeCharDecos(text, charDecos).some(Boolean)
}

export function applyDecoToCharIndices(text, charDecos, indices, decoInput) {
  const next = normalizeCharDecos(text, charDecos)
  const chars = toCodePointChars(text)
  const resolved = normalizeSingleCharDeco(decoInput)

  for (const rawIdx of indices || []) {
    const idx = Number(rawIdx)
    if (Number.isInteger(idx) && idx >= 0 && idx < chars.length && !/\s/.test(chars[idx])) {
      next[idx] = resolved ? { ...resolved } : null
    }
  }
  return next
}

function findUniqueSubarrayOffset(haystack, hStart, hEnd, needle, nStart, nEnd) {
  const hayLen = hEnd - hStart
  const needleLen = nEnd - nStart
  if (needleLen < 2 || needleLen > hayLen) {
    return -1
  }
  let foundOffset = -1
  for (let offset = 0; offset <= hayLen - needleLen; offset += 1) {
    let ok = true
    for (let k = 0; k < needleLen; k += 1) {
      if (haystack[hStart + offset + k] !== needle[nStart + k]) {
        ok = false
        break
      }
    }
    if (ok) {
      if (foundOffset !== -1) {
        return -1
      }
      foundOffset = offset
    }
  }
  return foundOffset
}

export function reconcileCharArrayOnTextEdit(oldText, oldArr, newText, normalizeFn = null) {
  const oldChars = toCodePointChars(oldText)
  const newChars = toCodePointChars(newText)
  const norm =
    typeof normalizeFn === "function"
      ? normalizeFn
      : (t, arr) =>
          toCodePointChars(t).map((ch, idx) =>
            Array.isArray(arr) && !/\s/.test(ch) ? cloneCharStyleValue(arr[idx]) : null,
          )
  const prev = norm(oldText, oldArr)

  if (!newChars.length) {
    return []
  }
  if (!prev.some((v) => v !== null && v !== undefined)) {
    return new Array(newChars.length).fill(null)
  }
  if (
    oldChars.length === newChars.length &&
    oldChars.every((ch, idx) => ch === newChars[idx])
  ) {
    return prev.map(cloneCharStyleValue)
  }

  let prefixLen = 0
  const maxPrefix = Math.min(oldChars.length, newChars.length)
  while (prefixLen < maxPrefix && oldChars[prefixLen] === newChars[prefixLen]) {
    prefixLen += 1
  }

  let suffixLen = 0
  const maxSuffix = Math.min(oldChars.length - prefixLen, newChars.length - prefixLen)
  while (
    suffixLen < maxSuffix &&
    oldChars[oldChars.length - 1 - suffixLen] === newChars[newChars.length - 1 - suffixLen]
  ) {
    suffixLen += 1
  }

  const next = new Array(newChars.length).fill(null)
  for (let i = 0; i < prefixLen; i += 1) {
    next[i] = cloneCharStyleValue(prev[i])
  }
  for (let i = 0; i < suffixLen; i += 1) {
    next[newChars.length - 1 - i] = cloneCharStyleValue(prev[oldChars.length - 1 - i])
  }

  const oldMidStart = prefixLen
  const oldMidEnd = oldChars.length - suffixLen
  const newMidStart = prefixLen
  const newMidEnd = newChars.length - suffixLen

  // Preserve exact styles when wrapping both ends (e.g. "「" + old + "」") or trimming both ends
  const oldInNewOffset = findUniqueSubarrayOffset(
    newChars,
    newMidStart,
    newMidEnd,
    oldChars,
    oldMidStart,
    oldMidEnd,
  )
  if (oldInNewOffset !== -1) {
    for (let k = 0; k < oldMidEnd - oldMidStart; k += 1) {
      next[newMidStart + oldInNewOffset + k] = cloneCharStyleValue(prev[oldMidStart + k])
    }
    return norm(newText, next)
  }

  const newInOldOffset = findUniqueSubarrayOffset(
    oldChars,
    oldMidStart,
    oldMidEnd,
    newChars,
    newMidStart,
    newMidEnd,
  )
  if (newInOldOffset !== -1) {
    for (let k = 0; k < newMidEnd - newMidStart; k += 1) {
      next[newMidStart + k] = cloneCharStyleValue(prev[oldMidStart + newInOldOffset + k])
    }
    return norm(newText, next)
  }

  // Determine whether replaced/inserted middle span sits inside a uniform styled phrase (e.g. "13年" -> "14年")
  const deletedVals = []
  for (let i = oldMidStart; i < oldMidEnd; i += 1) {
    if (!/\s/.test(oldChars[i])) {
      deletedVals.push(prev[i])
    }
  }
  let inheritedMidVal = null
  if (deletedVals.length > 0) {
    const first = deletedVals[0]
    if (
      first !== null &&
      first !== undefined &&
      deletedVals.every((v) => areCharStyleValuesEqual(v, first))
    ) {
      inheritedMidVal = first
    }
  } else if (
    prefixLen > 0 &&
    suffixLen > 0 &&
    prev[prefixLen - 1] !== null &&
    prev[prefixLen - 1] !== undefined &&
    areCharStyleValuesEqual(prev[prefixLen - 1], prev[oldChars.length - suffixLen])
  ) {
    inheritedMidVal = prev[prefixLen - 1]
  }

  if (inheritedMidVal !== null) {
    for (let i = newMidStart; i < newMidEnd; i += 1) {
      if (!/\s/.test(newChars[i])) {
        next[i] = cloneCharStyleValue(inheritedMidVal)
      }
    }
  }

  return norm(newText, next)
}

export function reconcileCharColorsOnTextEdit(oldText, oldCharColors, newText, baseColor = null) {
  return reconcileCharArrayOnTextEdit(oldText, oldCharColors, newText, (t, arr) =>
    normalizeCharColors(t, arr, baseColor),
  )
}

export function reconcileAllCharStylesOnTextEdit(oldText, prevStyles, newText, baseColor = null) {
  const styles = prevStyles && typeof prevStyles === "object" ? prevStyles : {}
  return {
    charColors: reconcileCharColorsOnTextEdit(oldText, styles.charColors, newText, baseColor),
    charScales: reconcileCharArrayOnTextEdit(oldText, styles.charScales, newText, normalizeCharScales),
    charDecos: reconcileCharArrayOnTextEdit(oldText, styles.charDecos, newText, normalizeCharDecos),
  }
}

export function utf16SelectionToCodePointIndices(text, selectionStart, selectionEnd) {
  const raw = String(text || "")
  const start = Math.max(0, Math.min(raw.length, Number(selectionStart) || 0))
  const end = Math.max(start, Math.min(raw.length, Number(selectionEnd) || 0))
  if (end <= start) {
    return []
  }

  // Map UTF-16 textarea offsets to normalized ("\r\n" -> "\n") code-point indices
  const indices = []
  let utf16Pos = 0
  let cpIdx = 0
  for (let i = 0; i < raw.length; ) {
    if (raw[i] === "\r" && raw[i + 1] === "\n") {
      if (utf16Pos >= start && utf16Pos < end) {
        // Newline is whitespace; ignore in selectable indices
      }
      i += 2
      utf16Pos += 2
      cpIdx += 1
      continue
    }
    const code = raw.codePointAt(i)
    const ch = String.fromCodePoint(code)
    const step = ch.length
    const normalizedCh = ch === "\r" ? "\n" : ch
    if (utf16Pos < end && utf16Pos + step > start && !/\s/.test(normalizedCh)) {
      indices.push(cpIdx)
    }
    i += step
    utf16Pos += step
    cpIdx += 1
  }
  return indices
}

export function splitStyledTextLines(text, charColors = null, options = {}) {
  const opts = options && typeof options === "object" ? options : {}
  const { trimMode = "both", dropEmpty = true, keepSingleEmpty = false } = opts
  const includeRich =
    Boolean(opts.includeRichStyles) ||
    Object.prototype.hasOwnProperty.call(opts, "charScales") ||
    Object.prototype.hasOwnProperty.call(opts, "charDecos")

  const chars = toCodePointChars(text)
  const normColors = normalizeCharColors(text, charColors)
  const normScales = includeRich ? normalizeCharScales(text, opts.charScales) : null
  const normDecos = includeRich ? normalizeCharDecos(text, opts.charDecos) : null

  const rawLines = []
  let curChars = []
  let curColors = []
  let curScales = []
  let curDecos = []
  for (let i = 0; i < chars.length; i += 1) {
    if (chars[i] === "\n") {
      rawLines.push({
        chars: curChars,
        colors: curColors,
        scales: curScales,
        decos: curDecos,
      })
      curChars = []
      curColors = []
      curScales = []
      curDecos = []
    } else {
      curChars.push(chars[i])
      curColors.push(normColors[i])
      if (includeRich) {
        curScales.push(normScales[i])
        curDecos.push(normDecos[i])
      }
    }
  }
  rawLines.push({
    chars: curChars,
    colors: curColors,
    scales: curScales,
    decos: curDecos,
  })

  const trimmed = rawLines.map(({ chars: lc, colors: lcol, scales: lsc, decos: ldec }) => {
    let s = 0
    let e = lc.length
    if (trimMode === "both" || trimMode === "start") {
      while (s < e && /\s/.test(lc[s])) {
        s += 1
      }
    }
    if (trimMode === "both" || trimMode === "end") {
      while (e > s && /\s/.test(lc[e - 1])) {
        e -= 1
      }
    }
    if (includeRich) {
      return {
        text: lc.slice(s, e).join(""),
        charColors: lcol.slice(s, e),
        charScales: lsc.slice(s, e),
        charDecos: ldec.slice(s, e),
      }
    }
    return {
      text: lc.slice(s, e).join(""),
      charColors: lcol.slice(s, e),
    }
  })

  if (!dropEmpty) {
    return trimmed
  }
  const nonEmpty = trimmed.filter((item) => item.text.length > 0)
  if (!nonEmpty.length && keepSingleEmpty) {
    if (includeRich) {
      return [{ text: "", charColors: [], charScales: [], charDecos: [] }]
    }
    return [{ text: "", charColors: [] }]
  }
  return nonEmpty
}

export function buildLineColorRuns(text, baseColor = "#FFFFFF", lineCharColors = null) {
  const chars = Array.from(String(text || ""))
  if (!chars.length) {
    return []
  }
  const baseHex = normalizeHexColor(baseColor, "#FFFFFF")
  const runs = []
  let curColor = null
  let curChars = []
  let curStart = 0

  chars.forEach((ch, idx) => {
    const rawOverride = Array.isArray(lineCharColors) ? lineCharColors[idx] : null
    const resolved = /\s/.test(ch)
      ? curColor || baseHex
      : normalizeHexColor(rawOverride, baseHex)
    if (curColor === null) {
      curColor = resolved
      curChars = [ch]
      curStart = idx
    } else if (resolved === curColor) {
      curChars.push(ch)
    } else {
      runs.push({
        text: curChars.join(""),
        chars: curChars,
        startIndex: curStart,
        color: curColor,
      })
      curColor = resolved
      curChars = [ch]
      curStart = idx
    }
  })

  if (curChars.length) {
    runs.push({
      text: curChars.join(""),
      chars: curChars,
      startIndex: curStart,
      color: curColor || baseHex,
    })
  }
  return runs
}

export function recommendSmartTextColorForRegion(ctx, canvasWidth, canvasHeight, regionBox) {
  const bx = clamp(Math.round(regionBox?.x ?? canvasWidth * 0.15), 0, canvasWidth - 2, 0)
  const by = clamp(Math.round(regionBox?.y ?? canvasHeight * 0.15), 0, canvasHeight - 2, 0)
  const bw = clamp(Math.round(regionBox?.width ?? canvasWidth * 0.7), 2, canvasWidth - bx, 2)
  const bh = clamp(Math.round(regionBox?.height ?? canvasHeight * 0.24), 2, canvasHeight - by, 2)

  let meanLum = 0.28
  let variance = 0.01
  try {
    const data = ctx.getImageData(bx, by, bw, bh).data
    const lums = []
    for (let i = 0; i < data.length; i += 28) {
      const l = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255
      lums.push(l)
    }
    if (lums.length) {
      meanLum = lums.reduce((a, b) => a + b, 0) / lums.length
      variance = lums.reduce((acc, l) => acc + (l - meanLum) ** 2, 0) / lums.length
    }
  } catch {
    // Fallback if tainted canvas
  }

  if (meanLum > 0.63) {
    const busy = variance > 0.032
    return {
      titleColor: "#181C22",
      subColor: "#1D3B5C",
      effect: busy ? "outline" : "soft-shadow",
      meanLum: Number(meanLum.toFixed(3)),
      busy,
      summary: busy
        ? "检测到浅亮且细节较花的背景 → 已配【宣纸浓墨黑 + 白边护字】"
        : "检测到明亮背景 → 已自动配【宣纸浓墨黑 + 普鲁士深蓝】",
    }
  }

  if (variance > 0.042 || meanLum > 0.44) {
    return {
      titleColor: "#FFFFFF",
      subColor: "#F5DFB0",
      effect: "outline",
      meanLum: Number(meanLum.toFixed(3)),
      busy: true,
      summary: "检测到明暗交错背景 → 已自动配【纯白主字 + 香槟流金 + 反差描边护字】",
    }
  }

  return {
    titleColor: "#FAF4E4",
    subColor: "#F5DFB0",
    effect: "strong-shadow",
    meanLum: Number(meanLum.toFixed(3)),
    busy: false,
    summary: "检测到深色氛围背景 → 已自动配【暖象牙白 + 香槟流金 + 立体托字影】",
  }
}

export function recommendMultiZoneTextColors(ctx, canvasWidth, canvasHeight, zoneBoxes = {}) {
  if (!zoneBoxes || typeof zoneBoxes !== "object") {
    return {}
  }
  const recommendations = {}
  for (const [zoneKey, box] of Object.entries(zoneBoxes)) {
    if (!box || typeof box !== "object") {
      continue
    }
    if (
      (box.width !== undefined && Number(box.width) <= 0) ||
      (box.height !== undefined && Number(box.height) <= 0)
    ) {
      continue
    }
    recommendations[zoneKey] = recommendSmartTextColorForRegion(
      ctx,
      canvasWidth,
      canvasHeight,
      box,
    )
  }
  return recommendations
}
