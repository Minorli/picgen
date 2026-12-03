const MIN_ABSOLUTE_SCORE_IMPROVEMENT = 2
const MIN_RELATIVE_SCORE_IMPROVEMENT = 0.25
const OFFICIAL_LOGO_MATCH_MIN_ALPHA = 245
const OFFICIAL_LOGO_MATCH_MAX_CHANNEL_DELTA = 24
// Upstream down/upscaling can shift intact logo edges by a few pixels.
const OFFICIAL_LOGO_MATCH_RADIUS = 3

const SAFETY_PADDING = Object.freeze({
  left: 0.12,
  top: 0.20,
  right: 0.50,
  bottom: 1,
})

export const OFFICIAL_LOGO_DARK_LUMINANCE_CUTOFF = 136
export const OFFICIAL_LOGO_COMPACT_SIDE_CUTOFF = 780

export const OFFICIAL_LOGO_VARIANTS = Object.freeze({
  "standard-black": Object.freeze({
    key: "standard-black",
    url: "logos/logo-standard-black.png",
    tone: "black",
    density: "standard",
  }),
  "standard-white": Object.freeze({
    key: "standard-white",
    url: "logos/logo-standard-white.png",
    tone: "white",
    density: "standard",
  }),
  "compact-black": Object.freeze({
    key: "compact-black",
    url: "logos/logo-compact-black.png",
    tone: "black",
    density: "compact",
  }),
  "compact-white": Object.freeze({
    key: "compact-white",
    url: "logos/logo-compact-white.png",
    tone: "white",
    density: "compact",
  }),
})

function toPositiveInteger(value) {
  return Math.max(1, Math.floor(Number(value) || 0))
}

function finitePositiveNumber(value) {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : 0
}

export function scaleLogoDetectionPlacements(placements, sourceCanvas, resultCanvas) {
  const rows = Array.isArray(placements) ? placements : []
  const sourceWidth = finitePositiveNumber(sourceCanvas?.width)
  const resultWidth = finitePositiveNumber(resultCanvas?.width)
  if (!sourceWidth || !resultWidth) {
    return rows.map((placement) => ({ ...placement }))
  }

  const scale = resultWidth / sourceWidth
  return rows.map((placement) => ({
    x: Math.round((Number(placement?.x) || 0) * scale),
    y: Math.round((Number(placement?.y) || 0) * scale),
    width: Math.max(1, Math.round((Number(placement?.width) || 0) * scale)),
    height: Math.max(1, Math.round((Number(placement?.height) || 0) * scale)),
  }))
}

export function createLogoPreservationDiagnostic(match, threshold, context = {}) {
  const score = Math.min(1, Math.max(0, Number(match?.score) || 0))
  const generatedImageId = Math.max(0, Math.floor(Number(context?.generatedImageId) || 0))
  const rawCandidateIndex = Number(context?.candidateIndex)
  const savedImagePath = String(context?.savedImagePath || "").trim().slice(0, 1024)
  const diagnostic = {
    decision: "preserve",
    match_rate: Number(score.toFixed(4)),
    matched_pixels: Math.max(0, Math.floor(Number(match?.matchedPixels) || 0)),
    compared_pixels: Math.max(0, Math.floor(Number(match?.comparedPixels) || 0)),
    threshold: Math.min(1, Math.max(0, Number(threshold) || 0)),
    basis: "official_logo_pixel_match",
  }
  if (generatedImageId > 0) {
    diagnostic.generated_image_id = generatedImageId
  }
  if (Number.isFinite(rawCandidateIndex) && rawCandidateIndex >= 0) {
    diagnostic.candidate_index = Math.floor(rawCandidateIndex)
  }
  if (savedImagePath) {
    diagnostic.saved_image_path = savedImagePath
  }
  return diagnostic
}

function normalizeRegion(ctx, region) {
  const canvasWidth = toPositiveInteger(ctx.canvas.width)
  const canvasHeight = toPositiveInteger(ctx.canvas.height)
  const x = Math.min(canvasWidth - 1, Math.max(0, Math.floor(Number(region.x) || 0)))
  const y = Math.min(canvasHeight - 1, Math.max(0, Math.floor(Number(region.y) || 0)))
  return {
    x,
    y,
    width: Math.max(1, Math.min(canvasWidth - x, Math.floor(Number(region.width) || 0))),
    height: Math.max(1, Math.min(canvasHeight - y, Math.floor(Number(region.height) || 0))),
  }
}

