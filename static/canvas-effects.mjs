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

export function measureStyledTextWidth(ctx, text, fontSize, spacingKey = "normal") {
  const str = String(text || "")
  if (!str) {
    return 0
  }
  const extraPx = resolveLetterSpacingPx(fontSize, spacingKey)
  if (extraPx === 0) {
    return Math.ceil(ctx.measureText(str).width)
  }
  const chars = Array.from(str)
  const baseW = chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0)
  return Math.max(1, Math.ceil(baseW + Math.max(0, chars.length - 1) * extraPx))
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
    fontSize = 64,
    effect = "soft-shadow", // "soft-shadow" | "strong-shadow" | "outline" | "none"
    letterSpacing = "normal", // "tight" | "normal" | "wide"
  } = {},
) {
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

export function reconcileCharColorsOnTextEdit(oldText, oldCharColors, newText, baseColor = null) {
  const oldChars = toCodePointChars(oldText)
  const newChars = toCodePointChars(newText)
  const prev = normalizeCharColors(oldText, oldCharColors, baseColor)

  if (!newChars.length) {
    return []
  }
  if (!prev.some(Boolean)) {
    return new Array(newChars.length).fill(null)
  }
  if (
    oldChars.length === newChars.length &&
    oldChars.every((ch, idx) => ch === newChars[idx])
  ) {
    return prev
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
    next[i] = prev[i]
  }
  for (let i = 0; i < suffixLen; i += 1) {
    next[newChars.length - 1 - i] = prev[oldChars.length - 1 - i]
  }

  // Determine whether replaced/inserted middle span sits inside a uniform custom-colored phrase (e.g. "13年" -> "14年")
  const deletedColors = []
  for (let i = prefixLen; i < oldChars.length - suffixLen; i += 1) {
    if (!/\s/.test(oldChars[i])) {
      deletedColors.push(prev[i])
    }
  }
  let inheritedMidColor = null
  if (deletedColors.length > 0) {
    const first = deletedColors[0]
    if (first && deletedColors.every((c) => c === first)) {
      inheritedMidColor = first
    }
  } else if (
    prefixLen > 0 &&
    suffixLen > 0 &&
    prev[prefixLen - 1] &&
    prev[prefixLen - 1] === prev[oldChars.length - suffixLen]
  ) {
    inheritedMidColor = prev[prefixLen - 1]
  }

  if (inheritedMidColor) {
    for (let i = prefixLen; i < newChars.length - suffixLen; i += 1) {
      if (!/\s/.test(newChars[i])) {
        next[i] = inheritedMidColor
      }
    }
  }

  return normalizeCharColors(newText, next, baseColor)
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

export function splitStyledTextLines(
  text,
  charColors = null,
  { trimMode = "both", dropEmpty = true, keepSingleEmpty = false } = {},
) {
  const chars = toCodePointChars(text)
  const normColors = normalizeCharColors(text, charColors)

  const rawLines = []
  let curChars = []
  let curColors = []
  for (let i = 0; i < chars.length; i += 1) {
    if (chars[i] === "\n") {
      rawLines.push({ chars: curChars, colors: curColors })
      curChars = []
      curColors = []
    } else {
      curChars.push(chars[i])
      curColors.push(normColors[i])
    }
  }
  rawLines.push({ chars: curChars, colors: curColors })

  const trimmed = rawLines.map(({ chars: lc, colors: lcol }) => {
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