function pixelLuminance(data, index) {
  return 0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2]
}

function imageDataDimensions(imageData, pixelCount) {
  const width = Math.floor(Number(imageData?.width) || 0)
  const height = Math.floor(Number(imageData?.height) || 0)
  return width > 0 && height > 0 && width * height === pixelCount
    ? { width, height }
    : { width: pixelCount, height: 1 }
}

function hasNearbyLogoPixelMatch(base, logo, logoIndex, x, y, width, height) {
  for (let offsetY = -OFFICIAL_LOGO_MATCH_RADIUS; offsetY <= OFFICIAL_LOGO_MATCH_RADIUS; offsetY += 1) {
    const candidateY = y + offsetY
    if (candidateY < 0 || candidateY >= height) {
      continue
    }
    for (let offsetX = -OFFICIAL_LOGO_MATCH_RADIUS; offsetX <= OFFICIAL_LOGO_MATCH_RADIUS; offsetX += 1) {
      const candidateX = x + offsetX
      if (candidateX < 0 || candidateX >= width) {
        continue
      }
      const baseIndex = (candidateY * width + candidateX) * 4
      const largestChannelDelta = Math.max(
        Math.abs(base[baseIndex] - logo[logoIndex]),
        Math.abs(base[baseIndex + 1] - logo[logoIndex + 1]),
        Math.abs(base[baseIndex + 2] - logo[logoIndex + 2]),
      )
      if (largestChannelDelta <= OFFICIAL_LOGO_MATCH_MAX_CHANNEL_DELTA) {
        return true
      }
    }
  }
  return false
}

export function calculateOfficialLogoPixelMatch(baseImageData, logoImageData) {
  const base = baseImageData?.data
  const logo = logoImageData?.data
  if (!base || !logo || base.length !== logo.length || base.length % 4 !== 0) {
    return { score: 0, matchedPixels: 0, comparedPixels: 0 }
  }
  const pixelCount = logo.length / 4
  const { width, height } = imageDataDimensions(logoImageData, pixelCount)

  let matchedPixels = 0
  let comparedPixels = 0
  for (let index = 0; index < logo.length; index += 4) {
    if (logo[index + 3] < OFFICIAL_LOGO_MATCH_MIN_ALPHA) {
      continue
    }
    comparedPixels += 1
    const pixel = index / 4
    const x = pixel % width
    const y = Math.floor(pixel / width)
    if (hasNearbyLogoPixelMatch(base, logo, index, x, y, width, height)) {
      matchedPixels += 1
    }
  }

  return {
    score: comparedPixels ? matchedPixels / comparedPixels : 0,
    matchedPixels,
    comparedPixels,
  }
}

function analyzeRegion(ctx, region) {
  const { x, y, width, height } = normalizeRegion(ctx, region)
  const { data } = ctx.getImageData(x, y, width, height)
  let edgeTotal = 0
  let edgeCount = 0
  let denseEdgeCount = 0
  let textLikeEdgeCount = 0
  let luminanceTotal = 0

  for (let py = 0; py < height; py += 1) {
    for (let px = 0; px < width; px += 1) {
      const index = (py * width + px) * 4
      const luminance = pixelLuminance(data, index)
      luminanceTotal += luminance
      let hasDenseEdge = false
      let hasTextLikeEdge = false

      if (px + 1 < width) {
        const rightEdge = Math.abs(luminance - pixelLuminance(data, index + 4))
        edgeTotal += rightEdge
        edgeCount += 1
        hasDenseEdge ||= rightEdge >= 22
        hasTextLikeEdge ||= rightEdge >= 36
      }
      if (py + 1 < height) {
        const bottomEdge = Math.abs(luminance - pixelLuminance(data, index + width * 4))
        edgeTotal += bottomEdge
        edgeCount += 1
        hasDenseEdge ||= bottomEdge >= 22
        hasTextLikeEdge ||= bottomEdge >= 36
      }
      if (hasDenseEdge) {
        denseEdgeCount += 1
      }
      if (hasTextLikeEdge) {
        textLikeEdgeCount += 1
      }
    }
  }

  const pixelCount = Math.max(1, width * height)
  const averageEdge = edgeCount ? edgeTotal / edgeCount / 255 : 0
  const edgeDensity = denseEdgeCount / pixelCount
  const textLikeDensity = textLikeEdgeCount / pixelCount
  const averageLuminance = luminanceTotal / pixelCount
  return {
    complexity: averageEdge * 100,
    penalty: averageEdge * 25 + edgeDensity * 30 + textLikeDensity * 45,
    averageLuminance,
  }
}

export function expandLogoSafetyRegion(canvasWidth, canvasHeight, placement) {
  const safeCanvasWidth = toPositiveInteger(canvasWidth)
  const safeCanvasHeight = toPositiveInteger(canvasHeight)
  const width = toPositiveInteger(placement.width)
  const height = toPositiveInteger(placement.height)
  const placementX = Math.min(
    safeCanvasWidth - 1,
    Math.max(0, Math.floor(Number(placement.x) || 0)),
  )
  const placementY = Math.min(
    safeCanvasHeight - 1,
    Math.max(0, Math.floor(Number(placement.y) || 0)),
  )
  const left = Math.max(0, placementX - Math.round(width * SAFETY_PADDING.left))
  const top = Math.max(0, placementY - Math.round(height * SAFETY_PADDING.top))
  const right = Math.min(
    safeCanvasWidth,
    placementX + width + Math.round(width * SAFETY_PADDING.right),
  )
  const bottom = Math.min(
    safeCanvasHeight,
    placementY + height + Math.round(height * SAFETY_PADDING.bottom),
  )

  return {
    x: left,
    y: top,
    width: Math.max(1, right - left),
    height: Math.max(1, bottom - top),
  }
}

export function calculateRegionComplexity(ctx, region) {
  return analyzeRegion(ctx, region).complexity
}

export function calculateRegionTextEdgePenalty(ctx, region) {
  return analyzeRegion(ctx, region).penalty
}

export function analyzePlacementLuminance(ctx, region) {
  return analyzeRegion(ctx, region).averageLuminance
}

export function validateLogoHalfHeightClearance(canvasWidth, canvasHeight, placement) {
  const safeCanvasWidth = toPositiveInteger(canvasWidth)
  const safeCanvasHeight = toPositiveInteger(canvasHeight)
  const width = toPositiveInteger(placement?.width)
  const height = toPositiveInteger(placement?.height)
  const x = Math.max(0, Math.floor(Number(placement?.x) || 0))
  const y = Math.max(0, Math.floor(Number(placement?.y) || 0))
  const minClearance = Math.ceil(height * 0.5)
  const rightClearance = safeCanvasWidth - (x + width)
  const bottomClearance = safeCanvasHeight - (y + height)
  return {
    minClearance,
    leftClearance: x,
    topClearance: y,
    rightClearance,
    bottomClearance,
    compliant: (
      x >= minClearance
      && y >= minClearance
      && rightClearance >= minClearance
      && bottomClearance >= minClearance
    ),
  }
}

export function selectOfficialLogoVariant({
  averageLuminance = 220,
  canvasWidth = 1088,
  canvasHeight = 2240,
  compactPreferred = false,
} = {}) {
  const minSide = Math.min(toPositiveInteger(canvasWidth), toPositiveInteger(canvasHeight))
  const density = compactPreferred || minSide < OFFICIAL_LOGO_COMPACT_SIDE_CUTOFF
    ? "compact"
    : "standard"
  const tone = Number(averageLuminance) < OFFICIAL_LOGO_DARK_LUMINANCE_CUTOFF ? "white" : "black"
  const key = `${density}-${tone}`
  return OFFICIAL_LOGO_VARIANTS[key] || OFFICIAL_LOGO_VARIANTS["standard-black"]
}

export function resolveProductIdOverlaySpec(
  ctx,
  canvasWidth,
  canvasHeight,
  logoPlacement,
  productId,
) {
  const cleanId = String(productId || "").trim().replace(/^ID\s*[:：]\s*/i, "").replace(/\s+/g, "")
  if (!cleanId) {
    return null
  }
  const safeCanvasWidth = toPositiveInteger(canvasWidth)
  const safeCanvasHeight = toPositiveInteger(canvasHeight)
  const logoX = Math.max(16, Math.floor(Number(logoPlacement?.x) || 42))
  const logoY = Math.max(16, Math.floor(Number(logoPlacement?.y) || 42))
  const logoHeight = Math.max(24, Math.floor(Number(logoPlacement?.height) || 54))
  const fontSize = Math.max(15, Math.min(26, Math.round(safeCanvasWidth * 0.02)))
  const text = `ID:${cleanId}`
  const estimatedWidth = Math.max(fontSize * 3, Math.round(text.length * fontSize * 0.62))
  const rightX = Math.max(estimatedWidth + 8, safeCanvasWidth - logoX)
  const centerY = Math.min(safeCanvasHeight - fontSize, Math.round(logoY + logoHeight / 2))
  const sampleRegion = {
    x: Math.max(0, rightX - estimatedWidth),
    y: Math.max(0, Math.round(centerY - fontSize * 0.75)),
    width: estimatedWidth,
    height: Math.max(12, Math.round(fontSize * 1.5)),
  }
  const averageLuminance = ctx ? analyzeRegion(ctx, sampleRegion).averageLuminance : 220
  const tone = averageLuminance < OFFICIAL_LOGO_DARK_LUMINANCE_CUTOFF ? "white" : "black"
  return {
    text,
    x: rightX,
    y: centerY,
    fontSize,
    fontWeight: 400,
    fontFamily: '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif',
    tone,
    fillStyle: tone === "white" ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)",
    sampleRegion,
  }
}

export function calculateLogoPlacementScore(ctx, canvas, placement, options = {}) {
  const safetyRegion = expandLogoSafetyRegion(canvas.width, canvas.height, placement)
  const coreAnalysis = analyzeRegion(ctx, placement)
  const safetyAnalysis = analyzeRegion(ctx, safetyRegion)
  const allowDarkVariant = Boolean(options?.allowDarkVariant)
  // 未启用反白版时，深色字标在极暗背景（亮度 < 48）不可见；启用四变体官方 LOGO 后深底自动切反白版，仅对临界灰底做轻微惩罚。
  const darkBackgroundPenalty = allowDarkVariant
    ? (Math.abs(coreAnalysis.averageLuminance - OFFICIAL_LOGO_DARK_LUMINANCE_CUTOFF) < 16 ? 1.2 : 0)
    : (coreAnalysis.averageLuminance < 48 ? ((48 - coreAnalysis.averageLuminance) / 48) * 6 : 0)
  return coreAnalysis.penalty * 0.55
    + safetyAnalysis.penalty * 0.35
    + safetyAnalysis.complexity * 0.10
    + darkBackgroundPenalty
}

export function chooseLogoPlacement(scoredCandidates) {
  if (!Array.isArray(scoredCandidates) || scoredCandidates.length === 0) {
    return null
  }

  const baseline = scoredCandidates[0]
  const alternatives = scoredCandidates.slice(1)
  const bestAlternative = alternatives.reduce((best, candidate) => {
    if (!Number.isFinite(candidate.score)) {
      return best
    }
    return !best || candidate.score < best.score ? candidate : best
  }, null)

  if (!Number.isFinite(baseline.score) || !bestAlternative) {
    return { ...baseline.placement }
  }

  const absoluteImprovement = baseline.score - bestAlternative.score
  const relativeImprovement = absoluteImprovement / Math.max(Math.abs(baseline.score), 1)
  const shouldMove = absoluteImprovement >= MIN_ABSOLUTE_SCORE_IMPROVEMENT
    && relativeImprovement >= MIN_RELATIVE_SCORE_IMPROVEMENT

  return { ...(shouldMove ? bestAlternative.placement : baseline.placement) }
}
