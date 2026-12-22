import {
  OFFICIAL_LOGO_VARIANTS,
  analyzePlacementLuminance,
  calculateLogoPlacementScore,
  calculateOfficialLogoPixelMatch,
  chooseLogoPlacement,
  createLogoPreservationDiagnostic,
  resolveProductIdOverlaySpec,
  scaleLogoDetectionPlacements,
  selectOfficialLogoVariant,
  validateLogoHalfHeightClearance,
} from "./logo-placement.mjs?v=0.1.93"
import {
  compileBrandScenarioPrompt,
  resolveEffectiveScenarioSize,
  validateBrandScenarioValues,
} from "./brand-designer.mjs?v=0.1.93"
import {
  DEFAULT_RESPONSES_MODEL,
  migrateStoredImageModel,
  RESPONSES_MODEL_STORAGE_VERSION,
  RESPONSES_REASONING_STORAGE_VERSION,
  migrateStoredResponsesReasoningSettings,
  migrateStoredResponsesSettings,
} from "./responses-settings.mjs?v=0.1.93"
import {
  classifyReviewPanelTone,
  formatHumanDurationMs,
  sanitizeDownloadHref,
} from "./url-safety.mjs?v=0.1.93"
import {
  extractSimpleVisibleTextItems,
  resolveSimpleScenarioBadge,
} from "./simple-preview.mjs?v=0.1.93"
import {
  countPendingPasswordResets,
  filterAdminUsers,
  formatAdminUserOptionLabel,
} from "./admin-console.mjs?v=0.1.93"
import {
  GLOBAL_POSTER_TEMPLATES,
  GLOBAL_TEMPLATE_CATEGORIES,
  LIGHTING_MOODS,
  LOWER_LAYOUT_MODES,
  TITLE_FONT_STYLES,
  analyzeWishfulPrompt,
  compileGlobalTemplate,
  getGlobalTemplateById,
  pickRandomVisualCombination,
  upgradeWishfulPromptText,
} from "./global-templates.mjs?v=0.1.93"
import {
  CHAR_DECO_PRESETS,
  CHAR_SCALE_PRESETS,
  DESIGNER_TEXT_SWATCHES,
  applyColorToCharIndices,
  applyDecoToCharIndices,
  applyFoolproofTonePreset,
  applyScaleToCharIndices,
  createDefaultImageAdjustments,
  hasCustomCharColors,
  hasCustomCharDecos,
  hasCustomCharScales,
  isDarkTextColor,
  normalizeCharColors,
  normalizeCharDecos,
  normalizeCharScales,
  normalizeHexColor,
  recommendMultiZoneTextColors,
  recommendSmartTextColorForRegion,
  reconcileAllCharStylesOnTextEdit,
  reconcileCharColorsOnTextEdit,
  toCodePointChars,
  utf16SelectionToCodePointIndices,
} from "./canvas-effects.mjs?v=0.1.93"
import {
  COLLAGE_LAYOUTS,
  MARKETING_BADGES,
  MULTI_SPEC_PRESETS,
  RESTRICTED_DESTINATION_ERROR,
  applyComplianceReplacement,
  auditTextLayersContrast,
  computeMarketingBadgeRect,
  computeWcagContrastRatio,
  convertCoverToPromoState,
  convertPromoToCoverState,
  createComposerHistoryStack,
  parseTravelCopyToFields,
  scanTravelCompliance,
} from "./composer-enhancements.mjs?v=0.1.93"
import {
  PROMO_BG_ZOOM,
  PROMO_FONT_FAMILIES,
  PROMO_LOGO_VARIANTS,
  PROMO_SPEC,
  applySmartCopyToPromoState,
  clampBgZoom,
  clampBoxToSafeArea,
  clampCtaFontSize,
  clampNumber,
  clampSubtitleFontSize,
  clampTitleFontSize,
  computeCoverImageDrawRect,
  computeFocalZoomTransform,
  computePixelPanTransform,
  computeSnapPosition,
  createDefaultPromoState,
  exportPromoCanvasToJpegUnder500KB,
  hitTestPromoLayer,
  measurePromoLayers,
  normalizePromoFontKey,
  renderPromoCanvas,
} from "./promo-composer.mjs?v=0.1.93"
import {
  COVER_BG_ZOOM,
  COVER_FONT_FAMILIES,
  COVER_SPEC,
  applyCoverTemplatePreset,
  applySmartCopyToCoverState,
  clampCoverBgZoom,
  clampCoverBoxToSafeArea,
  clampCoverHighlightSize,
  clampCoverSubtitleSize,
  clampCoverTitleSize,
  computeCoverBgDrawRect,
  computeCoverFocalZoomTransform,
  computeCoverPixelPanTransform,
  computeCoverSnapPosition,
  createDefaultCoverState,
  exportCoverCanvasToJpeg,
  exportCoverCanvasToPng,
  exportCoverToMultiSpecJpeg,
  formatCoverProductId,
  hitTestCoverLayer,
  measureCoverLayers,
  normalizeCoverFontKey,
  renderCoverCanvas,
  resolveCoverHighlightsColor,
} from "./cover-composer.mjs?v=0.1.93"
import {
  CURRENT_CLIENT_VERSION,
  RELEASE_NOTES,
  detectNewerServerVersion,
  normalizeVersion,
  resolveUnreadReleasePlan,
} from "./release-notes.mjs?v=0.1.93"

const RESPONSES_REASONING_EFFORTS = new Set(["low", "medium", "high", "xhigh", "max", "ultra"])
const DEFAULT_RESPONSES_REASONING_EFFORT = "xhigh"
const STORAGE_KEY = "picgen-console-settings-v2"
const LEGACY_STORAGE_KEY = "picgen-console-settings-v1"
const HISTORY_KEY = "picgen-console-history-v1"
const TEAM_CHAT_RECENT_DM_KEY = "picgen-team-chat-recent-dms-v1"
const UI_MODE_KEY = "picgen-ui-mode-v1"
const SIMPLE_CHECKLIST_KEY = "picgen-simple-checklist-v1"
const LAST_SEEN_VERSION_KEY = "picgen-last-seen-version-v1"
const UI_MODES = new Set(["simple", "professional"])
const SIMPLE_SCENE_ICONS = Object.freeze({
  "travel-poster-premium": "image",
  "itinerary-overview-poster": "location",
  "vehicle-guide-poster": "file-image",
  "product-compare-poster": "check",
  "route-map-comic": "location",
  "list-ranking": "list",
  "image-edit": "edit",
  "free-create": "plus",
})
const PROFESSIONAL_PROMPT_RECIPE_IDS = new Set([
  "travel-poster-premium",
  "itinerary-overview-poster",
  "vehicle-guide-poster",
  "product-compare-poster",
  "list-ranking",
  "hotel-texture",
  "wild-retreat",
])
const COMPANY_LOGO_URL = "6renyou.png"
const COMPANY_LOGO_NAME = "6renyou.png"
const COMPANY_LOGO_MIME = "image/png"
const COMPANY_LOGO_WIDTH_RATIO = 0.16
const COMPANY_LOGO_MIN_WIDTH = 86
const COMPANY_LOGO_MAX_WIDTH = 220
const COMPANY_LOGO_MARGIN_RATIO = 0.04
const COMPANY_LOGO_MIN_MARGIN = 16
const COMPANY_LOGO_MAX_MARGIN = 42
const COMPANY_LOGO_EXISTING_MATCH_THRESHOLD = 0.9
const COMPANY_LOGO_EXISTING_MATCH_MIN_PIXELS = 128
const COMPANY_LOGO_LAYOUT_PROMPT = [
  "LOGO 与品牌留白要求：必须在画面顶部左上角与画面底部同时预留充足、自然干净的品牌留白区域（Logo 四周安全距离不少于 1/2 个 Logo 高度），避免人物头部、主标题、建筑尖顶、产品主体或高对比边缘与 LOGO 位置发生重合。",
  "最终 LOGO 将根据深浅底色与画幅空间自动选用官方透明 PNG 原样贴入（深底反白字版保留彩色图形），图标、字体、颜色和比例均不得改动；严禁 AI 自行绘制 Logo 或书写“6人游”占位文字。",
  "LOGO 位置附近保留自然干净背景，背景尽量简单；不要绘制 LOGO 占位框、边框、描边、白色底板、贴纸底座或任何临时标识。",
].join("\n")
const EDIT_PRESERVE_PROMPT = [
  "编辑保护要求：只修改用户明确要求修改的部分。",
  "用户没有明确要求删除或替换的元素必须保留，包括主体构图、路线、地点、日期标签、距离标注、交通工具图标、人物/景物、文字层级、色彩气质和已有品牌安全区。",
  "如果输入图包含或预留 6 人游 LOGO，不能重绘、改造、遮挡或删除 LOGO；最终 LOGO 会由程序使用官方透明 PNG 原样贴入。",
].join("\n")
const TEXT_RENDERING_FIDELITY_PROMPT = [
  "文字渲染分层要求：画面中出现的标题、地名、日期、序号、说明正文、贴士和所有可读文字，必须逐字使用用户提供的文字。",
  "不得改写、翻译、替换、增删或自行纠错用户文字；不得把相近字、同音字、繁简字、英文或拼音替换进画面。",
  "主标题/核心标题：在逐字准确前提下，鼓励采用高识别度商业美术字、东方书法笔意标题、杂志封面级定制衬线艺术字或富有张力的主副字阶编排，标题必须有视觉记忆点与审美气韵，不能被压成呆板平庸的普通正文印刷字；严禁廉价五彩促销爆炸贴、厚重塑料描边或刺眼霓虹发光。",
  "正文/地名/日期/序号/说明/贴士：统一使用细至中等字重黑体（Regular/Medium）继续严格清晰逐字，优先保证可读性、字号下限（正文不小于画布宽度的 2.6%，底部辅助信息不小于 2.4%）和排版秩序；严禁生造“行程亮点/体验活动”等内部沟通栏目标题。",
].join("\n")
const VISIBLE_TEXT_CONTRACT_HEADING = "可见文字合同（必须逐字验收）："
const TEXT_CONTRACT_MAX_ITEMS = 48
const TEXT_CONTRACT_LABEL_RE = /(?:主标题|副标题|标题|地区|代表名菜|日期|天数|文案|口号|小标题|行程|目的地|服务|亮点)\s*[:：]\s*([^\n]+)/giu
const TEXT_REPLACEMENT_RE = /把\s*[“"']?([^“”"'，,；;\n]{1,80})[”"']?\s*(?:改成|替换成|换成|改为|变成)\s*[“"']?([^“”"'，,；;\n]{1,120})[”"']?/giu
const TEAM_CHAT_MAX_MESSAGE_LENGTH = 4000
const TEAM_CHAT_FAST_POLL_LIMIT = 8
const TEAM_CHAT_MAX_RECENT_DMS = 8
const MAX_HISTORY_ITEMS = 12
const WORKSPACE_DB_NAME = "picgen-console-workspace"
const WORKSPACE_STORE_NAME = "snapshots"
const WORKSPACE_KEY = "current-workspace"
const WORKSPACE_VERSION = 1
const REQUEST_TIMEOUT_MS = 20 * 60 * 1000 + 30 * 1000
const DEPRECATED_RESPONSES_MODELS = new Set(["gpt-5.4"])
const DEPRECATED_RESPONSES_URLS = new Set(["https://api.openai.com/v1/responses"])
const STYLE_TRANSFER_SAMPLE_COUNT = 3
const CLIENT_IMAGE_UPLOAD_MAX_BYTES = 20 * 1024 * 1024
const UPSTREAM_RETRY_HINT = "等待上游响应中。仅连接建立失败时后台会自动重试；请求已提交后的超时、断流或接口错误不会自动重发，避免重复生成。第几次重试以最终错误详情或服务端日志为准。"
const DEFAULT_ITINERARY_TITLE = "定制旅行路线图"
const DEFAULT_ITINERARY_SUBTITLE = ""
const SANITIZED_ITINERARY_EXAMPLE_TITLE = "英伦经典名城古堡巡礼"
const SANITIZED_ITINERARY_EXAMPLE_SUBTITLE = "6日高定私家路书"
const AI_ITINERARY_EXAMPLE = [
  "D1：抵达伦敦；入住伦敦市区；当天重点：泰晤士河畔与大本钟初印象。",
  "D2：伦敦 → 牛津 → 科茨沃尔德；交通：专属司导包车；当天重点：牛津学院巡礼与蜜色石屋乡村。",
  "D3：科茨沃尔德 → 剑桥；交通：包车；当天重点：康河平底船与国王学院礼拜堂。",
  "D4：剑桥 → 约克；交通：火车/包车；当天重点：约克大教堂与中世纪肉铺街。",
  "D5：约克 → 爱丁堡；交通：东海岸景观列车；当天重点：皇家英里大道与爱丁堡古堡日落。",
  "D6：爱丁堡 → 苏格兰高地 → 天空岛；交通：高地越野包车；当天重点：格伦芬南石拱桥与海岬灯塔。",
].join("\n")

const ITINERARY_QUICK_PRESETS = Object.freeze({
  eu15: {
    title: "深研法意瑞 15天大环线",
    subtitle: "9月5日 - 9月19日",
    layout: "map-journal",
    style: "editorial",
    size: "1088x2240",
    description: [
      "9月5日 北京-罗马",
      "9月6日 罗马",
      "9月7日 罗马-佛罗伦萨",
      "9月8日 佛罗伦萨-比萨-佛罗伦萨",
      "9月9日 佛罗伦萨-威尼斯-梅斯特雷",
      "9月10日 威尼斯-科尔蒂纳丹佩佐",
      "9月11日 科尔蒂纳丹佩佐-锡尔苗内-米兰",
      "9月12日 米兰-卢塞恩-苏黎世",
      "9月13日 苏黎世-格林德瓦",
      "9月14日 格林德瓦-少女峰-因特拉肯",
      "9月15日 因特拉肯-采尔马特",
      "9月16日 采尔马特-日内瓦-蒙特勒-洛桑-日内瓦",
      "9月17日 日内瓦-第戎-巴黎",
      "9月18日 巴黎-圣山-巴黎",
      "9月19日 巴黎-北京",
    ].join("\n"),
  },
  uk8: {
    title: "英伦名校古堡高地巡礼",
    subtitle: "8日一单一团私家定制",
    layout: "full-map",
    style: "editorial",
    size: "1152x1536",
    description: AI_ITINERARY_EXAMPLE,
  },
  hokkaido7: {
    title: "北海道冬日粉雪秘汤环线",
    subtitle: "7日私汤美食慢旅行",
    layout: "full-map",
    style: "watercolor",
    size: "1152x1536",
    description: [
      "D1：上海 → 新千岁 → 札幌；交通：飞机；当天重点：北海道旧道厅雪景与螃蟹会席。",
      "D2：札幌 → 小樽 → 二世谷坐忘林；交通：专车；当天重点：小樽运河煤气灯与羊蹄山私汤。",
      "D3：二世谷全天粉雪私教与森林露天风吕。",
      "D4：二世谷 → 洞爷湖 → 登别；交通：专车；当天重点：火山口不冻湖与地狱谷温泉。",
      "D5：登别 → 函馆；交通：北斗号列车；当天重点：五棱郭星形城郭与函馆山双海湾夜景。",
      "D6：函馆 → 富良野 → 旭川；交通：专车；当天重点：精灵露台森林木屋与白须冰瀑。",
      "D7：旭川 → 札幌 → 上海；交通：飞机；当天重点：温暖返程。",
    ].join("\n"),
  },
  iceland8: {
    title: "冰岛环岛蓝冰极光奇旅",
    subtitle: "8日极地越野追光路书",
    layout: "full-map",
    style: "midnight",
    size: "1536x1024",
    description: [
      "D1：雷克雅未克；当天重点：哈尔格林姆大教堂与蓝湖地热温泉。",
      "D2：雷克雅未克 → 斯奈山半岛；当天重点：教会山草帽峰瀑布与黑教堂极光。",
      "D3：斯奈山半岛 → 维克；当天重点：塞里雅兰瀑布与黑沙滩玄武岩海蚀柱。",
      "D4：维克 → 杰古沙龙冰河湖；当天重点：瓦特纳蓝冰洞探险与钻石沙滩浮冰。",
      "D5：杰古沙龙冰河湖 → 阿克雷里；当天重点：东部峡湾与米湖地热区。",
      "D6：阿克雷里 → 雷克雅未克；当天重点：众神瀑布与观鲸巡航。",
    ].join("\n"),
  },
})

function normalizeItineraryStyleValue(value) {
  const map = {
    editorial: "editorial",
    premium: "editorial",
    watercolor: "watercolor",
    comic: "watercolor",
    vintage: "vintage",
    classic: "vintage",
    midnight: "midnight",
    dark: "midnight",
  }
  return map[String(value || "").trim().toLowerCase()] || "editorial"
}

function normalizeItinerarySizeValue(value) {
  const map = {
    auto: "auto",
    "1088x2240": "1088x2240",
    "1152x1536": "1152x1536",
    "1024x1024": "1024x1024",
    "1536x1024": "1536x1024",
    "1792x1792": "1024x1024",
    "1920x1088": "1536x1024",
  }
  return map[String(value || "").trim()] || "auto"
}
const DETAILED_ITINERARY_TEMPLATE = [
  "行程基础信息：",
  "- 目的地/主题：请替换为本次路线目的地（例如：伊比利亚半岛亲子游 / 北欧峡湾自驾 / 日本关西赏枫）",
  "- 出行日期：请替换为本次真实日期范围（例如：5/12 - 5/24）",
  "- 客户偏好：请替换为真实偏好（例如：高端定制、小众自然风光、亲子友好、酒店质感、人文街区）",
  "- 地图标题建议：请替换为客户可见标题（例如：伊比利亚半岛旅行地图 / 北欧峡湾自驾路线）",
  "",
  "逐日行程：",
  "- 日期：城市/地点 A → 城市/地点 B；交通：请写明包车/自驾/火车/飞机/步行；入住：酒店名；当天重点：请写明 1-3 个核心活动。",
  "- 日期：城市/地点 B → 景区/街区 C；交通：请写明；入住：酒店名；当天重点：请写明。",
  "- 日期：景区/街区 C → 城市/地点 D；交通：请写明；入住：酒店名；当天重点：请写明。",
  "- 按真实行程继续补齐每一天；不要保留示例地名，不要省略中间日期。",
  "",
  "程序坐标（用于准确落点，至少填写两个）：",
  "- @坐标: D1,城市/地点 A,纬度,经度,交通方式",
  "- @坐标: D2,城市/地点 B,纬度,经度,交通方式",
  "- @坐标: D3,城市/地点 C,纬度,经度,交通方式",
  "",
  "地点与地理校验（请按本次目的地改写）：",
  "- 必须保持真实相对位置：请列出本次路线中容易画错的城市、景区、海岸、山脉、湖泊、岛屿或边境关系。",
  "- 如果路线跨国家/大区，请明确哪些是飞行或长距离转场，哪些是地面路线；不要把远距离城市画成相邻小镇。",
  "- 每两个连续地点之间都要有路线连接，并标注合理的距离或转场方式；不确定精确距离时写“约 xx km”或“飞行转场”。",
  "- 每段路线中间放一个很小的交通工具图标：包车/自驾用小车，火车用列车，飞行转场用飞机，活动/步行用脚印或点线。",
  "",
  "画面要求：",
  "- 水彩漫画路线图，不要像手机导航截图或低质 PPT。",
  "- 日期必须逐日出现，不能漏任何一天；地点、交通、酒店和核心活动必须按用户原文保留。",
  "- 左上角预留自然干净的 6 人游 LOGO 留白；不要让 AI 绘制 LOGO，不要画 LOGO 占位框，不要画边框，不要画白底底板，程序会用官方透明 PNG 原样贴入。",
  "- 风格：水彩漫画路线图，使用柔和水彩底色、红色粗路线、圆点站位、地标小插画、手写感标题和清晰日期标签。",
  "- 漫画风格不能牺牲地理真实性；日期、距离、交通方式、酒店和核心景区不能省略，信息丰富但不拥挤。",
].join("\n")

const SIZE_PRESETS = [
  "auto",
  "1024x1024",
  "1536x864",
  "1536x1024",
  "1024x1536",
  "1152x1536",
  "1088x2240",
]

const FILE_READ_CHANNELS = Object.freeze({
  editImage: "edit-image",
  editMask: "edit-mask",
  styleReference: "style-reference",
  materialReference: "material-reference",
  generateReference: "generate-reference",
})

function syncAccountDropdownAlignment() {
  if (!refs.accountDropdownMenu || !refs.accountMenuTrigger) {
    return
  }
  const triggerRect = refs.accountMenuTrigger.getBoundingClientRect()
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 1440
  const menuWidth = Math.min(244, Math.max(180, viewportWidth - 16))
  const shouldAlignLeft = triggerRect.right - menuWidth < 8 && triggerRect.left + menuWidth <= viewportWidth - 8
  refs.accountDropdownMenu.classList.toggle("align-left", shouldAlignLeft)
}

function getAllModalElements() {
  return [
    refs.previewModal,
    refs.adminConsoleModal,
    refs.teamChatModal,
    refs.profileModal,
    refs.changePasswordModal,
    refs.bugReportModal,
    refs.releaseNotesModal,
    refs.promptConfirmModal,
    refs.inpaintBrushModal,
    refs.composerGalleryPickerModal,
  ].filter(Boolean)
}

function syncModalOpenState() {
  const anyOpen = getAllModalElements().some((modal) => !modal.classList.contains("hidden"))
  document.body?.classList?.toggle("modal-open", anyOpen)
  document.documentElement?.classList?.toggle("modal-open", anyOpen)
  const shell = document.querySelector(".desktop-shell")
  if (shell) {
    shell.inert = anyOpen
  }
  return anyOpen
}

function prepareModalOpen() {
  closeAccountDropdownMenu()
  closeSimpleMoreActions()
}

function closeAccountDropdownMenu() {
  refs.accountDropdownMenu?.classList.add("hidden")
  refs.accountMenuTrigger?.setAttribute("aria-expanded", "false")
}

function toggleAccountDropdownMenu(forceOpen = null) {
  if (!refs.accountDropdownMenu || !refs.accountMenuTrigger) {
    return
  }
  const currentlyOpen = !refs.accountDropdownMenu.classList.contains("hidden")
  const shouldOpen = forceOpen === null ? !currentlyOpen : Boolean(forceOpen)
  if (shouldOpen) {
    syncAccountDropdownAlignment()
  }
  refs.accountDropdownMenu.classList.toggle("hidden", !shouldOpen)
  refs.accountMenuTrigger.setAttribute("aria-expanded", String(shouldOpen))
  if (shouldOpen) {
    refs.accountDropdownMenu.querySelector("button:not(.hidden):not(:disabled)")?.focus()
  }
}

function setActiveRailTab(tabName = "gallery") {
  const normalized = ["gallery", "history", "shared"].includes(tabName) ? tabName : "gallery"
  state.activeRailTab = normalized
  refs.railTabButtons?.forEach((button) => {
    const active = button.dataset.railTab === normalized
    button.classList.toggle("active", active)
    button.setAttribute("aria-selected", String(active))
  })
  ;["gallery", "history", "shared"].forEach((sectionName) => {
    const section = document.querySelector(`[data-rail-section="${sectionName}"]`)
    if (!section) {
      return
    }
    section.classList.toggle("rail-tab-hidden", sectionName !== normalized)
    if (sectionName === normalized && !window.matchMedia("(max-width: 820px)").matches) {
      section.classList.remove("collapsed")
    }
  })
}

function mountConnectionSettingsIntoAdminConsole(mountInsideModal) {
  const settingsEl = refs.connectionSettings
  if (!settingsEl) {
    return
  }
  if (mountInsideModal && refs.adminModelsMount) {
    refs.adminModelsMount.append(settingsEl)
    settingsEl.classList.toggle("hidden", !canManageExecutionSettings())
    return
  }
  if (refs.connectionSettingsAnchor?.parentElement) {
    refs.connectionSettingsAnchor.insertAdjacentElement("afterend", settingsEl)
  }
  settingsEl.classList.toggle("hidden", !canManageExecutionSettings())
}

function switchAdminConsoleTab(tabName = "users") {
  const isAdmin = Boolean(state.currentUser?.is_admin || state.currentUser?.role === "admin")
  const allowedTabs = isAdmin ? ["users", "support", "quality", "models"] : ["models"]
  const normalized = allowedTabs.includes(tabName) ? tabName : allowedTabs[0]
  state.adminActiveTab = normalized
  refs.adminConsoleTabButtons?.forEach((button) => {
    const tab = button.dataset.adminTab || ""
    button.classList.toggle("hidden", !allowedTabs.includes(tab))
    const active = tab === normalized
    button.classList.toggle("active", active)
    button.setAttribute("aria-selected", String(active))
  })
  refs.adminTabPanes?.forEach((pane) => {
    pane.classList.toggle("hidden", pane.dataset.adminPane !== normalized)
  })
  if (normalized === "models") {
    mountConnectionSettingsIntoAdminConsole(true)
  }
}

async function openAdminConsoleModal(initialTab = "users") {
  const isAdmin = Boolean(state.currentUser?.is_admin || state.currentUser?.role === "admin")
  if (!isAdmin && !canManageExecutionSettings()) {
    return
  }
  prepareModalOpen()
  refs.adminPanel?.classList.remove("hidden")
  refs.adminConsoleModal?.classList.remove("hidden")
  refs.adminConsoleModal?.setAttribute("aria-hidden", "false")
  syncModalOpenState()
  mountConnectionSettingsIntoAdminConsole(true)
  switchAdminConsoleTab(isAdmin ? initialTab : "models")
  window.setTimeout(() => {
    refs.adminConsoleModal?.querySelector("button:not(.hidden):not(:disabled), input:not(:disabled)")?.focus()
  }, 0)
  if (isAdmin) {
    await Promise.allSettled([
      refreshAdminUsers(),
      refreshAdminOrgContext(),
      refreshPasswordResetRequests(),
      refreshBugReports(),
      refreshFeedbackSummary(),
    ])
  }
}

function closeAdminConsoleModal() {
  mountConnectionSettingsIntoAdminConsole(false)
  refs.adminConsoleModal?.classList.add("hidden")
  refs.adminConsoleModal?.setAttribute("aria-hidden", "true")
  syncModalOpenState()
}

function populateAdminOrgUserSelect(users = state.adminUsersCache) {
  const select = refs.adminOrgUserSelect
  if (!select) {
    return
  }
  const previousValue = select.value || refs.adminOrgUserIdInput?.value || ""
  select.replaceChildren()
  const placeholder = document.createElement("option")
  placeholder.value = ""
  placeholder.textContent = "请选择成员"
  select.append(placeholder)
  ;(Array.isArray(users) ? users : []).forEach((user) => {
    if (!user?.id) {
      return
    }
    const option = document.createElement("option")
    option.value = String(user.id)
    option.textContent = formatAdminUserOptionLabel(user)
    select.append(option)
  })
  if (previousValue && Array.from(select.options).some((opt) => opt.value === String(previousValue))) {
    select.value = String(previousValue)
    if (refs.adminOrgUserIdInput) {
      refs.adminOrgUserIdInput.value = String(previousValue)
    }
  }
}

function setAdminOrgStatus(message = "", ok = false) {
  if (!refs.adminOrgStatus) {
    return
  }
  refs.adminOrgStatus.textContent = message
  refs.adminOrgStatus.classList.toggle("is-ok", Boolean(message && ok))
}

function selectAdminUserForOrg(userId) {
  const normalizedId = String(Number(userId || 0) || "")
  if (!normalizedId) {
    return
  }
  if (refs.adminOrgUserSelect) {
    refs.adminOrgUserSelect.value = normalizedId
  }
  if (refs.adminOrgUserIdInput) {
    refs.adminOrgUserIdInput.value = normalizedId
  }
  const targetUser = (state.adminUsersCache || []).find((user) => String(user.id) === normalizedId)
  if (targetUser && refs.adminOrgUnitSelect) {
    const candidateUnit = `${targetUser.company || ""}\n${targetUser.department || ""}`
    if (Array.from(refs.adminOrgUnitSelect.options).some((opt) => opt.value === candidateUnit)) {
      refs.adminOrgUnitSelect.value = candidateUnit
    }
    refs.adminOrgUnitSelect.focus()
  }
  if (targetUser) {
    setAdminOrgStatus(`已选中成员 ${targetUser.username}，请选择目标组织后点“调整组织”。`, true)
  }
}

function updateAdminPendingBadges(resetCount = 0) {
  const count = Math.max(0, Number(resetCount) || 0)
  ;[refs.adminPendingBadge, refs.adminMenuBadge, refs.adminTabResetBadge].forEach((badge) => {
    if (!badge) {
      return
    }
    badge.textContent = String(count)
    badge.classList.toggle("hidden", count === 0)
  })
  if (refs.adminQuickSummary) {
    refs.adminQuickSummary.textContent = count > 0
      ? `有 ${count} 条密码找回申请待审批，点击打开独立控制台处理。`
      : "用户组织、密码审批、满意度看板与模型路由已整合至独立控制台。"
  }
}

function renderSimpleInlineTextPreview() {
  if (!refs.simpleTextPreviewCard || !refs.simpleTextPreviewList) {
    return
  }
  const recipe = simpleSceneRecipe()
  if (!recipe || state.simpleDraft.view !== "form") {
    refs.simpleTextPreviewCard.classList.add("hidden")
    refs.simpleTextPreviewList.replaceChildren()
    return
  }
  const items = extractSimpleVisibleTextItems(recipe, state.simpleDraft.values)
  refs.simpleTextPreviewList.replaceChildren()
  if (!items.length) {
    refs.simpleTextPreviewCard.classList.add("hidden")
    return
  }
  items.forEach((item) => {
    const chip = document.createElement("span")
    chip.className = "simple-text-chip"
    const label = document.createElement("small")
    label.textContent = `${item.label}：`
    const text = document.createElement("strong")
    text.textContent = item.text
    chip.append(label, text)
    refs.simpleTextPreviewList.append(chip)
  })
  refs.simpleTextPreviewCard.classList.remove("hidden")
}

function getEditSizeStrategy() {
  const checked = refs.editSizeStrategyInputs?.find((input) => input.checked)?.value
  return checked === "preset" ? "preset" : "source"
}

function updateEditSizeStrategyBadge() {
  if (!refs.editTargetSizeBadge) {
    return
  }
  const strategy = getEditSizeStrategy()
  if (strategy === "source") {
    const resolved = state.editImage ? simpleEditSourceSize(state.editImage) : "auto"
    refs.editTargetSizeBadge.textContent = resolved === "auto"
      ? "自适应原图比例"
      : `原图比例 ${resolved}`
    return
  }
  const presetValue = getSizeSnapshotValue()
  refs.editTargetSizeBadge.textContent = presetValue === "auto"
    ? "海报面板 Auto"
    : `面板预设 ${presetValue}`
}

function syncEditSizeFromStrategy({ leavingEditMode = false } = {}) {
  state.editSizeStrategy = getEditSizeStrategy()
  if (leavingEditMode) {
    if (state.savedPosterSizeBeforeEdit) {
      const restored = state.savedPosterSizeBeforeEdit
      state.savedPosterSizeBeforeEdit = ""
      setGenerateSize(restored)
    }
    updateEditSizeStrategyBadge()
    return
  }
  if (state.activeMode === "edit" && state.editSizeStrategy === "source" && state.editImage) {
    if (!state.savedPosterSizeBeforeEdit) {
      const currentSnap = getSizeSnapshotValue()
      if (currentSnap === "auto" || /^\d+x\d+$/.test(currentSnap)) {
        state.savedPosterSizeBeforeEdit = currentSnap
      }
    }
    setGenerateSize(simpleEditSourceSize(state.editImage))
  } else if (state.editSizeStrategy === "preset" && state.savedPosterSizeBeforeEdit) {
    const restored = state.savedPosterSizeBeforeEdit
    state.savedPosterSizeBeforeEdit = ""
    setGenerateSize(restored)
  }
  updateEditSizeStrategyBadge()
}

function applyReviewPanelTone(panel, status, text) {
  if (!panel) {
    return
  }
  const tone = classifyReviewPanelTone(status, text)
  panel.classList.toggle("is-pending", tone === "pending")
  panel.classList.toggle("is-pass", tone === "pass")
  panel.classList.toggle("is-warn", tone === "warn")
}

const state = {
  activeMode: "generate",
  generateIntent: "fresh",
  serverConfig: null,
  currentUser: null,
  userContextEpoch: 0,
  preferenceSyncTail: Promise.resolve(),
  preferenceSyncController: null,
  authMode: "login",
  passwordResetToken: "",
  appReady: false,
  lastReadyUserId: null,
  editImage: null,
  editMaskImage: null,
  generateReferenceImage: null,
  styleReferenceImage: null,
  materialReferenceImage: null,
  displayedSourceImage: null,
  history: [],
  lastResultPrompt: "",
  lastResultImage: null,
  lastResultModel: "",
  lastResultMode: null,
  currentComparisonSource: null,
  resultPreview: null,
  resultGenerationSeq: 0,
  resultCandidates: [],
  selectedCandidateIndex: 0,
  candidateReviewStates: {},
  lastReviewPayload: null,
  progressTimer: null,
  progressStartedAt: 0,
  progressPhase: "idle",
  progressLabel: "",
  progressExpectedCount: 1,
  progressEstimatedSecondsPerImage: 210,
  activeRequestController: null,
  activeRequestCancelled: false,
  pendingResultSnapshot: null,
  preview: {
    mode: "single",
    target: "result",
  },
  previewZoom: {
    scale: 1,
    x: 0,
    y: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    startX: 0,
    startY: 0,
  },
  copyrightRisk: {
    status: "等待检查",
    text: "生成完成后自动检查。",
    hidden: true,
  },
  copyrightRiskRequestSeq: 0,
  textFidelity: {
    status: "等待检查",
    text: "生成完成后自动检查用户文案。",
    hidden: true,
  },
  textFidelityRequestSeq: 0,
  rawResponsePreview: null,
  debugLines: [],
  persistTimer: null,
  toastTimer: null,
  toastHideTimer: null,
  persistenceReady: false,
  isBusy: false,
  companyLogoCanvas: null,
  officialLogoCanvases: null,
  lastFeedbackPayload: null,
  lastFeedbackRating: null,
  lastRegenerationRequest: null,
  shareRecipients: [],
  shareSelectedRecipientIds: new Set(),
  sharedResults: [],
  galleryItems: [],
  gallerySearch: "",
  galleryFavoriteOnly: false,
  gallerySearchTimer: null,
  generatedImageDetailRequestSeq: 0,
  generationJobs: [],
  generationJobsRequestSeq: 0,
  generationJobsNextBeforeId: null,
  generationJobsLoading: false,
  currentGalleryMeta: {
    generatedImageId: null,
    isFavorite: false,
    tags: [],
  },
  userPreferences: null,
  teamChatMembers: [],
  teamChatHumanMembers: [],
  teamChatBot: null,
  teamChatRecentDms: [],
  teamChatMessages: [],
  teamChatRoom: {
    type: "team",
    recipientUserId: null,
    title: "部门群",
    meta: "部门群",
  },
  teamChatGroup: {
    company: "6renyou",
    department: "PD & OPS",
    roomKey: "",
    title: "PD & OPS",
    subtitle: "6renyou · 部门群",
    memberCount: 0,
  },
  teamChatGroupContextExpanded: false,
  teamChatLastMessageId: 0,
  teamChatMessageRequestSeq: 0,
  teamChatLocalMessageSeq: 0,
  teamChatUnreadTotal: 0,
  teamChatPollTimer: null,
  teamChatFastPollRemaining: 0,
  teamChatUnreadTimer: null,
  teamChatQuotedMessage: null,
  teamChatOpenMenuId: null,
  teamChatSending: false,
  suppressSettingsPersist: false,
  feedbackSubmitting: false,
  rerunInProgress: false,
  rerunExecutionSnapshot: null,
  checkedCandidateIndex: null,
  promptConfirmCancel: null,
  adminUsersCache: [],
  adminActiveTab: "users",
  activeRailTab: "gallery",
  editSizeStrategy: "source",
  savedPosterSizeBeforeEdit: "",
  adminOrgUnits: [],
  orgUnits: [],
  promptMode: "free",
  promptRecipes: [],
  selectedRecipeId: "",
  uiMode: "professional",
  workspaceUiMode: "",
  simpleDraft: {
    scenarioId: "",
    view: "picker",
    values: {},
  },
  simpleGlobalTpl: {
    category: "all",
    search: "",
    activeId: "",
    slotsCleared: false,
    values: {},
    lowerLayout: "",
    lightingMood: "template-default",
    fontStyle: "",
  },
  simpleTplReferenceImage: null,
  proGlobalTpl: {
    drawerOpen: false,
    category: "all",
    search: "",
    activeId: "",
    dirtyManualPrompt: false,
    lastCompiledPrompt: "",
    values: {},
    lowerLayout: "",
    lightingMood: "template-default",
    fontStyle: "",
  },
  latestFileReadEpoch: 0,
  latestFileReadSequences: {},
  latestFileReadBusyChannels: new Set(),
  simpleChecklist: {
    steps: [],
    dismissed: false,
    completed: false,
  },
  simpleChecklistCompletionTimer: null,
  userGeneratedImageCount: null,
  simpleFirstRunEligible: null,
  itineraryCustomHubs: null,
  itineraryPreviewHubs: [],
  promo: createDefaultPromoState(),
  promoSourceTab: "ai",
  promoBackgroundAsset: null,
  promoLogoImages: {},
  promoBoxes: {},
  promoDrag: null,
  promoSnapGuides: [],
  promoEstimateTimer: null,
  promoPreflightTimer: null,
  promoCharSel: { indices: new Set(), painted: false, source: "tiles" },
  promoHistory: createComposerHistoryStack(30),
  promoBgHistory: [],
  promoExtraBgAssets: [null, null],
  promoStickerAsset: null,
  cover: createDefaultCoverState(),
  coverSourceTab: "ai",
  coverBackgroundAsset: null,
  coverBoxes: {},
  coverDrag: null,
  coverSnapGuides: [],
  coverEstimateTimer: null,
  coverPreflightTimer: null,
  coverHudTimer: null,
  coverCharSel: { indices: new Set(), painted: false, source: "tiles" },
  coverHistory: createComposerHistoryStack(30),
  coverBgHistory: [],
  coverExtraBgAssets: [null, null],
  coverStickerAsset: null,
  suppressComposerHistoryRecord: false,
  lastComposerCoalesceKey: "",
  activeGalleryItemRecord: null,
  galleryPickerTarget: null,
  inpaintBrush: {
    open: false,
    origin: "edit",
    sourceAsset: null,
    strokes: [],
    currentStroke: null,
    brushSize: 42,
  },
  activeCharTileSweep: null,
}

const refs = {
  authOverlay: document.querySelector("#authOverlay"),
  authForm: document.querySelector("#authForm"),
  authTitle: document.querySelector("#authTitle"),
  authSubtitle: document.querySelector("#authSubtitle"),
  authUsernameInput: document.querySelector("#authUsernameInput"),
  authPasswordInput: document.querySelector("#authPasswordInput"),
  authOrgFields: document.querySelector("#authOrgFields"),
  authCompanyInput: document.querySelector("#authCompanyInput"),
  authDepartmentInput: document.querySelector("#authDepartmentInput"),
  authError: document.querySelector("#authError"),
  loginAuthButton: document.querySelector("#loginAuthButton"),
  registerAuthButton: document.querySelector("#registerAuthButton"),
  forgotPasswordButton: document.querySelector("#forgotPasswordButton"),
  passwordResetRequestForm: document.querySelector("#passwordResetRequestForm"),
  passwordResetUsernameInput: document.querySelector("#passwordResetUsernameInput"),
  passwordResetRequestStatus: document.querySelector("#passwordResetRequestStatus"),
  submitPasswordResetRequestButton: document.querySelector("#submitPasswordResetRequestButton"),
  cancelPasswordResetRequestButton: document.querySelector("#cancelPasswordResetRequestButton"),
  passwordResetConfirmForm: document.querySelector("#passwordResetConfirmForm"),
  passwordResetNewPasswordInput: document.querySelector("#passwordResetNewPasswordInput"),
  passwordResetConfirmPasswordInput: document.querySelector("#passwordResetConfirmPasswordInput"),
  passwordResetConfirmStatus: document.querySelector("#passwordResetConfirmStatus"),
  submitPasswordResetConfirmButton: document.querySelector("#submitPasswordResetConfirmButton"),
  cancelPasswordResetConfirmButton: document.querySelector("#cancelPasswordResetConfirmButton"),
  bugReportButton: document.querySelector("#bugReportButton"),
  changePasswordButton: document.querySelector("#changePasswordButton"),
  teamChatButton: document.querySelector("#teamChatButton"),
  teamChatUnreadBadge: document.querySelector("#teamChatUnreadBadge"),
  logoutButton: document.querySelector("#logoutButton"),
  accountMenuWrap: document.querySelector("#accountMenuWrap"),
  accountMenuTrigger: document.querySelector("#accountMenuTrigger"),
  accountDropdownMenu: document.querySelector("#accountDropdownMenu"),
  openAdminConsoleButton: document.querySelector("#openAdminConsoleButton"),
  adminPendingBadge: document.querySelector("#adminPendingBadge"),
  adminMenuBadge: document.querySelector("#adminMenuBadge"),
  openProfileButton: document.querySelector("#openProfileButton"),
  currentUsername: document.querySelector("#currentUsername"),
  userAvatar: document.querySelector("#userAvatar"),
  userImageStats: document.querySelector("#userImageStats"),
  userUsageSummary: document.querySelector("#userUsageSummary"),
  adminQuickEntryCard: document.querySelector("#adminQuickEntryCard"),
  openAdminQuickButton: document.querySelector("#openAdminQuickButton"),
  adminQuickSummary: document.querySelector("#adminQuickSummary"),
  adminConsoleModal: document.querySelector("#adminConsoleModal"),
  adminConsoleBackdrop: document.querySelector("#adminConsoleBackdrop"),
  closeAdminConsoleButton: document.querySelector("#closeAdminConsoleButton"),
  adminConsoleTabButtons: Array.from(document.querySelectorAll("[data-admin-tab]")),
  adminTabPanes: Array.from(document.querySelectorAll("[data-admin-pane]")),
  adminTabResetBadge: document.querySelector("#adminTabResetBadge"),
  adminModelsMount: document.querySelector("#adminModelsMount"),
  adminUserSearchInput: document.querySelector("#adminUserSearchInput"),
  adminOrgUserSelect: document.querySelector("#adminOrgUserSelect"),
  connectionSettingsAnchor: document.querySelector("#connectionSettingsAnchor"),
  adminPanel: document.querySelector("#adminPanel"),
  adminPasswordResetPanel: document.querySelector("#adminPasswordResetPanel"),
  passwordResetRequestsList: document.querySelector("#passwordResetRequestsList"),
  refreshPasswordResetRequestsButton: document.querySelector("#refreshPasswordResetRequestsButton"),
  adminCreateUserForm: document.querySelector("#adminCreateUserForm"),
  adminNewUsernameInput: document.querySelector("#adminNewUsernameInput"),
  adminNewPasswordInput: document.querySelector("#adminNewPasswordInput"),
  adminNewRoleSelect: document.querySelector("#adminNewRoleSelect"),
  adminCreateUserButton: document.querySelector("#adminCreateUserButton"),
  adminUserError: document.querySelector("#adminUserError"),
  adminUsersList: document.querySelector("#adminUsersList"),
  refreshAdminUsersButton: document.querySelector("#refreshAdminUsersButton"),
  adminOrgPanel: document.querySelector("#adminOrgPanel"),
  adminOrgCreateForm: document.querySelector("#adminOrgCreateForm"),
  adminOrgCompanyInput: document.querySelector("#adminOrgCompanyInput"),
  adminOrgDepartmentInput: document.querySelector("#adminOrgDepartmentInput"),
  adminUserOrgForm: document.querySelector("#adminUserOrgForm"),
  adminOrgUserIdInput: document.querySelector("#adminOrgUserIdInput"),
  adminOrgUnitSelect: document.querySelector("#adminOrgUnitSelect"),
  adminOrgReasonInput: document.querySelector("#adminOrgReasonInput"),
  adminGroupAnnouncementForm: document.querySelector("#adminGroupAnnouncementForm"),
  adminAnnouncementOrgSelect: document.querySelector("#adminAnnouncementOrgSelect"),
  adminAnnouncementContentInput: document.querySelector("#adminAnnouncementContentInput"),
  adminOrgStatus: document.querySelector("#adminOrgStatus"),
  adminOrgStatsList: document.querySelector("#adminOrgStatsList"),
  adminOrgUnitsList: document.querySelector("#adminOrgUnitsList"),
  adminOrgAuditList: document.querySelector("#adminOrgAuditList"),
  refreshAdminOrgButton: document.querySelector("#refreshAdminOrgButton"),
  adminFeedbackSummary: document.querySelector("#adminFeedbackSummary"),
  adminBugReportsPanel: document.querySelector("#adminBugReportsPanel"),
  refreshFeedbackSummaryButton: document.querySelector("#refreshFeedbackSummaryButton"),
  refreshBugReportsButton: document.querySelector("#refreshBugReportsButton"),
  feedbackGoodCount: document.querySelector("#feedbackGoodCount"),
  feedbackOkCount: document.querySelector("#feedbackOkCount"),
  feedbackBadCount: document.querySelector("#feedbackBadCount"),
  feedbackSummaryRate: document.querySelector("#feedbackSummaryRate"),
  feedbackRecentList: document.querySelector("#feedbackRecentList"),
  bugReportsList: document.querySelector("#bugReportsList"),
  apiKeyInput: document.querySelector("#apiKeyInput"),
  generateUrlInput: document.querySelector("#generateUrlInput"),
  editUrlInput: document.querySelector("#editUrlInput"),
  responsesUrlInput: document.querySelector("#responsesUrlInput"),
  responsesModelInput: document.querySelector("#responsesModelInput"),
  responsesReasoningEffortSelect: document.querySelector("#responsesReasoningEffortSelect"),
  imageTransportInputs: Array.from(document.querySelectorAll('input[name="imageTransport"]')),
  imageTransportHint: document.querySelector("#imageTransportHint"),
  connectionSettings: document.querySelector("#connectionSettings"),
  connectionSettingsLink: document.querySelector("#connectionSettingsLink"),
  settingsHint: document.querySelector("#settingsHint"),
  saveSettingsButton: document.querySelector("#saveSettingsButton"),
  clearHistoryButton: document.querySelector("#clearHistoryButton"),
  newTaskButton: document.querySelector("#newTaskButton"),
  navModeButtons: Array.from(document.querySelectorAll(".nav-link[data-mode]")),
  railAssetTabs: document.querySelector("#railAssetTabs"),
  railTabButtons: Array.from(document.querySelectorAll("[data-rail-tab]")),
  railSharedBadge: document.querySelector("#railSharedBadge"),
  historyList: document.querySelector("#historyList"),
  historyEmpty: document.querySelector("#historyEmpty"),
  sharedResultsList: document.querySelector("#sharedResultsList"),
  sharedResultsEmpty: document.querySelector("#sharedResultsEmpty"),
  refreshSharedResultsButton: document.querySelector("#refreshSharedResultsButton"),
  railToggleButtons: Array.from(document.querySelectorAll("[data-rail-toggle]")),
  teamInspirationFeedButton: document.querySelector("#teamInspirationFeedButton"),
  teamInspirationFeed: document.querySelector("#teamInspirationFeed"),
  galleryList: document.querySelector("#galleryList"),
  galleryEmpty: document.querySelector("#galleryEmpty"),
  refreshGalleryButton: document.querySelector("#refreshGalleryButton"),
  refreshJobsButton: document.querySelector("#refreshJobsButton"),
  loadMoreJobsButton: document.querySelector("#loadMoreJobsButton"),
  jobCenterList: document.querySelector("#jobCenterList"),
  jobCenterEmpty: document.querySelector("#jobCenterEmpty"),
  gallerySearchInput: document.querySelector("#gallerySearchInput"),
  galleryFavoriteOnlyInput: document.querySelector("#galleryFavoriteOnlyInput"),
  clearGalleryFiltersButton: document.querySelector("#clearGalleryFiltersButton"),
  requestStatus: document.querySelector("#requestStatus"),
  requestBadge: document.querySelector("#requestBadge"),
  uiModeToggleButton: document.querySelector("#uiModeToggleButton"),
  uiModeToggleLabel: document.querySelector("#uiModeToggleLabel"),
  simpleModePanel: document.querySelector("#simpleModePanel"),
  simpleScenarioPicker: document.querySelector("#simpleScenarioPicker"),
  simpleScenarioGrid: document.querySelector("#simpleScenarioGrid"),
  simpleScenarioForm: document.querySelector("#simpleScenarioForm"),
  simpleScenarioTitle: document.querySelector("#simpleScenarioTitle"),
  simpleScenarioSubtitle: document.querySelector("#simpleScenarioSubtitle"),
  simpleScenarioFields: document.querySelector("#simpleScenarioFields"),
  simpleTextPreviewCard: document.querySelector("#simpleTextPreviewCard"),
  simpleTextPreviewList: document.querySelector("#simpleTextPreviewList"),
  simpleEditImageInput: document.querySelector("#simpleEditImageInput"),
  simpleBackButton: document.querySelector("#simpleBackButton"),
  simpleGenerateButton: document.querySelector("#simpleGenerateButton"),
  simpleTimingEstimate: document.querySelector("#simpleTimingEstimate"),
  simpleFormAlert: document.querySelector("#simpleFormAlert"),
  simpleFormAlertText: document.querySelector("#simpleFormAlertText"),
  simpleWorkflowSteps: Array.from(document.querySelectorAll("[data-simple-workflow-step]")),
  simpleFirstRunChecklist: document.querySelector("#simpleFirstRunChecklist"),
  simpleChecklistCloseButton: document.querySelector("#simpleChecklistCloseButton"),
  simpleChecklistSteps: Array.from(document.querySelectorAll("[data-simple-checklist-step]")),
  simpleSharedResultsSection: document.querySelector("#simpleSharedResultsSection"),
  simpleSharedResultsList: document.querySelector("#simpleSharedResultsList"),
  simpleSharedResultsEmpty: document.querySelector("#simpleSharedResultsEmpty"),
  simpleRefreshSharedResultsButton: document.querySelector("#simpleRefreshSharedResultsButton"),
  simpleGallerySection: document.querySelector("#simpleGallerySection"),
  simpleGalleryRefreshButton: document.querySelector("#simpleGalleryRefreshButton"),
  simpleGalleryList: document.querySelector("#simpleGalleryList"),
  simpleGalleryEmpty: document.querySelector("#simpleGalleryEmpty"),
  generateTab: document.querySelector("#generateTab"),
  coverTab: document.querySelector("#coverTab"),
  promoTab: document.querySelector("#promoTab"),
  editTab: document.querySelector("#editTab"),
  itineraryTab: document.querySelector("#itineraryTab"),
  generatePanel: document.querySelector("#generatePanel"),
  coverPanel: document.querySelector("#coverPanel"),
  coverStagePanel: document.querySelector("#coverStagePanel"),
  coverEditorCanvas: document.querySelector("#coverEditorCanvas"),
  coverPresetEditorialBtn: document.querySelector("#coverPresetEditorialBtn"),
  coverPresetShowcaseBtn: document.querySelector("#coverPresetShowcaseBtn"),
  coverSourceAiTab: document.querySelector("#coverSourceAiTab"),
  coverSourceUploadTab: document.querySelector("#coverSourceUploadTab"),
  coverSourceAiPane: document.querySelector("#coverSourceAiPane"),
  coverSourceUploadPane: document.querySelector("#coverSourceUploadPane"),
  coverBgPromptInput: document.querySelector("#coverBgPromptInput"),
  coverChipButtons: Array.from(document.querySelectorAll("[data-cover-chip]")),
  coverCompositionSelect: document.querySelector("#coverCompositionSelect"),
  coverGenerateBgButton: document.querySelector("#coverGenerateBgButton"),
  coverCancelBgButton: document.querySelector("#coverCancelBgButton"),
  coverUploadDropzone: document.querySelector("#coverUploadDropzone"),
  coverUploadInput: document.querySelector("#coverUploadInput"),
  coverUploadTitle: document.querySelector("#coverUploadTitle"),
  coverUploadMeta: document.querySelector("#coverUploadMeta"),
  coverBgZoomInput: document.querySelector("#coverBgZoomInput"),
  coverBgZoomValue: document.querySelector("#coverBgZoomValue"),
  coverToneResetBtn: document.querySelector("#coverToneResetBtn"),
  coverTonePresetBtns: Array.from(document.querySelectorAll("[data-cover-tone-preset]")),
  coverBrightnessRange: document.querySelector("#coverBrightnessRange"),
  coverBrightnessVal: document.querySelector("#coverBrightnessVal"),
  coverContrastRange: document.querySelector("#coverContrastRange"),
  coverContrastVal: document.querySelector("#coverContrastVal"),
  coverSaturationRange: document.querySelector("#coverSaturationRange"),
  coverSaturationVal: document.querySelector("#coverSaturationVal"),
  coverScrimSelect: document.querySelector("#coverScrimSelect"),
  coverMaskToneSelect: document.querySelector("#coverMaskToneSelect"),
  coverMaskCustomColorInput: document.querySelector("#coverMaskCustomColorInput"),
  coverMaskPrimaryLabel: document.querySelector("#coverMaskPrimaryLabel"),
  coverMaskStrengthRange: document.querySelector("#coverMaskStrengthRange"),
  coverMaskStrengthVal: document.querySelector("#coverMaskStrengthVal"),
  coverMaskSecondaryWrap: document.querySelector("#coverMaskSecondaryWrap"),
  coverMaskSecondaryRange: document.querySelector("#coverMaskSecondaryRange"),
  coverMaskSecondaryVal: document.querySelector("#coverMaskSecondaryVal"),
  coverMaskReachRange: document.querySelector("#coverMaskReachRange"),
  coverMaskReachVal: document.querySelector("#coverMaskReachVal"),
  coverVignetteRange: document.querySelector("#coverVignetteRange"),
  coverVignetteVal: document.querySelector("#coverVignetteVal"),
  coverProductIdInput: document.querySelector("#coverProductIdInput"),
  coverLogoVariantSelect: document.querySelector("#coverLogoVariantSelect"),
  coverLogoPosSelect: document.querySelector("#coverLogoPosSelect"),
  coverEyebrowEnabled: document.querySelector("#coverEyebrowEnabled"),
  coverEyebrowInput: document.querySelector("#coverEyebrowInput"),
  coverSmartColorBtn: document.querySelector("#coverSmartColorBtn"),
  simpleOpenCoverCard: document.querySelector("#simpleOpenCoverCard"),
  simpleOpenPromoCard: document.querySelector("#simpleOpenPromoCard"),
  openEditBrushModalBtn: document.querySelector("#openEditBrushModalBtn"),
  coverQuickSyncToPromoBtn: document.querySelector("#coverQuickSyncToPromoBtn"),
  coverSmartPasteDetails: document.querySelector("#coverSmartPasteDetails"),
  coverSmartPasteInput: document.querySelector("#coverSmartPasteInput"),
  coverSmartPasteApplyBtn: document.querySelector("#coverSmartPasteApplyBtn"),
  coverSmartPasteSampleBtn: document.querySelector("#coverSmartPasteSampleBtn"),
  coverPickGalleryBgBtn: document.querySelector("#coverPickGalleryBgBtn"),
  coverOpenBrushCleanBtn: document.querySelector("#coverOpenBrushCleanBtn"),
  coverBgHistoryStrip: document.querySelector("#coverBgHistoryStrip"),
  coverCollageLayoutBtns: Array.from(document.querySelectorAll("[data-cover-collage]")),
  coverCollageSlotsBox: document.querySelector("#coverCollageSlotsBox"),
  coverCollageSlot3Card: document.querySelector("#coverCollageSlot3Card"),
  coverCollageSlot2Input: document.querySelector("#coverCollageSlot2Input"),
  coverCollageSlot2UploadBtn: document.querySelector("#coverCollageSlot2UploadBtn"),
  coverCollageSlot2GalleryBtn: document.querySelector("#coverCollageSlot2GalleryBtn"),
  coverCollageSlot2ClearBtn: document.querySelector("#coverCollageSlot2ClearBtn"),
  coverCollageSlot3Input: document.querySelector("#coverCollageSlot3Input"),
  coverCollageSlot3UploadBtn: document.querySelector("#coverCollageSlot3UploadBtn"),
  coverCollageSlot3GalleryBtn: document.querySelector("#coverCollageSlot3GalleryBtn"),
  coverCollageSlot3ClearBtn: document.querySelector("#coverCollageSlot3ClearBtn"),
  coverTitleInput: document.querySelector("#coverTitleInput"),
  coverTitleCharBox: document.querySelector("#coverTitleCharBox"),
  coverTitleCharHint: document.querySelector("#coverTitleCharHint"),
  coverTitleCharDefaultBtn: document.querySelector("#coverTitleCharDefaultBtn"),
  coverTitleCharClearSelBtn: document.querySelector("#coverTitleCharClearSelBtn"),
  coverTitleCharResetAllBtn: document.querySelector("#coverTitleCharResetAllBtn"),
  coverTitleCharStrip: document.querySelector("#coverTitleCharStrip"),
  coverTitleCharRichRow: document.querySelector("#coverTitleCharRichRow"),
  coverCharScaleBtns: Array.from(document.querySelectorAll("[data-cover-char-scale]")),
  coverCharDecoBtns: Array.from(document.querySelectorAll("[data-cover-char-deco]")),
  coverTitleColorScopeBtn: document.querySelector("#coverTitleColorScopeBtn"),
  coverTitleSwatchBar: document.querySelector("#coverTitleSwatchBar"),
  coverTitleColorPicker: document.querySelector("#coverTitleColorPicker"),
  coverTitleColorHex: document.querySelector("#coverTitleColorHex"),
  coverTitleSizeRange: document.querySelector("#coverTitleSizeRange"),
  coverTitleSizeNumber: document.querySelector("#coverTitleSizeNumber"),
  coverTitleFontSelect: document.querySelector("#coverTitleFontSelect"),
  coverTitleAlignSelect: document.querySelector("#coverTitleAlignSelect"),
  coverTitleEffectSelect: document.querySelector("#coverTitleEffectSelect"),
  coverTitleSpacingSelect: document.querySelector("#coverTitleSpacingSelect"),
  coverAddSubtitleButton: document.querySelector("#coverAddSubtitleButton"),
  coverDualPillEnabled: document.querySelector("#coverDualPillEnabled"),
  coverDualPillFields: document.querySelector("#coverDualPillFields"),
  coverDualPillLeftInput: document.querySelector("#coverDualPillLeftInput"),
  coverDualPillRightInput: document.querySelector("#coverDualPillRightInput"),
  coverDualPillThemeSelect: document.querySelector("#coverDualPillThemeSelect"),
  coverDualPillSizeNumber: document.querySelector("#coverDualPillSizeNumber"),
  coverSubtitlesList: document.querySelector("#coverSubtitlesList"),
  coverSubtitleSwatchBar: document.querySelector("#coverSubtitleSwatchBar"),
  coverSubtitleColorPicker: document.querySelector("#coverSubtitleColorPicker"),
  coverSubtitleColorHex: document.querySelector("#coverSubtitleColorHex"),
  coverSubtitleFontSelect: document.querySelector("#coverSubtitleFontSelect"),
  coverSubtitleGapNumber: document.querySelector("#coverSubtitleGapNumber"),
  coverPriceEnabled: document.querySelector("#coverPriceEnabled"),
  coverPriceFields: document.querySelector("#coverPriceFields"),
  coverPriceAmountInput: document.querySelector("#coverPriceAmountInput"),
  coverPriceUnitInput: document.querySelector("#coverPriceUnitInput"),
  coverPriceSuffixInput: document.querySelector("#coverPriceSuffixInput"),
  coverPriceSizeNumber: document.querySelector("#coverPriceSizeNumber"),
  coverPriceTopTagInput: document.querySelector("#coverPriceTopTagInput"),
  coverPriceBottomTagInput: document.querySelector("#coverPriceBottomTagInput"),
  coverPriceColorPicker: document.querySelector("#coverPriceColorPicker"),
  coverHighlightStyleSelect: document.querySelector("#coverHighlightStyleSelect"),
  coverHighlightDividerPane: document.querySelector("#coverHighlightDividerPane"),
  coverHighlightCardsPane: document.querySelector("#coverHighlightCardsPane"),
  coverBadgeEnabled: document.querySelector("#coverBadgeEnabled"),
  coverBadgeTextInput: document.querySelector("#coverBadgeTextInput"),
  coverHighlightSizeNumber: document.querySelector("#coverHighlightSizeNumber"),
  coverAddHighlightItemBtn: document.querySelector("#coverAddHighlightItemBtn"),
  coverHighlightItemsList: document.querySelector("#coverHighlightItemsList"),
  coverHighlightSwatchBar: document.querySelector("#coverHighlightSwatchBar"),
  coverHighlightColorPicker: document.querySelector("#coverHighlightColorPicker"),
  coverHighlightColorHex: document.querySelector("#coverHighlightColorHex"),
  coverAddHighlightCardBtn: document.querySelector("#coverAddHighlightCardBtn"),
  coverHighlightCardsList: document.querySelector("#coverHighlightCardsList"),
  coverMarketingBadgeSelect: document.querySelector("#coverMarketingBadgeSelect"),
  coverMarketingBadgeFields: document.querySelector("#coverMarketingBadgeFields"),
  coverMarketingBadgePosSelect: document.querySelector("#coverMarketingBadgePosSelect"),
  coverMarketingBadgeTextInput: document.querySelector("#coverMarketingBadgeTextInput"),
  coverMarketingBadgeSizeField: document.querySelector("#coverMarketingBadgeSizeField"),
  coverMarketingBadgeSizeRange: document.querySelector("#coverMarketingBadgeSizeRange"),
  coverMarketingBadgeSizeNumber: document.querySelector("#coverMarketingBadgeSizeNumber"),
  coverStickerEnabled: document.querySelector("#coverStickerEnabled"),
  coverStickerInput: document.querySelector("#coverStickerInput"),
  coverStickerUploadBtn: document.querySelector("#coverStickerUploadBtn"),
  coverStickerFields: document.querySelector("#coverStickerFields"),
  coverStickerSizeRange: document.querySelector("#coverStickerSizeRange"),
  coverStickerSizeVal: document.querySelector("#coverStickerSizeVal"),
  coverStickerQrFrameCheck: document.querySelector("#coverStickerQrFrameCheck"),
  coverStickerCaptionInput: document.querySelector("#coverStickerCaptionInput"),
  coverShowGuidesCheckbox: document.querySelector("#coverShowGuidesCheckbox"),
  coverLinkGroupCheckbox: document.querySelector("#coverLinkGroupCheckbox"),
  coverStageZoomRange: document.querySelector("#coverStageZoomRange"),
  coverZoomOutButton: document.querySelector("#coverZoomOutButton"),
  coverZoomInButton: document.querySelector("#coverZoomInButton"),
  coverZoomResetButton: document.querySelector("#coverZoomResetButton"),
  coverUndoBtn: document.querySelector("#coverUndoBtn"),
  coverRedoBtn: document.querySelector("#coverRedoBtn"),
  coverPreflightBanner: document.querySelector("#coverPreflightBanner"),
  coverCenterAlignButton: document.querySelector("#coverCenterAlignButton"),
  coverCanvasZoomHud: document.querySelector("#coverCanvasZoomHud"),
  coverJpgSizeBadge: document.querySelector("#coverJpgSizeBadge"),
  coverDownloadJpgButton: document.querySelector("#coverDownloadJpgButton"),
  coverDownloadPngButton: document.querySelector("#coverDownloadPngButton"),
  coverExportSquareBtn: document.querySelector("#coverExportSquareBtn"),
  coverExportStoryBtn: document.querySelector("#coverExportStoryBtn"),
  coverSaveGalleryButton: document.querySelector("#coverSaveGalleryButton"),
  coverResetDefaultButton: document.querySelector("#coverResetDefaultButton"),
  promoPanel: document.querySelector("#promoPanel"),
  promoStagePanel: document.querySelector("#promoStagePanel"),
  promoEditorCanvas: document.querySelector("#promoEditorCanvas"),
  promoSourceAiTab: document.querySelector("#promoSourceAiTab"),
  promoSourceUploadTab: document.querySelector("#promoSourceUploadTab"),
  promoSourceAiPane: document.querySelector("#promoSourceAiPane"),
  promoSourceUploadPane: document.querySelector("#promoSourceUploadPane"),
  promoBgPromptInput: document.querySelector("#promoBgPromptInput"),
  promoChipButtons: Array.from(document.querySelectorAll("[data-promo-chip]")),
  promoCompositionSelect: document.querySelector("#promoCompositionSelect"),
  promoGenerateBgButton: document.querySelector("#promoGenerateBgButton"),
  promoCancelBgButton: document.querySelector("#promoCancelBgButton"),
  promoUploadDropzone: document.querySelector("#promoUploadDropzone"),
  promoUploadInput: document.querySelector("#promoUploadInput"),
  promoUploadTitle: document.querySelector("#promoUploadTitle"),
  promoUploadMeta: document.querySelector("#promoUploadMeta"),
  promoBgZoomInput: document.querySelector("#promoBgZoomInput"),
  promoBgZoomValue: document.querySelector("#promoBgZoomValue"),
  promoToneResetBtn: document.querySelector("#promoToneResetBtn"),
  promoTonePresetBtns: Array.from(document.querySelectorAll("[data-promo-tone-preset]")),
  promoBrightnessRange: document.querySelector("#promoBrightnessRange"),
  promoBrightnessVal: document.querySelector("#promoBrightnessVal"),
  promoContrastRange: document.querySelector("#promoContrastRange"),
  promoContrastVal: document.querySelector("#promoContrastVal"),
  promoSaturationRange: document.querySelector("#promoSaturationRange"),
  promoSaturationVal: document.querySelector("#promoSaturationVal"),
  promoScrimSelect: document.querySelector("#promoScrimSelect"),
  promoMaskToneSelect: document.querySelector("#promoMaskToneSelect"),
  promoMaskCustomColorInput: document.querySelector("#promoMaskCustomColorInput"),
  promoMaskPrimaryLabel: document.querySelector("#promoMaskPrimaryLabel"),
  promoMaskStrengthRange: document.querySelector("#promoMaskStrengthRange"),
  promoMaskStrengthVal: document.querySelector("#promoMaskStrengthVal"),
  promoMaskSecondaryWrap: document.querySelector("#promoMaskSecondaryWrap"),
  promoMaskSecondaryRange: document.querySelector("#promoMaskSecondaryRange"),
  promoMaskSecondaryVal: document.querySelector("#promoMaskSecondaryVal"),
  promoMaskReachRange: document.querySelector("#promoMaskReachRange"),
  promoMaskReachVal: document.querySelector("#promoMaskReachVal"),
  promoVignetteRange: document.querySelector("#promoVignetteRange"),
  promoVignetteVal: document.querySelector("#promoVignetteVal"),
  promoSmartColorBtn: document.querySelector("#promoSmartColorBtn"),
  promoQuickSyncToCoverBtn: document.querySelector("#promoQuickSyncToCoverBtn"),
  promoSmartPasteDetails: document.querySelector("#promoSmartPasteDetails"),
  promoSmartPasteInput: document.querySelector("#promoSmartPasteInput"),
  promoSmartPasteApplyBtn: document.querySelector("#promoSmartPasteApplyBtn"),
  promoPickGalleryBgBtn: document.querySelector("#promoPickGalleryBgBtn"),
  promoOpenBrushCleanBtn: document.querySelector("#promoOpenBrushCleanBtn"),
  promoBgHistoryStrip: document.querySelector("#promoBgHistoryStrip"),
  promoCollageLayoutBtns: Array.from(document.querySelectorAll("[data-promo-collage]")),
  promoCollageSlotsBox: document.querySelector("#promoCollageSlotsBox"),
  promoCollageSlot3Card: document.querySelector("#promoCollageSlot3Card"),
  promoCollageSlot2Input: document.querySelector("#promoCollageSlot2Input"),
  promoCollageSlot2UploadBtn: document.querySelector("#promoCollageSlot2UploadBtn"),
  promoCollageSlot2GalleryBtn: document.querySelector("#promoCollageSlot2GalleryBtn"),
  promoCollageSlot2ClearBtn: document.querySelector("#promoCollageSlot2ClearBtn"),
  promoCollageSlot3Input: document.querySelector("#promoCollageSlot3Input"),
  promoCollageSlot3UploadBtn: document.querySelector("#promoCollageSlot3UploadBtn"),
  promoCollageSlot3GalleryBtn: document.querySelector("#promoCollageSlot3GalleryBtn"),
  promoCollageSlot3ClearBtn: document.querySelector("#promoCollageSlot3ClearBtn"),
  promoTitleInput: document.querySelector("#promoTitleInput"),
  promoTitleCharBox: document.querySelector("#promoTitleCharBox"),
  promoTitleCharHint: document.querySelector("#promoTitleCharHint"),
  promoTitleCharDefaultBtn: document.querySelector("#promoTitleCharDefaultBtn"),
  promoTitleCharClearSelBtn: document.querySelector("#promoTitleCharClearSelBtn"),
  promoTitleCharResetAllBtn: document.querySelector("#promoTitleCharResetAllBtn"),
  promoTitleCharStrip: document.querySelector("#promoTitleCharStrip"),
  promoTitleCharRichRow: document.querySelector("#promoTitleCharRichRow"),
  promoCharScaleBtns: Array.from(document.querySelectorAll("[data-promo-char-scale]")),
  promoCharDecoBtns: Array.from(document.querySelectorAll("[data-promo-char-deco]")),
  promoTitleColorScopeBtn: document.querySelector("#promoTitleColorScopeBtn"),
  promoTitleSwatchBar: document.querySelector("#promoTitleSwatchBar"),
  promoTitleColorPicker: document.querySelector("#promoTitleColorPicker"),
  promoTitleColorHex: document.querySelector("#promoTitleColorHex"),
  promoTitleSizeRange: document.querySelector("#promoTitleSizeRange"),
  promoTitleSizeNumber: document.querySelector("#promoTitleSizeNumber"),
  promoTitleFontSelect: document.querySelector("#promoTitleFontSelect"),
  promoTitleAlignSelect: document.querySelector("#promoTitleAlignSelect"),
  promoTitleEffectSelect: document.querySelector("#promoTitleEffectSelect"),
  promoTitleSpacingSelect: document.querySelector("#promoTitleSpacingSelect"),
  promoSubtitleInput: document.querySelector("#promoSubtitleInput"),
  promoSubtitleSwatchBar: document.querySelector("#promoSubtitleSwatchBar"),
  promoSubtitleColorPicker: document.querySelector("#promoSubtitleColorPicker"),
  promoSubtitleColorHex: document.querySelector("#promoSubtitleColorHex"),
  promoSubtitleSizeRange: document.querySelector("#promoSubtitleSizeRange"),
  promoSubtitleSizeNumber: document.querySelector("#promoSubtitleSizeNumber"),
  promoSubtitleFontSelect: document.querySelector("#promoSubtitleFontSelect"),
  promoCtaEnabled: document.querySelector("#promoCtaEnabled"),
  promoCtaBgColorPicker: document.querySelector("#promoCtaBgColorPicker"),
  promoCtaTextInput: document.querySelector("#promoCtaTextInput"),
  promoCtaStyleSelect: document.querySelector("#promoCtaStyleSelect"),
  promoCtaSizeNumber: document.querySelector("#promoCtaSizeNumber"),
  promoCtaFontSelect: document.querySelector("#promoCtaFontSelect"),
  promoLogoPosSelect: document.querySelector("#promoLogoPosSelect"),
  promoLogoVariantSelect: document.querySelector("#promoLogoVariantSelect"),
  promoLicensePosSelect: document.querySelector("#promoLicensePosSelect"),
  promoLicenseToneSelect: document.querySelector("#promoLicenseToneSelect"),
  promoMarketingBadgeSelect: document.querySelector("#promoMarketingBadgeSelect"),
  promoMarketingBadgeFields: document.querySelector("#promoMarketingBadgeFields"),
  promoMarketingBadgePosSelect: document.querySelector("#promoMarketingBadgePosSelect"),
  promoMarketingBadgeTextInput: document.querySelector("#promoMarketingBadgeTextInput"),
  promoMarketingBadgeSizeField: document.querySelector("#promoMarketingBadgeSizeField"),
  promoMarketingBadgeSizeRange: document.querySelector("#promoMarketingBadgeSizeRange"),
  promoMarketingBadgeSizeNumber: document.querySelector("#promoMarketingBadgeSizeNumber"),
  promoStickerEnabled: document.querySelector("#promoStickerEnabled"),
  promoStickerInput: document.querySelector("#promoStickerInput"),
  promoStickerUploadBtn: document.querySelector("#promoStickerUploadBtn"),
  promoStickerFields: document.querySelector("#promoStickerFields"),
  promoStickerSizeRange: document.querySelector("#promoStickerSizeRange"),
  promoStickerSizeVal: document.querySelector("#promoStickerSizeVal"),
  promoStickerQrFrameCheck: document.querySelector("#promoStickerQrFrameCheck"),
  promoStickerCaptionInput: document.querySelector("#promoStickerCaptionInput"),
  promoShowGuidesCheckbox: document.querySelector("#promoShowGuidesCheckbox"),
  promoLinkGroupCheckbox: document.querySelector("#promoLinkGroupCheckbox"),
  promoStageZoomRange: document.querySelector("#promoStageZoomRange"),
  promoZoomOutButton: document.querySelector("#promoZoomOutButton"),
  promoZoomInButton: document.querySelector("#promoZoomInButton"),
  promoZoomResetButton: document.querySelector("#promoZoomResetButton"),
  promoUndoBtn: document.querySelector("#promoUndoBtn"),
  promoRedoBtn: document.querySelector("#promoRedoBtn"),
  promoPreflightBanner: document.querySelector("#promoPreflightBanner"),
  promoCanvasZoomHud: document.querySelector("#promoCanvasZoomHud"),
  promoPresetLeftButton: document.querySelector("#promoPresetLeftButton"),
  promoPresetCenterButton: document.querySelector("#promoPresetCenterButton"),
  promoPresetRightButton: document.querySelector("#promoPresetRightButton"),
  promoJpgSizeBadge: document.querySelector("#promoJpgSizeBadge"),
  promoDownloadJpgButton: document.querySelector("#promoDownloadJpgButton"),
  promoSaveGalleryButton: document.querySelector("#promoSaveGalleryButton"),
  promoResetDefaultButton: document.querySelector("#promoResetDefaultButton"),
  promoErrorMessage: document.querySelector("#promoErrorMessage"),
  reeditComposerButton: document.querySelector("#reeditComposerButton"),
  useAsCoverBgButton: document.querySelector("#useAsCoverBgButton"),
  useAsPromoBgButton: document.querySelector("#useAsPromoBgButton"),
  inpaintBrushModal: document.querySelector("#inpaintBrushModal"),
  inpaintBrushBackdrop: document.querySelector("#inpaintBrushBackdrop"),
  closeInpaintBrushModalBtn: document.querySelector("#closeInpaintBrushModalBtn"),
  inpaintBrushCanvas: document.querySelector("#inpaintBrushCanvas"),
  inpaintBrushSizeRange: document.querySelector("#inpaintBrushSizeRange"),
  inpaintBrushSizeVal: document.querySelector("#inpaintBrushSizeVal"),
  inpaintBrushUndoBtn: document.querySelector("#inpaintBrushUndoBtn"),
  inpaintBrushClearBtn: document.querySelector("#inpaintBrushClearBtn"),
  inpaintBrushPromptInput: document.querySelector("#inpaintBrushPromptInput"),
  inpaintBrushApplyToEditBtn: document.querySelector("#inpaintBrushApplyToEditBtn"),
  inpaintBrushRunNowBtn: document.querySelector("#inpaintBrushRunNowBtn"),
  composerGalleryPickerModal: document.querySelector("#composerGalleryPickerModal"),
  composerGalleryPickerBackdrop: document.querySelector("#composerGalleryPickerBackdrop"),
  closeComposerGalleryPickerBtn: document.querySelector("#closeComposerGalleryPickerBtn"),
  composerGalleryPickerGrid: document.querySelector("#composerGalleryPickerGrid"),
  editPanel: document.querySelector("#editPanel"),
  itineraryPanel: document.querySelector("#itineraryPanel"),
  itineraryTitleInput: document.querySelector("#itineraryTitleInput"),
  itinerarySubtitleInput: document.querySelector("#itinerarySubtitleInput"),
  itineraryLayoutSelect: document.querySelector("#itineraryLayoutSelect"),
  itinerarySizeSelect: document.querySelector("#itinerarySizeSelect"),
  itineraryThemeSelect: document.querySelector("#itineraryThemeSelect"),
  itineraryRouteProductIdInput: document.querySelector("#itineraryRouteProductIdInput"),
  itineraryDescriptionInput: document.querySelector("#itineraryDescriptionInput"),
  itineraryLogoEnabled: document.querySelector("#itineraryLogoEnabled"),
  itineraryExcludeGatewayEnabled: document.querySelector("#itineraryExcludeGatewayEnabled"),
  previewItineraryGisButton: document.querySelector("#previewItineraryGisButton"),
  itineraryHubsCard: document.querySelector("#itineraryHubsCard"),
  itineraryHubsSummary: document.querySelector("#itineraryHubsSummary"),
  itineraryHubChips: document.querySelector("#itineraryHubChips"),
  itinerarySmartNotes: document.querySelector("#itinerarySmartNotes"),
  resetItineraryHubsButton: document.querySelector("#resetItineraryHubsButton"),
  itineraryAddHubInput: document.querySelector("#itineraryAddHubInput"),
  itineraryAddHubButton: document.querySelector("#itineraryAddHubButton"),
  itineraryPresetButtons: Array.from(document.querySelectorAll("[data-itinerary-preset]")),
  renderItineraryMapButton: document.querySelector("#renderItineraryMapButton"),
  clearItineraryMapButton: document.querySelector("#clearItineraryMapButton"),
  copyItineraryTemplateButton: document.querySelector("#copyItineraryTemplateButton"),
  applyItineraryTemplateButton: document.querySelector("#applyItineraryTemplateButton"),
  freshGenerateMode: document.querySelector("#freshGenerateMode"),
  variantGenerateMode: document.querySelector("#variantGenerateMode"),
  generateIntentHint: document.querySelector("#generateIntentHint"),
  variantSourceCard: document.querySelector("#variantSourceCard"),
  variantSourceName: document.querySelector("#variantSourceName"),
  variantSourceHint: document.querySelector("#variantSourceHint"),
  variantSuggestion: document.querySelector("#variantSuggestion"),
  styleReferenceDropzone: document.querySelector("#styleReferenceDropzone"),
  styleReferenceInput: document.querySelector("#styleReferenceInput"),
  styleReferenceTitle: document.querySelector("#styleReferenceTitle"),
  styleReferenceMeta: document.querySelector("#styleReferenceMeta"),
  materialReferenceDropzone: document.querySelector("#materialReferenceDropzone"),
  materialReferenceInput: document.querySelector("#materialReferenceInput"),
  materialReferenceTitle: document.querySelector("#materialReferenceTitle"),
  materialReferenceMeta: document.querySelector("#materialReferenceMeta"),
  generateReferenceMeta: document.querySelector("#generateReferenceMeta"),
  clearGenerateReferenceButton: document.querySelector("#clearGenerateReferenceButton"),
  generatePromptInput: document.querySelector("#generatePromptInput"),
  generatePromptCount: document.querySelector("#generatePromptCount"),
  promptModeInputs: Array.from(document.querySelectorAll('input[name="promptMode"]')),
  recipeAssistPanel: document.querySelector("#recipeAssistPanel"),
  promptRecipeSelect: document.querySelector("#promptRecipeSelect"),
  promptRecipeCards: document.querySelector("#promptRecipeCards"),
  applyPromptRecipeButton: document.querySelector("#applyPromptRecipeButton"),
  promptRecipeSummary: document.querySelector("#promptRecipeSummary"),
  effectivePromptPreview: document.querySelector("#effectivePromptPreview"),
  generateModelInput: document.querySelector("#generateModelInput"),
  generateSizePreset: document.querySelector("#generateSizePreset"),
  generateWidthInput: document.querySelector("#generateWidthInput"),
  generateHeightInput: document.querySelector("#generateHeightInput"),
  qualitySelect: document.querySelector("#qualitySelect"),
  backgroundSelect: document.querySelector("#backgroundSelect"),
  outputFormatSelect: document.querySelector("#outputFormatSelect"),
  outputCompressionInput: document.querySelector("#outputCompressionInput"),
  moderationSelect: document.querySelector("#moderationSelect"),
  generateSampleCountInput: document.querySelector("#generateSampleCountInput"),
  creativeBriefPanel: document.querySelector("#creativeBriefPanel"),
  creativeBriefDestinationInput: document.querySelector("#creativeBriefDestinationInput"),
  creativeBriefAudienceInput: document.querySelector("#creativeBriefAudienceInput"),
  creativeBriefChannelInput: document.querySelector("#creativeBriefChannelInput"),
  creativeBriefMoodInput: document.querySelector("#creativeBriefMoodInput"),
  creativeBriefMustHaveInput: document.querySelector("#creativeBriefMustHaveInput"),
  creativeBriefAvoidInput: document.querySelector("#creativeBriefAvoidInput"),
  applyCreativeBriefButton: document.querySelector("#applyCreativeBriefButton"),
  askBotCreativeBriefButton: document.querySelector("#askBotCreativeBriefButton"),
  visualSizeInputs: Array.from(document.querySelectorAll('input[name="visualSize"]')),
  customSizeManualField: document.querySelector("#customSizeManualField"),
  sampleSegButtons: Array.from(document.querySelectorAll(".sample-seg-btn")),
  referenceAssetsDetails: document.querySelector("#referenceAssetsDetails"),
  referenceSummaryBadge: document.querySelector("#referenceSummaryBadge"),
  variantIntentContainer: document.querySelector("#variantIntentContainer"),
  toggleProTemplateDrawerButton: document.querySelector("#toggleProTemplateDrawerButton"),
  closeProTemplateDrawerButton: document.querySelector("#closeProTemplateDrawerButton"),
  proTemplateDrawer: document.querySelector("#proTemplateDrawer"),
  proTemplateSearchInput: document.querySelector("#proTemplateSearchInput"),
  proTemplateCategoryBar: document.querySelector("#proTemplateCategoryBar"),
  proTemplateCardsGrid: document.querySelector("#proTemplateCardsGrid"),
  proActiveTemplatePanel: document.querySelector("#proActiveTemplatePanel"),
  proActiveTemplateName: document.querySelector("#proActiveTemplateName"),
  proTemplateSyncBadge: document.querySelector("#proTemplateSyncBadge"),
  proTplRandomizeButton: document.querySelector("#proTplRandomizeButton"),
  proTplClearSlotsButton: document.querySelector("#proTplClearSlotsButton"),
  proTplDetachButton: document.querySelector("#proTplDetachButton"),
  proTplKnobsRow: document.querySelector("#proTplKnobsRow"),
  proTplLayoutSelect: document.querySelector("#proTplLayoutSelect"),
  proTplLightingSelect: document.querySelector("#proTplLightingSelect"),
  proTplFontSelect: document.querySelector("#proTplFontSelect"),
  proTplSlotsGrid: document.querySelector("#proTplSlotsGrid"),
  wishfulPromptGuardBar: document.querySelector("#wishfulPromptGuardBar"),
  wishfulGuardText: document.querySelector("#wishfulGuardText"),
  wishfulLoadMatchedTplButton: document.querySelector("#wishfulLoadMatchedTplButton"),
  wishfulUpgradePromptButton: document.querySelector("#wishfulUpgradePromptButton"),
  simpleTemplateSearchInput: document.querySelector("#simpleTemplateSearchInput"),
  simpleTemplateCategoryBar: document.querySelector("#simpleTemplateCategoryBar"),
  simpleGlobalTemplateGrid: document.querySelector("#simpleGlobalTemplateGrid"),
  simpleGlobalTemplateForm: document.querySelector("#simpleGlobalTemplateForm"),
  simpleTplBackButton: document.querySelector("#simpleTplBackButton"),
  simpleTplTitle: document.querySelector("#simpleTplTitle"),
  simpleTplRegions: document.querySelector("#simpleTplRegions"),
  simpleTplRandomizeButton: document.querySelector("#simpleTplRandomizeButton"),
  simpleTplClearSlotsButton: document.querySelector("#simpleTplClearSlotsButton"),
  simpleTplResetButton: document.querySelector("#simpleTplResetButton"),
  simpleTplVisualKnobs: document.querySelector("#simpleTplVisualKnobs"),
  simpleTplLayoutSelect: document.querySelector("#simpleTplLayoutSelect"),
  simpleTplLightingSelect: document.querySelector("#simpleTplLightingSelect"),
  simpleTplFontSelect: document.querySelector("#simpleTplFontSelect"),
  simpleTplSlotsGrid: document.querySelector("#simpleTplSlotsGrid"),
  simpleTplSizeSelect: document.querySelector("#simpleTplSizeSelect"),
  simpleTplProductIdInput: document.querySelector("#simpleTplProductIdInput"),
  simpleTplRefInput: document.querySelector("#simpleTplRefInput"),
  simpleTplRefButton: document.querySelector("#simpleTplRefButton"),
  simpleTplRefMeta: document.querySelector("#simpleTplRefMeta"),
  simpleTplRefClearButton: document.querySelector("#simpleTplRefClearButton"),
  simpleTplTextPreviewList: document.querySelector("#simpleTplTextPreviewList"),
  simpleTplAlert: document.querySelector("#simpleTplAlert"),
  simpleTplAlertText: document.querySelector("#simpleTplAlertText"),
  simpleTplSubmitButton: document.querySelector("#simpleTplSubmitButton"),
  simpleTplCancelButton: document.querySelector("#simpleTplCancelButton"),
  proShareResultButton: document.querySelector("#proShareResultButton"),
  proMoreActionsButton: document.querySelector("#proMoreActionsButton"),
  proMoreActionsMenu: document.querySelector("#proMoreActionsMenu"),
  clearGenerateButton: document.querySelector("#clearGenerateButton"),
  generateButton: document.querySelector("#generateButton"),
  cancelRequestButton: document.querySelector("#cancelRequestButton"),
  simpleCancelButton: document.querySelector("#simpleCancelButton"),
  editCancelButton: document.querySelector("#editCancelButton"),
  itineraryCancelButton: document.querySelector("#itineraryCancelButton"),
  closeVersionHistoryButton: document.querySelector("#closeVersionHistoryButton"),
  closeGalleryEditorButton: document.querySelector("#closeGalleryEditorButton"),
  closeShareResultButton: document.querySelector("#closeShareResultButton"),
  imageDropzone: document.querySelector("#imageDropzone"),
  imageDropzoneTitle: document.querySelector("#imageDropzoneTitle"),
  imageDropzoneSubtitle: document.querySelector("#imageDropzoneSubtitle"),
  editImageInput: document.querySelector("#editImageInput"),
  editImageMeta: document.querySelector("#editImageMeta"),
  maskDropzone: document.querySelector("#maskDropzone"),
  editMaskInput: document.querySelector("#editMaskInput"),
  maskDropzoneTitle: document.querySelector("#maskDropzoneTitle"),
  maskDropzoneSubtitle: document.querySelector("#maskDropzoneSubtitle"),
  editMaskMeta: document.querySelector("#editMaskMeta"),
  clearEditMaskButton: document.querySelector("#clearEditMaskButton"),
  editPromptInput: document.querySelector("#editPromptInput"),
  editPromptCount: document.querySelector("#editPromptCount"),
  editSizeStrategyInputs: Array.from(document.querySelectorAll('input[name="editSizeStrategy"]')),
  editTargetSizeBadge: document.querySelector("#editTargetSizeBadge"),
  editModelInput: document.querySelector("#editModelInput"),
  clearEditButton: document.querySelector("#clearEditButton"),
  editButton: document.querySelector("#editButton"),
  resultPanel: document.querySelector("#resultPanel"),
  comparisonGrid: document.querySelector("#comparisonGrid"),
  resultPanelTitle: document.querySelector("#resultPanelTitle"),
  resultPanelSubtitle: document.querySelector("#resultPanelSubtitle"),
  sourcePreviewCard: document.querySelector("#sourcePreviewCard"),
  sourcePreviewLabel: document.querySelector("#sourcePreviewLabel"),
  sourcePreviewTrigger: document.querySelector("#sourcePreviewTrigger"),
  sourcePreviewImage: document.querySelector("#sourcePreviewImage"),
  sourcePreviewEmpty: document.querySelector("#sourcePreviewEmpty"),
  resultPreviewCard: document.querySelector("#resultPreviewCard"),
  resultPreviewLabel: document.querySelector("#resultPreviewLabel"),
  resultPreviewTrigger: document.querySelector("#resultPreviewTrigger"),
  resultImage: document.querySelector("#resultImage"),
  resultPreviewEmpty: document.querySelector("#resultPreviewEmpty"),
  resultHoverActions: document.querySelector("#resultHoverActions"),
  resultActions: document.querySelector("#resultActions"),
  resultCandidateStrip: document.querySelector("#resultCandidateStrip"),
  resultCountNotice: document.querySelector("#resultCountNotice"),
  resultCountNoticeText: document.querySelector("#resultCountNoticeText"),
  resultSizeWarning: document.querySelector("#resultSizeWarning"),
  resultSizeWarningText: document.querySelector("#resultSizeWarningText"),
  generationOverlay: document.querySelector("#generationOverlay"),
  generationOrbit: document.querySelector(".generation-orbit"),
  generationOverlayTitle: document.querySelector("#generationOverlayTitle"),
  generationOverlaySubtitle: document.querySelector("#generationOverlaySubtitle"),
  generationOverlaySteps: document.querySelector("#generationOverlaySteps"),
  overlayCancelButton: document.querySelector("#overlayCancelButton"),
  simpleResultSkeleton: document.querySelector("#simpleResultSkeleton"),
  simpleResultEmpty: document.querySelector("#simpleResultEmpty"),
  simpleResultAlert: document.querySelector("#simpleResultAlert"),
  simpleResultAlertText: document.querySelector("#simpleResultAlertText"),
  simpleReviewSummary: document.querySelector("#simpleReviewSummary"),
  simpleReviewSummaryText: document.querySelector("#simpleReviewSummaryText"),
  resultPrompt: document.querySelector("#resultPrompt"),
  resultMeta: document.querySelector("#resultMeta"),
  resultTiming: document.querySelector("#resultTiming"),
  progressInspectorItem: document.querySelector("#progressInspectorItem"),
  progressStageLabel: document.querySelector("#progressStageLabel"),
  progressElapsed: document.querySelector("#progressElapsed"),
  requestProgressFill: document.querySelector("#requestProgressFill"),
  progressHint: document.querySelector("#progressHint"),
  resultStorage: document.querySelector("#resultStorage"),
  copyrightRiskPanel: document.querySelector("#copyrightRiskPanel"),
  copyrightRiskStatus: document.querySelector("#copyrightRiskStatus"),
  copyrightRiskText: document.querySelector("#copyrightRiskText"),
  retryResultReviewButton: document.querySelector("#retryResultReviewButton"),
  textFidelityPanel: document.querySelector("#textFidelityPanel"),
  textFidelityStatus: document.querySelector("#textFidelityStatus"),
  textFidelityText: document.querySelector("#textFidelityText"),
  logoOverlayEnabled: document.querySelector("#logoOverlayEnabled"),
  logoComposeStatus: document.querySelector("#logoComposeStatus"),
  itineraryIdEnabled: document.querySelector("#itineraryIdEnabled"),
  itineraryIdInput: document.querySelector("#itineraryIdInput"),
  generateSampleCountHint: document.querySelector("#generateSampleCountHint"),
  downloadButton: document.querySelector("#downloadButton"),
  downloadOriginalButton: document.querySelector("#downloadOriginalButton"),
  continueEditButton: document.querySelector("#continueEditButton"),
  startVariantButton: document.querySelector("#startVariantButton"),
  previewCompareButton: document.querySelector("#previewCompareButton"),
  showVersionsButton: document.querySelector("#showVersionsButton"),
  hoverContinueEditButton: document.querySelector("#hoverContinueEditButton"),
  hoverVariantButton: document.querySelector("#hoverVariantButton"),
  inspectLongImageButton: document.querySelector("#inspectLongImageButton"),
  hoverShareButton: document.querySelector("#hoverShareButton"),
  saveGroupAssetButton: document.querySelector("#saveGroupAssetButton"),
  copyPromptButton: document.querySelector("#copyPromptButton"),
  simpleShareResultButton: document.querySelector("#simpleShareResultButton"),
  simpleMoreActionsButton: document.querySelector("#simpleMoreActionsButton"),
  simpleMoreActionsMenu: document.querySelector("#simpleMoreActionsMenu"),
  errorMessage: document.querySelector("#errorMessage"),
  toastMessage: document.querySelector("#toastMessage"),
  toastMessageText: document.querySelector("#toastMessageText"),
  errorDetails: document.querySelector("#errorDetails"),
  errorDetailsText: document.querySelector("#errorDetailsText"),
  debugOutput: document.querySelector("#debugOutput"),
  rawResponseOutput: document.querySelector("#rawResponseOutput"),
  previewModal: document.querySelector("#previewModal"),
  previewModalBackdrop: document.querySelector("#previewModalBackdrop"),
  previewModalTitle: document.querySelector("#previewModalTitle"),
  previewModalMeta: document.querySelector("#previewModalMeta"),
  previewSingleModeButton: document.querySelector("#previewSingleModeButton"),
  previewCompareModeButton: document.querySelector("#previewCompareModeButton"),
  previewZoomOutButton: document.querySelector("#previewZoomOutButton"),
  previewZoomResetButton: document.querySelector("#previewZoomResetButton"),
  previewZoomInButton: document.querySelector("#previewZoomInButton"),
  closePreviewButton: document.querySelector("#closePreviewButton"),
  previewSinglePane: document.querySelector("#previewSinglePane"),
  previewComparePane: document.querySelector("#previewComparePane"),
  previewSingleImage: document.querySelector("#previewSingleImage"),
  previewCompareSourceImage: document.querySelector("#previewCompareSourceImage"),
  previewCompareResultImage: document.querySelector("#previewCompareResultImage"),
  promptChips: Array.from(document.querySelectorAll(".prompt-chip")),
  feedbackStatus: document.querySelector("#feedbackStatus"),
  resultFeedbackPanel: document.querySelector("#resultFeedbackPanel"),
  feedbackRatingButtons: Array.from(document.querySelectorAll(".feedback-rating-button")),
  feedbackReasonPanel: document.querySelector("#feedbackReasonPanel"),
  feedbackReasonInput: document.querySelector("#feedbackReasonInput"),
  submitBadFeedbackButton: document.querySelector("#submitBadFeedbackButton"),
  regenerateFromBadFeedbackButton: document.querySelector("#regenerateFromBadFeedbackButton"),
  shareResultPanel: document.querySelector("#shareResultPanel"),
  shareResultStatus: document.querySelector("#shareResultStatus"),
  shareRecipientsList: document.querySelector("#shareRecipientsList"),
  shareRecipientSearchInput: document.querySelector("#shareRecipientSearchInput"),
  shareResultNoteInput: document.querySelector("#shareResultNoteInput"),
  submitShareResultButton: document.querySelector("#submitShareResultButton"),
  galleryEditorPanel: document.querySelector("#galleryEditorPanel"),
  galleryEditorStatus: document.querySelector("#galleryEditorStatus"),
  galleryFavoriteInput: document.querySelector("#galleryFavoriteInput"),
  galleryTagsInput: document.querySelector("#galleryTagsInput"),
  saveGalleryMetaButton: document.querySelector("#saveGalleryMetaButton"),
  versionHistoryPanel: document.querySelector("#versionHistoryPanel"),
  versionHistoryList: document.querySelector("#versionHistoryList"),
  versionHistoryStatus: document.querySelector("#versionHistoryStatus"),
  changePasswordModal: document.querySelector("#changePasswordModal"),
  changePasswordBackdrop: document.querySelector("#changePasswordBackdrop"),
  changePasswordForm: document.querySelector("#changePasswordForm"),
  currentPasswordInput: document.querySelector("#currentPasswordInput"),
  newPasswordInput: document.querySelector("#newPasswordInput"),
  changePasswordStatus: document.querySelector("#changePasswordStatus"),
  submitChangePasswordButton: document.querySelector("#submitChangePasswordButton"),
  closeChangePasswordButton: document.querySelector("#closeChangePasswordButton"),
  profileModal: document.querySelector("#profileModal"),
  profileBackdrop: document.querySelector("#profileBackdrop"),
  profileForm: document.querySelector("#profileForm"),
  closeProfileButton: document.querySelector("#closeProfileButton"),
  profileAvatarPreview: document.querySelector("#profileAvatarPreview"),
  profileAvatarInput: document.querySelector("#profileAvatarInput"),
  profileUsernameInput: document.querySelector("#profileUsernameInput"),
  profileDisplayNameInput: document.querySelector("#profileDisplayNameInput"),
  profileWechatInput: document.querySelector("#profileWechatInput"),
  profileEmailInput: document.querySelector("#profileEmailInput"),
  profilePhoneCountryCodeInput: document.querySelector("#profilePhoneCountryCodeInput"),
  profilePhoneInput: document.querySelector("#profilePhoneInput"),
  profileCompanyInput: document.querySelector("#profileCompanyInput"),
  profileDepartmentInput: document.querySelector("#profileDepartmentInput"),
  profileTeamInput: document.querySelector("#profileTeamInput"),
  profileJobTitleInput: document.querySelector("#profileJobTitleInput"),
  profileNoteInput: document.querySelector("#profileNoteInput"),
  profileCurrentPasswordLabel: document.querySelector("#profileCurrentPasswordLabel"),
  profileCurrentPasswordInput: document.querySelector("#profileCurrentPasswordInput"),
  profileStatus: document.querySelector("#profileStatus"),
  submitProfileButton: document.querySelector("#submitProfileButton"),
  teamChatModal: document.querySelector("#teamChatModal"),
  teamChatBackdrop: document.querySelector("#teamChatBackdrop"),
  closeTeamChatButton: document.querySelector("#closeTeamChatButton"),
  teamChatMembers: document.querySelector("#teamChatMembers"),
  teamChatTeamRoomButton: document.querySelector("#teamChatTeamRoomButton"),
  teamChatTeamRoomName: document.querySelector("#teamChatTeamRoomName"),
  teamChatTeamRoomMeta: document.querySelector("#teamChatTeamRoomMeta"),
  teamChatMain: document.querySelector("#teamChatMain"),
  teamChatRoomTitle: document.querySelector("#teamChatRoomTitle"),
  teamChatRoomMeta: document.querySelector("#teamChatRoomMeta"),
  teamChatGroupContext: document.querySelector("#teamChatGroupContext"),
  teamChatGroupContextToggle: document.querySelector("#teamChatGroupContextToggle"),
  teamChatGroupContextBody: document.querySelector("#teamChatGroupContextBody"),
  teamChatAnnouncement: document.querySelector("#teamChatAnnouncement"),
  teamChatGroupMemberPanel: document.querySelector("#teamChatGroupMemberPanel"),
  teamChatGroupMembers: document.querySelector("#teamChatGroupMembers"),
  teamChatGroupMemberCount: document.querySelector("#teamChatGroupMemberCount"),
  teamChatGroupStats: document.querySelector("#teamChatGroupStats"),
  teamChatGroupSummary: document.querySelector("#teamChatGroupSummary"),
  teamChatGroupAssets: document.querySelector("#teamChatGroupAssets"),
  teamChatMessages: document.querySelector("#teamChatMessages"),
  teamChatForm: document.querySelector("#teamChatForm"),
  teamChatMessageInput: document.querySelector("#teamChatMessageInput"),
  teamChatQuotePreview: document.querySelector("#teamChatQuotePreview"),
  teamChatQuoteAuthor: document.querySelector("#teamChatQuoteAuthor"),
  teamChatQuoteText: document.querySelector("#teamChatQuoteText"),
  clearTeamChatQuoteButton: document.querySelector("#clearTeamChatQuoteButton"),
  teamChatStatus: document.querySelector("#teamChatStatus"),
  refreshTeamChatButton: document.querySelector("#refreshTeamChatButton"),
  sendTeamChatButton: document.querySelector("#sendTeamChatButton"),
  bugReportModal: document.querySelector("#bugReportModal"),
  bugReportBackdrop: document.querySelector("#bugReportBackdrop"),
  bugReportForm: document.querySelector("#bugReportForm"),
  bugReportTitleInput: document.querySelector("#bugReportTitleInput"),
  bugReportDescriptionInput: document.querySelector("#bugReportDescriptionInput"),
  bugReportContactInput: document.querySelector("#bugReportContactInput"),
  bugReportStatus: document.querySelector("#bugReportStatus"),
  submitBugReportButton: document.querySelector("#submitBugReportButton"),
  closeBugReportButton: document.querySelector("#closeBugReportButton"),
  openReleaseNotesButton: document.querySelector("#openReleaseNotesButton"),
  accountReleaseVersionBadge: document.querySelector("#accountReleaseVersionBadge"),
  releaseNotesModal: document.querySelector("#releaseNotesModal"),
  releaseNotesBackdrop: document.querySelector("#releaseNotesBackdrop"),
  releaseNotesKicker: document.querySelector("#releaseNotesKicker"),
  releaseNotesVersionChip: document.querySelector("#releaseNotesVersionChip"),
  releaseNotesTitle: document.querySelector("#releaseNotesTitle"),
  releaseNotesSubtitle: document.querySelector("#releaseNotesSubtitle"),
  releaseNotesList: document.querySelector("#releaseNotesList"),
  closeReleaseNotesButton: document.querySelector("#closeReleaseNotesButton"),
  toggleAllReleaseNotesButton: document.querySelector("#toggleAllReleaseNotesButton"),
  dismissReleaseNotesButton: document.querySelector("#dismissReleaseNotesButton"),
  tryReleaseFeatureButton: document.querySelector("#tryReleaseFeatureButton"),
  newVersionBanner: document.querySelector("#newVersionBanner"),
  newVersionBannerText: document.querySelector("#newVersionBannerText"),
  reloadNewVersionButton: document.querySelector("#reloadNewVersionButton"),
  dismissNewVersionBannerButton: document.querySelector("#dismissNewVersionBannerButton"),
  promptConfirmModal: document.querySelector("#promptConfirmModal"),
  promptConfirmBackdrop: document.querySelector("#promptConfirmBackdrop"),
  promptConfirmTitle: document.querySelector("#promptConfirmTitle"),
  promptConfirmDescription: document.querySelector("#promptConfirmDescription"),
  promptConfirmTextInput: document.querySelector("#promptConfirmTextInput"),
  promptConfirmCheckbox: document.querySelector("#promptConfirmCheckbox"),
  submitPromptConfirmButton: document.querySelector("#submitPromptConfirmButton"),
  cancelPromptConfirmButton: document.querySelector("#cancelPromptConfirmButton"),
  closePromptConfirmButton: document.querySelector("#closePromptConfirmButton"),
}

function loadJSON(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) {
      return fallbackValue
    }
    return JSON.parse(raw)
  } catch {
    return fallbackValue
  }
}

function saveJSON(key, value) {
  // localStorage 满（历史里嵌了大 data URL）时不能让一次成功的生成
  // 在收尾阶段抛错、被上层当成生成失败。
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.warn("localStorage 写入失败，本次不保存", key, error)
    return false
  }
}

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function scopedStorageKey(baseKey) {
  return state.currentUser?.id ? `${baseKey}:user:${state.currentUser.id}` : baseKey
}

function settingsStorageKey() {
  return scopedStorageKey(STORAGE_KEY)
}

function lastSeenVersionStorageKey() {
  return scopedStorageKey(LAST_SEEN_VERSION_KEY)
}

function legacySettingsStorageKey() {
  return state.currentUser?.id ? scopedStorageKey(LEGACY_STORAGE_KEY) : LEGACY_STORAGE_KEY
}

function historyStorageKey() {
  return scopedStorageKey(HISTORY_KEY)
}

function uiModeStorageKey() {
  return scopedStorageKey(UI_MODE_KEY)
}

function simpleChecklistStorageKey() {
  return scopedStorageKey(SIMPLE_CHECKLIST_KEY)
}

function teamChatRecentDmStorageKey() {
  return scopedStorageKey(TEAM_CHAT_RECENT_DM_KEY)
}

function workspaceStorageKey() {
  return scopedStorageKey(WORKSPACE_KEY)
}

// 部署方启用 PICGEN_PROXY_AUTH_TOKEN 时，在浏览器控制台执行
// localStorage.setItem("picgen-proxy-token", "<token>") 后刷新即可。
// 不设置则不发送该头，行为与之前完全一致。
function proxyTokenHeaders() {
  try {
    const token = window.localStorage.getItem("picgen-proxy-token") || ""
    return token ? { "X-Proxy-Token": token } : {}
  } catch {
    return {}
  }
}

async function fetchJSON(url, options = {}) {
  const requestUserContextEpoch = state.userContextEpoch
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...proxyTokenHeaders(),
      ...(options.headers || {}),
    },
  })
  let data = {}
  try {
    data = await response.json()
  } catch {
    data = {}
  }
  ensureUserContextCurrent(requestUserContextEpoch)
  if (response.status === 401) {
    handleSessionExpired()
  }
  ensureUserContextCurrent(requestUserContextEpoch)
  return { response, data }
}

function handleSessionExpired() {
  state.appReady = false
  state.persistenceReady = false
  state.lastReadyUserId = null
  stopTeamChatPolling()
  resetWorkspaceForUserScope()
  state.savedApiKey = ""
  if (refs.apiKeyInput) {
    refs.apiKeyInput.value = ""
  }
  setCurrentUser(null)
  enterAuthGate("login", "登录已过期，请重新登录。")
}

function enterAuthGate(mode = state.authMode || "login", message = "") {
  const registrationEnabled = state.serverConfig?.self_registration_enabled === true
  state.authMode = mode === "register" && registrationEnabled ? "register" : "login"
  cancelPendingPromptConfirmation()
  closeAccountDropdownMenu()
  mountConnectionSettingsIntoAdminConsole(false)
  // 会话过期常发生在聊天/资料弹窗打开时；这些弹窗是 .desktop-shell 的
  // 兄弟节点，不随 auth-gate 隐藏，不关掉会盖在登录表单上面。
  ;[
    refs.teamChatModal,
    refs.profileModal,
    refs.bugReportModal,
    refs.releaseNotesModal,
    refs.changePasswordModal,
    refs.adminConsoleModal,
    refs.promptConfirmModal,
    refs.previewModal,
  ].forEach((modal) => {
    if (modal && !modal.classList.contains("hidden")) {
      modal.classList.add("hidden")
      modal.setAttribute("aria-hidden", "true")
    }
  })
  document.body.classList.remove("modal-open", "chat-open")
  document.body.classList.add("auth-gate")
  document.body.classList.remove("app-shell")
  refs.authOverlay?.setAttribute("aria-hidden", "false")
  refs.authForm?.classList.remove("hidden")
  refs.passwordResetRequestForm?.classList.add("hidden")
  refs.passwordResetConfirmForm?.classList.add("hidden")
  if (refs.authTitle) {
    refs.authTitle.textContent = state.authMode === "register" ? "注册 PicGen" : "登录 PicGen"
  }
  if (refs.authSubtitle) {
    refs.authSubtitle.textContent = state.authMode === "register"
      ? "填写用户名和密码创建账号，组织由管理员分配。"
      : registrationEnabled
        ? "已有账号可直接登录；新用户可以注册后进入图像工作台。"
        : "请使用管理员创建的账号登录。"
  }
  if (refs.loginAuthButton) {
    refs.loginAuthButton.textContent = state.authMode === "register" ? "创建账号" : "登录"
  }
  if (refs.registerAuthButton) {
    refs.registerAuthButton.classList.toggle("hidden", !registrationEnabled)
    refs.registerAuthButton.setAttribute("aria-hidden", String(!registrationEnabled))
    refs.registerAuthButton.tabIndex = registrationEnabled ? 0 : -1
    refs.registerAuthButton.textContent = state.authMode === "register" ? "已有账号，去登录" : "注册"
  }
  if (refs.authPasswordInput) {
    refs.authPasswordInput.autocomplete = state.authMode === "register" ? "new-password" : "current-password"
  }
  refs.authOrgFields?.classList.add("hidden")
  if (refs.authError) {
    refs.authError.textContent = message
  }
  if (refs.passwordResetRequestStatus) {
    refs.passwordResetRequestStatus.textContent = ""
    refs.passwordResetRequestStatus.classList.remove("is-error")
  }
  if (refs.passwordResetConfirmStatus) {
    refs.passwordResetConfirmStatus.textContent = ""
    refs.passwordResetConfirmStatus.classList.remove("is-error")
  }
  window.setTimeout(() => refs.authUsernameInput?.focus(), 0)
}

function enterAppShell() {
  document.body.classList.remove("auth-gate")
  document.body.classList.add("app-shell")
  refs.authOverlay?.setAttribute("aria-hidden", "true")
  if (refs.authError) {
    refs.authError.textContent = ""
  }
  if (state.appReady) {
    evaluateReleaseNotesOnReady()
    startNewVersionWatchdog()
  }
}

function enterPasswordResetRequest() {
  state.passwordResetToken = ""
  refs.authForm?.classList.add("hidden")
  refs.passwordResetRequestForm?.classList.remove("hidden")
  refs.passwordResetConfirmForm?.classList.add("hidden")
  if (refs.authTitle) {
    refs.authTitle.textContent = "找回密码"
  }
  if (refs.authSubtitle) {
    refs.authSubtitle.textContent = "优先发送邮箱重置链接；没有邮箱时管理员会看到申请。"
  }
  if (refs.passwordResetUsernameInput && refs.authUsernameInput) {
    refs.passwordResetUsernameInput.value = refs.authUsernameInput.value.trim()
  }
  if (refs.passwordResetRequestStatus) {
    refs.passwordResetRequestStatus.textContent = ""
    refs.passwordResetRequestStatus.classList.remove("is-error")
  }
  window.setTimeout(() => refs.passwordResetUsernameInput?.focus(), 0)
}

function leavePasswordResetRequest() {
  if (refs.authUsernameInput && refs.passwordResetUsernameInput?.value.trim()) {
    refs.authUsernameInput.value = refs.passwordResetUsernameInput.value.trim()
  }
  enterAuthGate("login")
}

function getPasswordResetTokenFromUrl() {
  try {
    return new URL(window.location.href).searchParams.get("reset_token")?.trim() || ""
  } catch {
    return ""
  }
}

function enterPasswordResetConfirm(token) {
  state.passwordResetToken = token || ""
  refs.authForm?.classList.add("hidden")
  refs.passwordResetRequestForm?.classList.add("hidden")
  refs.passwordResetConfirmForm?.classList.remove("hidden")
  document.body.classList.add("auth-gate")
  document.body.classList.remove("app-shell")
  refs.authOverlay?.setAttribute("aria-hidden", "false")
  if (refs.authTitle) {
    refs.authTitle.textContent = "设置新密码"
  }
  if (refs.authSubtitle) {
    refs.authSubtitle.textContent = "请输入新密码完成自助重置。"
  }
  if (refs.passwordResetNewPasswordInput) {
    refs.passwordResetNewPasswordInput.value = ""
  }
  if (refs.passwordResetConfirmPasswordInput) {
    refs.passwordResetConfirmPasswordInput.value = ""
  }
  if (refs.passwordResetConfirmStatus) {
    refs.passwordResetConfirmStatus.textContent = ""
    refs.passwordResetConfirmStatus.classList.remove("is-error")
  }
  window.setTimeout(() => refs.passwordResetNewPasswordInput?.focus(), 0)
}

function invalidateUserContext() {
  state.userContextEpoch += 1
  window.clearTimeout(state.persistTimer)
  state.persistTimer = null
  state.generationJobsNextBeforeId = null
  state.generationJobsLoading = false
  renderGenerationJobsPagination()
  invalidateLatestFileReads()
  state.activeRequestCancelled = true
  state.activeRequestController?.abort()
  state.activeRequestController = null
  state.preferenceSyncController?.abort()
  state.preferenceSyncController = null
  state.preferenceSyncTail = Promise.resolve()
  window.clearTimeout(state.simpleChecklistCompletionTimer)
  state.simpleChecklistCompletionTimer = null
}

function userContextIsCurrent(epoch) {
  return epoch === state.userContextEpoch
}

function ensureUserContextCurrent(epoch) {
  if (userContextIsCurrent(epoch)) {
    return
  }
  const error = new Error("用户已切换，已忽略旧账号的异步结果。")
  error.cancelled = true
  error.staleUserContext = true
  throw error
}

function setCurrentUser(user) {
  const nextUser = user || null
  const previousUserId = state.currentUser?.id ?? null
  const nextUserId = nextUser?.id ?? null
  if (previousUserId !== nextUserId) {
    invalidateUserContext()
  }
  state.currentUser = nextUser
  if (!state.currentUser) {
    resetTeamChatState()
  }
  const username = state.currentUser?.username || "未登录"
  const displayName = state.currentUser?.display_name || username
  const roleLabel = state.currentUser?.is_admin || state.currentUser?.role === "admin" ? "管理员" : "用户"
  if (refs.currentUsername) {
    refs.currentUsername.textContent = state.currentUser ? `${displayName} · ${roleLabel}` : username
  }
  if (refs.userAvatar) {
    renderAvatarElement(refs.userAvatar, state.currentUser, "user-avatar")
  }
  updateAdminPanelVisibility()
}

function applyAnonymousShellChrome() {
  // 认证关闭的本地模式没有账号概念；"修改密码/退出/Team Chat"在这里
  // 全是死路（退出甚至会落到一个登不进去的登录页），干脆藏掉。
  refs.changePasswordButton?.classList.add("hidden")
  refs.logoutButton?.classList.add("hidden")
  refs.teamChatButton?.classList.add("hidden")
  refs.simpleSharedResultsSection?.classList.add("hidden")
  if (refs.openProfileButton) {
    refs.openProfileButton.disabled = true
  }
  if (refs.currentUsername) {
    refs.currentUsername.textContent = "本地模式"
  }
}

function renderAvatarElement(element, user, imageClassName = "") {
  if (!element) {
    return
  }
  element.replaceChildren()
  if (user?.avatar_url) {
    const image = document.createElement("img")
    image.src = user.avatar_url
    image.alt = ""
    if (imageClassName) {
      image.className = imageClassName
    }
    element.append(image)
    return
  }
  const label = user?.display_name || user?.username || "?"
  element.textContent = label.slice(0, 1).toUpperCase()
}

async function checkAuthSession({ showLogin = true } = {}) {
  if (state.serverConfig?.auth_enabled === false) {
    setCurrentUser(null)
    applyAnonymousShellChrome()
    enterAppShell()
    return true
  }
  let response
  let data
  try {
    ;({ response, data } = await fetchJSON("/api/me", { cache: "no-store" }))
  } catch {
    // 启动时服务不可达不能变成未处理的 rejection 把 init() 打断；
    // 先落到登录页，手动登录仍然可用。
    setCurrentUser(null)
    if (showLogin) {
      enterAuthGate("login", "暂时连不上服务器，请稍后重试登录。")
    }
    return false
  }
  if (!response.ok) {
    setCurrentUser(null)
    if (showLogin) {
      enterAuthGate("login")
    }
    return false
  }
  setCurrentUser(data.user)
  return true
}

async function refreshUsageSummary() {
  if (state.serverConfig?.auth_enabled === false || !refs.userUsageSummary) {
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/usage", { cache: "no-store" })
    if (!response.ok) {
      refs.userUsageSummary.textContent = "登录后自动统计。"
      return
    }
    const currentUserId = state.currentUser?.id
    const row = Array.isArray(data.users)
      ? data.users.find((item) => item.id === currentUserId)
      : null
    if (!row) {
      refs.userUsageSummary.textContent = "当前用户暂无生成记录。"
      return
    }
    const megabytes = row.saved_bytes ? (row.saved_bytes / 1024 / 1024).toFixed(1) : "0.0"
    refs.userUsageSummary.textContent = `${row.request_count} 次请求 · ${row.image_count} 张图 · ${megabytes} MB`
  } catch (error) {
    if (error?.staleUserContext) {
      return
    }
    refs.userUsageSummary.textContent = "用量统计暂时不可用。"
  }
  await refreshAdminUsers()
  await refreshAdminOrgContext()
  await refreshFeedbackSummary()
  await refreshBugReports()
  await refreshPasswordResetRequests()
  await refreshSharedResults()
  await refreshShareRecipients()
  await refreshGallery()
}

async function refreshImageStats() {
  if (state.serverConfig?.auth_enabled === false || !refs.userImageStats || !state.currentUser) {
    state.userGeneratedImageCount = state.serverConfig?.auth_enabled === false ? 0 : null
    refs.userImageStats?.classList.add("hidden")
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/image-stats", { cache: "no-store" })
    if (!response.ok || !data.stats) {
      state.userGeneratedImageCount = null
      refs.userImageStats.classList.add("hidden")
      return
    }
    const mine = Number(data.stats.current_user_generated_image_count || 0)
    const platform = Number(data.stats.platform_generated_image_count || 0)
    state.userGeneratedImageCount = mine
    refs.userImageStats.textContent = `我的 ${mine} 张 · 平台 ${platform} 张`
    refs.userImageStats.classList.remove("hidden")
  } catch (error) {
    if (error?.staleUserContext) {
      return
    }
    state.userGeneratedImageCount = null
    refs.userImageStats.classList.add("hidden")
  }
}

function updateAdminPanelVisibility() {
  const isAdmin = state.currentUser?.is_admin || state.currentUser?.role === "admin"
  const canManageExecution = canManageExecutionSettings()
  const hasAdminEntry = Boolean(isAdmin || canManageExecution)
  refs.adminPanel?.classList.toggle("hidden", !hasAdminEntry)
  refs.openAdminConsoleButton?.classList.toggle("hidden", !hasAdminEntry)
  refs.adminQuickEntryCard?.classList.toggle("hidden", !hasAdminEntry)
  refs.connectionSettings?.classList.toggle("hidden", !canManageExecution)
  refs.connectionSettingsLink?.classList.toggle("hidden", !canManageExecution)
  refs.debugOutput?.closest("details")?.classList.toggle("hidden", !canManageExecution)
  refs.rawResponseOutput?.closest("details")?.classList.toggle("hidden", !canManageExecution)
  if (!isAdmin) {
    state.adminUsersCache = []
    updateAdminPendingBadges(0)
    if (!hasAdminEntry && refs.adminConsoleModal && !refs.adminConsoleModal.classList.contains("hidden")) {
      closeAdminConsoleModal()
    }
  }
  if (!isAdmin && refs.adminUsersList) {
    refs.adminUsersList.innerHTML = ""
  }
  if (!isAdmin && refs.feedbackRecentList) {
    refs.feedbackRecentList.innerHTML = ""
  }
  if (!isAdmin && refs.adminUserError) {
    refs.adminUserError.textContent = ""
  }
  if (!isAdmin && refs.passwordResetRequestsList) {
    refs.passwordResetRequestsList.innerHTML = ""
  }
}

function canManageExecutionSettings() {
  const isAdmin = state.currentUser?.is_admin || state.currentUser?.role === "admin"
  const trustedLocalMode = state.serverConfig?.auth_enabled === false
    && state.serverConfig?.allow_anonymous_execution_overrides === true
  return Boolean(isAdmin || trustedLocalMode)
}

function canViewExecutionDetails() {
  return canManageExecutionSettings()
}

function executionReviewServiceLabel() {
  return canViewExecutionDetails() ? DEFAULT_RESPONSES_MODEL : "智能检查服务"
}

function formatAdminBytes(bytes) {
  if (!bytes) {
    return "0.0 MB"
  }
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function renderAdminUsers(users) {
  if (Array.isArray(users)) {
    state.adminUsersCache = users
    populateAdminOrgUserSelect(state.adminUsersCache)
  }
  if (!refs.adminUsersList) {
    return
  }
  const sourceUsers = Array.isArray(users) ? users : state.adminUsersCache
  if (!Array.isArray(sourceUsers) || sourceUsers.length === 0) {
    refs.adminUsersList.innerHTML = '<p class="admin-empty">暂无用户。</p>'
    return
  }
  const filtered = filterAdminUsers(sourceUsers, refs.adminUserSearchInput?.value || "")
  if (!filtered.length) {
    refs.adminUsersList.innerHTML = '<p class="admin-empty">没有匹配搜索条件的用户。</p>'
    return
  }
  refs.adminUsersList.innerHTML = filtered.map((user) => {
    const roleLabel = user.role === "admin" ? "管理员" : "普通用户"
    const disabled = user.id === state.currentUser?.id ? "disabled" : ""
    const activeLabel = user.is_active ? "启用" : "停用"
    return `
      <article class="admin-user-row">
        <div>
          <strong>${escapeHTML(user.username || "")}</strong>
          <span>ID ${Number(user.id || 0)} · ${roleLabel} · ${activeLabel}</span>
          <span>${escapeHTML(user.company || "未分配")} · ${escapeHTML(user.department || "未分配")}</span>
        </div>
        <div class="admin-user-usage">
          <span>${Number(user.request_count || 0)} 次</span>
          <span>${Number(user.image_count || 0)} 张</span>
          <span>${formatAdminBytes(Number(user.saved_bytes || 0))}</span>
        </div>
        <div class="admin-user-actions">
          <button class="ghost-button admin-select-user-button" type="button" data-select-user-id="${user.id}">调岗</button>
          <button class="ghost-button admin-delete-user-button" type="button" data-user-id="${user.id}" data-username="${escapeHTML(user.username || "")}" ${disabled}>删除</button>
        </div>
      </article>
    `
  }).join("")
}

function renderAdminOrgUnits(units) {
  state.adminOrgUnits = Array.isArray(units) ? units : []
  if (refs.adminOrgUnitSelect) {
    refs.adminOrgUnitSelect.replaceChildren()
    state.adminOrgUnits.forEach((unit) => {
      const option = document.createElement("option")
      option.value = `${unit.company}\n${unit.department}`
      option.textContent = `${unit.company} · ${unit.department}`
      refs.adminOrgUnitSelect.append(option)
    })
  }
  if (refs.adminOrgUnitsList) {
    if (!state.adminOrgUnits.length) {
      refs.adminOrgUnitsList.innerHTML = '<p class="admin-empty">暂无组织。</p>'
    } else {
      refs.adminOrgUnitsList.innerHTML = state.adminOrgUnits.map((unit) => `
        <article class="feedback-recent-row">
          <div>
            <strong>${escapeHTML(unit.company)} · ${escapeHTML(unit.department)}</strong>
            <span>${unit.is_active ? "启用" : "停用"} · ${escapeHTML(unit.updated_at || "")}</span>
          </div>
        </article>
      `).join("")
    }
  }
}

function renderOrgUnitSelect(select, units, { includeNewlineValue = false } = {}) {
  if (!select) {
    return
  }
  const currentValue = select.value
  select.replaceChildren()
  const source = Array.isArray(units) && units.length
    ? units
    : [{ company: "6renyou", department: "PD & OPS" }]
  source.forEach((unit) => {
    const option = document.createElement("option")
    option.value = includeNewlineValue ? `${unit.company}\n${unit.department}` : unit.company
    option.dataset.company = unit.company
    option.dataset.department = unit.department
    option.textContent = includeNewlineValue ? `${unit.company} · ${unit.department}` : unit.company
    select.append(option)
  })
  if (currentValue && Array.from(select.options).some((option) => option.value === currentValue)) {
    select.value = currentValue
  }
}

function renderDepartmentSelect(select, units, selectedCompany) {
  if (!select) {
    return
  }
  const currentValue = select.value
  const departments = (Array.isArray(units) ? units : [])
    .filter((unit) => unit.company === selectedCompany)
    .map((unit) => unit.department)
  const source = departments.length ? departments : ["PD & OPS"]
  select.replaceChildren()
  Array.from(new Set(source)).forEach((department) => {
    const option = document.createElement("option")
    option.value = department
    option.textContent = department
    select.append(option)
  })
  if (currentValue && source.includes(currentValue)) {
    select.value = currentValue
  }
}

function renderOrgUnitControls() {
  renderOrgUnitSelect(refs.authCompanyInput, state.orgUnits)
  renderDepartmentSelect(refs.authDepartmentInput, state.orgUnits, refs.authCompanyInput?.value || "6renyou")
  renderOrgUnitSelect(refs.adminOrgUnitSelect, state.orgUnits, { includeNewlineValue: true })
  renderOrgUnitSelect(refs.adminAnnouncementOrgSelect, state.orgUnits, { includeNewlineValue: true })
}

async function refreshOrgUnits() {
  try {
    const { response, data } = await fetchJSON("/api/org-units", { cache: "no-store" })
    if (response.ok && Array.isArray(data.org_units)) {
      state.orgUnits = data.org_units
      renderOrgUnitControls()
    }
  } catch {
    renderOrgUnitControls()
  }
}

function renderAdminOrgAudit(events) {
  if (!refs.adminOrgAuditList) {
    return
  }
  const rows = Array.isArray(events) ? events : []
  if (!rows.length) {
    refs.adminOrgAuditList.innerHTML = '<p class="admin-empty">暂无组织调整记录。</p>'
    return
  }
  refs.adminOrgAuditList.innerHTML = rows.slice(0, 8).map((event) => `
    <article class="feedback-recent-row">
      <div>
        <strong>${escapeHTML(event.target_username || `用户 ${event.target_user_id}`)}</strong>
        <span>${escapeHTML(event.actor_username || "系统")} · ${escapeHTML(event.created_at || "")}</span>
      </div>
      <p>${escapeHTML(event.old_company || "未分配")} · ${escapeHTML(event.old_department || "未分配")} → ${escapeHTML(event.new_company || "未分配")} · ${escapeHTML(event.new_department || "未分配")}</p>
      <p>${escapeHTML(event.reason || "未填写原因")}</p>
    </article>
  `).join("")
}

function renderAdminOrgStats(items) {
  if (!refs.adminOrgStatsList) {
    return
  }
  const rows = Array.isArray(items) ? items : []
  if (!rows.length) {
    refs.adminOrgStatsList.innerHTML = '<p class="admin-empty">暂无组织统计。</p>'
    return
  }
  refs.adminOrgStatsList.innerHTML = rows.map((item) => `
    <article class="feedback-recent-row">
      <div>
        <strong>${escapeHTML(item.group?.title || "未命名组织")}</strong>
        <span>${Number(item.users?.member_count || 0)} 人 · ${Number(item.usage?.generated_image_count || 0)} 张图 · ${Number(item.assets?.asset_count || 0)} 个资产</span>
      </div>
      <p>满意 ${Number(item.feedback?.totals?.good || 0)} · 一般 ${Number(item.feedback?.totals?.ok || 0)} · 不好 ${Number(item.feedback?.totals?.bad || 0)}</p>
    </article>
  `).join("")
}

async function refreshAdminOrgContext({ preserveStatus = false } = {}) {
  const isAdmin = state.currentUser?.is_admin || state.currentUser?.role === "admin"
  if (!isAdmin || !refs.adminOrgPanel) {
    return
  }
  if (!preserveStatus) {
    setAdminOrgStatus("")
  }
  try {
    const [orgResponse, auditResponse, statsResponse] = await Promise.all([
      fetchJSON("/api/admin/org-units", { cache: "no-store" }),
      fetchJSON("/api/admin/org-audit", { cache: "no-store" }),
      fetchJSON("/api/admin/org-stats", { cache: "no-store" }),
    ])
    if (orgResponse.response.ok) {
      renderAdminOrgUnits(orgResponse.data.org_units)
      state.orgUnits = Array.isArray(orgResponse.data.org_units) ? orgResponse.data.org_units : state.orgUnits
      renderOrgUnitControls()
    }
    if (auditResponse.response.ok) {
      renderAdminOrgAudit(auditResponse.data.events)
    }
    if (statsResponse.response.ok) {
      renderAdminOrgStats(statsResponse.data.org_stats)
    }
  } catch {
    setAdminOrgStatus("组织信息暂时不可用。")
  }
}

async function submitAdminOrgUnit(event) {
  event.preventDefault()
  if (!refs.adminOrgCompanyInput || !refs.adminOrgDepartmentInput) {
    return
  }
  const company = refs.adminOrgCompanyInput.value.trim()
  const department = refs.adminOrgDepartmentInput.value.trim()
  if (!company || !department) {
    setAdminOrgStatus("请填写公司和部门。")
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/admin/org-units", {
      method: "POST",
      body: JSON.stringify({ company, department }),
    })
    if (!response.ok) {
      setAdminOrgStatus(data.error || "组织创建失败")
      return
    }
    setAdminOrgStatus("组织已更新。", true)
    refs.adminOrgDepartmentInput.value = ""
    await refreshAdminOrgContext({ preserveStatus: true })
  } catch {
    setAdminOrgStatus("组织创建失败。")
  }
}

async function submitAdminUserOrg(event) {
  event.preventDefault()
  const rawUserId = refs.adminOrgUserSelect?.value || refs.adminOrgUserIdInput?.value || 0
  const userId = Number(rawUserId)
  if (refs.adminOrgUserIdInput && userId) {
    refs.adminOrgUserIdInput.value = String(userId)
  }
  const selected = refs.adminOrgUnitSelect?.value || ""
  const [company = "", department = ""] = selected.split("\n")
  if (!userId || !company || !department) {
    setAdminOrgStatus("请选择用户和组织。")
    return
  }
  try {
    const { response, data } = await fetchJSON(`/api/admin/users/${userId}/org`, {
      method: "PUT",
      body: JSON.stringify({
        company,
        department,
        reason: refs.adminOrgReasonInput?.value.trim() || "",
      }),
    })
    if (!response.ok) {
      setAdminOrgStatus(data.error || "组织调整失败")
      return
    }
    setAdminOrgStatus("用户组织已调整。", true)
    if (refs.adminOrgReasonInput) {
      refs.adminOrgReasonInput.value = ""
    }
    await Promise.all([refreshAdminOrgContext({ preserveStatus: true }), refreshAdminUsers()])
  } catch {
    setAdminOrgStatus("组织调整失败。")
  }
}

async function submitAdminGroupAnnouncement(event) {
  event.preventDefault()
  const selected = refs.adminAnnouncementOrgSelect?.value || ""
  const [company = "", department = ""] = selected.split("\n")
  const content = refs.adminAnnouncementContentInput?.value.trim() || ""
  if (!company || !department) {
    setAdminOrgStatus("请选择公告组织。")
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/team-chat/group-announcement", {
      method: "PUT",
      body: JSON.stringify({ company, department, content }),
    })
    if (!response.ok) {
      setAdminOrgStatus(data.error || "群公告保存失败")
      return
    }
    setAdminOrgStatus(content ? "群公告已保存。" : "群公告已清空。", true)
    if (state.teamChatRoom.type === "team") {
      await refreshTeamChatGroupContext()
    }
  } catch {
    setAdminOrgStatus("群公告保存失败。")
  }
}

async function refreshAdminUsers() {
  const isAdmin = state.currentUser?.is_admin || state.currentUser?.role === "admin"
  if (!isAdmin || !refs.adminPanel) {
    return
  }
  if (refs.adminUserError) {
    refs.adminUserError.textContent = ""
  }
  try {
    const { response, data } = await fetchJSON("/api/admin/users", { cache: "no-store" })
    if (!response.ok) {
      if (refs.adminUserError) {
        refs.adminUserError.textContent = data.error || "无法读取用户列表"
      }
      return
    }
    renderAdminUsers(data.users)
  } catch {
    if (refs.adminUserError) {
      refs.adminUserError.textContent = "用户列表暂时不可用。"
    }
  }
}

function renderFeedbackSummary(summary) {
  const totals = summary?.totals || {}
  if (refs.feedbackGoodCount) {
    refs.feedbackGoodCount.textContent = String(totals.good || 0)
  }
  if (refs.feedbackOkCount) {
    refs.feedbackOkCount.textContent = String(totals.ok || 0)
  }
  if (refs.feedbackBadCount) {
    refs.feedbackBadCount.textContent = String(totals.bad || 0)
  }
  if (refs.feedbackSummaryRate) {
    const totalCount = Number(summary?.total_count || 0)
    refs.feedbackSummaryRate.textContent = totalCount
      ? `满意率 ${(Number(summary.satisfaction_rate || 0) * 100).toFixed(1)}% · 共 ${totalCount} 条反馈`
      : "暂无反馈。"
  }
  if (!refs.feedbackRecentList) {
    return
  }
  const recent = Array.isArray(summary?.recent) ? summary.recent : []
  if (!recent.length) {
    refs.feedbackRecentList.innerHTML = '<p class="admin-empty">暂无近期反馈。</p>'
    return
  }
  refs.feedbackRecentList.innerHTML = recent.slice(0, 6).map((item) => {
    const label = item.rating === "good" ? "满意" : item.rating === "ok" ? "一般" : "不好"
    const reason = item.reason || "未填写原因"
    return `
      <article class="feedback-recent-row">
        <div>
          <strong>${escapeHTML(label)} · ${escapeHTML(item.username || "")}</strong>
          <span>${escapeHTML(item.mode || "生成")} · ${escapeHTML(item.model || "")}</span>
        </div>
        <p>${escapeHTML(reason)}</p>
      </article>
    `
  }).join("")
}

async function refreshFeedbackSummary() {
  const isAdmin = state.currentUser?.is_admin || state.currentUser?.role === "admin"
  if (!isAdmin || !refs.adminFeedbackSummary) {
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/feedback/summary", { cache: "no-store" })
    if (response.ok) {
      renderFeedbackSummary(data)
    }
  } catch {
    if (refs.feedbackSummaryRate) {
      refs.feedbackSummaryRate.textContent = "满意度统计暂时不可用。"
    }
  }
}

function renderBugReports(reports) {
  if (!refs.bugReportsList) {
    return
  }
  if (!Array.isArray(reports) || !reports.length) {
    refs.bugReportsList.innerHTML = '<p class="admin-empty">暂无 Bug 反馈。</p>'
    return
  }
  refs.bugReportsList.innerHTML = reports.slice(0, 8).map((report) => `
    <article class="feedback-recent-row">
      <div>
        <strong>${escapeHTML(report.title || "Bug 反馈")} · ${escapeHTML(report.username || "")}</strong>
        <span>${escapeHTML(report.notification_status || "not_configured")} · ${escapeHTML(report.created_at || "")}</span>
      </div>
      <p>${escapeHTML(report.description || "")}</p>
    </article>
  `).join("")
}

async function refreshBugReports() {
  const isAdmin = state.currentUser?.is_admin || state.currentUser?.role === "admin"
  if (!isAdmin || !refs.bugReportsList) {
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/bug-reports", { cache: "no-store" })
    if (response.ok) {
      renderBugReports(data.reports)
    }
  } catch {
    refs.bugReportsList.innerHTML = '<p class="admin-empty">Bug 反馈暂时不可用。</p>'
  }
}

function createPasswordResetRequestRow(item) {
  const row = document.createElement("article")
  row.className = "password-reset-row"

  const header = document.createElement("div")
  header.className = "password-reset-row-main"

  const title = document.createElement("strong")
  title.textContent = item.matched_user
    ? `${item.matched_username || item.username} 申请找回密码`
    : `${item.username || item.username_normalized} 未匹配到账号`

  const meta = document.createElement("span")
  const timeText = item.created_at ? ` · ${item.created_at}` : ""
  const emailText = item.email_available
    ? `邮箱 ${item.email_masked || "已填写"}${item.email_sent_at ? " · 已发邮件" : ""}`
    : "无邮箱，需管理员兜底"
  meta.textContent = item.matched_user
    ? `${emailText}${timeText}`
    : `请先核对用户名${timeText}`

  header.append(title, meta)
  row.append(header)

  if (!item.matched_user || !item.user_id) {
    const hint = document.createElement("p")
    hint.className = "password-reset-hint"
    hint.textContent = "该申请没有匹配到现有账号，可能是用户输错了用户名。"
    row.append(hint)
    return row
  }

  const form = document.createElement("form")
  form.className = "password-reset-admin-form"
  form.dataset.userId = String(item.user_id)

  const input = document.createElement("input")
  input.type = "password"
  input.name = "password"
  input.autocomplete = "new-password"
  input.minLength = 8
  input.maxLength = 256
  input.placeholder = "输入新密码"
  input.required = true

  const button = document.createElement("button")
  button.className = "ghost-button"
  button.type = "submit"
  button.textContent = "重置"

  form.append(input, button)
  row.append(form)
  return row
}

function renderPasswordResetRequests(requests) {
  updateAdminPendingBadges(countPendingPasswordResets(requests))
  if (!refs.passwordResetRequestsList) {
    return
  }
  refs.passwordResetRequestsList.replaceChildren()
  if (!Array.isArray(requests) || !requests.length) {
    const empty = document.createElement("p")
    empty.className = "admin-empty"
    empty.textContent = "暂无待处理找回申请。"
    refs.passwordResetRequestsList.append(empty)
    return
  }
  const fragment = document.createDocumentFragment()
  requests.forEach((item) => {
    fragment.append(createPasswordResetRequestRow(item))
  })
  refs.passwordResetRequestsList.append(fragment)
}

async function refreshPasswordResetRequests() {
  const isAdmin = state.currentUser?.is_admin || state.currentUser?.role === "admin"
  if (!isAdmin || !refs.passwordResetRequestsList) {
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/admin/password-reset-requests", { cache: "no-store" })
    if (response.ok) {
      renderPasswordResetRequests(data.requests)
    }
  } catch {
    refs.passwordResetRequestsList.innerHTML = '<p class="admin-empty">密码找回申请暂时不可用。</p>'
  }
}

async function submitPasswordResetAdminForm(form) {
  const userId = form?.dataset?.userId
  const input = form?.querySelector('input[name="password"]')
  const button = form?.querySelector("button")
  const password = input?.value || ""
  if (!userId || password.length < 8) {
    setStatusMessage("请输入至少 8 位新密码。")
    return
  }
  if (button) {
    button.disabled = true
  }
  try {
    const { response, data } = await fetchJSON(`/api/admin/users/${encodeURIComponent(userId)}/password`, {
      method: "PUT",
      body: JSON.stringify({ password }),
    })
    if (!response.ok) {
      setError(data.error || "重置密码失败")
      return
    }
    if (input) {
      input.value = ""
    }
    setStatusMessage("密码已重置，用户旧会话已失效。")
    await refreshPasswordResetRequests()
    await refreshAdminUsers()
  } catch {
    setError("重置密码时网络连接错误")
  } finally {
    if (button) {
      button.disabled = false
    }
  }
}

async function submitAdminCreateUser(event) {
  event.preventDefault()
  const username = refs.adminNewUsernameInput?.value.trim() || ""
  const password = refs.adminNewPasswordInput?.value || ""
  const role = refs.adminNewRoleSelect?.value || "user"
  if (refs.adminUserError) {
    refs.adminUserError.textContent = ""
  }
  if (!username || password.length < 8) {
    if (refs.adminUserError) {
      refs.adminUserError.textContent = "请填写用户名和至少 8 位密码。"
    }
    return
  }
  if (refs.adminCreateUserButton) {
    refs.adminCreateUserButton.disabled = true
  }
  try {
    const { response, data } = await fetchJSON("/api/admin/users", {
      method: "POST",
      body: JSON.stringify({ username, password, role }),
    })
    if (!response.ok) {
      if (refs.adminUserError) {
        refs.adminUserError.textContent = data.error || "创建用户失败"
      }
      return
    }
    if (refs.adminNewUsernameInput) {
      refs.adminNewUsernameInput.value = ""
    }
    if (refs.adminNewPasswordInput) {
      refs.adminNewPasswordInput.value = ""
    }
    if (refs.adminNewRoleSelect) {
      refs.adminNewRoleSelect.value = "user"
    }
    await refreshAdminUsers()
    await refreshUsageSummary()
  } catch {
    if (refs.adminUserError) {
      refs.adminUserError.textContent = "网络连接错误"
    }
  } finally {
    if (refs.adminCreateUserButton) {
      refs.adminCreateUserButton.disabled = false
    }
  }
}

async function deleteAdminUser(userId) {
  if (!userId) {
    return
  }
  if (refs.adminUserError) {
    refs.adminUserError.textContent = ""
  }
  try {
    const { response, data } = await fetchJSON(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: "DELETE",
    })
    if (!response.ok) {
      if (refs.adminUserError) {
        refs.adminUserError.textContent = data.error || "删除用户失败"
      }
      return
    }
    await refreshAdminUsers()
    await refreshUsageSummary()
  } catch {
    if (refs.adminUserError) {
      refs.adminUserError.textContent = "网络连接错误"
    }
  }
}

function updateFeedbackPanelVisibility() {
  const hasResult = Boolean(state.resultPreview?.src)
  const canSubmitFeedback = hasResult && !currentResultIsShared()
  refs.resultFeedbackPanel?.classList.toggle("hidden", !canSubmitFeedback)
  if (!canSubmitFeedback) {
    refs.feedbackReasonPanel?.classList.add("hidden")
    refs.shareResultPanel?.classList.add("hidden")
  }
}

function buildFeedbackPayload(rating, reason = "") {
  const candidate = state.resultCandidates[state.selectedCandidateIndex] || {}
  return {
    rating,
    reason,
    prompt: state.lastResultPrompt || "",
    mode: state.lastResultMode || "",
    model: state.lastResultModel || "",
    generated_image_id: candidate.generated_image_id || state.lastResultImage?.generatedImageId || null,
    saved_image_path: candidate.saved_image_path || state.lastResultImage?.savedPath || "",
    saved_image_url: serverShareableImageUrl(candidate),
  }
}

function selectedGeneratedImageId() {
  const candidate = state.resultCandidates[state.selectedCandidateIndex] || {}
  return candidate.generated_image_id || state.lastResultImage?.generatedImageId || null
}

function selectedPromptRecipe() {
  const recipeId = refs.promptRecipeSelect?.value || state.selectedRecipeId || ""
  return state.promptRecipes.find((recipe) => recipe.id === recipeId) || null
}

function professionalPromptRecipes() {
  return state.promptRecipes.filter((recipe) => PROFESSIONAL_PROMPT_RECIPE_IDS.has(recipe.id))
}

function promptRecipeAppendText(recipe = selectedPromptRecipe()) {
  if (!recipe?.prompt_suffix) {
    return ""
  }
  return [
    `配方辅助（${recipe.title} · ${recipe.version || "v1"}，只追加质量要求，不覆盖原提示词）：`,
    recipe.prompt_suffix,
  ].join("\n")
}

function buildEffectiveGeneratePrompt() {
  const originalPrompt = refs.generatePromptInput.value.trim()
  const recipe = selectedPromptRecipe()
  const promptMode = state.promptMode === "recipe" && recipe ? "recipe" : "free"
  const recipeText = promptMode === "recipe" ? promptRecipeAppendText(recipe) : ""
  const effectivePrompt = [originalPrompt, recipeText].filter(Boolean).join("\n\n")
  return {
    originalPrompt,
    effectivePrompt,
    promptMode,
    recipe,
  }
}

function isLegacyProgramLayoutBackgroundPrompt(value) {
  const normalized = String(value || "").replace(/\s+/g, "")
  if (!normalized) {
    return false
  }
  const hasBackgroundIntent = ["无文字背景底图", "无字背景底图", "生成背景底图"].some((marker) => normalized.includes(marker))
  const hasProgramLayoutIntent = ["后续程序排版", "用于程序排版", "程序排版中文", "程序覆盖", "中文由程序"].some((marker) => normalized.includes(marker))
  const forbidsText = ["不生成任何可读文字", "不要生成文字内容", "不生成文字内容", "不要生成任何可读文字"].some((marker) => normalized.includes(marker))
  return hasBackgroundIntent && hasProgramLayoutIntent && forbidsText
}

function legacyProgramLayoutPromptMessage() {
  return "检测到旧程序排版背景底图提示词：它会要求 AI 生成空背景。请改成包含标题、榜单正文和全部可见文案的最终海报提示词。"
}

function rejectLegacyProgramLayoutBackgroundPrompt(prompt) {
  if (!isLegacyProgramLayoutBackgroundPrompt(prompt)) {
    return false
  }
  appendDebugLine("参数校验失败：旧程序排版背景底图提示词", { code: "legacy_layout_background_prompt" })
  setError(legacyProgramLayoutPromptMessage())
  refs.generatePromptInput.focus()
  return true
}

function normalizeTextContractItem(value) {
  return String(value || "")
    .replace(/[“”"']/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[：:，,；;、.\s]+|[：:，,；;、.\s]+$/g, "")
}

function addTextContractItem(items, value) {
  const cleaned = normalizeTextContractItem(value)
  if (!cleaned || cleaned.length < 2 || cleaned.length > 160) {
    return
  }
  if (!items.includes(cleaned)) {
    items.push(cleaned)
  }
}

function extractTextReplacementPairs(prompt) {
  const text = String(prompt || "")
  const pairs = []
  const seen = new Set()
  const addPair = (fromValue, toValue) => {
    const from = normalizeTextContractItem(fromValue)
    const to = normalizeTextContractItem(toValue)
    if (!from || !to || from === to) {
      return
    }
    const key = `${from}\u0000${to}`
    if (!seen.has(key)) {
      pairs.push({ from, to })
      seen.add(key)
    }
  }

  const quotedPattern = /把\s*[“"']\s*([^”"']{1,200}?)\s*[”"']\s*(?:改成|替换成|换成|改为|变成)\s*[“"']\s*([^”"']{1,200}?)\s*[”"']/giu
  for (const match of text.matchAll(quotedPattern)) {
    addPair(match[1], match[2])
  }

  for (const line of text.split(/\n+/)) {
    for (const match of line.matchAll(TEXT_REPLACEMENT_RE)) {
      addPair(match[1], match[2])
    }
  }
  return pairs
}

function extractLabeledVisibleText(prompt) {
  const text = String(prompt || "")
  const items = []
  for (const match of text.matchAll(TEXT_CONTRACT_LABEL_RE)) {
    const value = normalizeTextContractItem(match[1])
    value
      .split(/\s*[|｜]\s*|\s{2,}/)
      .forEach((part) => addTextContractItem(items, part))
  }
  return items
}

function extractQuotedVisibleText(prompt) {
  const items = []
  for (const match of String(prompt || "").matchAll(/[“"']([^”"'\n]{2,120})[”"']/gu)) {
    addTextContractItem(items, match[1])
  }
  return items
}

function buildVisibleTextContract(prompt) {
  const required = []
  const forbidden = []
  const replacements = extractTextReplacementPairs(prompt)
  replacements.forEach((pair) => {
    addTextContractItem(forbidden, pair.from)
    addTextContractItem(required, pair.to)
  })
  ;[...extractLabeledVisibleText(prompt), ...extractQuotedVisibleText(prompt)].forEach((item) => {
    if (!forbidden.includes(item)) {
      addTextContractItem(required, item)
    }
  })
  return {
    required: required.slice(0, TEXT_CONTRACT_MAX_ITEMS),
    forbidden: forbidden.slice(0, TEXT_CONTRACT_MAX_ITEMS),
    replacements,
  }
}

function formatVisibleTextContractPrompt(contract) {
  const required = Array.isArray(contract?.required) ? contract.required : []
  const forbidden = Array.isArray(contract?.forbidden) ? contract.forbidden : []
  if (!required.length && !forbidden.length) {
    return ""
  }
  const lines = [
    VISIBLE_TEXT_CONTRACT_HEADING,
    "必须出现以下文字，逐字一致；主标题/核心标题支持高识别度商业美术字、东方书法笔意标题或杂志封面级定制艺术字造型（严禁廉价促销爆炸贴与刺眼霓虹描边），但不能换字、漏字、增字或改顺序；正文、地名、日期、序号、说明和贴士统一用细黑体清晰可读。",
    ...required.map((item) => `- ${item}`),
  ]
  if (forbidden.length) {
    lines.push("旧文字不得继续出现；如果输入图里存在这些旧字，必须替换或清除：")
    lines.push(...forbidden.map((item) => `- ${item}`))
  }
  lines.push("验收标准：成图中任一必需短语缺失、错字、同音替换、繁简误换、数字符号错误或旧文字残留，都视为失败。")
  return lines.join("\n")
}

function updatePromptModeUI() {
  if (refs.promptModeInputs?.length) {
    state.promptMode = refs.promptModeInputs.find((input) => input.checked)?.value || "free"
  } else if (!state.promptMode) {
    state.promptMode = "free"
  }
  refs.recipeAssistPanel?.classList.toggle("hidden", state.promptMode !== "recipe")
  updatePromptRecipeSummary()
  updateEffectivePromptPreview()
}

function updatePromptRecipeSummary() {
  const recipe = selectedPromptRecipe()
  if (!refs.promptRecipeSummary) {
    return
  }
  if (state.promptMode !== "recipe") {
    refs.promptRecipeSummary.textContent = "精确提示词模式会把你写的提示词作为主输入原样发送。"
    return
  }
  if (!recipe) {
    refs.promptRecipeSummary.textContent = "选择一个配方后，可查看和追加最终发送提示词；配方不会自动覆盖你的意图。"
    return
  }
  refs.promptRecipeSummary.textContent = `${recipe.summary || ""} ${recipe.guidance || ""}`.trim()
}

function updateEffectivePromptPreview() {
  if (!refs.effectivePromptPreview) {
    return
  }
  const { effectivePrompt, originalPrompt } = buildEffectiveGeneratePrompt()
  refs.effectivePromptPreview.textContent = effectivePrompt || originalPrompt || "先输入提示词。"
}

function renderPromptRecipes() {
  renderSimpleScenarioCards()
  renderSimpleGlobalTemplateLibrary()
  renderProGlobalTemplateDrawer()
  if (!refs.promptRecipeSelect) {
    return
  }
  refs.promptRecipeSelect.replaceChildren()
  const placeholder = document.createElement("option")
  placeholder.value = ""
  placeholder.textContent = "选择配方"
  refs.promptRecipeSelect.append(placeholder)
  professionalPromptRecipes().forEach((recipe) => {
      const option = document.createElement("option")
      option.value = recipe.id
      option.textContent = recipe.title
      refs.promptRecipeSelect.append(option)
    })
  if (state.selectedRecipeId) {
    refs.promptRecipeSelect.value = state.selectedRecipeId
  }
  updatePromptRecipeSummary()
  updateEffectivePromptPreview()
  renderPromptRecipeCards()
}

async function loadPromptRecipes() {
  renderSimpleScenarioLoading()
  try {
    const { response, data } = await fetchJSON("api/recipes", { cache: "no-store" })
    if (!response.ok) {
      state.promptRecipes = []
      renderPromptRecipes()
      return
    }
    state.promptRecipes = Array.isArray(data.recipes) ? data.recipes : []
    renderPromptRecipes()
  } catch {
    state.promptRecipes = []
    renderPromptRecipes()
  }
}

function createSpriteIcon(name, className = "ux-icon") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use")
  svg.setAttribute("class", className)
  svg.setAttribute("aria-hidden", "true")
  use.setAttribute("href", `icons.svg#icon-${name}`)
  svg.append(use)
  return svg
}

function replaceWithIconLabel(element, iconName, label) {
  if (!element) {
    return
  }
  const text = document.createElement("span")
  text.textContent = label
  element.replaceChildren(createSpriteIcon(iconName), text)
}

function simpleSceneRecipes() {
  return state.promptRecipes
    .filter((recipe) => recipe?.scene_card)
    .slice()
    .sort((left, right) => Number(left.scene_card.order || 0) - Number(right.scene_card.order || 0))
}

function simpleSceneRecipe(recipeId = state.simpleDraft.scenarioId) {
  return simpleSceneRecipes().find((recipe) => recipe.id === recipeId) || null
}

function simpleDraftSnapshot() {
  return {
    scenarioId: state.simpleDraft.scenarioId || "",
    view: state.simpleDraft.view === "form" ? "form" : "picker",
    values: Object.fromEntries(
      Object.entries(state.simpleDraft.values || {}).map(([key, value]) => [
        key,
        Array.isArray(value) ? [...value] : value,
      ]),
    ),
  }
}

function simpleDraftHasContent() {
  return Object.values(state.simpleDraft.values || {}).some((value) => (
    Array.isArray(value)
      ? value.some((item) => String(item || "").trim())
      : String(value || "").trim()
  ))
}

function restoreSimpleDraft(snapshot) {
  const recipeId = typeof snapshot?.scenarioId === "string" ? snapshot.scenarioId : ""
  const sourceValues = snapshot?.values && typeof snapshot.values === "object" ? snapshot.values : {}
  state.simpleDraft = {
    scenarioId: recipeId,
    view: snapshot?.view === "form" && recipeId ? "form" : "picker",
    values: Object.fromEntries(
      Object.entries(sourceValues).map(([key, value]) => [
        key,
        Array.isArray(value) ? [...value] : typeof value === "string" ? value : "",
      ]),
    ),
  }
}

function initialSimpleFieldValue(field, sceneCard) {
  if (field.kind === "list") {
    return [""]
  }
  if (field.kind === "chips") {
    return []
  }
  if (field.kind === "select") {
    return field.default_value || field.options?.[0]?.value || ""
  }
  if (field.kind === "size") {
    return field.default_value || field.options?.[0]?.value || sceneCard.default_size || "1024x1024"
  }
  return typeof field.default_value === "string" ? field.default_value : ""
}

function initialSimpleValues(recipe) {
  const sceneCard = recipe?.scene_card || {}
  return Object.fromEntries(
    (sceneCard.fields || []).map((field) => [field.name, initialSimpleFieldValue(field, sceneCard)]),
  )
}

function updateSimpleFieldValue(fieldName, nextValue) {
  state.simpleDraft = {
    ...state.simpleDraft,
    values: {
      ...state.simpleDraft.values,
      [fieldName]: Array.isArray(nextValue) ? [...nextValue] : nextValue,
    },
  }
  renderSimpleInlineTextPreview()
  clearSimpleFormAlert()
  scheduleWorkspacePersist()
}

function simpleSceneIconName(recipe) {
  return SIMPLE_SCENE_ICONS[recipe.id] || (recipe.scene_card?.submit?.kind === "edit" ? "edit" : "image")
}

function renderSimpleScenarioLoading() {
  if (!refs.simpleScenarioGrid) {
    return
  }
  refs.simpleScenarioGrid.setAttribute("aria-busy", "true")
  refs.simpleScenarioGrid.replaceChildren()
  for (let index = 0; index < 7; index += 1) {
    const skeleton = document.createElement("div")
    skeleton.className = "simple-scenario-loading"
    skeleton.setAttribute("aria-hidden", "true")
    refs.simpleScenarioGrid.append(skeleton)
  }
}

function renderSimpleScenarioCards() {
  if (!refs.simpleScenarioGrid) {
    return
  }
  refs.simpleScenarioGrid.setAttribute("aria-busy", "false")
  refs.simpleScenarioGrid.replaceChildren()
  const recipes = simpleSceneRecipes()
  if (!recipes.length) {
    const alert = document.createElement("div")
    alert.className = "ux-alert ux-alert-error"
    const copy = document.createElement("span")
    copy.textContent = "场景暂时不可用，请切到专业模式继续。"
    alert.append(createSpriteIcon("exclamation-circle"), copy)
    refs.simpleScenarioGrid.append(alert)
    return
  }

  recipes.forEach((recipe) => {
    const scene = recipe.scene_card
    const card = document.createElement("button")
    card.type = "button"
    card.className = "simple-scenario-card"
    card.dataset.scenarioId = recipe.id
    card.setAttribute("aria-label", `${scene.title}：${scene.subtitle}`)

    const cover = document.createElement("img")
    cover.src = scene.cover
    cover.alt = ""
    cover.loading = "eager"

    const icon = document.createElement("span")
    icon.className = "simple-scenario-icon"
    icon.append(createSpriteIcon(simpleSceneIconName(recipe)))

    const badgeText = resolveSimpleScenarioBadge(recipe)
    let badge = null
    if (badgeText) {
      badge = document.createElement("span")
      badge.className = "simple-scenario-badge"
      badge.textContent = badgeText
    }

    const copy = document.createElement("span")
    copy.className = "simple-scenario-copy"
    const title = document.createElement("strong")
    title.textContent = scene.title
    const subtitle = document.createElement("span")
    subtitle.textContent = scene.subtitle
    copy.append(title, subtitle)

    let cardLoadingIcon = null
    if (scene.submit?.kind === "edit") {
      const uploadHint = document.createElement("span")
      uploadHint.className = "simple-scenario-upload-hint"
      uploadHint.append(createSpriteIcon("upload"), document.createTextNode("点击、拖拽或粘贴图片"))
      copy.append(uploadHint)
      cardLoadingIcon = createSpriteIcon("loading", "ux-icon simple-scenario-card-loading")
      bindLatestFileReadControls(card, refs.simpleEditImageInput, FILE_READ_CHANNELS.editImage)
      card.addEventListener("click", () => refs.simpleEditImageInput?.click())
      ;["dragenter", "dragover"].forEach((eventName) => {
        card.addEventListener(eventName, (event) => {
          event.preventDefault()
          card.classList.add("dragging")
        })
      })
      ;["dragleave", "dragend", "drop"].forEach((eventName) => {
        card.addEventListener(eventName, (event) => {
          event.preventDefault()
          if (eventName !== "drop") {
            card.classList.remove("dragging")
          }
        })
      })
      card.addEventListener("drop", (event) => {
        card.classList.remove("dragging")
        const file = event.dataTransfer?.files?.[0]
        if (file) {
          void handleSimpleEditImageFile(file)
        }
      })
    } else {
      card.addEventListener("click", () => openSimpleScenario(recipe.id))
    }

    card.append(cover, icon, copy)
    if (badge) {
      card.append(badge)
    }
    if (cardLoadingIcon) {
      card.append(cardLoadingIcon)
    }
    refs.simpleScenarioGrid.append(card)
  })
}

async function handleSimpleEditImageFile(file) {
  const recipe = simpleSceneRecipes().find((item) => item.scene_card?.submit?.kind === "edit")
  if (!recipe || !file) {
    return
  }
  const contextIsCurrent = () => state.uiMode === "simple"
    && state.simpleDraft.view === "picker"
  try {
    return await runLatestFileRead(FILE_READ_CHANNELS.editImage, file, useImageFile, {
      contextIsCurrent: contextIsCurrent,
      onApplied: () => {
        openSimpleScenario(recipe.id)
        updateSimpleFieldValue("image", file.name)
        renderSimpleScenarioForm()
        setError("")
      },
    })
  } catch (error) {
    if (!contextIsCurrent()) {
      return false
    }
    setSimpleFormAlert(error.message || "无法读取这张图片。")
    setError(error.message, error.details)
    return false
  }
}

function showSimpleScenarioPicker() {
  invalidateLatestFileReads()
  state.simpleDraft = {
    ...state.simpleDraft,
    view: "picker",
  }
  refs.simpleScenarioPicker?.classList.remove("hidden")
  refs.simpleScenarioForm?.classList.add("hidden")
  refs.simpleGlobalTemplateForm?.classList.add("hidden")
  setSimpleWorkflowStep(1)
  clearSimpleFormAlert()
  clearSimpleTplAlert()
  scheduleWorkspacePersist()
}

function openSimpleScenario(recipeId) {
  const recipe = simpleSceneRecipe(recipeId)
  if (!recipe) {
    setSimpleFormAlert("这个场景暂时不可用。")
    return
  }
  if (state.simpleDraft.scenarioId !== recipeId || state.simpleDraft.view !== "form") {
    invalidateLatestFileReads()
  }
  const values = state.simpleDraft.scenarioId === recipeId
    ? state.simpleDraft.values
    : initialSimpleValues(recipe)
  state.simpleDraft = {
    scenarioId: recipeId,
    view: "form",
    values: Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, Array.isArray(value) ? [...value] : value]),
    ),
  }
  refs.simpleScenarioPicker?.classList.add("hidden")
  refs.simpleGlobalTemplateForm?.classList.add("hidden")
  refs.simpleScenarioForm?.classList.remove("hidden")
  setSimpleWorkflowStep(2)
  markSimpleChecklistStep(1)
  renderSimpleScenarioForm()
  scheduleWorkspacePersist()
}

function simpleFieldLabel(field) {
  const row = document.createElement("div")
  row.className = "simple-field-label"
  const isTextControl = !field.kind || field.kind === "text" || field.kind === "textarea" || field.kind === "select"
  const label = document.createElement(isTextControl ? "label" : "span")
  if (isTextControl) {
    label.htmlFor = `simple-field-${field.name}`
  }
  label.textContent = field.label
  if (field.required) {
    const required = document.createElement("span")
    required.className = "simple-field-required"
    required.textContent = " *"
    label.append(required)
  }
  row.append(label)
  if (field.max_items) {
    const hint = document.createElement("small")
    hint.textContent = `最多 ${field.max_items} 条`
    row.append(hint)
  }
  return row
}

function renderSimpleTextField(field, value) {
  const shell = document.createElement("div")
  shell.className = "simple-input-shell"
  const input = document.createElement(field.kind === "textarea" ? "textarea" : "input")
  input.className = field.kind === "textarea" ? "simple-textarea" : "simple-input"
  input.id = `simple-field-${field.name}`
  input.dataset.simpleField = field.name
  input.name = field.name
  input.required = Boolean(field.required)
  input.placeholder = field.placeholder || ""
  input.value = typeof value === "string" ? value : ""
  if (field.kind !== "textarea") {
    input.type = "text"
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.isComposing && !(event.ctrlKey || event.metaKey)) {
        event.preventDefault()
      }
    })
  }
  input.addEventListener("input", () => updateSimpleFieldValue(field.name, input.value))
  const spinner = document.createElement("span")
  spinner.className = "simple-input-loading"
  spinner.setAttribute("aria-hidden", "true")
  spinner.append(createSpriteIcon("loading"))
  shell.append(input, spinner)
  return shell
}

function renderSimpleListField(field, value) {
  const wrapper = document.createElement("div")
  wrapper.className = "simple-dynamic-list"
  const values = Array.isArray(value) && value.length ? [...value] : [""]
  const maxItems = Math.max(1, Number(field.max_items) || 8)
  function currentSimpleListValues() {
    const current = state.simpleDraft.values[field.name]
    return Array.isArray(current) ? [...current] : [...values]
  }

  values.forEach((itemValue, index) => {
    const row = document.createElement("div")
    row.className = "simple-dynamic-row"
    const input = document.createElement("input")
    input.type = "text"
    input.className = "simple-dynamic-input"
    input.dataset.simpleField = field.name
    input.value = itemValue
    input.placeholder = field.placeholder || `第 ${index + 1} 条`
    input.setAttribute("aria-label", `${field.label} ${index + 1}`)
    input.addEventListener("input", () => {
      const nextValues = currentSimpleListValues()
        .map((current, currentIndex) => currentIndex === index ? input.value : current)
      updateSimpleFieldValue(field.name, nextValues)
    })
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || event.isComposing || event.ctrlKey || event.metaKey) {
        return
      }
      event.preventDefault()
      const currentRows = currentSimpleListValues()
      if (currentRows.length < maxItems) {
        const nextValues = [...currentRows, ""]
        updateSimpleFieldValue(field.name, nextValues)
        renderSimpleScenarioForm()
        refs.simpleScenarioFields?.querySelectorAll(`[data-simple-field="${field.name}"]`)?.item(nextValues.length - 1)?.focus()
      }
    })

    const remove = document.createElement("button")
    remove.type = "button"
    remove.className = "ux-icon-button"
    remove.title = "删除这一条"
    remove.setAttribute("aria-label", `删除${field.label}第 ${index + 1} 条`)
    remove.disabled = values.length <= 1
    remove.append(createSpriteIcon("delete"))
    remove.addEventListener("click", () => {
      updateSimpleFieldValue(
        field.name,
        currentSimpleListValues().filter((_, currentIndex) => currentIndex !== index),
      )
      renderSimpleScenarioForm()
    })
    row.append(input, remove)
    wrapper.append(row)
  })

  const add = document.createElement("button")
  add.type = "button"
  add.className = "ux-button ux-button-secondary simple-add-row"
  add.disabled = values.length >= maxItems
  add.append(createSpriteIcon("plus"), document.createTextNode("添加一条"))
  add.addEventListener("click", () => {
    const nextValues = [...currentSimpleListValues(), ""]
    updateSimpleFieldValue(field.name, nextValues)
    renderSimpleScenarioForm()
    refs.simpleScenarioFields?.querySelectorAll(`[data-simple-field="${field.name}"]`)?.item(nextValues.length - 1)?.focus()
  })
  wrapper.append(add)
  return wrapper
}

function renderSimpleChipsField(field, value) {
  const wrapper = document.createElement("div")
  wrapper.className = "simple-chip-grid"
  const selected = new Set(Array.isArray(value) ? value : [])
  ;(field.options || []).forEach((option) => {
    const chip = document.createElement("label")
    chip.className = "simple-chip"
    const input = document.createElement("input")
    input.type = "checkbox"
    input.name = `simple-${field.name}`
    input.value = option.value
    input.checked = selected.has(option.value)
    const text = document.createElement("span")
    text.textContent = option.label
    input.addEventListener("change", () => {
      const currentSelected = new Set(
        Array.isArray(state.simpleDraft.values[field.name]) ? state.simpleDraft.values[field.name] : [],
      )
      if (input.checked) {
        currentSelected.add(option.value)
      } else {
        currentSelected.delete(option.value)
      }
      updateSimpleFieldValue(field.name, [...currentSelected])
    })
    chip.append(input, text)
    wrapper.append(chip)
  })
  return wrapper
}

function renderSimpleSelectField(field, value) {
  const select = document.createElement("select")
  select.className = "simple-select"
  select.id = `simple-field-${field.name}`
  select.dataset.simpleField = field.name
  select.name = field.name
  select.required = Boolean(field.required)
  const currentValue = typeof value === "string" && value
    ? value
    : field.default_value || field.options?.[0]?.value || ""
  ;(field.options || []).forEach((option) => {
    const opt = document.createElement("option")
    opt.value = option.value
    opt.textContent = option.description ? `${option.label} — ${option.description}` : option.label
    opt.selected = option.value === currentValue
    select.append(opt)
  })
  select.addEventListener("change", () => updateSimpleFieldValue(field.name, select.value))
  return select
}

function renderSimpleSizeField(field, value, recipe) {
  const wrapper = document.createElement("div")
  wrapper.className = "simple-size-grid"
  wrapper.setAttribute("role", "radiogroup")
  wrapper.setAttribute("aria-label", field.label)
  ;(field.options || []).forEach((option) => {
    const label = document.createElement("label")
    label.className = "simple-size-option"
    const input = document.createElement("input")
    input.type = "radio"
    input.name = `simple-size-${recipe.id}`
    input.value = option.value
    input.checked = option.value === value
    const content = document.createElement("span")
    const title = document.createElement("strong")
    title.textContent = option.label
    content.append(title)
    if (option.description) {
      const description = document.createElement("small")
      description.textContent = option.description
      content.append(description)
    }
    input.addEventListener("change", () => {
      if (input.checked) {
        updateSimpleFieldValue(field.name, option.value)
      }
    })
    label.append(input, content)
    wrapper.append(label)
  })
  return wrapper
}

function latestFileReadChannelIsBusy(channel) {
  return state.latestFileReadBusyChannels.has(channel)
}

function latestFileReadInteractionBlocked(channel) {
  return state.isBusy || latestFileReadChannelIsBusy(channel)
}

function syncLatestFileReadControls(channel = "") {
  document.querySelectorAll("[data-latest-file-read-channel]").forEach((control) => {
    const controlChannel = control.dataset.latestFileReadChannel || ""
    if (channel && controlChannel !== channel) {
      return
    }
    const busy = state.isBusy || latestFileReadChannelIsBusy(controlChannel)
    if ("disabled" in control) {
      control.disabled = busy
    }
    control.setAttribute("aria-disabled", String(busy))
    if (busy) {
      control.setAttribute("aria-busy", "true")
    } else {
      control.removeAttribute("aria-busy")
    }
  })
}

function bindLatestFileReadControls(primaryControl, input, channel) {
  ;[primaryControl, input].filter(Boolean).forEach((control) => {
    control.dataset.latestFileReadChannel = channel
    const busy = state.isBusy || latestFileReadChannelIsBusy(channel)
    if ("disabled" in control) {
      control.disabled = busy
    }
    control.setAttribute("aria-disabled", String(busy))
    if (busy) {
      control.setAttribute("aria-busy", "true")
    } else {
      control.removeAttribute("aria-busy")
    }
  })
  syncLatestFileReadControls(channel)
}

function beginLatestFileRead(channel, contextIsCurrent = null) {
  const sequence = Number(state.latestFileReadSequences[channel] || 0) + 1
  state.latestFileReadSequences = {
    ...state.latestFileReadSequences,
    [channel]: sequence,
  }
  state.latestFileReadBusyChannels = new Set([...state.latestFileReadBusyChannels, channel])
  const request = {
    channel,
    sequence,
    userContextEpoch: state.userContextEpoch,
    latestFileReadEpoch: state.latestFileReadEpoch,
    contextIsCurrent,
  }
  syncLatestFileReadControls(channel)
  return request
}

function latestFileReadRequestOwnsBusyState(request) {
  return request.latestFileReadEpoch === state.latestFileReadEpoch
    && state.latestFileReadSequences[request.channel] === request.sequence
}

function latestFileReadRequestIsCurrent(request) {
  return latestFileReadRequestOwnsBusyState(request)
    && request.userContextEpoch === state.userContextEpoch
    && request.contextIsCurrent?.() !== false
}

function staleLatestFileReadError() {
  const error = new Error("图片选择已更新，已忽略较早的读取结果。")
  error.cancelled = true
  error.staleLatestFileRead = true
  return error
}

function ensureLatestFileReadCurrent(request) {
  if (!latestFileReadRequestIsCurrent(request)) {
    throw staleLatestFileReadError()
  }
}

function finishLatestFileRead(request) {
  if (!latestFileReadRequestOwnsBusyState(request)) {
    return
  }
  const nextBusyChannels = new Set(state.latestFileReadBusyChannels)
  nextBusyChannels.delete(request.channel)
  state.latestFileReadBusyChannels = nextBusyChannels
  syncLatestFileReadControls(request.channel)
}

function invalidateLatestFileReadChannel(channel) {
  state.latestFileReadSequences = {
    ...state.latestFileReadSequences,
    [channel]: Number(state.latestFileReadSequences[channel] || 0) + 1,
  }
  const nextBusyChannels = new Set(state.latestFileReadBusyChannels)
  nextBusyChannels.delete(channel)
  state.latestFileReadBusyChannels = nextBusyChannels
  syncLatestFileReadControls(channel)
}

function invalidateLatestFileReadChannels(...channels) {
  channels.forEach((channel) => invalidateLatestFileReadChannel(channel))
}

function invalidateLatestFileReads() {
  state.latestFileReadEpoch += 1
  state.latestFileReadSequences = {}
  state.latestFileReadBusyChannels = new Set()
  syncLatestFileReadControls()
}

async function runLatestFileRead(channel, file, reader, { contextIsCurrent = null, onApplied = null } = {}) {
  const request = beginLatestFileRead(channel, contextIsCurrent)
  try {
    const result = await reader(file, {
      commitGuard: () => ensureLatestFileReadCurrent(request),
    })
    ensureLatestFileReadCurrent(request)
    onApplied?.(result)
    return true
  } catch (error) {
    if (error?.staleLatestFileRead || !latestFileReadRequestIsCurrent(request)) {
      return false
    }
    throw error
  } finally {
    finishLatestFileRead(request)
  }
}

function latestFileReadChannelForSimpleRecipe(recipe) {
  return recipe.scene_card?.submit?.kind === "edit"
    ? FILE_READ_CHANNELS.editImage
    : FILE_READ_CHANNELS.materialReference
}

function simpleImageAsset(recipe) {
  return recipe.scene_card?.submit?.kind === "edit"
    ? state.editImage
    : state.materialReferenceImage || state.generateReferenceImage
}

async function useSimpleImageFieldFile(recipe, field, file) {
  const channel = latestFileReadChannelForSimpleRecipe(recipe)
  const contextIsCurrent = () => state.uiMode === "simple"
    && state.simpleDraft.view === "form"
    && state.simpleDraft.scenarioId === recipe.id
  const reader = recipe.scene_card?.submit?.kind === "edit" ? useImageFile : useMaterialReferenceFile
  try {
    return await runLatestFileRead(channel, file, reader, {
      contextIsCurrent: contextIsCurrent,
      onApplied: () => {
        updateSimpleFieldValue(field.name, file.name)
        renderSimpleScenarioForm()
        setError("")
      },
    })
  } catch (error) {
    if (!contextIsCurrent()) {
      return false
    }
    setSimpleFormAlert(error.message || "无法读取这张图片。")
    setError(error.message, error.details)
    return false
  }
}

function renderSimpleImageField(field, recipe) {
  const wrapper = document.createElement("div")
  wrapper.className = "simple-upload-field"
  const input = document.createElement("input")
  input.type = "file"
  input.accept = "image/*"
  input.className = "hidden"
  input.dataset.simpleImageField = field.name
  const channel = latestFileReadChannelForSimpleRecipe(recipe)

  const dropzone = document.createElement("button")
  dropzone.type = "button"
  dropzone.className = "simple-upload-zone"
  bindLatestFileReadControls(dropzone, input, channel)
  const copy = document.createElement("span")
  copy.className = "simple-upload-copy"
  const title = document.createElement("strong")
  const asset = simpleImageAsset(recipe)
  title.textContent = asset ? "已选择图片" : field.required ? "选择一张图片" : "添加参考图（可选）"
  const description = document.createElement("span")
  description.textContent = asset?.name || "点击、拖拽或粘贴图片"
  copy.append(title, description)
  const defaultIcon = createSpriteIcon(asset ? "check" : "upload", "ux-icon simple-upload-default-icon")
  const loadingIcon = createSpriteIcon("loading", "ux-icon simple-upload-loading")
  dropzone.append(defaultIcon, loadingIcon, copy)
  dropzone.addEventListener("click", () => input.click())
  input.addEventListener("change", () => {
    const file = input.files?.[0]
    input.value = ""
    if (file) {
      void useSimpleImageFieldFile(recipe, field, file)
    }
  })
  ;["dragenter", "dragover"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault()
      dropzone.classList.add("dragging")
    })
  })
  ;["dragleave", "dragend", "drop"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault()
      if (eventName !== "drop") {
        dropzone.classList.remove("dragging")
      }
    })
  })
  dropzone.addEventListener("drop", (event) => {
    dropzone.classList.remove("dragging")
    const file = event.dataTransfer?.files?.[0]
    if (file) {
      void useSimpleImageFieldFile(recipe, field, file)
    }
  })
  wrapper.append(dropzone, input)
  if (!field.required && asset) {
    const clearButton = document.createElement("button")
    clearButton.type = "button"
    clearButton.className = "ux-button ux-button-secondary simple-upload-clear"
    clearButton.disabled = state.isBusy
    clearButton.append(createSpriteIcon("delete"), document.createTextNode("移除参考图"))
    clearButton.addEventListener("click", () => {
      clearGenerateReferenceImage()
      updateSimpleFieldValue(field.name, "")
      renderSimpleScenarioForm()
      setError("")
    })
    wrapper.append(clearButton)
  }
  return wrapper
}

function renderSimpleScenarioForm() {
  const recipe = simpleSceneRecipe()
  if (!recipe || !refs.simpleScenarioFields) {
    showSimpleScenarioPicker()
    return
  }
  const defaults = initialSimpleValues(recipe)
  state.simpleDraft = {
    ...state.simpleDraft,
    values: {
      ...defaults,
      ...state.simpleDraft.values,
    },
  }
  const scene = recipe.scene_card
  refs.simpleScenarioTitle.textContent = scene.title
  refs.simpleScenarioSubtitle.textContent = scene.subtitle
  refs.simpleScenarioFields.replaceChildren()
  ;(scene.fields || []).forEach((field) => {
    const fieldWrap = document.createElement("div")
    fieldWrap.className = "simple-field"
    fieldWrap.dataset.simpleFieldWrap = field.name
    const value = state.simpleDraft.values[field.name]
    let control
    if (field.kind === "list") {
      control = renderSimpleListField(field, value)
    } else if (field.kind === "chips") {
      control = renderSimpleChipsField(field, value)
    } else if (field.kind === "select") {
      control = renderSimpleSelectField(field, value)
    } else if (field.kind === "size") {
      control = renderSimpleSizeField(field, value, recipe)
    } else if (field.kind === "image") {
      control = renderSimpleImageField(field, recipe)
    } else {
      control = renderSimpleTextField(field, value)
    }
    fieldWrap.append(simpleFieldLabel(field), control)
    refs.simpleScenarioFields.append(fieldWrap)
  })
  renderSimpleGenerateButton()
  renderSimpleInlineTextPreview()
  syncSimpleBusyControls(state.isBusy)
  clearSimpleFormAlert()
}

function setSimpleFormAlert(message) {
  if (!refs.simpleFormAlert || !refs.simpleFormAlertText) {
    return
  }
  refs.simpleFormAlertText.textContent = String(message || "")
  refs.simpleFormAlert.classList.toggle("hidden", !message)
}

function clearSimpleFormAlert() {
  setSimpleFormAlert("")
  refs.simpleScenarioFields?.querySelectorAll(".invalid").forEach((element) => element.classList.remove("invalid"))
}

function simpleTemplateValue(field, value) {
  if (field.kind === "list") {
    return (Array.isArray(value) ? value : [])
      .map((item) => String(item || "").trim())
      .filter(Boolean)
      .map((item) => `- ${item}`)
      .join("\n")
  }
  if (field.kind === "chips") {
    return (Array.isArray(value) ? value : []).map((item) => String(item || "").trim()).filter(Boolean).join("、")
  }
  if (field.kind === "image" || field.kind === "size") {
    return ""
  }
  return String(value || "").trim()
}

function assembleSimpleScenarioPrompt(recipe = simpleSceneRecipe()) {
  if (!recipe?.scene_card) {
    return ""
  }
  const brandPrompt = compileBrandScenarioPrompt(recipe, state.simpleDraft.values)
  if (brandPrompt) {
    return brandPrompt
  }
  const fields = new Map((recipe.scene_card.fields || []).map((field) => [field.name, field]))
  const renderedValues = new Map(
    [...fields].map(([fieldName, field]) => [
      fieldName,
      simpleTemplateValue(field, state.simpleDraft.values[fieldName]),
    ]),
  )
  const placeholderPattern = /\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g
  const templateLines = String(recipe.scene_card.template || "")
    .split("\n")
    .filter((line) => {
      const fieldNames = [...line.matchAll(placeholderPattern)].map((match) => match[1])
      return !fieldNames.length || fieldNames.some((fieldName) => renderedValues.get(fieldName))
    })
  const assembled = templateLines
    .join("\n")
    .replace(placeholderPattern, (_, fieldName) => renderedValues.get(fieldName) || "")
  return assembled
    .replace(/([：:])(?=- )/g, "$1\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function simpleRequiredFieldMissing(field, recipe) {
  if (!field.required) {
    return false
  }
  if (field.kind === "image") {
    return !simpleImageAsset(recipe)
  }
  const value = state.simpleDraft.values[field.name]
  if (Array.isArray(value)) {
    return !value.some((item) => String(item || "").trim())
  }
  return !String(value || "").trim()
}

function validateSimpleScenario(recipe) {
  const missing = (recipe.scene_card?.fields || []).find((field) => simpleRequiredFieldMissing(field, recipe))
  if (missing) {
    const fieldWrap = refs.simpleScenarioFields?.querySelector(`[data-simple-field-wrap="${missing.name}"]`)
    const input = fieldWrap?.querySelector("input, textarea, select, button")
    input?.classList.add("invalid")
    input?.focus()
    setSimpleFormAlert(`请填写${missing.label}。`)
    return false
  }
  const brandValidation = validateBrandScenarioValues(recipe, state.simpleDraft.values)
  if (!brandValidation.ok) {
    const fieldWrap = brandValidation.fieldName
      ? refs.simpleScenarioFields?.querySelector(`[data-simple-field-wrap="${brandValidation.fieldName}"]`)
      : null
    const input = fieldWrap?.querySelector("input, textarea, select, button")
    input?.classList.add("invalid")
    input?.focus()
    setSimpleFormAlert(brandValidation.message)
    return false
  }
  return true
}

function simpleEditSourceSize(asset = state.editImage) {
  const rawWidth = Math.round(Number(asset?.width || asset?.saved_image_width || 0))
  const rawHeight = Math.round(Number(asset?.height || asset?.saved_image_height || 0))
  if (rawWidth <= 0 || rawHeight <= 0) {
    return "auto"
  }
  const aspectRatio = Math.max(rawWidth / rawHeight, rawHeight / rawWidth)
  if (aspectRatio > 3) {
    return "auto"
  }
  const maxSide = 3840
  const maxPixels = 8_294_400
  const scale = Math.min(
    1,
    maxSide / rawWidth,
    maxSide / rawHeight,
    Math.sqrt(maxPixels / (rawWidth * rawHeight)),
  )
  const clampedWidth = Math.max(256, Math.min(maxSide, Math.floor((rawWidth * scale) / 2) * 2))
  const clampedHeight = Math.max(256, Math.min(maxSide, Math.floor((rawHeight * scale) / 2) * 2))
  if (
    Math.max(clampedWidth / clampedHeight, clampedHeight / clampedWidth) > 3
    || clampedWidth * clampedHeight > maxPixels
  ) {
    return "auto"
  }
  return `${clampedWidth}x${clampedHeight}`
}

function syncSimpleScenarioToProfessional(recipe, prompt, { preserveSceneRecipe = true } = {}) {
  const scene = recipe.scene_card
  const useRecipe = scene.submit?.kind === "generate"
    && recipe.id !== "free-create"
    && (preserveSceneRecipe || PROFESSIONAL_PROMPT_RECIPE_IDS.has(recipe.id))
  state.selectedRecipeId = useRecipe ? recipe.id : ""
  if (refs.promptRecipeSelect) {
    refs.promptRecipeSelect.value = state.selectedRecipeId
  }
  state.promptMode = useRecipe ? "recipe" : "free"
  refs.promptModeInputs.forEach((input) => {
    input.checked = input.value === state.promptMode
  })

  const useGisItineraryV2 = scene.submit?.kind === "itinerary"
    || (recipe.id === "itinerary-overview-poster" && String(state.simpleDraft.values.variant || "map-overview") !== "pure-overview")

  if (useGisItineraryV2) {
    setMode("itinerary", { autoLoadLatest: false })
    state.itineraryCustomHubs = null
    refs.itineraryTitleInput.value = String(state.simpleDraft.values.title || "").trim() || DEFAULT_ITINERARY_TITLE
    refs.itinerarySubtitleInput.value = String(state.simpleDraft.values.subtitle || "").trim()
    const rawCities = String(state.simpleDraft.values.cities || "").trim()
    const rawDaily = String(state.simpleDraft.values.itinerary || "").trim()
    const combinedDesc = [
      rawCities ? `途经城市：${rawCities}` : "",
      rawDaily,
    ].filter(Boolean).join("\n") || prompt
    refs.itineraryDescriptionInput.value = combinedDesc
    const variantVal = String(state.simpleDraft.values.variant || "map-overview")
    if (refs.itineraryLayoutSelect) {
      refs.itineraryLayoutSelect.value = variantVal === "standalone-map" ? "full-map" : (variantVal === "map-overview" ? "map-journal" : "auto")
    }
    if (refs.itineraryRouteProductIdInput) {
      refs.itineraryRouteProductIdInput.value = String(state.simpleDraft.values.itinerary_id || "").trim()
    }
    const reqSize = normalizeItinerarySizeValue(state.simpleDraft.values.size || scene.default_size || "auto")
    refs.itinerarySizeSelect.value = reqSize
  } else if (scene.submit?.kind === "edit") {
    setMode("edit", { autoLoadLatest: false })
    refs.editPromptInput.value = prompt
    setGenerateSize(simpleEditSourceSize())
  } else {
    setMode("generate", { autoLoadLatest: false })
    setGenerateIntent("fresh")
    refs.generatePromptInput.value = prompt
    const effectiveSize = resolveEffectiveScenarioSize(recipe, state.simpleDraft.values)
    setGenerateSize(String(effectiveSize || scene.default_size || "auto"))
  }
  updatePromptCounters()
  updatePromptModeUI()
  updateEffectivePromptPreview()
  scheduleWorkspacePersist()
}

async function submitSimpleScenario(event) {
  event?.preventDefault()
  if (state.isBusy) {
    return
  }
  const recipe = simpleSceneRecipe()
  if (!recipe || !validateSimpleScenario(recipe)) {
    return
  }
  const prompt = assembleSimpleScenarioPrompt(recipe)
  if (!prompt) {
    setSimpleFormAlert("请先填写要生成的内容。")
    return
  }

  syncSimpleScenarioToProfessional(recipe, prompt)
  setSimpleWorkflowStep(2)
  const useGisItineraryV2 = recipe.scene_card.submit?.kind === "itinerary"
    || (recipe.id === "itinerary-overview-poster" && String(state.simpleDraft.values.variant || "map-overview") !== "pure-overview")
  if (useGisItineraryV2) {
    await submitAIItineraryMap()
  } else if (recipe.scene_card.submit?.kind === "edit") {
    await submitEdit()
  } else {
    await submitGenerate()
  }
  updateSimpleResultSurface()
}

function setSimpleWorkflowStep(step) {
  refs.simpleWorkflowSteps.forEach((item) => {
    const itemStep = Number(item.dataset.simpleWorkflowStep || 0)
    const wasDone = item.classList.contains("done")
    item.classList.toggle("current", itemStep === step)
    item.classList.toggle("done", itemStep < step)
    if (itemStep === step) {
      item.setAttribute("aria-current", "step")
    } else {
      item.removeAttribute("aria-current")
    }
    if (!wasDone && itemStep < step) {
      item.classList.add("just-completed")
      window.setTimeout(() => item.classList.remove("just-completed"), 300)
    }
    const marker = item.querySelector(".simple-step-marker")
    if (marker && itemStep < step) {
      marker.replaceChildren(createSpriteIcon("check"))
    } else if (marker && itemStep === step && state.isBusy) {
      marker.replaceChildren(createSpriteIcon("loading"))
    } else if (marker) {
      marker.textContent = String(itemStep)
    }
  })
}

function simpleChecklistEligible() {
  return state.simpleFirstRunEligible === true
}

function loadSimpleChecklistState() {
  const stored = loadJSON(simpleChecklistStorageKey(), {})
  const serverCompleted = state.userPreferences?.simple_checklist_completed === true
  const steps = Array.isArray(stored.steps)
    ? [...new Set(stored.steps.map(Number).filter((step) => [1, 2, 3].includes(step)))]
    : []
  state.simpleChecklist = {
    steps,
    dismissed: Boolean(stored.dismissed),
    completed: Boolean(stored.completed) || serverCompleted,
  }
}

function saveSimpleChecklistState(storageKey = simpleChecklistStorageKey()) {
  saveJSON(storageKey, {
    steps: [...state.simpleChecklist.steps],
    dismissed: state.simpleChecklist.dismissed,
    completed: state.simpleChecklist.completed,
  })
}

function renderSimpleChecklist() {
  if (!refs.simpleFirstRunChecklist) {
    return
  }
  const visible = state.uiMode === "simple"
    && simpleChecklistEligible()
    && !state.simpleChecklist.dismissed
    && !state.simpleChecklist.completed
  refs.simpleFirstRunChecklist.classList.toggle("hidden", !visible)
  refs.simpleChecklistSteps.forEach((item) => {
    const step = Number(item.dataset.simpleChecklistStep || 0)
    const done = state.simpleChecklist.steps.includes(step)
    item.classList.toggle("done", done)
    const marker = item.querySelector(".simple-check-icon")
    if (marker && done) {
      marker.replaceChildren(createSpriteIcon("check"))
    } else if (marker) {
      marker.textContent = String(step)
    }
  })
}

function markSimpleChecklistStep(step) {
  if (!simpleChecklistEligible() || state.simpleChecklist.steps.includes(step)) {
    return
  }
  const steps = [...state.simpleChecklist.steps, step].sort((left, right) => left - right)
  state.simpleChecklist = {
    ...state.simpleChecklist,
    steps,
  }
  saveSimpleChecklistState()
  renderSimpleChecklist()
  if (steps.length === 3 && refs.simpleFirstRunChecklist) {
    refs.simpleFirstRunChecklist.classList.add("complete")
    const completionUserContextEpoch = state.userContextEpoch
    const completionStorageKey = simpleChecklistStorageKey()
    window.clearTimeout(state.simpleChecklistCompletionTimer)
    state.simpleChecklistCompletionTimer = window.setTimeout(() => {
      state.simpleChecklistCompletionTimer = null
      if (
        !userContextIsCurrent(completionUserContextEpoch)
        || completionStorageKey !== simpleChecklistStorageKey()
      ) {
        return
      }
      state.simpleChecklist = {
        ...state.simpleChecklist,
        completed: true,
      }
      saveSimpleChecklistState(completionStorageKey)
      void syncUserPreferences({
        quiet: false,
        endpoint: "/api/preferences/simple-checklist",
        method: "PATCH",
        preferencesPayload: { completed: true },
      })
      refs.simpleFirstRunChecklist?.classList.remove("complete")
      renderSimpleChecklist()
    }, 600)
  }
}

function dismissSimpleChecklist() {
  state.simpleChecklist = {
    ...state.simpleChecklist,
    dismissed: true,
  }
  saveSimpleChecklistState()
  renderSimpleChecklist()
}

function median(values) {
  if (!values.length) {
    return null
  }
  const sorted = [...values].sort((left, right) => left - right)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

function updateSimpleTimingEstimate() {
  if (!refs.simpleTimingEstimate) {
    return
  }
  const elapsedValues = state.generationJobs
    .filter((job) => job.status === "succeeded" && Number(job.elapsed_ms) > 0)
    .map((job) => Number(job.elapsed_ms))
  const medianMs = median(elapsedValues)
  refs.simpleTimingEstimate.textContent = medianMs
    ? `最近平均约 ${Math.max(0.1, medianMs / 60000).toFixed(1)} 分钟`
    : "通常需要 1–3 分钟"
}

function renderSimpleGenerateButton() {
  const recipe = simpleSceneRecipe()
  const label = state.isBusy ? "生成中" : recipe?.scene_card?.submit?.label || "开始创作"
  replaceWithIconLabel(refs.simpleGenerateButton, state.isBusy ? "loading" : "send", label)
  refs.simpleGenerateButton?.classList.toggle("is-loading", state.isBusy)
  if (refs.simpleGenerateButton) {
    refs.simpleGenerateButton.disabled = state.isBusy
    refs.simpleGenerateButton.setAttribute("aria-busy", String(state.isBusy))
  }
}

function syncSimpleBusyControls(isBusy) {
  const controls = refs.simpleScenarioFields?.querySelectorAll("input, textarea, select, button") || []
  controls.forEach((control) => {
    if (control.matches(".simple-upload-zone, input[data-simple-image-field]")) {
      const channel = control.dataset.latestFileReadChannel || ""
      const uploadBusy = isBusy || latestFileReadChannelIsBusy(channel)
      control.disabled = uploadBusy
      if (control.matches(".simple-upload-zone")) {
        if (uploadBusy) {
          control.setAttribute("aria-busy", "true")
        } else {
          control.removeAttribute("aria-busy")
        }
      }
      return
    }
    const textControl = control.matches('textarea, input:not([type]), input[type="text"]')
    if (isBusy) {
      control.dataset.simpleBusyDisabled = String(Boolean(control.disabled))
      if (textControl) {
        control.dataset.simpleBusyReadOnly = String(Boolean(control.readOnly))
        control.readOnly = true
        control.setAttribute("aria-busy", "true")
      } else {
        control.disabled = true
        if (control.matches(".simple-upload-zone")) {
          control.setAttribute("aria-busy", "true")
        }
      }
      return
    }
    if (textControl) {
      control.readOnly = control.dataset.simpleBusyReadOnly === "true"
      control.removeAttribute("aria-busy")
      delete control.dataset.simpleBusyReadOnly
    }
    if (control.matches(".simple-upload-zone")) {
      control.removeAttribute("aria-busy")
    }
    if ("simpleBusyDisabled" in control.dataset) {
      control.disabled = control.dataset.simpleBusyDisabled === "true"
      delete control.dataset.simpleBusyDisabled
    }
  })
}

function closeSimpleMoreActions() {
  refs.simpleMoreActionsMenu?.classList.add("hidden")
  refs.simpleMoreActionsButton?.setAttribute("aria-expanded", "false")
}

function updateSimpleMoreActionStates() {
  const sharedResult = currentResultIsShared()
  const actions = Object.fromEntries(
    Array.from(refs.simpleMoreActionsMenu?.querySelectorAll("[data-simple-result-action]") || [])
      .map((button) => [button.dataset.simpleResultAction, button]),
  )
  if (actions.zoom) actions.zoom.disabled = !state.resultPreview?.src
  if (actions.original) actions.original.disabled = refs.downloadOriginalButton?.disabled !== false
  if (actions.versions) actions.versions.disabled = sharedResult || refs.showVersionsButton?.disabled !== false
  if (actions.group) actions.group.disabled = sharedResult || refs.saveGroupAssetButton?.disabled !== false
  if (actions.copy) actions.copy.disabled = !state.lastResultPrompt
  if (actions.organize) actions.organize.disabled = sharedResult || !selectedGeneratedImageId()
}

function updateResultActionLabelsForMode() {
  if (state.uiMode === "simple") {
    replaceWithIconLabel(refs.downloadButton, "download", "下载成品")
    replaceWithIconLabel(refs.continueEditButton, "edit", "改这张图")
    replaceWithIconLabel(refs.startVariantButton, "refresh", "再来一张同款")
    const good = refs.feedbackRatingButtons.find((button) => button.dataset.rating === "good")
    const bad = refs.feedbackRatingButtons.find((button) => button.dataset.rating === "bad")
    replaceWithIconLabel(good, "check", "满意")
    replaceWithIconLabel(bad, "refresh", "不满意，换一张")
    if (refs.submitBadFeedbackButton) {
      replaceWithIconLabel(refs.submitBadFeedbackButton, "refresh", "提交并换一张")
    }
  } else {
    refs.downloadButton.textContent = refs.downloadButton.dataset.professionalLabel
      || (refs.downloadButton.classList.contains("download-ready-logo") ? "下载带 6 人游 LOGO 成品" : "下载图像")
    refs.continueEditButton.textContent = "继续编辑"
    refs.startVariantButton.textContent = "基于结果再生成"
    refs.feedbackRatingButtons.forEach((button) => {
      button.textContent = button.dataset.rating === "good" ? "满意" : button.dataset.rating === "ok" ? "一般" : "不好"
    })
    if (refs.submitBadFeedbackButton) {
      refs.submitBadFeedbackButton.textContent = "提交原因"
    }
  }
}

function updateSimpleResultSurface() {
  const hasResult = Boolean(state.resultPreview?.src)
  const hasFailure = refs.resultPreviewEmpty?.classList.contains("failure")
  const showEmpty = state.uiMode === "simple" && !hasResult && !state.isBusy && !hasFailure
  refs.simpleResultEmpty?.classList.toggle("hidden", !showEmpty)
  if (refs.simpleShareResultButton) {
    refs.simpleShareResultButton.disabled = !selectedGeneratedImageId() || state.isBusy || currentResultIsShared()
  }
  updateSimpleMoreActionStates()
  updateResultActionLabelsForMode()
  if (state.uiMode === "simple") {
    const inStep2 = state.simpleDraft.view === "form" || state.simpleDraft.view === "global-template"
    setSimpleWorkflowStep(hasResult ? 3 : inStep2 ? 2 : 1)
  }
}

function setResultSizeWarning(message = "") {
  const text = String(message || "").trim()
  if (refs.resultSizeWarningText) {
    refs.resultSizeWarningText.textContent = text
  }
  refs.resultSizeWarning?.classList.toggle("hidden", !text)
}

function resolveResultCountNotice(payload, returnedCount) {
  if (payload?.transport !== "responses-image") {
    return ""
  }
  const requestedCount = Math.max(
    0,
    Math.floor(Number(payload?.requested_sample_count ?? payload?.sample_count) || 0),
  )
  const actualCount = Math.max(0, Math.floor(Number(returnedCount) || 0))
  return requestedCount > 1 && actualCount < requestedCount
    ? `本次请求 ${requestedCount} 张，上游返回 ${actualCount} 张`
    : ""
}

function setResultCountNotice(message = "") {
  const text = String(message || "").trim()
  if (refs.resultCountNoticeText) {
    refs.resultCountNoticeText.textContent = text
  }
  refs.resultCountNotice?.classList.toggle("hidden", !text)
}

function normalizeUiMode(value) {
  return UI_MODES.has(value) ? value : ""
}

function resolveInitialUiMode() {
  const preferenceMode = normalizeUiMode(state.userPreferences?.ui_mode)
  if (preferenceMode) {
    return preferenceMode
  }
  if (state.serverConfig?.auth_enabled === false) {
    const localMode = normalizeUiMode(loadJSON(uiModeStorageKey(), ""))
    if (localMode) {
      return localMode
    }
  }
  const workspaceMode = normalizeUiMode(state.workspaceUiMode)
  if (workspaceMode) {
    return workspaceMode
  }
  return "professional"
}

function applyUiMode(mode, { persist = false, sync = false } = {}) {
  const normalized = normalizeUiMode(mode) || "professional"
  if (normalized !== state.uiMode) {
    invalidateLatestFileReads()
  }
  const leavingSimpleMode = state.uiMode === "simple" && normalized === "professional"
  if (leavingSimpleMode && state.simpleDraft.view === "global-template" && state.simpleGlobalTpl.activeId) {
    const activeTpl = getGlobalTemplateById(state.simpleGlobalTpl.activeId)
    if (activeTpl) {
      state.proGlobalTpl.activeId = activeTpl.id
      state.proGlobalTpl.values = { ...state.simpleGlobalTpl.values }
      state.proGlobalTpl.lowerLayout = state.simpleGlobalTpl.lowerLayout || activeTpl.defaultLayout
      state.proGlobalTpl.lightingMood = state.simpleGlobalTpl.lightingMood || "template-default"
      state.proGlobalTpl.fontStyle = state.simpleGlobalTpl.fontStyle || activeTpl.defaultFont
      state.proGlobalTpl.dirtyManualPrompt = false
      setGenerateSize(refs.simpleTplSizeSelect?.value || activeTpl.defaultSize || "1088x2240")
      renderProActiveTemplatePanel()
      syncProPromptFromTemplate()
    }
  } else {
    const simpleRecipe = simpleSceneRecipe()
    const simplePrompt = leavingSimpleMode ? assembleSimpleScenarioPrompt(simpleRecipe) : ""
    if (simpleRecipe && simplePrompt) {
      syncSimpleScenarioToProfessional(simpleRecipe, simplePrompt, { preserveSceneRecipe: false })
    }
  }
  state.uiMode = normalized
  const simple = normalized === "simple"
  document.body.classList.toggle("ui-simple-mode", simple)
  document.body.classList.toggle("ui-professional-mode", !simple)
  document.body.dataset.uiMode = normalized
  refs.simpleModePanel?.classList.toggle("hidden", !simple)
  if (refs.uiModeToggleLabel) {
    refs.uiModeToggleLabel.textContent = simple ? "切到专业模式" : "简洁模式"
  }
  if (refs.uiModeToggleButton) {
    refs.uiModeToggleButton.title = simple ? "切到专业模式" : "切到简洁模式"
  }
  refs.resultPanelTitle.textContent = simple ? "成品预览" : "结果对比"
  refs.resultPanelSubtitle.textContent = simple ? "生成完成后可放大查看" : "并排查看源图与结果图"
  const toggleUse = refs.uiModeToggleButton?.querySelector("use")
  toggleUse?.setAttribute("href", simple ? "icons.svg#icon-settings" : "icons.svg#icon-list")
  const showPromoStage = !simple && state.activeMode === "promo"
  const showCoverStage = !simple && state.activeMode === "cover"
  refs.promoStagePanel?.classList.toggle("hidden", !showPromoStage)
  refs.coverStagePanel?.classList.toggle("hidden", !showCoverStage)
  refs.resultPanel?.classList.toggle("hidden", showPromoStage || showCoverStage)
  if (showPromoStage) {
    redrawPromoStage()
  }
  if (showCoverStage) {
    redrawCoverStage()
  }

  if (simple) {
    renderSimpleScenarioCards()
    renderSimpleGlobalTemplateLibrary()
    if (state.simpleDraft.view === "global-template" && getGlobalTemplateById(state.simpleGlobalTpl.activeId)) {
      refs.simpleScenarioPicker?.classList.add("hidden")
      refs.simpleScenarioForm?.classList.add("hidden")
      refs.simpleGlobalTemplateForm?.classList.remove("hidden")
      renderSimpleGlobalTemplateForm()
    } else if (simpleSceneRecipe() && state.simpleDraft.view === "form") {
      refs.simpleScenarioPicker?.classList.add("hidden")
      refs.simpleGlobalTemplateForm?.classList.add("hidden")
      refs.simpleScenarioForm?.classList.remove("hidden")
      renderSimpleScenarioForm()
    } else {
      refs.simpleScenarioPicker?.classList.remove("hidden")
      refs.simpleScenarioForm?.classList.add("hidden")
      refs.simpleGlobalTemplateForm?.classList.add("hidden")
    }
  } else {
    closeSimpleMoreActions()
    closeProMoreActions()
  }
  updateSimpleResultSurface()
  renderReviewCopyForMode()
  renderSimpleChecklist()

  if (persist && state.serverConfig?.auth_enabled === false) {
    saveJSON(uiModeStorageKey(), normalized)
  }
  if (sync) {
    void syncUserPreferences({
      quiet: false,
      endpoint: "/api/preferences/ui-mode",
      method: "PATCH",
      preferencesPayload: uiModePreferencesPayload(),
    })
  }
  scheduleWorkspacePersist()
}

function initializeUiMode() {
  state.simpleFirstRunEligible = state.history.length === 0 && Number(state.userGeneratedImageCount || 0) === 0
  loadSimpleChecklistState()
  applyUiMode(resolveInitialUiMode(), {
    persist: true,
    sync: false,
  })
}

function renderPromptRecipeCards() {
  if (!refs.promptRecipeCards) {
    return
  }
  refs.promptRecipeCards.replaceChildren()
  const recipes = professionalPromptRecipes()
  if (!recipes.length) {
    const empty = document.createElement("p")
    empty.className = "helper-text"
    empty.textContent = "配方库暂时不可用；你仍然可以使用精确提示词生成。"
    refs.promptRecipeCards.append(empty)
    return
  }
  recipes.forEach((recipe) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "prompt-recipe-card"
    button.classList.toggle("active", recipe.id === (refs.promptRecipeSelect?.value || state.selectedRecipeId))
    button.dataset.recipeId = recipe.id

    const title = document.createElement("strong")
    title.textContent = recipe.title
    const category = document.createElement("span")
    category.textContent = recipe.category || "创作配方"
    const summary = document.createElement("p")
    summary.textContent = recipe.summary || recipe.guidance || ""
    const keywords = document.createElement("small")
    keywords.textContent = Array.isArray(recipe.recommended_keywords)
      ? recipe.recommended_keywords.join(" / ")
      : ""

    button.append(title, category, summary, keywords)
    button.addEventListener("click", () => selectPromptRecipe(recipe.id, { enableRecipeMode: true }))
    refs.promptRecipeCards.append(button)
  })
}

function selectPromptRecipe(recipeId, { enableRecipeMode = false } = {}) {
  state.selectedRecipeId = recipeId || ""
  if (refs.promptRecipeSelect) {
    refs.promptRecipeSelect.value = state.selectedRecipeId
  }
  if (enableRecipeMode) {
    state.promptMode = "recipe"
    refs.promptModeInputs.forEach((input) => {
      input.checked = input.value === "recipe"
    })
  }
  updatePromptModeUI()
  renderPromptRecipeCards()
  scheduleWorkspacePersist()
}

function applyPromptRecipeToPrompt() {
  const recipe = selectedPromptRecipe()
  if (!recipe) {
    setStatusMessage("请先选择一个创作配方。")
    return
  }
  const snippet = promptRecipeAppendText(recipe)
  const current = refs.generatePromptInput.value.trimEnd()
  if (current.includes(`配方辅助（${recipe.title}`)) {
    setStatusMessage("提示词里已经包含这个配方要求。")
    return
  }
  refs.generatePromptInput.value = current ? `${current}\n\n${snippet}` : snippet
  updatePromptCounters()
  updateEffectivePromptPreview()
  scheduleWorkspacePersist()
  setStatusMessage("已把配方要求追加到提示词。")
  refs.generatePromptInput.focus()
}

function populateSelectMapOptions(selectEl, mapObj) {
  if (!selectEl) {
    return
  }
  selectEl.replaceChildren()
  Object.entries(mapObj).forEach(([key, item]) => {
    const opt = document.createElement("option")
    opt.value = key
    opt.textContent = item.label
    selectEl.append(opt)
  })
}

function initGlobalTemplateVisualSelects() {
  populateSelectMapOptions(refs.simpleTplLayoutSelect, LOWER_LAYOUT_MODES)
  populateSelectMapOptions(refs.simpleTplLightingSelect, LIGHTING_MOODS)
  populateSelectMapOptions(refs.simpleTplFontSelect, TITLE_FONT_STYLES)
  populateSelectMapOptions(refs.proTplLayoutSelect, LOWER_LAYOUT_MODES)
  populateSelectMapOptions(refs.proTplLightingSelect, LIGHTING_MOODS)
  populateSelectMapOptions(refs.proTplFontSelect, TITLE_FONT_STYLES)
}

function filterGlobalTemplates(category = "all", search = "") {
  const q = String(search || "").trim().toLowerCase()
  return GLOBAL_POSTER_TEMPLATES.filter((tpl) => {
    if (category !== "all" && tpl.category !== category) {
      return false
    }
    if (!q) {
      return true
    }
    const haystack = [
      tpl.title,
      tpl.subtitle,
      tpl.regions,
      ...(tpl.keywords || []),
    ].join(" ").toLowerCase()
    return haystack.includes(q)
  })
}

function renderGlobalCategoryBar(container, activeCategory, onSelect) {
  if (!container) {
    return
  }
  container.replaceChildren()
  GLOBAL_TEMPLATE_CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = `tpl-cat-pill${cat.id === activeCategory ? " active" : ""}`
    btn.dataset.tplCategory = cat.id
    btn.textContent = cat.label
    btn.addEventListener("click", () => onSelect(cat.id))
    container.append(btn)
  })
}

function layoutShortLabel(tpl) {
  if (tpl.isCompare) {
    return "A1双卡对比"
  }
  return LOWER_LAYOUT_MODES[tpl.defaultLayout]?.shortTag || "杂志留白"
}

function fontShortLabel(tpl) {
  return TITLE_FONT_STYLES[tpl.defaultFont]?.label || "高定商业美术字"
}

function clearSimpleTplAlert() {
  refs.simpleTplAlert?.classList.add("hidden")
  if (refs.simpleTplAlertText) {
    refs.simpleTplAlertText.textContent = ""
  }
}

function setSimpleTplAlert(message) {
  const text = String(message || "").trim()
  if (!text) {
    clearSimpleTplAlert()
    return
  }
  if (refs.simpleTplAlertText) {
    refs.simpleTplAlertText.textContent = text
  }
  refs.simpleTplAlert?.classList.remove("hidden")
}

function renderSimpleGlobalTemplateLibrary() {
  if (!refs.simpleGlobalTemplateGrid) {
    return
  }
  renderGlobalCategoryBar(
    refs.simpleTemplateCategoryBar,
    state.simpleGlobalTpl.category,
    (nextCat) => {
      state.simpleGlobalTpl.category = nextCat
      renderSimpleGlobalTemplateLibrary()
    },
  )
  const list = filterGlobalTemplates(state.simpleGlobalTpl.category, state.simpleGlobalTpl.search)
  refs.simpleGlobalTemplateGrid.replaceChildren()
  if (!list.length) {
    const empty = document.createElement("p")
    empty.className = "helper-text"
    empty.textContent = "未找到匹配的目的地样板，可清空搜索词或使用下方「自由创作」。"
    refs.simpleGlobalTemplateGrid.append(empty)
    return
  }
  list.forEach((tpl) => {
    const card = document.createElement("button")
    card.type = "button"
    card.className = "global-tpl-card"
    card.dataset.globalTemplateId = tpl.id

    const top = document.createElement("div")
    top.className = "global-tpl-card-top"
    const num = document.createElement("span")
    num.className = "global-tpl-num"
    num.textContent = `样板 ${tpl.num}`
    const layoutTag = document.createElement("span")
    layoutTag.className = "global-tpl-layout-tag"
    layoutTag.textContent = layoutShortLabel(tpl)
    top.append(num, layoutTag)

    const title = document.createElement("strong")
    title.className = "global-tpl-title"
    title.textContent = tpl.title

    const regions = document.createElement("p")
    regions.className = "global-tpl-regions"
    regions.textContent = tpl.regions

    const fontBadge = document.createElement("span")
    fontBadge.className = "global-tpl-font-badge"
    fontBadge.textContent = `✦ ${fontShortLabel(tpl)}`

    card.append(top, title, regions, fontBadge)
    card.addEventListener("click", () => openSimpleGlobalTemplate(tpl.id))
    refs.simpleGlobalTemplateGrid.append(card)
  })
}

function initTemplateSlotValues(tpl, cleared = false) {
  return Object.fromEntries(tpl.slots.map((s) => [s.key, cleared ? "" : s.value]))
}

function openSimpleGlobalTemplate(tplId) {
  const tpl = getGlobalTemplateById(tplId)
  if (!tpl) {
    return
  }
  if (state.simpleGlobalTpl.activeId !== tpl.id) {
    state.simpleGlobalTpl.activeId = tpl.id
    state.simpleGlobalTpl.slotsCleared = false
    state.simpleGlobalTpl.values = initTemplateSlotValues(tpl, false)
    state.simpleGlobalTpl.lowerLayout = tpl.defaultLayout
    state.simpleGlobalTpl.lightingMood = "template-default"
    state.simpleGlobalTpl.fontStyle = tpl.defaultFont
    state.simpleTplReferenceImage = null
  }
  state.simpleDraft = {
    ...state.simpleDraft,
    view: "global-template",
  }
  refs.simpleScenarioPicker?.classList.add("hidden")
  refs.simpleScenarioForm?.classList.add("hidden")
  refs.simpleGlobalTemplateForm?.classList.remove("hidden")
  setSimpleWorkflowStep(2)
  markSimpleChecklistStep(1)
  clearSimpleTplAlert()
  renderSimpleGlobalTemplateForm()
  scheduleWorkspacePersist()
}

function updateSimpleTplTextPreview(tpl) {
  if (!refs.simpleTplTextPreviewList || !tpl) {
    return
  }
  refs.simpleTplTextPreviewList.replaceChildren()
  const previewKeys = tpl.isCompare
    ? ["title", "subtitle", "ourHeader", "otherHeader"]
    : ["title", "en", "subtitle", "hl1", "hl2", "hl3", "price"]
  previewKeys.forEach((key) => {
    const slot = tpl.slots.find((s) => s.key === key)
    const val = String(state.simpleGlobalTpl.values[key] || "").trim()
    if (!slot || !val) {
      return
    }
    const chip = document.createElement("span")
    chip.className = "simple-preview-chip"
    chip.textContent = key === "price" && !/(?:元|起)/.test(val) ? `${val} 元/人起` : val
    refs.simpleTplTextPreviewList.append(chip)
  })
}

function updateSimpleTplRefUI() {
  const hasRef = Boolean(state.simpleTplReferenceImage)
  if (refs.simpleTplRefMeta) {
    refs.simpleTplRefMeta.textContent = hasRef
      ? `已选实拍参考：${state.simpleTplReferenceImage.name}`
      : "未选参考图时由模型按目的地实景生成"
  }
  refs.simpleTplRefClearButton?.classList.toggle("hidden", !hasRef)
}

function renderSimpleGlobalTemplateForm() {
  const tpl = getGlobalTemplateById(state.simpleGlobalTpl.activeId)
  if (!tpl || !refs.simpleTplSlotsGrid) {
    return
  }
  initGlobalTemplateVisualSelects()
  if (refs.simpleTplTitle) {
    refs.simpleTplTitle.textContent = `样板 ${tpl.num}｜${tpl.title}`
  }
  if (refs.simpleTplRegions) {
    refs.simpleTplRegions.textContent = `适用：${tpl.regions}`
  }
  refs.simpleTplVisualKnobs?.classList.toggle("hidden", Boolean(tpl.isCompare))
  refs.simpleTplRandomizeButton?.classList.toggle("hidden", Boolean(tpl.isCompare))
  if (!tpl.isCompare) {
    if (refs.simpleTplLayoutSelect) refs.simpleTplLayoutSelect.value = state.simpleGlobalTpl.lowerLayout || tpl.defaultLayout
    if (refs.simpleTplLightingSelect) refs.simpleTplLightingSelect.value = state.simpleGlobalTpl.lightingMood || "template-default"
    if (refs.simpleTplFontSelect) refs.simpleTplFontSelect.value = state.simpleGlobalTpl.fontStyle || tpl.defaultFont
  }
  if (refs.simpleTplSizeSelect && !refs.simpleTplSizeSelect.value) {
    refs.simpleTplSizeSelect.value = tpl.defaultSize || "1088x2240"
  }

  refs.simpleTplSlotsGrid.replaceChildren()
  tpl.slots.forEach((slot) => {
    const labelWrap = document.createElement("label")
    labelWrap.className = `simple-field-block${slot.full ? " full-span" : ""}`
    labelWrap.dataset.tplSlotWrap = slot.key

    const head = document.createElement("span")
    head.className = "simple-field-label"
    head.textContent = slot.label
    if (slot.hint) {
      const hint = document.createElement("small")
      hint.className = "tpl-slot-hint"
      hint.textContent = slot.hint
      head.append(" ", hint)
    }

    const currentVal = state.simpleGlobalTpl.values[slot.key] ?? ""
    const control = slot.kind === "textarea"
      ? document.createElement("textarea")
      : document.createElement("input")
    if (slot.kind === "textarea") {
      control.className = "simple-textarea"
      control.rows = 3
    } else {
      control.type = "text"
      control.className = "simple-input"
      control.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.isComposing) {
          event.preventDefault()
        }
      })
    }
    control.dataset.tplSlotInput = slot.key
    control.placeholder = `示范：${slot.value}`
    control.value = currentVal
    if (state.simpleGlobalTpl.slotsCleared && !currentVal.trim()) {
      control.classList.add("slot-needs-fill")
    }

    control.addEventListener("input", () => {
      state.simpleGlobalTpl.values[slot.key] = control.value
      control.classList.toggle("slot-needs-fill", Boolean(state.simpleGlobalTpl.slotsCleared && !control.value.trim()))
      control.classList.remove("invalid")
      clearSimpleTplAlert()
      updateSimpleTplTextPreview(tpl)
    })

    labelWrap.append(head, control)
    refs.simpleTplSlotsGrid.append(labelWrap)
  })

  updateSimpleTplRefUI()
  updateSimpleTplTextPreview(tpl)
}

async function handleSimpleTplRefFile(file) {
  try {
    validateClientImageFile(file)
    const dataUrl = await fileToDataURL(file)
    const image = await loadImageElement(dataUrl, "无法读取参考图片。")
    state.simpleTplReferenceImage = {
      name: file.name || "reference.png",
      type: file.type || "image/png",
      size: file.size || 0,
      width: image.naturalWidth || image.width,
      height: image.naturalHeight || image.height,
      dataUrl,
      src: dataUrl,
      origin: "upload",
      description: `${file.name} (${image.naturalWidth}×${image.naturalHeight})`,
    }
    updateSimpleTplRefUI()
  } catch (error) {
    setSimpleTplAlert(error.message || "参考图读取失败。")
  }
}

async function submitSimpleGlobalTemplate(event) {
  event?.preventDefault()
  if (state.isBusy) {
    return
  }
  const tpl = getGlobalTemplateById(state.simpleGlobalTpl.activeId)
  if (!tpl) {
    return
  }
  const requiredKeys = tpl.isCompare
    ? ["title", "ourHeader", "otherHeader", "row1", "row2"]
    : ["title", "subtitle", "scene", "hl1"]
  for (const key of requiredKeys) {
    if (!String(state.simpleGlobalTpl.values[key] || "").trim()) {
      const slotMeta = tpl.slots.find((s) => s.key === key)
      const input = refs.simpleTplSlotsGrid?.querySelector(`[data-tpl-slot-input="${key}"]`)
      input?.classList.add("invalid")
      input?.focus()
      setSimpleTplAlert(`请先填写「${slotMeta?.label || key}」，避免空词或残留旧示范。`)
      return
    }
  }
  const compiledPrompt = compileGlobalTemplate(tpl, state.simpleGlobalTpl.values, {
    lowerLayout: state.simpleGlobalTpl.lowerLayout || tpl.defaultLayout,
    lightingMood: state.simpleGlobalTpl.lightingMood || "template-default",
    fontStyle: state.simpleGlobalTpl.fontStyle || tpl.defaultFont,
    fallbackToExample: false,
  })
  const chosenSize = refs.simpleTplSizeSelect?.value || tpl.defaultSize || "1088x2240"

  setMode("generate", { autoLoadLatest: false })
  setGenerateIntent("fresh")
  state.promptMode = "free"
  state.selectedRecipeId = ""
  state.activeGalleryItemRecord = null
  refs.generatePromptInput.value = compiledPrompt
  setGenerateSize(chosenSize)
  updatePromptCounters()
  clearSimpleTplAlert()
  setSimpleWorkflowStep(2)
  await submitGenerate()
  updateSimpleResultSurface()
}

// ==================== Professional Mode Global Template Drawer & Linked Bar ====================
function toggleProTemplateDrawer(forceOpen) {
  const nextOpen = typeof forceOpen === "boolean" ? forceOpen : !state.proGlobalTpl.drawerOpen
  state.proGlobalTpl.drawerOpen = nextOpen
  refs.proTemplateDrawer?.classList.toggle("hidden", !nextOpen)
  refs.toggleProTemplateDrawerButton?.setAttribute("aria-expanded", String(nextOpen))
  if (nextOpen) {
    renderProGlobalTemplateDrawer()
    refs.proTemplateSearchInput?.focus()
  }
}

function renderProGlobalTemplateDrawer() {
  if (!refs.proTemplateCardsGrid) {
    return
  }
  renderGlobalCategoryBar(
    refs.proTemplateCategoryBar,
    state.proGlobalTpl.category,
    (nextCat) => {
      state.proGlobalTpl.category = nextCat
      renderProGlobalTemplateDrawer()
    },
  )
  const list = filterGlobalTemplates(state.proGlobalTpl.category, state.proGlobalTpl.search)
  refs.proTemplateCardsGrid.replaceChildren()
  if (!list.length) {
    const empty = document.createElement("p")
    empty.className = "helper-text"
    empty.textContent = "未匹配到对应样板，请尝试其它目的地关键词。"
    refs.proTemplateCardsGrid.append(empty)
    return
  }
  list.forEach((tpl) => {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = `pro-tpl-card${tpl.id === state.proGlobalTpl.activeId ? " active" : ""}`
    btn.dataset.proTemplateId = tpl.id

    const head = document.createElement("div")
    head.className = "pro-tpl-card-head"
    const title = document.createElement("strong")
    title.textContent = `${tpl.num} · ${tpl.title}`
    const tag = document.createElement("span")
    tag.textContent = layoutShortLabel(tpl)
    head.append(title, tag)

    const desc = document.createElement("small")
    desc.textContent = tpl.regions

    btn.append(head, desc)
    btn.addEventListener("click", () => selectProGlobalTemplate(tpl.id))
    refs.proTemplateCardsGrid.append(btn)
  })
}

function updateProTemplateSyncBadge() {
  if (!refs.proTemplateSyncBadge) {
    return
  }
  if (state.proGlobalTpl.dirtyManualPrompt) {
    refs.proTemplateSyncBadge.textContent = "已手动精修全文"
    refs.proTemplateSyncBadge.classList.add("is-dirty")
  } else {
    refs.proTemplateSyncBadge.textContent = "槽位实时联动"
    refs.proTemplateSyncBadge.classList.remove("is-dirty")
  }
}

function syncProPromptFromTemplate() {
  const tpl = getGlobalTemplateById(state.proGlobalTpl.activeId)
  if (!tpl) {
    return
  }
  const compiled = compileGlobalTemplate(tpl, state.proGlobalTpl.values, {
    lowerLayout: state.proGlobalTpl.lowerLayout || tpl.defaultLayout,
    lightingMood: state.proGlobalTpl.lightingMood || "template-default",
    fontStyle: state.proGlobalTpl.fontStyle || tpl.defaultFont,
    fallbackToExample: false,
  })
  refs.generatePromptInput.value = compiled
  state.proGlobalTpl.lastCompiledPrompt = compiled
  state.proGlobalTpl.dirtyManualPrompt = false
  updateProTemplateSyncBadge()
  updatePromptCounters()
  updateWishfulPromptGuardUI()
  scheduleWorkspacePersist()
}

function selectProGlobalTemplate(tplId, { skipConfirm = false } = {}) {
  const tpl = getGlobalTemplateById(tplId)
  if (!tpl) {
    return
  }
  const currentPrompt = refs.generatePromptInput?.value.trim() || ""
  const hasUnsavedManualEdit = currentPrompt
    && (!state.proGlobalTpl.activeId || state.proGlobalTpl.dirtyManualPrompt)
    && currentPrompt !== state.proGlobalTpl.lastCompiledPrompt
  if (!skipConfirm && hasUnsavedManualEdit) {
    if (!window.confirm(`套用「${tpl.title}」将替换当前提示词框中的内容，是否继续？`)) {
      return
    }
  }

  state.proGlobalTpl.activeId = tpl.id
  state.proGlobalTpl.values = initTemplateSlotValues(tpl, false)
  state.proGlobalTpl.lowerLayout = tpl.defaultLayout
  state.proGlobalTpl.lightingMood = "template-default"
  state.proGlobalTpl.fontStyle = tpl.defaultFont
  state.proGlobalTpl.dirtyManualPrompt = false

  setGenerateSize(tpl.defaultSize || "1088x2240")
  toggleProTemplateDrawer(false)
  renderProActiveTemplatePanel()
  syncProPromptFromTemplate()
}

function renderProActiveTemplatePanel() {
  const tpl = getGlobalTemplateById(state.proGlobalTpl.activeId)
  if (!tpl || !refs.proActiveTemplatePanel || !refs.proTplSlotsGrid) {
    refs.proActiveTemplatePanel?.classList.add("hidden")
    return
  }
  initGlobalTemplateVisualSelects()
  refs.proActiveTemplatePanel.classList.remove("hidden")
  if (refs.proActiveTemplateName) {
    refs.proActiveTemplateName.textContent = `${tpl.num}｜${tpl.title}`
  }
  refs.proTplKnobsRow?.classList.toggle("hidden", Boolean(tpl.isCompare))
  refs.proTplRandomizeButton?.classList.toggle("hidden", Boolean(tpl.isCompare))
  if (!tpl.isCompare) {
    if (refs.proTplLayoutSelect) refs.proTplLayoutSelect.value = state.proGlobalTpl.lowerLayout || tpl.defaultLayout
    if (refs.proTplLightingSelect) refs.proTplLightingSelect.value = state.proGlobalTpl.lightingMood || "template-default"
    if (refs.proTplFontSelect) refs.proTplFontSelect.value = state.proGlobalTpl.fontStyle || tpl.defaultFont
  }
  updateProTemplateSyncBadge()

  refs.proTplSlotsGrid.replaceChildren()
  tpl.slots.forEach((slot) => {
    const wrap = document.createElement("label")
    wrap.className = `pro-slot-item${slot.full ? " full-span" : ""}`
    const span = document.createElement("span")
    span.textContent = slot.label
    const input = document.createElement("input")
    input.type = "text"
    input.dataset.proSlotInput = slot.key
    input.placeholder = `示范：${slot.value}`
    input.value = state.proGlobalTpl.values[slot.key] ?? ""

    input.addEventListener("input", () => {
      const prevVal = state.proGlobalTpl.values[slot.key] || ""
      const nextVal = input.value
      state.proGlobalTpl.values[slot.key] = nextVal
      if (state.proGlobalTpl.dirtyManualPrompt && prevVal && refs.generatePromptInput.value.includes(prevVal)) {
        // 定点替换对应槽位文本，保留用户在全文其它处手动修改的摄影/字风词
        refs.generatePromptInput.value = refs.generatePromptInput.value.split(prevVal).join(nextVal)
        updatePromptCounters()
        scheduleWorkspacePersist()
      } else {
        syncProPromptFromTemplate()
      }
    })

    wrap.append(span, input)
    refs.proTplSlotsGrid.append(wrap)
  })
}

function detachProGlobalTemplate({ keepPrompt = true } = {}) {
  state.proGlobalTpl.activeId = ""
  state.proGlobalTpl.dirtyManualPrompt = false
  state.proGlobalTpl.lastCompiledPrompt = ""
  refs.proActiveTemplatePanel?.classList.add("hidden")
  if (!keepPrompt && refs.generatePromptInput) {
    refs.generatePromptInput.value = ""
  }
  updateWishfulPromptGuardUI()
}

function handleManualPromptEditForTemplate() {
  if (!state.proGlobalTpl.activeId) {
    updateWishfulPromptGuardUI()
    return
  }
  const current = refs.generatePromptInput?.value || ""
  if (current !== state.proGlobalTpl.lastCompiledPrompt) {
    state.proGlobalTpl.dirtyManualPrompt = true
    updateProTemplateSyncBadge()
  }
}

function updateWishfulPromptGuardUI() {
  if (!refs.wishfulPromptGuardBar) {
    return
  }
  if (state.proGlobalTpl.activeId) {
    refs.wishfulPromptGuardBar.classList.add("hidden")
    return
  }
  const raw = refs.generatePromptInput?.value || ""
  const analysis = analyzeWishfulPrompt(raw)
  if (!analysis.isWishful) {
    refs.wishfulPromptGuardBar.classList.add("hidden")
    return
  }
  refs.wishfulPromptGuardBar.classList.remove("hidden")
  const matched = analysis.matchedTemplate
  if (matched && refs.wishfulLoadMatchedTplButton) {
    refs.wishfulLoadMatchedTplButton.textContent = `✦ 套用「${matched.title}」样板`
    refs.wishfulLoadMatchedTplButton.dataset.matchedTplId = matched.id
    refs.wishfulLoadMatchedTplButton.classList.remove("hidden")
    if (refs.wishfulGuardText) {
      refs.wishfulGuardText.textContent = `识别到「${matched.title}」简短主题词：可套用专属母版换词，或一键补齐大片光影与美术字导演词。`
    }
  } else {
    refs.wishfulLoadMatchedTplButton?.classList.add("hidden")
    if (refs.wishfulGuardText) {
      refs.wishfulGuardText.textContent = "当前提示词较简短：建议补齐摄影景深、光影与主标题美术字描述，避免出图平庸。"
    }
  }
}

function closeProMoreActions() {
  refs.proMoreActionsMenu?.classList.add("hidden")
  refs.proMoreActionsButton?.setAttribute("aria-expanded", "false")
}

function parseItinerarySize() {
  const selectedSize = refs.itinerarySizeSelect?.value || "auto"
  if (selectedSize === "auto") {
    return "auto"
  }
  const [widthText, heightText] = selectedSize.split("x")
  const width = Number.parseInt(widthText, 10)
  const height = Number.parseInt(heightText, 10)
  if (!Number.isInteger(width) || !Number.isInteger(height)) {
    throw new Error("行程地图尺寸无效。")
  }
  if (width % 16 !== 0 || height % 16 !== 0) {
    throw new Error("行程地图尺寸的宽高都必须是 16 的倍数。")
  }
  return formatSizeValue(width, height)
}

function parseItineraryCoordinateStops(description) {
  const rows = String(description || "").split(/\r?\n/)
  const stops = []
  const coordinateLine = /^\s*@坐标[:：]\s*(.+?)\s*[,，]\s*(-?\d+(?:\.\d+)?)\s*[,，]\s*(-?\d+(?:\.\d+)?)(?:\s*[,，]\s*(.*))?\s*$/
  for (const row of rows) {
    const match = row.match(coordinateLine)
    if (!match) {
      continue
    }
    let [, name, latText, lngText, tail] = match
    let date = ""
    const datedName = name.match(/^\s*((?:D\d+)|(?:\d{1,2}[/.月-]\d{1,2}))\s*[,，]\s*(.+)$/)
    if (datedName) {
      date = datedName[1]
      name = datedName[2]
    }
    const lat = Number(latText)
    const lng = Number(lngText)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      continue
    }
    stops.push({
      date,
      name: name.trim(),
      lat,
      lng,
      transport: tail?.trim() || "",
    })
  }
  return stops
}

function isItineraryInstructionSection(row) {
  return /^(标题|副标题(?:\/日期)?|地点与地理校验|地理校验|画面要求|程序坐标|行程基础信息|客户偏好|地图标题建议)[:：]?/.test(row)
}

function isItineraryInstructionRow(row) {
  return /^(必须|不要|请|如果|每两个|每段|左上角|日期必须|风格|画面|程序|地图准确性|交通工具)/.test(
    row.replace(/^[-*]\s*/, ""),
  )
}

function cleanItineraryStopName(value) {
  return String(value || "")
    .replace(/(?:当日|当天)?入住[:：].*$/, "")
    .replace(/交通(?:方式)?[:：].*$/, "")
    .replace(/当天重点[:：].*$/, "")
    .replace(/(?:今日|当日)?重点[:：].*$/, "")
    .replace(/(?:今日|当日|特色)?活动[:：].*$/, "")
    .replace(/(?:参考|入住)?酒店[:：].*$/, "")
    .replace(/^[-*]\s*/, "")
    .trim()
}

function parseItineraryTextStops(description) {
  const stops = []
  let previousKey = ""
  let inDailySection = false
  for (const rawRow of String(description || "").split(/\r?\n/)) {
    const row = rawRow.trim()
    if (!row || row.startsWith("@坐标")) {
      continue
    }
    if (/^逐日行程[:：]?$/.test(row)) {
      inDailySection = true
      continue
    }
    if (isItineraryInstructionSection(row)) {
      if (inDailySection) {
        break
      }
      continue
    }
    const hasDate = /(?:^|[：:\s])((?:D\d+)|(?:Day\s*\d+)|(?:第[一二三四五六七八九十百\d]+天)|(?:\d{1,2}[/.月-]\d{1,2})|(?:\d{1,2}月\d{1,2}?日?))/i.test(row)
    if (!inDailySection && !hasDate) {
      continue
    }
    if (isItineraryInstructionRow(row)) {
      continue
    }
    const dateMatch = row.match(/(?:D\d+)|(?:Day\s*\d+)|(?:第[一二三四五六七八九十百\d]+天)|(?:\d{1,2}\s*[/.月-]\s*\d{1,2}\s*日?)|(?:\d{1,2}\s*月)/i)
    const date = dateMatch ? dateMatch[0].replace(/\s+/g, "") : ""
    const withoutNotes = row
      .replace(/（[^）]*）/g, "")
      .replace(/\([^)]*\)/g, "")
      // A hyphen between two CJK characters is a route arrow ("巴黎-里昂"); leave
      // hyphenated Latin names ("Aix-en-Provence") intact.
      .replace(/([一-鿿])\s*[-—]\s*([一-鿿])/g, "$1→$2")
    // Pick the ；-segment that actually contains a route ("交通：火车；巴黎 → 里昂"),
    // not blindly the first segment.
    const routeSeparator = /→|->|—|，|,|、|到|前往/
    const segments = withoutNotes.split(/[；;]/)
    let routePart = segments.find((seg) => routeSeparator.test(seg)) || segments[0] || ""
    // Strip a leading note label ("交通：…"), then the date token and any arrival verb
    // glued to the first city ("5/12 抵达东京" → "东京", "D1：前往巴黎" → "巴黎").
    routePart = routePart.replace(/^[^：:]{0,12}[：:]/, "")
    if (date && dateMatch) {
      routePart = routePart.replace(dateMatch[0], " ")
    }
    routePart = routePart
      .replace(/^[\s　·.、,，-]+/, "")
      .replace(/^(?:抵达|到达|出发|前往|返回|入住|游览|游玩|打卡)\s*/, "")
    const names = routePart
      .split(/→|->|—|，|,|、|到|前往|\s+-\s+/)
      .map((item) => item.trim().replace(/(?:出发|启程|返程|出行)$/, "").trim())
      .filter(Boolean)
      .map(cleanItineraryStopName)
      .filter((item) => item.length >= 2 && item.length <= 80 && !isItineraryInstructionRow(item))
    for (const name of names) {
      const key = name.toLocaleLowerCase()
      // Collapse only consecutive repeats (including the row-boundary case where a
      // day ends and the next begins at the same city). A city that recurs later —
      // e.g. a return leg back to the start — must still be drawn as its own stop.
      if (key === previousKey) {
        continue
      }
      previousKey = key
      stops.push({ date, name, transport: "" })
    }
  }
  return stops.slice(0, 80)
}

function mergeItineraryCoordinateStops(textStops, coordinateStops) {
  // 逐日行程决定站点与顺序；@坐标 行只是给匹配到的站点钉精确经纬度
  // （模板只要求"至少填写两个"）。一旦拿坐标行整体替换站点列表，
  // 用户写满 6 天行程、只给 2 行坐标时地图就只剩 2 站。
  if (!textStops.length) {
    return coordinateStops
  }
  const normalize = (value) => String(value || "").trim().toLocaleLowerCase()
  const merged = textStops.map((stop) => ({ ...stop }))
  for (const coord of coordinateStops) {
    const coordName = normalize(coord.name)
    const coordDate = normalize(coord.date)
    const exactNameMatches = coordName
      ? merged.filter((stop) => normalize(stop.name) === coordName)
      : []
    let target = coordDate
      ? exactNameMatches.find((stop) => normalize(stop.date) === coordDate)
      : undefined
    if (
      !target
      && exactNameMatches.length === 1
      && (!coordDate || !normalize(exactNameMatches[0].date))
    ) {
      target = exactNameMatches[0]
    }
    // A date-only fallback is safe only when the coordinate row omits a name.
    // Substring matching confuses distinct places such as Kyoto and Tokyo Metropolis.
    if (!target && coordDate && !coordName) {
      const sameDayMatches = merged.filter((stop) => normalize(stop.date) === coordDate)
      if (sameDayMatches.length === 1) {
        target = sameDayMatches[0]
      }
    }
    if (target) {
      target.lat = coord.lat
      target.lng = coord.lng
      if (coord.transport && !target.transport) {
        target.transport = coord.transport
      }
    }
  }
  return merged
}

function itineraryCoordinateHelpText() {
  return [
    "系统没能确认部分地点的位置，请把地点写得更完整。",
    "建议补充城市/国家/景区全称，例如“巴黎 卢浮宫”“日本 东京站”“西班牙 巴塞罗那”。",
    "如果是小众民宿或非标准地点，请在行程里写出它所在的城市或区域。",
  ].join("\n")
}

function renderItineraryHubChips(hubs = [], notes = [], originNote = "") {
  if (!refs.itineraryHubsCard || !refs.itineraryHubChips) {
    return
  }
  const safeHubs = Array.isArray(hubs) ? hubs.filter((h) => h && h.name) : []
  state.itineraryPreviewHubs = safeHubs
  if (!safeHubs.length) {
    refs.itineraryHubsCard.classList.add("hidden")
    refs.itineraryHubChips.replaceChildren()
    return
  }
  refs.itineraryHubsCard.classList.remove("hidden")
  if (refs.itineraryHubsSummary) {
    const gatewayBadge = originNote ? ` · ${originNote}` : ""
    refs.itineraryHubsSummary.textContent = `共 ${safeHubs.length} 个地图驻点${gatewayBadge}（点 × 可移除途经点）`
  }

  refs.itineraryHubChips.replaceChildren()
  safeHubs.forEach((hub, idx) => {
    const chip = document.createElement("span")
    chip.className = `itinerary-hub-chip${hub.is_spur ? " is-spur" : ""}`

    const num = document.createElement("span")
    num.className = "hub-idx"
    num.textContent = String(hub.index || idx + 1)
    chip.append(num)

    const nameSpan = document.createElement("span")
    nameSpan.textContent = String(hub.name)
    chip.append(nameSpan)

    if (hub.stay_label) {
      const staySpan = document.createElement("span")
      staySpan.className = "hub-stay"
      staySpan.textContent = String(hub.stay_label)
      chip.append(staySpan)
    }

    if (safeHubs.length > 2) {
      const removeBtn = document.createElement("button")
      removeBtn.type = "button"
      removeBtn.className = "hub-remove-btn"
      removeBtn.title = `从地图移除「${hub.name}」`
      removeBtn.setAttribute("aria-label", `移除站点 ${hub.name}`)
      removeBtn.textContent = "×"
      removeBtn.addEventListener("click", () => {
        const nextHubs = state.itineraryPreviewHubs
          .filter((_, i) => i !== idx)
          .map((item) => ({
            name: item.name,
            stay_label: item.stay_label || "",
            lat: typeof item.lat === "number" ? item.lat : null,
            lng: typeof item.lng === "number" ? item.lng : null,
            transport: item.transport || "car",
            landmark: item.landmark || "",
            country: item.country || "",
          }))
        state.itineraryCustomHubs = nextHubs
        void previewItineraryGisBlueprint({ silentStatus: true })
      })
      chip.append(removeBtn)
    }
    refs.itineraryHubChips.append(chip)
  })

  if (refs.itinerarySmartNotes) {
    const allNotes = [
      ...(originNote ? [`已自动剥离远途出发门户（${originNote}），使目的地局部地图清晰放大`] : []),
      ...(Array.isArray(notes) ? notes : []),
    ]
    if (allNotes.length) {
      refs.itinerarySmartNotes.textContent = allNotes.slice(0, 3).join("；")
      refs.itinerarySmartNotes.classList.remove("hidden")
    } else {
      refs.itinerarySmartNotes.classList.add("hidden")
    }
  }
}

async function previewItineraryGisBlueprint(options = {}) {
  if (state.isBusy) {
    return
  }
  const title = refs.itineraryTitleInput?.value.trim() || DEFAULT_ITINERARY_TITLE
  const subtitle = refs.itinerarySubtitleInput?.value.trim() || ""
  const description = refs.itineraryDescriptionInput?.value.trim() || ""
  if (!description && !state.itineraryCustomHubs?.length) {
    setError("行程描述不能为空。")
    refs.itineraryDescriptionInput?.focus()
    return
  }
  let size = "auto"
  try {
    size = parseItinerarySize()
  } catch (error) {
    setError(error.message)
    return
  }
  setError("")
  if (refs.previewItineraryGisButton) {
    refs.previewItineraryGisButton.disabled = true
    refs.previewItineraryGisButton.textContent = "◎ 正在定位真实海岸线..."
  }
  try {
    const { response, data } = await fetchJSON("api/itinerary-map/v2/preview", {
      method: "POST",
      body: JSON.stringify({
        title,
        subtitle,
        description,
        hubs: state.itineraryCustomHubs || undefined,
        layout_mode: refs.itineraryLayoutSelect?.value || "auto",
        style: normalizeItineraryStyleValue(refs.itineraryThemeSelect?.value),
        size,
        exclude_gateway: refs.itineraryExcludeGatewayEnabled?.checked !== false,
        logo_requested: refs.itineraryLogoEnabled?.checked !== false,
        itinerary_id: refs.itineraryRouteProductIdInput?.value.trim() || "",
      }),
    })
    if (!response.ok) {
      setError(data?.error || "真实地理蓝图预览失败。", data?.details)
      return
    }
    renderItineraryHubChips(data.hubs || [], data.notes || [], data.origin_gateway_note || "")
    if (data.preview_data_url) {
      const bpAsset = {
        name: "gis-itinerary-blueprint.png",
        mimeType: "image/png",
        dataUrl: data.preview_data_url,
        src: data.preview_data_url,
        description: `真实 Web Mercator GIS 地理蓝图 · ${data.size || size}`,
      }
      applySourcePreview(bpAsset, "真实 GIS 蓝图")
      refs.sourcePreviewCard?.classList.remove("hidden")
    }
    if (!options.silentStatus) {
      setStatusMessage(`已生成真实 GIS 地理蓝图（共 ${data.hubs?.length || 0} 个驻点，可核对点位后一键重绘高定手绘地图）。`)
    }
  } catch (error) {
    setError(error.message || "预览真实点位失败。")
  } finally {
    if (refs.previewItineraryGisButton) {
      refs.previewItineraryGisButton.disabled = false
      refs.previewItineraryGisButton.textContent = "◎ 预览核对真实点位（2秒免费）"
    }
  }
}

function applyItineraryQuickPreset(presetKey) {
  const preset = ITINERARY_QUICK_PRESETS[presetKey]
  if (!preset) {
    return
  }
  state.itineraryCustomHubs = null
  refs.itineraryHubsCard?.classList.add("hidden")
  if (refs.itineraryTitleInput) {
    refs.itineraryTitleInput.value = preset.title
  }
  if (refs.itinerarySubtitleInput) {
    refs.itinerarySubtitleInput.value = preset.subtitle
  }
  if (refs.itineraryLayoutSelect) {
    refs.itineraryLayoutSelect.value = preset.layout
  }
  if (refs.itineraryThemeSelect) {
    refs.itineraryThemeSelect.value = preset.style
  }
  if (refs.itinerarySizeSelect) {
    refs.itinerarySizeSelect.value = preset.size
  }
  if (refs.itineraryDescriptionInput) {
    refs.itineraryDescriptionInput.value = preset.description
  }
  scheduleWorkspacePersist()
  void previewItineraryGisBlueprint()
}

function addManualItineraryHub() {
  const rawName = refs.itineraryAddHubInput?.value.trim() || ""
  if (!rawName) {
    refs.itineraryAddHubInput?.focus()
    return
  }
  const baseHubs = (state.itineraryCustomHubs || state.itineraryPreviewHubs || []).map((item) => ({
    name: item.name,
    stay_label: item.stay_label || "",
    lat: typeof item.lat === "number" ? item.lat : null,
    lng: typeof item.lng === "number" ? item.lng : null,
    transport: item.transport || "car",
    landmark: item.landmark || "",
    country: item.country || "",
  }))
  baseHubs.push({ name: rawName, stay_label: "", lat: null, lng: null, transport: "car", landmark: "", country: "" })
  state.itineraryCustomHubs = baseHubs
  if (refs.itineraryAddHubInput) {
    refs.itineraryAddHubInput.value = ""
  }
  void previewItineraryGisBlueprint({ silentStatus: true })
}

async function submitAIItineraryMap() {
  if (state.isBusy) {
    return
  }
  const userContextEpoch = state.userContextEpoch
  try {
    resetDebugLog("点击行程路线：V2 真 GIS 高定生成")
    const startedAt = performance.now()
    const title = refs.itineraryTitleInput?.value.trim() || DEFAULT_ITINERARY_TITLE
    const subtitle = refs.itinerarySubtitleInput?.value.trim() || ""
    let description = refs.itineraryDescriptionInput?.value.trim() || ""
    const logoRequested = refs.itineraryLogoEnabled?.checked !== false
    const excludeGateway = refs.itineraryExcludeGatewayEnabled?.checked !== false
    const layoutMode = refs.itineraryLayoutSelect?.value || "auto"
    const routeStyle = normalizeItineraryStyleValue(refs.itineraryThemeSelect?.value)
    const explicitRouteId = refs.itineraryRouteProductIdInput?.value.trim() || ""

    if (!description && !state.itineraryCustomHubs?.length) {
      setError("行程描述不能为空。")
      refs.itineraryDescriptionInput?.focus()
      return
    }

    let size
    try {
      size = parseItinerarySize()
    } catch (error) {
      appendDebugLine("参数校验失败：行程地图参数无效", { error: error.message })
      setError(error.message, error.details)
      return
    }

    const confirmedText = await confirmPromptBeforeRun("itinerary", description)
    if (confirmedText === null) {
      appendDebugLine("用户取消路线图提示词确认")
      return
    }
    ensureUserContextCurrent(userContextEpoch)
    if (confirmedText !== description) {
      state.itineraryCustomHubs = null
    }
    description = confirmedText
    if (refs.itineraryDescriptionInput) {
      refs.itineraryDescriptionInput.value = confirmedText
    }

    const requestSnapshot = currentFormSnapshot()
    saveSettings()
    setError("")
    closePreview()
    const settings = getSettings()
    const imageModel = refs.generateModelInput?.value.trim() || state.serverConfig?.default_model || "gpt-image-2.6-sunburst"
    const canOverrideExecution = canManageExecutionSettings()

    setBusy(true, "高定路线图生成中", {
      progressLabel: "拼接真实 GIS 海岸线地形蓝图",
      expectedCount: 1,
      estimatedSecondsPerImage: 28,
    })
    previewPendingResult({
      mode: "itinerary",
      prompt: title,
      model: imageModel,
      size,
    })

    const result = await postJSON("api/itinerary-map/v2/generate", {
      title,
      subtitle,
      description,
      hubs: state.itineraryCustomHubs || undefined,
      layout_mode: layoutMode,
      style: routeStyle,
      size,
      exclude_gateway: excludeGateway,
      logo_requested: logoRequested,
      itinerary_id: explicitRouteId || undefined,
      api_key: canOverrideExecution ? settings.apiKey || undefined : undefined,
      model: canOverrideExecution ? imageModel : undefined,
      generate_background: true,
    }, {
      mode: "itinerary",
      progressLabel: "基于真实 GIS 蓝图精修微缩地标手绘",
      waitingLabel: "正在绘制高定旅行地图",
      userContextEpoch,
    })
    ensureUserContextCurrent(userContextEpoch)

    if (Array.isArray(result.hubs)) {
      renderItineraryHubChips(
        result.hubs,
        result.plan?.notes || [],
        result.plan?.origin_gateway_note || "",
      )
    }

    const finalSize = result.size || size
    const finalTitle = result.plan?.title || title
    const blueprintAsset = result.gis_blueprint_data_url
      ? {
          name: "gis-itinerary-blueprint.png",
          mimeType: "image/png",
          dataUrl: result.gis_blueprint_data_url,
          src: result.gis_blueprint_data_url,
          description: `真实 Web Mercator GIS 地理蓝图 · ${finalSize}`,
        }
      : null

    await setResult({
      ...result,
      mode: "itinerary",
      prompt: finalTitle,
      requested_size: result.requested_size || size,
      size: finalSize,
      logo_requested: logoRequested,
    }, performance.now() - startedAt, blueprintAsset)

    rememberRegenerationRequest("itinerary", requestSnapshot)
    pushHistory({
      mode: "itinerary",
      prompt: finalTitle,
      itineraryTitle: finalTitle,
      itinerarySubtitle: result.plan?.subtitle || subtitle,
      itineraryDescription: description,
      itineraryTheme: routeStyle,
      itineraryLayout: layoutMode,
      logoRequested,
      size: finalSize,
      requestedSize: result.requested_size || size,
      model: result.model || imageModel,
      image: result.saved_image_url || result.image_data_url || "",
      savedImageUrl: result.saved_image_url || "",
      generatedImageId: result.generated_image_id || null,
      createdAt: new Date().toISOString(),
    })
    await refreshGallery()
    await refreshGenerationJobs()
    ensureUserContextCurrent(userContextEpoch)
    document.querySelector("#resultPanel")?.scrollIntoView({ behavior: "smooth", block: "start" })
  } catch (error) {
    if (!userContextIsCurrent(userContextEpoch)) {
      return
    }
    appendDebugLine("行程路线生成失败", { error: error.message })
    void refreshGenerationJobs()
    if (error.code === "itinerary_coordinates_required") {
      setError(itineraryCoordinateHelpText(), error.details)
    } else if (error.cancelled && restorePendingResultAfterCancellation()) {
      setStatusMessage("已中断行程路线生成，上一张结果已保留。")
    } else {
      setError(error.cancelled ? "已中断行程路线生成，可以修改行程后重新提交。" : error.message, error.details)
    }
  } finally {
    if (userContextIsCurrent(userContextEpoch)) {
      setBusy(false, "空闲", { cancelled: state.activeRequestCancelled })
      state.activeRequestCancelled = false
    }
  }
}

function resetItineraryMapExample() {
  state.itineraryCustomHubs = null
  refs.itineraryHubsCard?.classList.add("hidden")
  if (refs.itineraryTitleInput) {
    refs.itineraryTitleInput.value = SANITIZED_ITINERARY_EXAMPLE_TITLE
  }
  if (refs.itinerarySubtitleInput) {
    refs.itinerarySubtitleInput.value = SANITIZED_ITINERARY_EXAMPLE_SUBTITLE
  }
  if (refs.itineraryLayoutSelect) {
    refs.itineraryLayoutSelect.value = "auto"
  }
  if (refs.itineraryThemeSelect) {
    refs.itineraryThemeSelect.value = "editorial"
  }
  if (refs.itinerarySizeSelect) {
    refs.itinerarySizeSelect.value = "auto"
  }
  if (refs.itineraryRouteProductIdInput) {
    refs.itineraryRouteProductIdInput.value = ""
  }
  if (refs.itineraryDescriptionInput) {
    refs.itineraryDescriptionInput.value = AI_ITINERARY_EXAMPLE
  }
  scheduleWorkspacePersist()
}

async function copyDetailedItineraryTemplate() {
  try {
    await navigator.clipboard.writeText(DETAILED_ITINERARY_TEMPLATE)
  } catch {
    setError("浏览器不允许复制到剪贴板。")
    return
  }
  setStatusMessage("精细行程模板已复制。")
}

function applyDetailedItineraryTemplate() {
  if (refs.itineraryDescriptionInput) {
    refs.itineraryDescriptionInput.value = DETAILED_ITINERARY_TEMPLATE
    refs.itineraryDescriptionInput.focus()
  }
  if (refs.itineraryTitleInput && !refs.itineraryTitleInput.value.trim()) {
    refs.itineraryTitleInput.value = DEFAULT_ITINERARY_TITLE
  }
  if (refs.itinerarySubtitleInput && !refs.itinerarySubtitleInput.value.trim()) {
    refs.itinerarySubtitleInput.value = DEFAULT_ITINERARY_SUBTITLE
  }
  scheduleWorkspacePersist()
  setStatusMessage("已套用精细行程模板。")
}

/* ==================== Promo 1280x720 Interactive Layer Composer ==================== */

let promoLogosLoadPromise = null

function ensurePromoLogoImagesLoaded() {
  if (promoLogosLoadPromise) {
    return promoLogosLoadPromise
  }
  const entries = Object.values(PROMO_LOGO_VARIANTS)
  promoLogosLoadPromise = Promise.all(
    entries.map(
      (variant) =>
        new Promise((resolve) => {
          const img = new Image()
          img.decoding = "async"
          img.onload = () => {
            state.promoLogoImages[variant.id] = img
            resolve(img)
          }
          img.onerror = () => resolve(null)
          img.src = variant.src
        }),
    ),
  ).then(() => {
    if (state.activeMode === "promo") {
      redrawPromoStage()
    }
    if (state.activeMode === "cover") {
      redrawCoverStage()
    }
  })
  return promoLogosLoadPromise
}

function switchPromoSourceTab(tabKey) {
  const normalized = tabKey === "upload" ? "upload" : "ai"
  state.promoSourceTab = normalized
  refs.promoSourceAiTab?.classList.toggle("active", normalized === "ai")
  refs.promoSourceUploadTab?.classList.toggle("active", normalized === "upload")
  refs.promoSourceAiPane?.classList.toggle("hidden", normalized !== "ai")
  refs.promoSourceUploadPane?.classList.toggle("hidden", normalized !== "upload")
}

function currentPromoAssets() {
  return {
    backgroundImage: state.promoBackgroundAsset?.imageEl || null,
    extraBgImages: state.promoExtraBgAssets.map((a) => a?.imageEl || null),
    stickerImage: state.promoStickerAsset?.imageEl || null,
    logoImages: state.promoLogoImages,
  }
}

function currentCoverAssets() {
  return {
    backgroundImage: state.coverBackgroundAsset?.imageEl || null,
    extraBgImages: state.coverExtraBgAssets.map((a) => a?.imageEl || null),
    stickerImage: state.coverStickerAsset?.imageEl || null,
    logoImages: state.promoLogoImages,
  }
}

function ensureComposerWebFontLoaded(fontKey) {
  const familyMap = {
    xiaowei: '"PicGen ZCOOL XiaoWei"',
    huangyou: '"PicGen ZCOOL HuangYou"',
    shufa: '"PicGen Ma Shan Zheng"',
  }
  const fam = familyMap[fontKey]
  if (!fam || !document.fonts?.load) {
    return
  }
  document.fonts
    .load(`700 64px ${fam}`, "六人游定制旅行")
    .then(() => {
      if (state.activeMode === "cover") redrawCoverStage({ skipHistory: true })
      if (state.activeMode === "promo") redrawPromoStage({ skipHistory: true })
    })
    .catch(() => {})
}

function schedulePromoJpgEstimate() {
  window.clearTimeout(state.promoEstimateTimer)
  state.promoEstimateTimer = window.setTimeout(async () => {
    if (!refs.promoJpgSizeBadge || state.activeMode !== "promo") {
      return
    }
    try {
      const exported = await exportPromoCanvasToJpegUnder500KB(state.promo, currentPromoAssets())
      const kb = (exported.bytes / 1024).toFixed(0)
      refs.promoJpgSizeBadge.textContent = `JPG 约 ${kb} KB (<500KB ✓)`
      refs.promoJpgSizeBadge.className = "status-badge ok"
    } catch {
      refs.promoJpgSizeBadge.textContent = "JPG < 500KB"
    }
  }, 220)
}

function redrawPromoStage({ skipHistory = false } = {}) {
  const canvas = refs.promoEditorCanvas
  if (!canvas) {
    return
  }
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    return
  }
  state.promoBoxes = renderPromoCanvas(
    ctx,
    state.promo,
    currentPromoAssets(),
    {
      includeGuides: true,
      snapGuides: state.promoSnapGuides,
    },
  )
  if (!skipHistory && !state.promoDrag && !state.suppressComposerHistoryRecord) {
    recordComposerHistorySnapshot("promo", state.lastComposerCoalesceKey)
  }
  scheduleComposerPreflightAudit("promo")
  canvas.dataset.promoBoxes = JSON.stringify({
    title: state.promoBoxes.title ? { x: state.promoBoxes.title.x, y: state.promoBoxes.title.y, width: state.promoBoxes.title.width, height: state.promoBoxes.title.height, fontSize: state.promoBoxes.title.fontSize } : null,
    subtitle: state.promoBoxes.subtitle ? { x: state.promoBoxes.subtitle.x, y: state.promoBoxes.subtitle.y, width: state.promoBoxes.subtitle.width, height: state.promoBoxes.subtitle.height, fontSize: state.promoBoxes.subtitle.fontSize } : null,
    cta: state.promoBoxes.cta ? { x: state.promoBoxes.cta.x, y: state.promoBoxes.cta.y, width: state.promoBoxes.cta.width, height: state.promoBoxes.cta.height, fontSize: state.promoBoxes.cta.fontSize } : null,
    logo: state.promoBoxes.logo || null,
    license: state.promoBoxes.license || null,
    badge: state.promoBoxes.badge || null,
    bg: {
      zoom: clampBgZoom(state.promo.bgZoom),
      panX: Number(state.promo.bgPanX || 0),
      panY: Number(state.promo.bgPanY || 0),
    },
  })
  schedulePromoJpgEstimate()
}

function formatPromoZoomPercent(zoomValue) {
  return `${Math.round(clampBgZoom(zoomValue) * 100)}%`
}

function flashPromoCanvasHud(message) {
  const hud = refs.promoCanvasZoomHud
  if (!hud) {
    return
  }
  hud.textContent = message
  hud.classList.remove("hidden")
  window.clearTimeout(state.promoHudTimer)
  state.promoHudTimer = window.setTimeout(() => {
    hud.classList.add("hidden")
  }, 950)
}

function currentPromoBgDimensions() {
  const img = state.promoBackgroundAsset?.imageEl
  return {
    width: img?.naturalWidth || img?.width || PROMO_SPEC.width,
    height: img?.naturalHeight || img?.height || PROMO_SPEC.height,
  }
}

function applyPromoFocalZoom(nextZoom, { focalX = PROMO_SPEC.width / 2, focalY = PROMO_SPEC.height / 2, snapToUnit = false, hudMessage = "" } = {}) {
  const dims = currentPromoBgDimensions()
  const transformed = computeFocalZoomTransform({
    imgWidth: dims.width,
    imgHeight: dims.height,
    currentZoom: state.promo.bgZoom,
    currentPanX: state.promo.bgPanX,
    currentPanY: state.promo.bgPanY,
    nextZoom,
    focalX,
    focalY,
    snapToUnit,
  })
  state.promo.bgZoom = transformed.zoom
  state.promo.bgPanX = transformed.panX
  state.promo.bgPanY = transformed.panY
  syncPromoControlsFromState()
  redrawPromoStage()
  flashPromoCanvasHud(hudMessage || `底图 ${formatPromoZoomPercent(transformed.zoom)}`)
  scheduleWorkspacePersist()
}

function resetPromoBgFraming({ showHud = true } = {}) {
  state.promo.bgZoom = 1
  state.promo.bgPanX = 0
  state.promo.bgPanY = 0
  syncPromoControlsFromState()
  redrawPromoStage()
  if (showHud) {
    flashPromoCanvasHud("底图已恢复 100% 铺满居中")
  }
  scheduleWorkspacePersist()
}

function formatSignedPercent(val) {
  const n = Math.round(Number(val) || 0)
  return n > 0 ? `+${n}%` : `${n}%`
}

function renderColorSwatchStrip(
  container,
  activeHex,
  {
    allowFollowTitle = false,
    isFollowing = false,
    onSelectHex = () => {},
    onSelectFollow = () => {},
  } = {},
) {
  if (!container) {
    return
  }
  const cleanActive = activeHex ? normalizeHexColor(activeHex, "") : ""
  container.replaceChildren()
  if (allowFollowTitle) {
    const followBtn = document.createElement("button")
    followBtn.type = "button"
    followBtn.className = `ps-swatch-follow-btn${isFollowing ? " active" : ""}`
    followBtn.textContent = "同主色"
    followBtn.title = "自动跟随大标题颜色"
    followBtn.addEventListener("mousedown", (e) => e.preventDefault())
    followBtn.addEventListener("click", () => onSelectFollow())
    container.append(followBtn)
  }
  DESIGNER_TEXT_SWATCHES.forEach((swatch) => {
    const btn = document.createElement("button")
    btn.type = "button"
    const isSel = !isFollowing && Boolean(cleanActive) && cleanActive === swatch.hex
    btn.className = `ps-color-swatch${isSel ? " active" : ""}`
    btn.style.background = swatch.hex
    btn.dataset.swatchHex = swatch.hex
    btn.title = `${swatch.label} (${swatch.hex})`
    btn.setAttribute("aria-label", `${swatch.label} ${swatch.hex}`)
    btn.addEventListener("mousedown", (e) => e.preventDefault())
    btn.addEventListener("click", () => onSelectHex(swatch.hex))
    container.append(btn)
  })
}

function getTitleColorStudioContext(kind) {
  if (kind === "cover") {
    return {
      kind: "cover",
      titleObj: state.cover.title,
      selState: state.coverCharSel,
      defaultColor: "#FAF4E4",
      titleInput: refs.coverTitleInput,
      charBox: refs.coverTitleCharBox,
      charHint: refs.coverTitleCharHint,
      defaultBtn: refs.coverTitleCharDefaultBtn,
      clearSelBtn: refs.coverTitleCharClearSelBtn,
      resetAllBtn: refs.coverTitleCharResetAllBtn,
      charStrip: refs.coverTitleCharStrip,
      richRow: refs.coverTitleCharRichRow,
      scaleBtns: refs.coverCharScaleBtns,
      decoBtns: refs.coverCharDecoBtns,
      scopeBtn: refs.coverTitleColorScopeBtn,
      swatchBar: refs.coverTitleSwatchBar,
      colorPicker: refs.coverTitleColorPicker,
      colorHex: refs.coverTitleColorHex,
      syncControls: () => syncCoverControlsFromState(),
      redrawStage: () => redrawCoverStage(),
      flashHud: (msg) => flashCoverCanvasHud(msg),
      onBaseColorChange: (hex) => {
        if (state.cover.subtitles.followTitleColor !== false) {
          state.cover.subtitles.color = hex
        }
        if (state.cover.highlights.followTitleColor !== false) {
          state.cover.highlights.color = hex
        }
      },
    }
  }
  return {
    kind: "promo",
    titleObj: state.promo.title,
    selState: state.promoCharSel,
    defaultColor: "#FFFFFF",
    titleInput: refs.promoTitleInput,
    charBox: refs.promoTitleCharBox,
    charHint: refs.promoTitleCharHint,
    defaultBtn: refs.promoTitleCharDefaultBtn,
    clearSelBtn: refs.promoTitleCharClearSelBtn,
    resetAllBtn: refs.promoTitleCharResetAllBtn,
    charStrip: refs.promoTitleCharStrip,
    richRow: refs.promoTitleCharRichRow,
    scaleBtns: refs.promoCharScaleBtns,
    decoBtns: refs.promoCharDecoBtns,
    scopeBtn: refs.promoTitleColorScopeBtn,
    swatchBar: refs.promoTitleSwatchBar,
    colorPicker: refs.promoTitleColorPicker,
    colorHex: refs.promoTitleColorHex,
    syncControls: () => syncPromoControlsFromState(),
    redrawStage: () => redrawPromoStage(),
    flashHud: (msg) => flashPromoCanvasHud(msg),
    onBaseColorChange: (hex) => {
      if (state.promo.subtitle.followTitleColor !== false) {
        state.promo.subtitle.color = hex
      }
    },
  }
}

function summarizeTitleCharSelection(ctx) {
  const { titleObj, selState, defaultColor } = ctx
  const chars = toCodePointChars(titleObj.text || "")
  const baseHex = normalizeHexColor(titleObj.color, defaultColor)
  const normColors = normalizeCharColors(titleObj.text || "", titleObj.charColors, baseHex)
  const normScales = normalizeCharScales(titleObj.text || "", titleObj.charScales)
  const normDecos = normalizeCharDecos(titleObj.text || "", titleObj.charDecos)

  for (const idx of Array.from(selState.indices)) {
    if (!Number.isInteger(idx) || idx < 0 || idx >= chars.length || /\s/.test(chars[idx])) {
      selState.indices.delete(idx)
    }
  }
  if (!selState.indices.size) {
    selState.painted = false
  }

  const sortedIndices = Array.from(selState.indices).sort((a, b) => a - b)
  const rawPreview = sortedIndices.map((i) => chars[i]).join("")
  const preview = rawPreview.length > 8 ? `${rawPreview.slice(0, 8)}…` : rawPreview
  const hasAnyCustom =
    hasCustomCharColors(titleObj.text || "", normColors, baseHex) ||
    hasCustomCharScales(titleObj.text || "", normScales) ||
    hasCustomCharDecos(titleObj.text || "", normDecos)
  const selectedHaveCustom = sortedIndices.some(
    (i) => Boolean(normColors[i]) || Boolean(normScales[i]) || Boolean(normDecos[i]),
  )
  const activeColors = Array.from(new Set(sortedIndices.map((i) => normColors[i] || baseHex)))
  const displayHex = sortedIndices.length ? activeColors[0] : baseHex
  const isMixed = sortedIndices.length > 1 && activeColors.length > 1
  const firstScale = sortedIndices.length ? normScales[sortedIndices[0]] || 1 : 1
  const firstDeco = sortedIndices.length ? normDecos[sortedIndices[0]] : null

  return {
    chars,
    baseHex,
    normColors,
    normScales,
    normDecos,
    sortedIndices,
    preview,
    hasAnyCustom,
    selectedHaveCustom,
    displayHex,
    isMixed,
    firstScale,
    firstDeco,
  }
}

function applyTitleColorChoice(kind, hex, { showHud = true } = {}) {
  const ctx = getTitleColorStudioContext(kind)
  const chosenHex = normalizeHexColor(hex, ctx.defaultColor)
  const summary = summarizeTitleCharSelection(ctx)

  if (summary.sortedIndices.length > 0) {
    ctx.titleObj.charColors = applyColorToCharIndices(
      ctx.titleObj.text || "",
      ctx.titleObj.charColors,
      summary.sortedIndices,
      chosenHex,
      summary.baseHex,
    )
    ctx.selState.painted = true
    ctx.syncControls()
    ctx.redrawStage()
    if (showHud) {
      ctx.flashHud(`局部字色：「${summary.preview}」`)
    }
    scheduleWorkspacePersist()
    return
  }

  ctx.titleObj.color = chosenHex
  ctx.titleObj.charColors = normalizeCharColors(ctx.titleObj.text || "", ctx.titleObj.charColors, chosenHex)
  ctx.onBaseColorChange(chosenHex)
  ctx.syncControls()
  ctx.redrawStage()
  scheduleWorkspacePersist()
}

function clearTitleCharSelection(kind) {
  const ctx = getTitleColorStudioContext(kind)
  ctx.selState.indices.clear()
  ctx.selState.painted = false
  if (ctx.titleInput && document.activeElement === ctx.titleInput) {
    const pos = ctx.titleInput.selectionEnd ?? 0
    ctx.titleInput.setSelectionRange(pos, pos)
  }
  renderTitleCharColorStudio(kind)
}

function resetSelectedTitleCharsToBaseColor(kind) {
  const ctx = getTitleColorStudioContext(kind)
  const summary = summarizeTitleCharSelection(ctx)
  if (!summary.sortedIndices.length) {
    return
  }
  ctx.titleObj.charColors = applyColorToCharIndices(
    ctx.titleObj.text || "",
    ctx.titleObj.charColors,
    summary.sortedIndices,
    null,
    summary.baseHex,
  )
  ctx.titleObj.charScales = applyScaleToCharIndices(
    ctx.titleObj.text || "",
    ctx.titleObj.charScales,
    summary.sortedIndices,
    1,
  )
  ctx.titleObj.charDecos = applyDecoToCharIndices(
    ctx.titleObj.text || "",
    ctx.titleObj.charDecos,
    summary.sortedIndices,
    null,
  )
  ctx.selState.indices.clear()
  ctx.selState.painted = false
  ctx.syncControls()
  ctx.redrawStage()
  ctx.flashHud(`「${summary.preview}」已恢复默认样式`)
  scheduleWorkspacePersist()
}

function resetAllTitleCharColors(kind) {
  const ctx = getTitleColorStudioContext(kind)
  ctx.titleObj.charColors = []
  ctx.titleObj.charScales = []
  ctx.titleObj.charDecos = []
  ctx.selState.indices.clear()
  ctx.selState.painted = false
  ctx.syncControls()
  ctx.redrawStage()
  ctx.flashHud("标题已恢复整行统一样式")
  scheduleWorkspacePersist()
}

function applySelectedCharScaleChoice(kind, scaleValue) {
  const ctx = getTitleColorStudioContext(kind)
  const summary = summarizeTitleCharSelection(ctx)
  if (!summary.sortedIndices.length) {
    return
  }
  ctx.titleObj.charScales = applyScaleToCharIndices(
    ctx.titleObj.text || "",
    ctx.titleObj.charScales,
    summary.sortedIndices,
    Number(scaleValue) || 1,
  )
  ctx.selState.painted = true
  ctx.syncControls()
  ctx.redrawStage()
  ctx.flashHud(`局部字号：「${summary.preview}」→ ${Number(scaleValue) > 1 ? `${scaleValue}×` : "标准"}`)
  scheduleWorkspacePersist()
}

function applySelectedCharDecoChoice(kind, decoId) {
  const ctx = getTitleColorStudioContext(kind)
  const summary = summarizeTitleCharSelection(ctx)
  if (!summary.sortedIndices.length) {
    return
  }
  ctx.titleObj.charDecos = applyDecoToCharIndices(
    ctx.titleObj.text || "",
    ctx.titleObj.charDecos,
    summary.sortedIndices,
    decoId === "none" ? null : decoId,
  )
  ctx.selState.painted = true
  ctx.syncControls()
  ctx.redrawStage()
  ctx.flashHud(`局部字底：「${summary.preview}」`)
  scheduleWorkspacePersist()
}

function renderTitleCharColorStudio(kind) {
  const ctx = getTitleColorStudioContext(kind)
  const summary = summarizeTitleCharSelection(ctx)
  const count = summary.sortedIndices.length

  ctx.charBox?.classList.toggle("has-selection", count > 0)
  if (ctx.charHint) {
    if (count > 0) {
      ctx.charHint.textContent = `✦ 正在为「${summary.preview}」单独改色 · 点下方色卡或取色盘生效`
    } else if (summary.hasAnyCustom) {
      ctx.charHint.textContent = "✦ 已设局部亮点字色 · 点选单字可继续改色，不选则改其余主色"
    } else {
      ctx.charHint.textContent = "✦ 局部改色：点选或滑动单字后点色卡（不选则改整行）"
    }
  }
  ctx.defaultBtn?.classList.toggle("hidden", !(count > 0 && summary.selectedHaveCustom))
  ctx.clearSelBtn?.classList.toggle("hidden", count === 0)
  ctx.resetAllBtn?.classList.toggle("hidden", !summary.hasAnyCustom)
  ctx.richRow?.classList.toggle("hidden", count === 0)
  if (count > 0) {
    ctx.scaleBtns?.forEach((btn) => {
      const targetScale = Number(btn.dataset.coverCharScale || btn.dataset.promoCharScale || 1)
      btn.classList.toggle("active", Math.abs(targetScale - summary.firstScale) < 0.05)
    })
    const activeDecoId = summary.firstDeco
      ? CHAR_DECO_PRESETS.find((p) => p.type === summary.firstDeco.type && p.bg === summary.firstDeco.bg)?.id || ""
      : "none"
    ctx.decoBtns?.forEach((btn) => {
      const id = btn.dataset.coverCharDeco || btn.dataset.promoCharDeco || "none"
      btn.classList.toggle("active", id === activeDecoId)
    })
  }

  if (ctx.scopeBtn) {
    if (count > 0) {
      ctx.scopeBtn.disabled = false
      ctx.scopeBtn.classList.add("is-partial")
      ctx.scopeBtn.textContent = `已选 ${count} 字 ×`
      ctx.scopeBtn.title = "点击取消单字选择，切回整行统一改色"
    } else {
      ctx.scopeBtn.disabled = true
      ctx.scopeBtn.classList.remove("is-partial")
      ctx.scopeBtn.textContent = "整行主色"
      ctx.scopeBtn.title = ""
    }
  }

  if (ctx.colorPicker) {
    ctx.colorPicker.value = summary.displayHex
  }
  if (ctx.colorHex) {
    ctx.colorHex.textContent = summary.isMixed ? "多色混排" : summary.displayHex
  }
  renderColorSwatchStrip(ctx.swatchBar, summary.isMixed ? "" : summary.displayHex, {
    onSelectHex: (hex) => applyTitleColorChoice(kind, hex, { showHud: true }),
  })

  if (!ctx.charStrip) {
    return
  }
  const hasVisibleChars = summary.chars.some((ch) => !/\s/.test(ch))
  if (!hasVisibleChars) {
    ctx.charStrip.dataset.renderedSignature = ""
    ctx.charStrip.replaceChildren()
    const emptyEl = document.createElement("span")
    emptyEl.className = "ps-char-empty"
    emptyEl.textContent = "输入标题文字后，可在此点选任意几个字单独换色"
    ctx.charStrip.append(emptyEl)
    return
  }

  const signature = summary.chars.join("")
  if (ctx.charStrip.dataset.renderedSignature !== signature) {
    ctx.charStrip.dataset.renderedSignature = signature
    ctx.charStrip.replaceChildren()
    summary.chars.forEach((ch, idx) => {
      if (ch === "\n") {
        const br = document.createElement("span")
        br.className = "ps-char-linebreak"
        br.setAttribute("aria-hidden", "true")
        ctx.charStrip.append(br)
        return
      }
      if (/\s/.test(ch)) {
        const sp = document.createElement("span")
        sp.className = "ps-char-space"
        sp.setAttribute("aria-hidden", "true")
        sp.textContent = "·"
        ctx.charStrip.append(sp)
        return
      }

      const tile = document.createElement("button")
      tile.type = "button"
      tile.className = "ps-char-tile"
      tile.dataset.charIndex = String(idx)
      tile.dataset.charKind = kind

      const glyph = document.createElement("span")
      glyph.textContent = ch
      const bar = document.createElement("i")
      bar.className = "ps-char-tile-bar"

      tile.append(glyph, bar)
      ctx.charStrip.append(tile)
    })
  }

  // Update tile visual states in-place so CSS transitions & pointer events stay silky smooth!
  ctx.charStrip.querySelectorAll(".ps-char-tile").forEach((tile) => {
    const idx = Number(tile.dataset.charIndex)
    const ch = summary.chars[idx] || ""
    const customHex = summary.normColors[idx]
    const customScale = summary.normScales[idx]
    const customDeco = summary.normDecos[idx]
    const charHex = customHex || summary.baseHex
    const isSelected = ctx.selState.indices.has(idx)

    tile.classList.toggle("is-selected", isSelected)
    tile.classList.toggle("has-custom", Boolean(customHex || customScale || customDeco))
    tile.classList.toggle("has-boost", Boolean(customScale && customScale > 1.05))
    tile.setAttribute("aria-pressed", isSelected ? "true" : "false")
    tile.title = `点选「${ch}」局部改色/放大（当前 ${charHex}${customScale ? ` · ${customScale}×` : ""}）`
    const bar = tile.querySelector(".ps-char-tile-bar")
    if (bar) {
      bar.style.background = customDeco?.bg || charHex
    }
  })
}

function handleTitleTextareaSelectionSync(kind) {
  const ctx = getTitleColorStudioContext(kind)
  const input = ctx.titleInput
  if (!input) {
    return
  }
  const raw = input.value || ""
  const selIndices = utf16SelectionToCodePointIndices(raw, input.selectionStart, input.selectionEnd)
  const totalVisible = toCodePointChars(raw).filter((ch) => !/\s/.test(ch)).length

  if (selIndices.length > 0 && selIndices.length < totalVisible) {
    const sameAsCurrent =
      selIndices.length === ctx.selState.indices.size &&
      selIndices.every((idx) => ctx.selState.indices.has(idx))
    if (sameAsCurrent) {
      return
    }
    ctx.selState.indices = new Set(selIndices)
    ctx.selState.painted = false
    ctx.selState.source = "textarea"
    renderTitleCharColorStudio(kind)
  } else if (
    selIndices.length === 0 &&
    ctx.selState.source === "textarea" &&
    ctx.selState.indices.size > 0 &&
    document.activeElement === input
  ) {
    ctx.selState.indices.clear()
    ctx.selState.painted = false
    renderTitleCharColorStudio(kind)
  }
}

function toggleCharTileIndex(kind, idx, { additiveAfterPaint = false } = {}) {
  const ctx = getTitleColorStudioContext(kind)
  ctx.selState.source = "tiles"
  if (
    ctx.titleInput &&
    ctx.titleInput.selectionStart !== ctx.titleInput.selectionEnd
  ) {
    const endPos = ctx.titleInput.selectionEnd ?? 0
    ctx.titleInput.setSelectionRange(endPos, endPos)
  }
  if (ctx.selState.painted && !additiveAfterPaint) {
    const wasOnlySelected = ctx.selState.indices.size === 1 && ctx.selState.indices.has(idx)
    ctx.selState.indices.clear()
    ctx.selState.painted = false
    ctx.selState.source = "tiles"
    if (wasOnlySelected) {
      renderTitleCharColorStudio(kind)
      return "remove"
    }
    ctx.selState.indices.add(idx)
    renderTitleCharColorStudio(kind)
    return "add"
  }

  ctx.selState.source = "tiles"
  ctx.selState.painted = false
  let mode = "add"
  if (ctx.selState.indices.has(idx)) {
    ctx.selState.indices.delete(idx)
    mode = "remove"
  } else {
    ctx.selState.indices.add(idx)
    mode = "add"
  }
  renderTitleCharColorStudio(kind)
  return mode
}

function bindTitleCharColorStudioEvents(kind) {
  const ctx = getTitleColorStudioContext(kind)

  ctx.defaultBtn?.addEventListener("click", () => resetSelectedTitleCharsToBaseColor(kind))
  ctx.clearSelBtn?.addEventListener("click", () => clearTitleCharSelection(kind))
  ctx.scopeBtn?.addEventListener("click", () => {
    if (!ctx.scopeBtn.disabled) {
      clearTitleCharSelection(kind)
    }
  })
  ctx.resetAllBtn?.addEventListener("click", () => resetAllTitleCharColors(kind))
  ctx.scaleBtns?.forEach((btn) => {
    btn.addEventListener("mousedown", (e) => e.preventDefault())
    btn.addEventListener("click", () => {
      const s = Number(btn.dataset.coverCharScale || btn.dataset.promoCharScale || 1)
      applySelectedCharScaleChoice(kind, s)
    })
  })
  ctx.decoBtns?.forEach((btn) => {
    btn.addEventListener("mousedown", (e) => e.preventDefault())
    btn.addEventListener("click", () => {
      const d = btn.dataset.coverCharDeco || btn.dataset.promoCharDeco || "none"
      applySelectedCharDecoChoice(kind, d)
    })
  })

  ;["select", "mouseup", "keyup", "touchend"].forEach((evName) => {
    ctx.titleInput?.addEventListener(evName, (ev) => {
      if (evName === "keyup" && ev.key === "Escape" && ctx.selState.indices.size > 0) {
        clearTitleCharSelection(kind)
        return
      }
      handleTitleTextareaSelectionSync(kind)
    })
  })

  let handledByMousePointerDown = false
  let clearMouseHandledTimer = null

  ctx.charStrip?.addEventListener("pointerdown", (event) => {
    const tile = event.target?.closest?.(".ps-char-tile")
    if (!tile) {
      return
    }
    const idx = Number(tile.dataset.charIndex)
    if (!Number.isInteger(idx)) {
      return
    }
    if (event.pointerType === "mouse" && event.button === 0) {
      event.preventDefault()
      window.clearTimeout(clearMouseHandledTimer)
      handledByMousePointerDown = true
      const mode = toggleCharTileIndex(kind, idx, {
        additiveAfterPaint: event.shiftKey || event.metaKey || event.ctrlKey,
      })
      state.activeCharTileSweep = { kind, mode, lastIdx: idx }
      const resetGuardOnUp = () => {
        clearMouseHandledTimer = window.setTimeout(() => {
          handledByMousePointerDown = false
        }, 0)
      }
      window.addEventListener("pointerup", resetGuardOnUp, { once: true })
      window.addEventListener("pointercancel", resetGuardOnUp, { once: true })
    }
  })

  ctx.charStrip?.addEventListener("pointerover", (event) => {
    const sweep = state.activeCharTileSweep
    if (!sweep || sweep.kind !== kind || event.pointerType !== "mouse") {
      return
    }
    if ((event.buttons & 1) === 0) {
      state.activeCharTileSweep = null
      return
    }
    const tile = event.target?.closest?.(".ps-char-tile")
    if (!tile) {
      return
    }
    const idx = Number(tile.dataset.charIndex)
    if (!Number.isInteger(idx) || idx === sweep.lastIdx) {
      return
    }
    sweep.lastIdx = idx
    if (sweep.mode === "add") {
      ctx.selState.indices.add(idx)
    } else {
      ctx.selState.indices.delete(idx)
    }
    ctx.selState.source = "tiles"
    ctx.selState.painted = false
    renderTitleCharColorStudio(kind)
  })

  ctx.charStrip?.addEventListener("click", (event) => {
    if (handledByMousePointerDown) {
      handledByMousePointerDown = false
      return
    }
    const tile = event.target?.closest?.(".ps-char-tile")
    if (!tile) {
      return
    }
    const idx = Number(tile.dataset.charIndex)
    if (Number.isInteger(idx)) {
      toggleCharTileIndex(kind, idx, {
        additiveAfterPaint: event.shiftKey || event.metaKey || event.ctrlKey,
      })
    }
  })
}

function runSmartTextColorRescue(targetKind) {
  if (targetKind === "cover") {
    const off = document.createElement("canvas")
    off.width = COVER_SPEC.width
    off.height = COVER_SPEC.height
    const offCtx = off.getContext("2d")
    // Render background + tone + gradient mask WITHOUT title text so we measure true photo brightness!
    const bgOnlyState = {
      ...state.cover,
      title: { ...state.cover.title, text: "" },
      dualPill: { ...state.cover.dualPill, enabled: false },
      subtitles: { ...state.cover.subtitles, rows: [] },
      price: { ...state.cover.price, enabled: false },
      highlights: { ...state.cover.highlights, items: [], cards: [], badgeEnabled: false },
    }
    renderCoverCanvas(
      offCtx,
      bgOnlyState,
      { ...currentCoverAssets(), logoImages: {} },
      { includeGuides: false },
    )
    const zones = recommendMultiZoneTextColors(offCtx, COVER_SPEC.width, COVER_SPEC.height, {
      top: state.coverBoxes?.title || { x: 140, y: 240, width: 920, height: 220 },
      middle: state.coverBoxes?.subtitles || { x: 180, y: 440, width: 840, height: 150 },
      bottom: state.coverBoxes?.highlights || { x: 100, y: 1360, width: 1000, height: 160 },
    })
    const topRec = zones.top || recommendSmartTextColorForRegion(
      offCtx,
      COVER_SPEC.width,
      COVER_SPEC.height,
      state.coverBoxes?.title || { x: 140, y: 240, width: 920, height: 220 },
    )
    const midRec = zones.middle || topRec
    const botRec = zones.bottom || topRec
    state.cover.title.color = topRec.titleColor
    state.cover.title.charColors = normalizeCharColors(
      state.cover.title.text,
      state.cover.title.charColors,
      topRec.titleColor,
    )
    state.cover.title.effect = topRec.effect
    state.cover.subtitles.followTitleColor = false
    state.cover.subtitles.color = midRec.subColor
    state.cover.subtitles.effect = midRec.effect
    // Independent bottom zone color so upper bright sky + lower dark forest never makes bottom highlights invisible!
    const splitHeadTail = botRec.titleColor !== topRec.titleColor
    state.cover.highlights.followTitleColor = !splitHeadTail
    state.cover.highlights.color = botRec.titleColor
    syncCoverControlsFromState()
    redrawCoverStage()
    flashCoverCanvasHud(
      splitHeadTail
        ? "✦ 已按头尾明暗分区独立匹配高对比字色"
        : "✦ 已智能匹配高对比字色与护字特效",
    )
    setStatusMessage(topRec.summary)
    scheduleWorkspacePersist()
    return
  }

  // Promo 1280x720 smart text color rescue
  const off = document.createElement("canvas")
  off.width = PROMO_SPEC.width
  off.height = PROMO_SPEC.height
  const offCtx = off.getContext("2d")
  const bgOnlyPromo = {
    ...state.promo,
    title: { ...state.promo.title, text: "" },
    subtitle: { ...state.promo.subtitle, text: "" },
    cta: { ...state.promo.cta, enabled: false },
  }
  renderPromoCanvas(
    offCtx,
    bgOnlyPromo,
    { ...currentPromoAssets(), logoImages: {} },
    { includeGuides: false },
  )
  const rec = recommendSmartTextColorForRegion(
    offCtx,
    PROMO_SPEC.width,
    PROMO_SPEC.height,
    state.promoBoxes?.title || { x: 88, y: 180, width: 640, height: 220 },
  )
  state.promo.title.color = rec.titleColor
  state.promo.title.charColors = normalizeCharColors(
    state.promo.title.text,
    state.promo.title.charColors,
    rec.titleColor,
  )
  state.promo.title.effect = rec.effect
  state.promo.subtitle.followTitleColor = false
  state.promo.subtitle.color = rec.subColor
  state.promo.subtitle.effect = rec.effect
  syncPromoControlsFromState()
  redrawPromoStage()
  flashPromoCanvasHud("✦ 已智能匹配高对比字色与护字特效")
  setStatusMessage(rec.summary)
  scheduleWorkspacePersist()
}

function clampMarketingBadgeFontSize(val, fallback = 26) {
  if (val === null || val === undefined || val === "") {
    return Math.round(clampNumber(fallback, 18, 56, 26))
  }
  return Math.round(clampNumber(val, 18, 56, fallback))
}

function syncPromoControlsFromState() {
  const p = state.promo
  if (!p.adjustments) {
    p.adjustments = createDefaultImageAdjustments({ defaultMaskMode: p.scrimMode || "left" })
  }
  const adj = p.adjustments
  if (refs.promoBgPromptInput && document.activeElement !== refs.promoBgPromptInput) {
    refs.promoBgPromptInput.value = p.bgPrompt || ""
  }
  if (refs.promoCompositionSelect) refs.promoCompositionSelect.value = p.compositionHint || "left-copy"
  const safeZoom = clampBgZoom(p.bgZoom || 1)
  const zoomLabel = formatPromoZoomPercent(safeZoom)
  if (refs.promoBgZoomInput) refs.promoBgZoomInput.value = String(safeZoom)
  if (refs.promoStageZoomRange) refs.promoStageZoomRange.value = String(safeZoom)
  if (refs.promoBgZoomValue) refs.promoBgZoomValue.textContent = zoomLabel
  if (refs.promoZoomResetButton) refs.promoZoomResetButton.textContent = zoomLabel

  // Photo tone & local gradient controls
  refs.promoTonePresetBtns?.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.promoTonePreset === (adj.preset || "original"))
  })
  if (refs.promoBrightnessRange) refs.promoBrightnessRange.value = String(adj.brightness ?? 0)
  if (refs.promoBrightnessVal) refs.promoBrightnessVal.textContent = formatSignedPercent(adj.brightness)
  if (refs.promoContrastRange) refs.promoContrastRange.value = String(adj.contrast ?? 0)
  if (refs.promoContrastVal) refs.promoContrastVal.textContent = formatSignedPercent(adj.contrast)
  if (refs.promoSaturationRange) refs.promoSaturationRange.value = String(adj.saturation ?? 0)
  if (refs.promoSaturationVal) refs.promoSaturationVal.textContent = formatSignedPercent(adj.saturation)
  if (refs.promoScrimSelect) refs.promoScrimSelect.value = adj.maskMode || "left"
  if (refs.promoMaskToneSelect) refs.promoMaskToneSelect.value = adj.maskTone || "dark"
  if (refs.promoMaskCustomColorInput) {
    refs.promoMaskCustomColorInput.value = normalizeHexColor(adj.maskCustomColor, "#0F241D")
    refs.promoMaskCustomColorInput.classList.toggle("hidden", adj.maskTone !== "custom")
  }
  const isDualMask = adj.maskMode === "dual-vertical"
  if (refs.promoMaskPrimaryLabel) {
    refs.promoMaskPrimaryLabel.textContent = isDualMask ? "顶部深浅" : "局部深浅"
  }
  refs.promoMaskSecondaryWrap?.classList.toggle("hidden", !isDualMask)
  if (refs.promoMaskStrengthRange) refs.promoMaskStrengthRange.value = String(adj.maskStrength ?? 42)
  if (refs.promoMaskStrengthVal) refs.promoMaskStrengthVal.textContent = `${Math.round(adj.maskStrength ?? 42)}%`
  if (refs.promoMaskSecondaryRange) refs.promoMaskSecondaryRange.value = String(adj.maskSecondaryStrength ?? 44)
  if (refs.promoMaskSecondaryVal) {
    refs.promoMaskSecondaryVal.textContent = `${Math.round(adj.maskSecondaryStrength ?? 44)}%`
  }
  if (refs.promoMaskReachRange) refs.promoMaskReachRange.value = String(adj.maskReach ?? 62)
  if (refs.promoMaskReachVal) refs.promoMaskReachVal.textContent = `${Math.round(adj.maskReach ?? 62)}%`
  if (refs.promoVignetteRange) refs.promoVignetteRange.value = String(adj.vignette ?? 0)
  if (refs.promoVignetteVal) refs.promoVignetteVal.textContent = `${Math.round(adj.vignette ?? 0)}%`

  if (refs.promoTitleInput && document.activeElement !== refs.promoTitleInput) {
    refs.promoTitleInput.value = p.title.text
  }
  const tSize = clampTitleFontSize(p.title.fontSize)
  if (refs.promoTitleSizeRange) refs.promoTitleSizeRange.value = String(tSize)
  if (refs.promoTitleSizeNumber && document.activeElement !== refs.promoTitleSizeNumber) {
    refs.promoTitleSizeNumber.value = String(tSize)
  }
  if (refs.promoTitleFontSelect) refs.promoTitleFontSelect.value = p.title.fontFamily
  if (refs.promoTitleAlignSelect) refs.promoTitleAlignSelect.value = p.title.align
  if (refs.promoTitleEffectSelect) refs.promoTitleEffectSelect.value = p.title.effect || "soft-shadow"
  if (refs.promoTitleSpacingSelect) refs.promoTitleSpacingSelect.value = p.title.letterSpacing || "normal"

  const tHex = normalizeHexColor(p.title.color, "#FFFFFF")
  renderTitleCharColorStudio("promo")

  if (refs.promoSubtitleInput && document.activeElement !== refs.promoSubtitleInput) {
    refs.promoSubtitleInput.value = p.subtitle.text
  }
  const sSize = clampSubtitleFontSize(p.subtitle.fontSize)
  if (refs.promoSubtitleSizeRange) refs.promoSubtitleSizeRange.value = String(sSize)
  if (refs.promoSubtitleSizeNumber && document.activeElement !== refs.promoSubtitleSizeNumber) {
    refs.promoSubtitleSizeNumber.value = String(sSize)
  }
  if (refs.promoSubtitleFontSelect) refs.promoSubtitleFontSelect.value = p.subtitle.fontFamily
  const sHex = normalizeHexColor(p.subtitle.color, tHex)
  const subFollow = p.subtitle.followTitleColor !== false
  if (refs.promoSubtitleColorPicker) refs.promoSubtitleColorPicker.value = sHex
  if (refs.promoSubtitleColorHex) refs.promoSubtitleColorHex.textContent = subFollow ? "同主标题" : sHex
  renderColorSwatchStrip(refs.promoSubtitleSwatchBar, sHex, {
    allowFollowTitle: true,
    isFollowing: subFollow,
    onSelectFollow: () => {
      p.subtitle.followTitleColor = true
      p.subtitle.color = p.title.color
      syncPromoControlsFromState()
      redrawPromoStage()
      scheduleWorkspacePersist()
    },
    onSelectHex: (hex) => {
      p.subtitle.followTitleColor = false
      p.subtitle.color = hex
      syncPromoControlsFromState()
      redrawPromoStage()
      scheduleWorkspacePersist()
    },
  })

  if (refs.promoCtaEnabled) refs.promoCtaEnabled.checked = p.cta.enabled !== false
  if (refs.promoCtaBgColorPicker) {
    refs.promoCtaBgColorPicker.value = normalizeHexColor(p.cta.bgColor, "#E64106")
  }
  if (refs.promoCtaTextInput && document.activeElement !== refs.promoCtaTextInput) {
    refs.promoCtaTextInput.value = p.cta.text
  }
  if (refs.promoCtaStyleSelect) refs.promoCtaStyleSelect.value = p.cta.style
  if (refs.promoCtaSizeNumber && document.activeElement !== refs.promoCtaSizeNumber) {
    refs.promoCtaSizeNumber.value = String(clampCtaFontSize(p.cta.fontSize))
  }
  if (refs.promoCtaFontSelect) refs.promoCtaFontSelect.value = p.cta.fontFamily

  if (refs.promoLogoPosSelect) refs.promoLogoPosSelect.value = p.logo.position
  if (refs.promoLogoVariantSelect) refs.promoLogoVariantSelect.value = p.logo.variant
  if (refs.promoLicensePosSelect) refs.promoLicensePosSelect.value = p.license.position
  if (refs.promoLicenseToneSelect) refs.promoLicenseToneSelect.value = p.license.tone || "auto"
  if (refs.promoShowGuidesCheckbox) refs.promoShowGuidesCheckbox.checked = p.showGuides !== false
  if (refs.promoLinkGroupCheckbox) refs.promoLinkGroupCheckbox.checked = Boolean(p.linkCopyGroup)

  const promoCollageKey = p.collage?.layoutKey || "single"
  refs.promoCollageLayoutBtns?.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.promoCollage === promoCollageKey)
  })
  refs.promoCollageSlotsBox?.classList.toggle("hidden", promoCollageKey === "single")
  refs.promoCollageSlot3Card?.classList.toggle("hidden", promoCollageKey === "split-2")

  if (!p.badge) p.badge = { key: "none", position: "top-right", customText: "", scale: 1, fontSize: null }
  const promoBadgeKey = p.badge.key || "none"
  if (refs.promoMarketingBadgeSelect) refs.promoMarketingBadgeSelect.value = promoBadgeKey
  refs.promoMarketingBadgeFields?.classList.toggle("hidden", promoBadgeKey === "none")
  if (refs.promoMarketingBadgePosSelect && p.badge.position !== "custom") {
    refs.promoMarketingBadgePosSelect.value = p.badge.position || "top-right"
  }
  if (refs.promoMarketingBadgeTextInput) {
    refs.promoMarketingBadgeTextInput.placeholder =
      promoBadgeKey === "custom" ? "输入企业角标内容，如：6人游高定 · 企业专享" : "选填自定义文案（留空用预设）"
    if (document.activeElement !== refs.promoMarketingBadgeTextInput) {
      refs.promoMarketingBadgeTextInput.value = p.badge.customText || ""
    }
  }
  const hasExplicitPromoBadgeSize =
    p.badge.fontSize !== null &&
    p.badge.fontSize !== undefined &&
    p.badge.fontSize !== "" &&
    Number.isFinite(Number(p.badge.fontSize)) &&
    Number(p.badge.fontSize) > 0
  const promoBadgeFontSize = hasExplicitPromoBadgeSize
    ? clampMarketingBadgeFontSize(p.badge.fontSize, 26)
    : clampMarketingBadgeFontSize(
        computeMarketingBadgeRect(PROMO_SPEC.width, PROMO_SPEC.height, PROMO_SPEC.safeBox, p.badge)?.fontSize,
        26,
      )
  if (refs.promoMarketingBadgeSizeRange) refs.promoMarketingBadgeSizeRange.value = String(promoBadgeFontSize)
  if (refs.promoMarketingBadgeSizeNumber && document.activeElement !== refs.promoMarketingBadgeSizeNumber) {
    refs.promoMarketingBadgeSizeNumber.value = String(promoBadgeFontSize)
  }

  if (!p.sticker) {
    p.sticker = { enabled: false, position: "bottom-right", size: 128, qrFrame: true, caption: "扫码咨询定制师" }
  }
  if (refs.promoStickerEnabled) refs.promoStickerEnabled.checked = Boolean(p.sticker.enabled)
  refs.promoStickerFields?.classList.toggle("hidden", !p.sticker.enabled)
  if (refs.promoStickerSizeRange) refs.promoStickerSizeRange.value = String(p.sticker.size || 128)
  if (refs.promoStickerSizeVal) refs.promoStickerSizeVal.textContent = `${Math.round(p.sticker.size || 128)}px`
  if (refs.promoStickerQrFrameCheck) refs.promoStickerQrFrameCheck.checked = p.sticker.qrFrame !== false
  if (refs.promoStickerCaptionInput && document.activeElement !== refs.promoStickerCaptionInput) {
    refs.promoStickerCaptionInput.value = p.sticker.caption ?? "扫码咨询定制师"
  }
  renderComposerBgHistoryStrip("promo")
  updateComposerUndoRedoButtons("promo")
}

function syncPromoStateFromControls(event) {
  const p = state.promo
  if (!p.adjustments) {
    p.adjustments = createDefaultImageAdjustments({ defaultMaskMode: p.scrimMode || "left" })
  }
  const adj = p.adjustments
  p.bgPrompt = refs.promoBgPromptInput?.value || ""
  p.compositionHint = refs.promoCompositionSelect?.value || "left-copy"
  const zoomSource =
    event?.target === refs.promoStageZoomRange
      ? refs.promoStageZoomRange?.value
      : refs.promoBgZoomInput?.value
  const targetZoom = clampBgZoom(zoomSource ?? p.bgZoom)
  if (Math.abs(targetZoom - p.bgZoom) > 0.0005) {
    const dims = currentPromoBgDimensions()
    const transformed = computeFocalZoomTransform({
      imgWidth: dims.width,
      imgHeight: dims.height,
      currentZoom: p.bgZoom,
      currentPanX: p.bgPanX,
      currentPanY: p.bgPanY,
      nextZoom: targetZoom,
      snapToUnit: true,
    })
    p.bgZoom = transformed.zoom
    p.bgPanX = transformed.panX
    p.bgPanY = transformed.panY
  }
  const zoomLabel = formatPromoZoomPercent(p.bgZoom)
  if (refs.promoBgZoomInput) refs.promoBgZoomInput.value = String(p.bgZoom)
  if (refs.promoStageZoomRange) refs.promoStageZoomRange.value = String(p.bgZoom)
  if (refs.promoBgZoomValue) refs.promoBgZoomValue.textContent = zoomLabel
  if (refs.promoZoomResetButton) refs.promoZoomResetButton.textContent = zoomLabel

  // Sync tone & local gradient controls
  adj.brightness = Math.round(clampNumber(refs.promoBrightnessRange?.value, -50, 50, 0))
  adj.contrast = Math.round(clampNumber(refs.promoContrastRange?.value, -40, 40, 0))
  adj.saturation = Math.round(clampNumber(refs.promoSaturationRange?.value, -50, 40, 0))
  adj.maskMode = refs.promoScrimSelect?.value || "left"
  p.scrimMode = adj.maskMode
  adj.maskTone = refs.promoMaskToneSelect?.value || "dark"
  if (refs.promoMaskCustomColorInput) {
    adj.maskCustomColor = normalizeHexColor(refs.promoMaskCustomColorInput.value, "#0F241D")
    refs.promoMaskCustomColorInput.classList.toggle("hidden", adj.maskTone !== "custom")
  }
  adj.maskStrength = Math.round(clampNumber(refs.promoMaskStrengthRange?.value, 0, 95, 42))
  adj.maskSecondaryStrength = Math.round(clampNumber(refs.promoMaskSecondaryRange?.value, 0, 95, 44))
  adj.maskReach = Math.round(clampNumber(refs.promoMaskReachRange?.value, 15, 90, 62))
  adj.vignette = Math.round(clampNumber(refs.promoVignetteRange?.value, 0, 80, 0))
  if (
    [
      refs.promoBrightnessRange,
      refs.promoContrastRange,
      refs.promoSaturationRange,
      refs.promoMaskToneSelect,
      refs.promoMaskStrengthRange,
      refs.promoMaskSecondaryRange,
      refs.promoMaskReachRange,
      refs.promoVignetteRange,
    ].includes(event?.target)
  ) {
    adj.preset = "custom"
  }

  if (event?.target === refs.promoTitleColorPicker) {
    applyTitleColorChoice("promo", refs.promoTitleColorPicker.value, { showHud: false })
    return
  }
  const prevPromoTitle = p.title.text || ""
  const nextPromoTitle = refs.promoTitleInput?.value ?? prevPromoTitle
  if (nextPromoTitle !== prevPromoTitle) {
    const recStyles = reconcileAllCharStylesOnTextEdit(
      prevPromoTitle,
      {
        charColors: p.title.charColors,
        charScales: p.title.charScales,
        charDecos: p.title.charDecos,
      },
      nextPromoTitle,
      p.title.color,
    )
    p.title.charColors = recStyles.charColors
    p.title.charScales = recStyles.charScales
    p.title.charDecos = recStyles.charDecos
    p.title.text = nextPromoTitle
    state.promoCharSel.indices.clear()
    state.promoCharSel.painted = false
  }
  p.title.fontSize = clampTitleFontSize(refs.promoTitleSizeNumber?.value ?? p.title.fontSize)
  if (refs.promoTitleSizeRange) refs.promoTitleSizeRange.value = String(p.title.fontSize)
  p.title.fontFamily = normalizePromoFontKey(refs.promoTitleFontSelect?.value)
  ensureComposerWebFontLoaded(p.title.fontFamily)
  p.title.align = refs.promoTitleAlignSelect?.value || "left"
  p.title.effect = refs.promoTitleEffectSelect?.value || "soft-shadow"
  p.title.letterSpacing = refs.promoTitleSpacingSelect?.value || "normal"

  p.subtitle.text = refs.promoSubtitleInput?.value ?? ""
  p.subtitle.fontSize = clampSubtitleFontSize(refs.promoSubtitleSizeNumber?.value ?? p.subtitle.fontSize)
  if (refs.promoSubtitleSizeRange) refs.promoSubtitleSizeRange.value = String(p.subtitle.fontSize)
  p.subtitle.fontFamily = normalizePromoFontKey(refs.promoSubtitleFontSelect?.value)
  ensureComposerWebFontLoaded(p.subtitle.fontFamily)
  if (event?.target === refs.promoSubtitleColorPicker) {
    p.subtitle.followTitleColor = false
    p.subtitle.color = normalizeHexColor(refs.promoSubtitleColorPicker.value, "#FFFFFF")
  } else if (p.subtitle.followTitleColor !== false) {
    p.subtitle.color = p.title.color
  }
  p.subtitle.align = p.title.align
  p.subtitle.effect = p.title.effect

  p.cta.enabled = refs.promoCtaEnabled?.checked !== false
  p.cta.text = refs.promoCtaTextInput?.value ?? ""
  p.cta.style = refs.promoCtaStyleSelect?.value || "pill"
  p.cta.fontSize = clampCtaFontSize(refs.promoCtaSizeNumber?.value ?? p.cta.fontSize)
  p.cta.fontFamily = normalizePromoFontKey(refs.promoCtaFontSelect?.value)
  ensureComposerWebFontLoaded(p.cta.fontFamily)
  if (event?.target === refs.promoCtaBgColorPicker) {
    p.cta.bgColor = normalizeHexColor(refs.promoCtaBgColorPicker.value, "#E64106")
    p.cta.textColor = isDarkTextColor(p.cta.bgColor) ? "#FFFFFF" : "#181C22"
  }

  p.logo.position = refs.promoLogoPosSelect?.value || "top-left"
  p.logo.variant = refs.promoLogoVariantSelect?.value || "auto"
  p.license.position = refs.promoLicensePosSelect?.value || "bottom-left"
  p.license.tone = refs.promoLicenseToneSelect?.value || "auto"

  if (!p.badge) p.badge = { key: "none", position: "top-right", customText: "", scale: 1, fontSize: null }
  const prevPromoBadgeKey = p.badge.key || "none"
  p.badge.key = refs.promoMarketingBadgeSelect?.value || "none"
  if (
    event?.target === refs.promoMarketingBadgeSelect &&
    p.badge.key === "custom" &&
    prevPromoBadgeKey !== "custom"
  ) {
    if (!Number.isFinite(Number(p.badge.fontSize)) || Number(p.badge.fontSize) <= 0) {
      p.badge.fontSize = 26
    }
    window.setTimeout(() => refs.promoMarketingBadgeTextInput?.focus(), 0)
  }
  if (event?.target === refs.promoMarketingBadgePosSelect) {
    p.badge.position = refs.promoMarketingBadgePosSelect.value || "top-right"
    delete p.badge.x
    delete p.badge.y
  } else if (!p.badge.position) {
    p.badge.position = refs.promoMarketingBadgePosSelect?.value || "top-right"
  }
  p.badge.customText = refs.promoMarketingBadgeTextInput?.value ?? ""
  if (event?.target === refs.promoMarketingBadgeSizeRange) {
    const sz = clampMarketingBadgeFontSize(refs.promoMarketingBadgeSizeRange.value, 26)
    if (refs.promoMarketingBadgeSizeNumber) refs.promoMarketingBadgeSizeNumber.value = String(sz)
    p.badge.fontSize = sz
  } else if (event?.target === refs.promoMarketingBadgeSizeNumber) {
    p.badge.fontSize = clampMarketingBadgeFontSize(refs.promoMarketingBadgeSizeNumber.value, 26)
  }

  if (!p.sticker) {
    p.sticker = { enabled: false, position: "bottom-right", size: 128, qrFrame: true, caption: "扫码咨询定制师" }
  }
  p.sticker.enabled = Boolean(refs.promoStickerEnabled?.checked)
  p.sticker.size = Math.round(clampNumber(refs.promoStickerSizeRange?.value, 72, 240, 128))
  p.sticker.qrFrame = refs.promoStickerQrFrameCheck?.checked !== false
  p.sticker.caption = refs.promoStickerCaptionInput?.value ?? ""

  p.showGuides = refs.promoShowGuidesCheckbox?.checked !== false
  p.linkCopyGroup = Boolean(refs.promoLinkGroupCheckbox?.checked)
  state.lastComposerCoalesceKey = event?.target?.type === "range" ? `promo:${event.target.id}` : ""
  syncPromoControlsFromState()
  redrawPromoStage()
  state.lastComposerCoalesceKey = ""
  scheduleWorkspacePersist()
}

function applyPromoLayoutPreset(preset) {
  const canvas = refs.promoEditorCanvas
  if (!canvas) {
    return
  }
  const ctx = canvas.getContext("2d")
  const p = state.promo
  if (preset === "center") {
    p.title.align = "center"
    p.subtitle.align = "center"
    p.logo.position = "top-center"
    p.scrimMode = "bottom"
    if (p.adjustments) p.adjustments.maskMode = "bottom"
    const m = measurePromoLayers(ctx, p)
    p.title.x = Math.round((PROMO_SPEC.width - (m.title?.width || 600)) / 2)
    p.title.y = 212
    if (m.subtitle) {
      p.subtitle.x = Math.round((PROMO_SPEC.width - m.subtitle.width) / 2)
      p.subtitle.y = p.title.y + m.title.height + 28
    }
    if (m.cta) {
      p.cta.x = Math.round((PROMO_SPEC.width - m.cta.width) / 2)
      p.cta.y = (m.subtitle ? p.subtitle.y + m.subtitle.height : p.title.y + m.title.height) + 36
    }
  } else if (preset === "right") {
    p.title.align = "right"
    p.subtitle.align = "right"
    p.logo.position = "top-right"
    p.scrimMode = "right"
    if (p.adjustments) p.adjustments.maskMode = "right"
    const m = measurePromoLayers(ctx, p)
    p.title.x = PROMO_SPEC.safeBox.x1 - 28 - (m.title?.width || 600)
    p.title.y = 208
    if (m.subtitle) {
      p.subtitle.x = PROMO_SPEC.safeBox.x1 - 28 - m.subtitle.width
      p.subtitle.y = p.title.y + m.title.height + 28
    }
    if (m.cta) {
      p.cta.x = PROMO_SPEC.safeBox.x1 - 28 - m.cta.width
      p.cta.y = (m.subtitle ? p.subtitle.y + m.subtitle.height : p.title.y + m.title.height) + 38
    }
  } else {
    p.title.align = "left"
    p.subtitle.align = "left"
    p.logo.position = "top-left"
    p.scrimMode = "left"
    if (p.adjustments) p.adjustments.maskMode = "left"
    const m = measurePromoLayers(ctx, p)
    p.title.x = 88
    p.title.y = 208
    p.subtitle.x = 90
    p.subtitle.y = p.title.y + (m.title?.height || 190) + 28
    p.cta.x = 88
    p.cta.y = (m.subtitle ? p.subtitle.y + m.subtitle.height : p.title.y + (m.title?.height || 190)) + 38
  }
  syncPromoControlsFromState()
  redrawPromoStage()
}

function loadPromoBackgroundFromSrc(
  src,
  { name = "promo-bg.png", generatedImageId = null, recordBgHistory = true } = {},
) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      const asset = {
        name,
        src,
        imageEl: img,
        generatedImageId,
      }
      state.promoBackgroundAsset = asset
      if (recordBgHistory) {
        pushComposerBgHistory("promo", asset)
      }
      state.promo.bgPanX = 0
      state.promo.bgPanY = 0
      state.promo.bgZoom = 1
      if (refs.promoUploadTitle) {
        refs.promoUploadTitle.textContent = `已载入底图：${name}`
      }
      if (refs.promoUploadMeta) {
        refs.promoUploadMeta.textContent = `原图尺寸 ${img.naturalWidth}×${img.naturalHeight}，已智能铺满 1280×720 画布`
      }
      syncPromoControlsFromState()
      redrawPromoStage()
      scheduleWorkspacePersist()
      resolve(img)
    }
    img.onerror = () => reject(new Error("无法加载推广图底图图片"))
    img.src = src
  })
}

async function usePromoUploadedFile(file) {
  if (!file || !String(file.type || "").startsWith("image/")) {
    setError("请选择有效的图片文件（PNG / JPG / WebP）。")
    return
  }
  const reader = new FileReader()
  const dataUrl = await new Promise((resolve, reject) => {
    reader.onload = () => resolve(String(reader.result || ""))
    reader.onerror = () => reject(new Error("读取本地图片失败"))
    reader.readAsDataURL(file)
  })
  await loadPromoBackgroundFromSrc(dataUrl, { name: file.name || "uploaded-bg.jpg" })
  setError("")
  setStatusMessage(`已加载本地底图「${file.name}」，可直接在右侧画布拖放调整标题位置。`)
}

async function submitPromoGenerateBackground() {
  if (state.isBusy) {
    return
  }
  const userContextEpoch = state.userContextEpoch
  const prompt = refs.promoBgPromptInput?.value.trim() || ""
  if (!prompt) {
    setError("请先输入推广图底图画面描述，例如：挪威极光与雪山木屋。")
    refs.promoBgPromptInput?.focus()
    return
  }
  try {
    setError("")
    const settings = getSettings()
    const canOverrideExecution = canManageExecutionSettings()
    const imageModel = refs.generateModelInput?.value.trim() || state.serverConfig?.default_model || "gpt-image-2.6-sunburst"
    setBusy(true, "正在生成推广底图", {
      progressLabel: "正在生成 16:9 纯净无字摄影底图",
      expectedCount: 1,
      estimatedSecondsPerImage: 24,
    })
    const result = await postJSON(
      "api/promo/generate-background",
      {
        prompt,
        composition_hint: refs.promoCompositionSelect?.value || "left-copy",
        api_key: canOverrideExecution ? settings.apiKey || undefined : undefined,
        model: canOverrideExecution ? imageModel : undefined,
      },
      {
        mode: "promo",
        progressLabel: "生成 16:9 纯净底图",
        waitingLabel: "正在渲染 1280×720 底图",
        userContextEpoch,
      },
    )
    ensureUserContextCurrent(userContextEpoch)
    const imgSrc = result.saved_image_url || result.image_data_url || result.images?.[0]?.saved_image_url || result.images?.[0]?.image_data_url
    if (!imgSrc) {
      throw new Error("未获取到生成的推广底图。")
    }
    await loadPromoBackgroundFromSrc(imgSrc, {
      name: `${prompt.slice(0, 18)}.png`,
      generatedImageId: result.generated_image_id || null,
    })
    await refreshGallery()
    await refreshGenerationJobs()
    setStatusMessage("16:9 纯净底图已载入画布！现在可拖动标题调节位置，然后下载或保存至作品库。")
  } catch (error) {
    if (!userContextIsCurrent(userContextEpoch)) {
      return
    }
    setError(error.cancelled ? "已中断推广底图生成。" : error.message, error.details)
  } finally {
    if (userContextIsCurrent(userContextEpoch)) {
      setBusy(false, "空闲", { cancelled: state.activeRequestCancelled })
      state.activeRequestCancelled = false
    }
  }
}

async function downloadPromoJpgUnder500KB() {
  try {
    const compliance = scanTravelCompliance(collectComposerTextItems("promo"))
    if (compliance.blocked) {
      setError(compliance.blockedReason || RESTRICTED_DESTINATION_ERROR)
      return
    }
    await ensurePromoLogoImagesLoaded()
    const exported = await exportPromoCanvasToJpegUnder500KB(state.promo, currentPromoAssets())
    const url = URL.createObjectURL(exported.blob)
    const a = document.createElement("a")
    const slug = (state.promo.title.text.split(/\r?\n/)[0] || "6renyou-promo")
      .replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]+/g, "")
      .slice(0, 20) || "promo"
    a.href = url
    a.download = `${slug}-1280x720.jpg`
    document.body.append(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 5000)
    const kb = (exported.bytes / 1024).toFixed(1)
    setStatusMessage(`推广图下载成功：1280×720 JPG（${kb} KB，小于 500KB 合规）。`)
  } catch (error) {
    setError(error.message || "导出推广图 JPG 失败。")
  }
}

async function savePromoToGallery() {
  if (state.isBusy) {
    return
  }
  try {
    setError("")
    if (refs.promoSaveGalleryButton) {
      refs.promoSaveGalleryButton.disabled = true
      refs.promoSaveGalleryButton.textContent = "⊕ 正在保存..."
    }
    await ensurePromoLogoImagesLoaded()
    const exported = await exportPromoCanvasToJpegUnder500KB(state.promo, currentPromoAssets())
    const bgPayload = serializeComposerAssetForSave(state.promoBackgroundAsset)
    const extraPayloads = [
      serializeComposerAssetForSave(state.promoExtraBgAssets[0]),
      serializeComposerAssetForSave(state.promoExtraBgAssets[1]),
      serializeComposerAssetForSave(state.promoStickerAsset),
    ]
    const result = await postJSON("api/promo/save", {
      image_data_url: exported.dataUrl,
      title: state.promo.title.text,
      subtitle: state.promo.subtitle.text,
      cta_text: state.promo.cta.enabled ? state.promo.cta.text : "",
      source_generated_image_id: state.promoBackgroundAsset?.generatedImageId || undefined,
      composer_state: state.promo,
      background_image_url: bgPayload.url || undefined,
      background_data_url: bgPayload.dataUrl || undefined,
      extra_bg_urls: extraPayloads.map((x) => x.url),
      extra_bg_data_urls: extraPayloads.map((x) => x.dataUrl),
    })
    const savedKb = ((result.saved_image_bytes || exported.bytes) / 1024).toFixed(1)
    await refreshGallery()
    await refreshGenerationJobs()
    setStatusMessage(`推广图已保存至作品库（1280×720 JPG · ${savedKb} KB < 500KB）。`)
  } catch (error) {
    setError(error.message || "保存推广图至作品库失败。", error.details)
  } finally {
    if (refs.promoSaveGalleryButton) {
      refs.promoSaveGalleryButton.disabled = false
      refs.promoSaveGalleryButton.textContent = "⊕ 保存至作品库"
    }
  }
}

function bindPromoCanvasInteractions() {
  const canvas = refs.promoEditorCanvas
  if (!canvas) {
    return
  }
  const activePointers = new Map()
  const toCanvasPoint = (event) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = PROMO_SPEC.width / Math.max(1, rect.width)
    const scaleY = PROMO_SPEC.height / Math.max(1, rect.height)
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    }
  }

  const startTwoPointerPinch = () => {
    const pts = Array.from(activePointers.values())
    if (pts.length < 2) {
      return
    }
    const [p1, p2] = pts
    const initDist = Math.max(12, Math.hypot(p2.x - p1.x, p2.y - p1.y))
    const midX = (p1.x + p2.x) / 2
    const midY = (p1.y + p2.y) / 2
    state.promoDrag = {
      mode: "pinch",
      initDist,
      initMidX: midX,
      initMidY: midY,
      initZoom: clampBgZoom(state.promo.bgZoom),
      initPanX: state.promo.bgPanX,
      initPanY: state.promo.bgPanY,
    }
    canvas.classList.add("is-dragging")
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) {
      return
    }
    const pt = toCanvasPoint(event)
    activePointers.set(event.pointerId, pt)
    canvas.setPointerCapture?.(event.pointerId)

    if (activePointers.size >= 2) {
      startTwoPointerPinch()
      return
    }

    const hitKey = event.altKey ? null : hitTestPromoLayer(state.promoBoxes, pt.x, pt.y)
    if (hitKey) {
      state.promo.selectedLayer = hitKey
      state.promoDrag = {
        mode: "layer",
        layerKey: hitKey,
        pointerId: event.pointerId,
        startX: pt.x,
        startY: pt.y,
        initPositions: {
          title: { x: state.promoBoxes.title?.x ?? state.promo.title.x, y: state.promoBoxes.title?.y ?? state.promo.title.y },
          subtitle: { x: state.promoBoxes.subtitle?.x ?? state.promo.subtitle.x, y: state.promoBoxes.subtitle?.y ?? state.promo.subtitle.y },
          cta: { x: state.promoBoxes.cta?.x ?? state.promo.cta.x, y: state.promoBoxes.cta?.y ?? state.promo.cta.y },
          badge: { x: state.promoBoxes.badge?.x ?? 0, y: state.promoBoxes.badge?.y ?? 0 },
          sticker: { x: state.promoBoxes.sticker?.x ?? 0, y: state.promoBoxes.sticker?.y ?? 0 },
        },
      }
      canvas.classList.add("is-dragging")
      canvas.focus({ preventScroll: true })
      redrawPromoStage()
      return
    }

    // Default behavior when pressing anywhere on the background photo (no checkbox needed!)
    state.promoDrag = {
      mode: "bg",
      pointerId: event.pointerId,
      moved: false,
      startX: pt.x,
      startY: pt.y,
      initPanX: state.promo.bgPanX,
      initPanY: state.promo.bgPanY,
    }
    canvas.focus({ preventScroll: true })
  })

  canvas.addEventListener("pointermove", (event) => {
    const pt = toCanvasPoint(event)
    if (activePointers.has(event.pointerId)) {
      activePointers.set(event.pointerId, pt)
    }

    if (!state.promoDrag) {
      const hoverKey = event.altKey ? null : hitTestPromoLayer(state.promoBoxes, pt.x, pt.y)
      canvas.style.cursor = hoverKey ? "move" : "grab"
      return
    }

    if (state.promoDrag.mode === "pinch" && activePointers.size >= 2) {
      const [p1, p2] = Array.from(activePointers.values())
      const dist = Math.max(12, Math.hypot(p2.x - p1.x, p2.y - p1.y))
      const midX = (p1.x + p2.x) / 2
      const midY = (p1.y + p2.y) / 2
      const dims = currentPromoBgDimensions()
      const zoomed = computeFocalZoomTransform({
        imgWidth: dims.width,
        imgHeight: dims.height,
        currentZoom: state.promoDrag.initZoom,
        currentPanX: state.promoDrag.initPanX,
        currentPanY: state.promoDrag.initPanY,
        nextZoom: state.promoDrag.initZoom * (dist / state.promoDrag.initDist),
        focalX: state.promoDrag.initMidX,
        focalY: state.promoDrag.initMidY,
      })
      const panned = computePixelPanTransform({
        imgWidth: dims.width,
        imgHeight: dims.height,
        zoom: zoomed.zoom,
        initPanX: zoomed.panX,
        initPanY: zoomed.panY,
        deltaX: midX - state.promoDrag.initMidX,
        deltaY: midY - state.promoDrag.initMidY,
      })
      state.promo.bgZoom = zoomed.zoom
      state.promo.bgPanX = panned.panX
      state.promo.bgPanY = panned.panY
      syncPromoControlsFromState()
      redrawPromoStage()
      flashPromoCanvasHud(`底图 ${formatPromoZoomPercent(zoomed.zoom)}`)
      return
    }

    const dx = pt.x - state.promoDrag.startX
    const dy = pt.y - state.promoDrag.startY

    if (state.promoDrag.mode === "bg") {
      if (!state.promoDrag.moved) {
        if (Math.hypot(dx, dy) < 4) {
          return
        }
        state.promoDrag.moved = true
        state.promo.selectedLayer = null
        canvas.classList.add("is-dragging")
        const dims = currentPromoBgDimensions()
        const curRect = computeCoverImageDrawRect(
          dims.width,
          dims.height,
          state.promo.bgZoom,
          state.promo.bgPanX,
          state.promo.bgPanY,
        )
        // If an exact 16:9 background sits at 100% with 0px pan margin, unlock gentle 112% room on drag
        if (curRect.maxOffsetX < 1 && curRect.maxOffsetY < 1) {
          state.promo.bgZoom = 1.12
          state.promo.bgPanX = 0
          state.promo.bgPanY = 0
          state.promoDrag.startX = pt.x
          state.promoDrag.startY = pt.y
          state.promoDrag.initPanX = 0
          state.promoDrag.initPanY = 0
          syncPromoControlsFromState()
        }
      }
      const dims = currentPromoBgDimensions()
      const nextPan = computePixelPanTransform({
        imgWidth: dims.width,
        imgHeight: dims.height,
        zoom: state.promo.bgZoom,
        initPanX: state.promoDrag.initPanX,
        initPanY: state.promoDrag.initPanY,
        deltaX: pt.x - state.promoDrag.startX,
        deltaY: pt.y - state.promoDrag.startY,
      })
      state.promo.bgPanX = nextPan.panX
      state.promo.bgPanY = nextPan.panY
      redrawPromoStage()
      flashPromoCanvasHud(`拖动取景 · 底图 ${formatPromoZoomPercent(state.promo.bgZoom)}`)
      return
    }

    const activeKey = state.promoDrag.layerKey
    const activeBox = state.promoBoxes?.[activeKey]
    if (!activeBox) {
      return
    }

    if (state.promo.linkCopyGroup && ["title", "subtitle", "cta"].includes(activeKey)) {
      // Clamp group delta so ALL active layers stay strictly inside Safe Box!
      const activeKeys = ["title", "subtitle", "cta"].filter((k) => state.promoBoxes?.[k])
      let minDx = -Infinity
      let maxDx = Infinity
      let minDy = -Infinity
      let maxDy = Infinity
      activeKeys.forEach((k) => {
        const b = state.promoBoxes[k]
        const initP = state.promoDrag.initPositions[k]
        minDx = Math.max(minDx, PROMO_SPEC.safeBox.x0 - initP.x)
        maxDx = Math.min(maxDx, PROMO_SPEC.safeBox.x1 - b.width - initP.x)
        minDy = Math.max(minDy, PROMO_SPEC.safeBox.y0 - initP.y)
        maxDy = Math.min(maxDy, PROMO_SPEC.safeBox.y1 - b.height - initP.y)
      })
      const clampedDx = Math.round(clampNumber(dx, minDx, Math.max(minDx, maxDx), 0))
      const clampedDy = Math.round(clampNumber(dy, minDy, Math.max(minDy, maxDy), 0))
      activeKeys.forEach((k) => {
        state.promo[k].x = state.promoDrag.initPositions[k].x + clampedDx
        state.promo[k].y = state.promoDrag.initPositions[k].y + clampedDy
      })
      state.promoSnapGuides = []
    } else {
      const initPos = state.promoDrag.initPositions[activeKey]
      const snapped = computeSnapPosition(
        initPos.x + dx,
        initPos.y + dy,
        activeBox.width,
        activeBox.height,
      )
      if (activeKey === "badge") {
        if (!state.promo.badge) state.promo.badge = { key: "none", position: "custom", customText: "", scale: 1, fontSize: null }
        state.promo.badge.position = "custom"
        state.promo.badge.x = snapped.x
        state.promo.badge.y = snapped.y
      } else if (activeKey === "sticker") {
        if (!state.promo.sticker) state.promo.sticker = { enabled: true }
        state.promo.sticker.x = snapped.x
        state.promo.sticker.y = snapped.y
      } else {
        state.promo[activeKey].x = snapped.x
        state.promo[activeKey].y = snapped.y
      }
      state.promoSnapGuides = snapped.guides
    }
    redrawPromoStage()
  })

  const endDrag = (event) => {
    if (event?.pointerId !== undefined) {
      activePointers.delete(event.pointerId)
      try {
        canvas.releasePointerCapture?.(event.pointerId)
      } catch {
        // Ignore if pointer already released
      }
    }
    if (!state.promoDrag) {
      return
    }
    if (state.promoDrag.mode === "pinch" && activePointers.size === 1) {
      const [remainingId, remainingPt] = Array.from(activePointers.entries())[0]
      state.promoDrag = {
        mode: "bg",
        pointerId: remainingId,
        moved: true,
        startX: remainingPt.x,
        startY: remainingPt.y,
        initPanX: state.promo.bgPanX,
        initPanY: state.promo.bgPanY,
      }
      return
    }
    if (state.promoDrag.mode === "bg" && !state.promoDrag.moved) {
      // Simple tap/click on empty background deselects active text layer cleanly without altering zoom
      state.promo.selectedLayer = null
    }
    state.promoDrag = null
    state.promoSnapGuides = []
    canvas.classList.remove("is-dragging")
    redrawPromoStage()
    scheduleWorkspacePersist()
  }

  canvas.addEventListener("pointerup", endDrag)
  canvas.addEventListener("pointercancel", endDrag)

  // Smooth cursor-anchored mouse wheel & trackpad pinch zoom directly on the canvas
  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault()
      const pt = toCanvasPoint(event)
      const sensitivity = event.ctrlKey ? 0.0085 : 0.0016
      const factor = clampNumber(Math.exp(-event.deltaY * sensitivity), 0.8, 1.25, 1)
      const nextZoom = clampBgZoom(state.promo.bgZoom * factor)
      applyPromoFocalZoom(nextZoom, { focalX: pt.x, focalY: pt.y })
    },
    { passive: false },
  )

  // Double-click empty background area to reset zoom & pan to 100% full-bleed cover
  canvas.addEventListener("dblclick", (event) => {
    const pt = toCanvasPoint(event)
    if (hitTestPromoLayer(state.promoBoxes, pt.x, pt.y)) {
      return
    }
    resetPromoBgFraming({ showHud: true })
  })

  canvas.addEventListener("keydown", (event) => {
    if (event.key === "+" || event.key === "=") {
      event.preventDefault()
      applyPromoFocalZoom(state.promo.bgZoom + PROMO_BG_ZOOM.buttonStep, { snapToUnit: true })
      return
    }
    if (event.key === "-" || event.key === "_") {
      event.preventDefault()
      applyPromoFocalZoom(state.promo.bgZoom - PROMO_BG_ZOOM.buttonStep, { snapToUnit: true })
      return
    }
    if (event.key === "0") {
      event.preventDefault()
      resetPromoBgFraming({ showHud: true })
      return
    }
    const key = state.promo.selectedLayer
    const box = key ? state.promoBoxes?.[key] : null
    if (!box) {
      return
    }
    const step = event.shiftKey ? 10 : 2
    let nx = box.x
    let ny = box.y
    if (event.key === "ArrowLeft") nx -= step
    else if (event.key === "ArrowRight") nx += step
    else if (event.key === "ArrowUp") ny -= step
    else if (event.key === "ArrowDown") ny += step
    else return
    event.preventDefault()
    const clamped = clampBoxToSafeArea(nx, ny, box.width, box.height)
    state.promo[key].x = clamped.x
    state.promo[key].y = clamped.y
    redrawPromoStage()
  })
}

// ==================== Cover Hero 1200x1600 Workbench Controller ====================

function switchCoverSourceTab(tabKey) {
  const normalized = tabKey === "upload" ? "upload" : "ai"
  state.coverSourceTab = normalized
  refs.coverSourceAiTab?.classList.toggle("active", normalized === "ai")
  refs.coverSourceUploadTab?.classList.toggle("active", normalized === "upload")
  refs.coverSourceAiPane?.classList.toggle("hidden", normalized !== "ai")
  refs.coverSourceUploadPane?.classList.toggle("hidden", normalized !== "upload")
}

function formatCoverZoomPercent(zoomValue) {
  return `${Math.round(clampCoverBgZoom(zoomValue) * 100)}%`
}

function flashCoverCanvasHud(message) {
  const hud = refs.coverCanvasZoomHud
  if (!hud) {
    return
  }
  hud.textContent = message
  hud.classList.remove("hidden")
  window.clearTimeout(state.coverHudTimer)
  state.coverHudTimer = window.setTimeout(() => {
    hud.classList.add("hidden")
  }, 950)
}

function currentCoverBgDimensions() {
  const img = state.coverBackgroundAsset?.imageEl
  return {
    width: img?.naturalWidth || img?.width || COVER_SPEC.width,
    height: img?.naturalHeight || img?.height || COVER_SPEC.height,
  }
}

function scheduleCoverJpgEstimate() {
  window.clearTimeout(state.coverEstimateTimer)
  state.coverEstimateTimer = window.setTimeout(async () => {
    if (!refs.coverJpgSizeBadge || state.activeMode !== "cover") {
      return
    }
    try {
      const exported = await exportCoverCanvasToJpeg(state.cover, currentCoverAssets())
      const kb = (exported.bytes / 1024).toFixed(0)
      refs.coverJpgSizeBadge.textContent = `JPG 约 ${kb} KB`
      refs.coverJpgSizeBadge.className = "status-badge ok"
    } catch {
      refs.coverJpgSizeBadge.textContent = "高清封面 JPG"
    }
  }, 240)
}

function redrawCoverStage({ skipHistory = false } = {}) {
  const canvas = refs.coverEditorCanvas
  if (!canvas) {
    return
  }
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    return
  }
  state.coverBoxes = renderCoverCanvas(
    ctx,
    state.cover,
    currentCoverAssets(),
    {
      includeGuides: true,
      snapGuides: state.coverSnapGuides,
    },
  )
  if (!skipHistory && !state.coverDrag && !state.suppressComposerHistoryRecord) {
    recordComposerHistorySnapshot("cover", state.lastComposerCoalesceKey)
  }
  scheduleComposerPreflightAudit("cover")
  const summarizeBox = (b) =>
    b ? { x: b.x, y: b.y, width: b.width, height: b.height, fontSize: b.fontSize || null } : null
  canvas.dataset.coverBoxes = JSON.stringify({
    templateStyle: state.cover.templateStyle,
    logo: state.coverBoxes.logo || null,
    productId: state.coverBoxes.productId || null,
    title: summarizeBox(state.coverBoxes.title),
    dualPill: summarizeBox(state.coverBoxes.dualPill),
    subtitles: summarizeBox(state.coverBoxes.subtitles),
    price: summarizeBox(state.coverBoxes.price),
    highlights: state.coverBoxes.highlights
      ? {
          style: state.coverBoxes.highlights.style,
          x: state.coverBoxes.highlights.x,
          y: state.coverBoxes.highlights.y,
          width: state.coverBoxes.highlights.width,
          height: state.coverBoxes.highlights.height,
        }
      : null,
    bg: {
      zoom: clampCoverBgZoom(state.cover.bgZoom),
      panX: Number(state.cover.bgPanX || 0),
      panY: Number(state.cover.bgPanY || 0),
    },
  })
  scheduleCoverJpgEstimate()
}

function renderCoverDynamicLists() {
  const c = state.cover

  // 1. Dynamic Subtitles Rows (1 - 4 rows)
  if (refs.coverSubtitlesList) {
    refs.coverSubtitlesList.replaceChildren()
    const rows = Array.isArray(c.subtitles.rows) ? c.subtitles.rows : []
    rows.forEach((row, idx) => {
      const wrap = document.createElement("div")
      wrap.className = "cover-sub-row"

      const textInput = document.createElement("input")
      textInput.type = "text"
      textInput.maxLength = 60
      textInput.value = row.text || ""
      textInput.placeholder = `小标题第 ${idx + 1} 行（留空或点 × 可移除）`
      textInput.dataset.coverSubtitleIndex = String(idx)
      textInput.addEventListener("input", () => {
        c.subtitles.rows[idx].text = textInput.value
        delete c.subtitles.x // Re-center dynamically when typing unless manually dragged later
        redrawCoverStage()
        scheduleWorkspacePersist()
      })

      const sizeInput = document.createElement("input")
      sizeInput.type = "number"
      sizeInput.min = "24"
      sizeInput.max = "84"
      sizeInput.step = "2"
      sizeInput.value = String(clampCoverSubtitleSize(row.fontSize, idx === 0 ? 60 : 40))
      sizeInput.title = "该行小标题字号 (px)"
      sizeInput.setAttribute("aria-label", `小标题第 ${idx + 1} 行字号`)
      sizeInput.addEventListener("input", () => {
        c.subtitles.rows[idx].fontSize = clampCoverSubtitleSize(sizeInput.value, 40)
        delete c.subtitles.x
        redrawCoverStage()
        scheduleWorkspacePersist()
      })

      const delBtn = document.createElement("button")
      delBtn.type = "button"
      delBtn.className = "cover-row-remove-btn"
      delBtn.title = "删除该行小标题"
      delBtn.setAttribute("aria-label", `删除第 ${idx + 1} 行小标题`)
      delBtn.textContent = "×"
      delBtn.addEventListener("click", () => {
        if (c.subtitles.rows.length <= 1) {
          c.subtitles.rows[0].text = ""
        } else {
          c.subtitles.rows.splice(idx, 1)
        }
        delete c.subtitles.x
        renderCoverDynamicLists()
        redrawCoverStage()
        scheduleWorkspacePersist()
      })

      wrap.append(textInput, sizeInput, delBtn)
      refs.coverSubtitlesList.append(wrap)
    })
    if (refs.coverAddSubtitleButton) {
      refs.coverAddSubtitleButton.disabled = rows.length >= 4
    }
  }

  // 2. Dynamic Bottom Divider Highlight Items (1 - 6 items)
  if (refs.coverHighlightItemsList) {
    refs.coverHighlightItemsList.replaceChildren()
    const items = Array.isArray(c.highlights.items) ? c.highlights.items : []
    items.forEach((itemText, idx) => {
      const wrap = document.createElement("div")
      wrap.className = "cover-highlight-item-row"

      const input = document.createElement("input")
      input.type = "text"
      input.maxLength = 24
      input.value = itemText || ""
      input.placeholder = `亮点 ${idx + 1}（如：曼掌村傣文化体验）`
      input.dataset.coverHighlightIndex = String(idx)
      input.addEventListener("input", () => {
        c.highlights.items[idx] = input.value
        delete c.highlights.x
        redrawCoverStage()
        scheduleWorkspacePersist()
      })

      const delBtn = document.createElement("button")
      delBtn.type = "button"
      delBtn.className = "cover-row-remove-btn"
      delBtn.title = "删除该条亮点"
      delBtn.setAttribute("aria-label", `删除亮点 ${idx + 1}`)
      delBtn.textContent = "×"
      delBtn.addEventListener("click", () => {
        if (c.highlights.items.length <= 1) {
          c.highlights.items[0] = ""
        } else {
          c.highlights.items.splice(idx, 1)
        }
        delete c.highlights.x
        renderCoverDynamicLists()
        redrawCoverStage()
        scheduleWorkspacePersist()
      })

      wrap.append(input, delBtn)
      refs.coverHighlightItemsList.append(wrap)
    })
    if (refs.coverAddHighlightItemBtn) {
      refs.coverAddHighlightItemBtn.disabled = items.length >= 6
    }
  }

  // 3. Dynamic Bottom White-Cap Endorsement Cards (1 - 4 cards)
  if (refs.coverHighlightCardsList) {
    refs.coverHighlightCardsList.replaceChildren()
    const cards = Array.isArray(c.highlights.cards) ? c.highlights.cards : []
    cards.forEach((card, idx) => {
      const wrap = document.createElement("div")
      wrap.className = "cover-card-edit-row"

      const titleIn = document.createElement("input")
      titleIn.type = "text"
      titleIn.maxLength = 22
      titleIn.value = card.title || ""
      titleIn.placeholder = `卡片${idx + 1}顶匾（如 200+名顾问团队）`
      titleIn.dataset.coverCardTitleIndex = String(idx)
      titleIn.addEventListener("input", () => {
        c.highlights.cards[idx].title = titleIn.value
        redrawCoverStage()
        scheduleWorkspacePersist()
      })

      const descIn = document.createElement("input")
      descIn.type = "text"
      descIn.maxLength = 26
      descIn.value = card.desc || ""
      descIn.placeholder = `卡片${idx + 1}内文（如 全程0操心）`
      descIn.dataset.coverCardDescIndex = String(idx)
      descIn.addEventListener("input", () => {
        c.highlights.cards[idx].desc = descIn.value
        redrawCoverStage()
        scheduleWorkspacePersist()
      })

      const delBtn = document.createElement("button")
      delBtn.type = "button"
      delBtn.className = "cover-row-remove-btn"
      delBtn.title = "删除该张背书卡"
      delBtn.setAttribute("aria-label", `删除卡片 ${idx + 1}`)
      delBtn.textContent = "×"
      delBtn.addEventListener("click", () => {
        if (c.highlights.cards.length <= 1) {
          c.highlights.cards[0] = { title: "", desc: "" }
        } else {
          c.highlights.cards.splice(idx, 1)
        }
        renderCoverDynamicLists()
        redrawCoverStage()
        scheduleWorkspacePersist()
      })

      wrap.append(titleIn, descIn, delBtn)
      refs.coverHighlightCardsList.append(wrap)
    })
    if (refs.coverAddHighlightCardBtn) {
      refs.coverAddHighlightCardBtn.disabled = cards.length >= 4
    }
  }
}

function parsePriceSuffixPair(raw) {
  const cleaned = String(raw || "").trim()
  if (!cleaned) {
    return { top: "", bottom: "" }
  }
  // "起/人" -> 起 + 人; "/人" -> (no 起) + 人; "起" -> 起 only. Keeps a missing "起" missing.
  const pair = /^([^/／|｜\s]*)\s*[/／|｜\s]\s*([^/／|｜\s]*)/.exec(cleaned)
  if (pair) {
    return { top: pair[1].slice(0, 4), bottom: pair[2].slice(0, 4) }
  }
  return { top: cleaned.slice(0, 4), bottom: "" }
}

function syncCoverControlsFromState({ rebuildLists = false } = {}) {
  const c = state.cover
  if (!c.adjustments) {
    c.adjustments = createDefaultImageAdjustments({
      defaultMaskMode: "dual-vertical",
      defaultStrength: 38,
      defaultSecondaryStrength: 48,
      defaultReach: 50,
    })
  }
  const adj = c.adjustments
  refs.coverPresetEditorialBtn?.classList.toggle("active", c.templateStyle !== "showcase")
  refs.coverPresetShowcaseBtn?.classList.toggle("active", c.templateStyle === "showcase")

  if (refs.coverBgPromptInput && document.activeElement !== refs.coverBgPromptInput) {
    refs.coverBgPromptInput.value = c.bgPrompt || ""
  }
  if (refs.coverCompositionSelect) refs.coverCompositionSelect.value = c.compositionHint || "editorial-sandwich"
  const safeZoom = clampCoverBgZoom(c.bgZoom || 1)
  const zoomLabel = formatCoverZoomPercent(safeZoom)
  if (refs.coverBgZoomInput) refs.coverBgZoomInput.value = String(safeZoom)
  if (refs.coverStageZoomRange) refs.coverStageZoomRange.value = String(safeZoom)
  if (refs.coverBgZoomValue) refs.coverBgZoomValue.textContent = zoomLabel
  if (refs.coverZoomResetButton) refs.coverZoomResetButton.textContent = zoomLabel

  // Photo tone & local gradient controls
  refs.coverTonePresetBtns?.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.coverTonePreset === (adj.preset || "original"))
  })
  if (refs.coverBrightnessRange) refs.coverBrightnessRange.value = String(adj.brightness ?? 0)
  if (refs.coverBrightnessVal) refs.coverBrightnessVal.textContent = formatSignedPercent(adj.brightness)
  if (refs.coverContrastRange) refs.coverContrastRange.value = String(adj.contrast ?? 0)
  if (refs.coverContrastVal) refs.coverContrastVal.textContent = formatSignedPercent(adj.contrast)
  if (refs.coverSaturationRange) refs.coverSaturationRange.value = String(adj.saturation ?? 0)
  if (refs.coverSaturationVal) refs.coverSaturationVal.textContent = formatSignedPercent(adj.saturation)
  if (refs.coverScrimSelect) refs.coverScrimSelect.value = adj.maskMode || "dual-vertical"
  if (refs.coverMaskToneSelect) refs.coverMaskToneSelect.value = adj.maskTone || "dark"
  if (refs.coverMaskCustomColorInput) {
    refs.coverMaskCustomColorInput.value = normalizeHexColor(adj.maskCustomColor, "#0F241D")
    refs.coverMaskCustomColorInput.classList.toggle("hidden", adj.maskTone !== "custom")
  }
  const isDual = adj.maskMode === "dual-vertical"
  if (refs.coverMaskPrimaryLabel) {
    refs.coverMaskPrimaryLabel.textContent = isDual ? "顶部深浅" : "局部深浅"
  }
  refs.coverMaskSecondaryWrap?.classList.toggle("hidden", !isDual)
  if (refs.coverMaskStrengthRange) refs.coverMaskStrengthRange.value = String(adj.maskStrength ?? 38)
  if (refs.coverMaskStrengthVal) refs.coverMaskStrengthVal.textContent = `${Math.round(adj.maskStrength ?? 38)}%`
  if (refs.coverMaskSecondaryRange) refs.coverMaskSecondaryRange.value = String(adj.maskSecondaryStrength ?? 48)
  if (refs.coverMaskSecondaryVal) {
    refs.coverMaskSecondaryVal.textContent = `${Math.round(adj.maskSecondaryStrength ?? 48)}%`
  }
  if (refs.coverMaskReachRange) refs.coverMaskReachRange.value = String(adj.maskReach ?? 50)
  if (refs.coverMaskReachVal) refs.coverMaskReachVal.textContent = `${Math.round(adj.maskReach ?? 50)}%`
  if (refs.coverVignetteRange) refs.coverVignetteRange.value = String(adj.vignette ?? 0)
  if (refs.coverVignetteVal) refs.coverVignetteVal.textContent = `${Math.round(adj.vignette ?? 0)}%`

  if (refs.coverProductIdInput && document.activeElement !== refs.coverProductIdInput) {
    refs.coverProductIdInput.value = c.productId.text || ""
  }
  if (refs.coverLogoVariantSelect) refs.coverLogoVariantSelect.value = c.logo.variant || "plain-white"
  if (refs.coverLogoPosSelect) refs.coverLogoPosSelect.value = c.logo.position || "top-left"
  if (refs.coverEyebrowEnabled) refs.coverEyebrowEnabled.checked = Boolean(c.eyebrow?.enabled)
  if (refs.coverEyebrowInput && document.activeElement !== refs.coverEyebrowInput) {
    refs.coverEyebrowInput.value = c.eyebrow?.text || ""
  }

  if (refs.coverTitleInput && document.activeElement !== refs.coverTitleInput) {
    refs.coverTitleInput.value = c.title.text || ""
  }
  const tSize = clampCoverTitleSize(c.title.fontSize)
  if (refs.coverTitleSizeRange) refs.coverTitleSizeRange.value = String(tSize)
  if (refs.coverTitleSizeNumber && document.activeElement !== refs.coverTitleSizeNumber) {
    refs.coverTitleSizeNumber.value = String(tSize)
  }
  if (refs.coverTitleFontSelect) refs.coverTitleFontSelect.value = c.title.fontFamily || "serif"
  if (refs.coverTitleAlignSelect) refs.coverTitleAlignSelect.value = c.title.align || "center"
  if (refs.coverTitleEffectSelect) refs.coverTitleEffectSelect.value = c.title.effect || "soft-shadow"
  if (refs.coverTitleSpacingSelect) refs.coverTitleSpacingSelect.value = c.title.letterSpacing || "normal"

  const tHex = normalizeHexColor(c.title.color, "#FAF4E4")
  renderTitleCharColorStudio("cover")

  if (refs.coverDualPillEnabled) refs.coverDualPillEnabled.checked = Boolean(c.dualPill?.enabled)
  refs.coverDualPillFields?.classList.toggle("hidden", !c.dualPill?.enabled)
  if (refs.coverDualPillLeftInput && document.activeElement !== refs.coverDualPillLeftInput) {
    refs.coverDualPillLeftInput.value = c.dualPill?.leftText || ""
  }
  if (refs.coverDualPillRightInput && document.activeElement !== refs.coverDualPillRightInput) {
    refs.coverDualPillRightInput.value = c.dualPill?.rightText || ""
  }
  if (refs.coverDualPillThemeSelect) refs.coverDualPillThemeSelect.value = c.dualPill?.theme || "bronze"
  if (refs.coverDualPillSizeNumber && document.activeElement !== refs.coverDualPillSizeNumber) {
    refs.coverDualPillSizeNumber.value = String(c.dualPill?.fontSize || 36)
  }

  const sHex = normalizeHexColor(c.subtitles.color, tHex)
  const subFollow = c.subtitles.followTitleColor !== false
  if (refs.coverSubtitleColorPicker) refs.coverSubtitleColorPicker.value = sHex
  if (refs.coverSubtitleColorHex) refs.coverSubtitleColorHex.textContent = subFollow ? "同主标题" : sHex
  renderColorSwatchStrip(refs.coverSubtitleSwatchBar, sHex, {
    allowFollowTitle: true,
    isFollowing: subFollow,
    onSelectFollow: () => {
      c.subtitles.followTitleColor = true
      c.subtitles.color = c.title.color
      syncCoverControlsFromState()
      redrawCoverStage()
      scheduleWorkspacePersist()
    },
    onSelectHex: (hex) => {
      c.subtitles.followTitleColor = false
      c.subtitles.color = hex
      syncCoverControlsFromState()
      redrawCoverStage()
      scheduleWorkspacePersist()
    },
  })

  if (refs.coverSubtitleFontSelect) refs.coverSubtitleFontSelect.value = c.subtitles.fontFamily || "serif"
  if (refs.coverSubtitleGapNumber && document.activeElement !== refs.coverSubtitleGapNumber) {
    refs.coverSubtitleGapNumber.value = String(c.subtitles.gap ?? 20)
  }

  if (refs.coverPriceEnabled) refs.coverPriceEnabled.checked = Boolean(c.price?.enabled)
  refs.coverPriceFields?.classList.toggle("hidden", !c.price?.enabled)
  if (refs.coverPriceAmountInput && document.activeElement !== refs.coverPriceAmountInput) {
    refs.coverPriceAmountInput.value = c.price?.amount || ""
  }
  if (refs.coverPriceUnitInput && document.activeElement !== refs.coverPriceUnitInput) {
    refs.coverPriceUnitInput.value = c.price?.unit || "元"
  }
  if (refs.coverPriceSuffixInput && document.activeElement !== refs.coverPriceSuffixInput) {
    const suf = c.price?.suffixBottom
      ? `${c.price?.suffixTop || ""}/${c.price.suffixBottom}`
      : c.price?.suffixTop || ""
    refs.coverPriceSuffixInput.value = suf
  }
  if (refs.coverPriceSizeNumber && document.activeElement !== refs.coverPriceSizeNumber) {
    refs.coverPriceSizeNumber.value = String(c.price?.fontSize || 132)
  }
  if (refs.coverPriceTopTagInput && document.activeElement !== refs.coverPriceTopTagInput) {
    refs.coverPriceTopTagInput.value = c.price?.topTag || ""
  }
  if (refs.coverPriceBottomTagInput && document.activeElement !== refs.coverPriceBottomTagInput) {
    refs.coverPriceBottomTagInput.value = c.price?.bottomTag || ""
  }
  if (refs.coverPriceColorPicker) {
    refs.coverPriceColorPicker.value = normalizeHexColor(c.price?.color, "#FFFFFF")
  }

  const hStyle = c.highlights.style === "cards" ? "cards" : "divider"
  if (refs.coverHighlightStyleSelect) refs.coverHighlightStyleSelect.value = hStyle
  refs.coverHighlightDividerPane?.classList.toggle("hidden", hStyle !== "divider")
  refs.coverHighlightCardsPane?.classList.toggle("hidden", hStyle !== "cards")
  if (refs.coverBadgeEnabled) refs.coverBadgeEnabled.checked = c.highlights.badgeEnabled !== false
  if (refs.coverBadgeTextInput && document.activeElement !== refs.coverBadgeTextInput) {
    refs.coverBadgeTextInput.value = c.highlights.badgeText || ""
  }
  if (refs.coverHighlightSizeNumber && document.activeElement !== refs.coverHighlightSizeNumber) {
    refs.coverHighlightSizeNumber.value = String(clampCoverHighlightSize(c.highlights.fontSize))
  }
  const hlFollow = c.highlights.followTitleColor !== false
  const hlHex = resolveCoverHighlightsColor(c)
  if (refs.coverHighlightColorPicker) refs.coverHighlightColorPicker.value = hlHex
  if (refs.coverHighlightColorHex) refs.coverHighlightColorHex.textContent = hlFollow ? "同主标题" : hlHex
  renderColorSwatchStrip(refs.coverHighlightSwatchBar, hlHex, {
    allowFollowTitle: true,
    isFollowing: hlFollow,
    onSelectFollow: () => {
      c.highlights.followTitleColor = true
      c.highlights.color = c.title.color
      syncCoverControlsFromState()
      redrawCoverStage()
      scheduleWorkspacePersist()
    },
    onSelectHex: (hex) => {
      c.highlights.followTitleColor = false
      c.highlights.color = hex
      syncCoverControlsFromState()
      redrawCoverStage()
      scheduleWorkspacePersist()
    },
  })

  const coverCollageKey = c.collage?.layoutKey || "single"
  refs.coverCollageLayoutBtns?.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.coverCollage === coverCollageKey)
  })
  refs.coverCollageSlotsBox?.classList.toggle("hidden", coverCollageKey === "single")
  refs.coverCollageSlot3Card?.classList.toggle("hidden", coverCollageKey === "split-2")

  if (!c.badge) c.badge = { key: "none", position: "top-right", customText: "", scale: 1, fontSize: null }
  const coverBadgeKey = c.badge.key || "none"
  if (refs.coverMarketingBadgeSelect) refs.coverMarketingBadgeSelect.value = coverBadgeKey
  refs.coverMarketingBadgeFields?.classList.toggle("hidden", coverBadgeKey === "none")
  if (refs.coverMarketingBadgePosSelect && c.badge.position !== "custom") {
    refs.coverMarketingBadgePosSelect.value = c.badge.position || "top-right"
  }
  if (refs.coverMarketingBadgeTextInput) {
    refs.coverMarketingBadgeTextInput.placeholder =
      coverBadgeKey === "custom" ? "输入企业角标内容，如：6人游高定 · 企业专享" : "选填自定义文案（留空用预设）"
    if (document.activeElement !== refs.coverMarketingBadgeTextInput) {
      refs.coverMarketingBadgeTextInput.value = c.badge.customText || ""
    }
  }
  const hasExplicitCoverBadgeSize =
    c.badge.fontSize !== null &&
    c.badge.fontSize !== undefined &&
    c.badge.fontSize !== "" &&
    Number.isFinite(Number(c.badge.fontSize)) &&
    Number(c.badge.fontSize) > 0
  const coverBadgeFontSize = hasExplicitCoverBadgeSize
    ? clampMarketingBadgeFontSize(c.badge.fontSize, 28)
    : clampMarketingBadgeFontSize(
        computeMarketingBadgeRect(COVER_SPEC.width, COVER_SPEC.height, COVER_SPEC.safeBox, c.badge)?.fontSize,
        28,
      )
  if (refs.coverMarketingBadgeSizeRange) refs.coverMarketingBadgeSizeRange.value = String(coverBadgeFontSize)
  if (refs.coverMarketingBadgeSizeNumber && document.activeElement !== refs.coverMarketingBadgeSizeNumber) {
    refs.coverMarketingBadgeSizeNumber.value = String(coverBadgeFontSize)
  }

  if (!c.sticker) {
    c.sticker = { enabled: false, position: "bottom-right", size: 152, qrFrame: true, caption: "扫码咨询定制师" }
  }
  if (refs.coverStickerEnabled) refs.coverStickerEnabled.checked = Boolean(c.sticker.enabled)
  refs.coverStickerFields?.classList.toggle("hidden", !c.sticker.enabled)
  if (refs.coverStickerSizeRange) refs.coverStickerSizeRange.value = String(c.sticker.size || 152)
  if (refs.coverStickerSizeVal) refs.coverStickerSizeVal.textContent = `${Math.round(c.sticker.size || 152)}px`
  if (refs.coverStickerQrFrameCheck) refs.coverStickerQrFrameCheck.checked = c.sticker.qrFrame !== false
  if (refs.coverStickerCaptionInput && document.activeElement !== refs.coverStickerCaptionInput) {
    refs.coverStickerCaptionInput.value = c.sticker.caption ?? "扫码咨询定制师"
  }

  if (refs.coverShowGuidesCheckbox) refs.coverShowGuidesCheckbox.checked = c.showGuides !== false
  if (refs.coverLinkGroupCheckbox) refs.coverLinkGroupCheckbox.checked = Boolean(c.linkTitleGroup)
  renderComposerBgHistoryStrip("cover")
  updateComposerUndoRedoButtons("cover")

  if (rebuildLists || !refs.coverSubtitlesList?.childElementCount) {
    renderCoverDynamicLists()
  }
}

function syncCoverStateFromControls(event) {
  const c = state.cover
  if (!c.adjustments) {
    c.adjustments = createDefaultImageAdjustments({
      defaultMaskMode: "dual-vertical",
      defaultStrength: 38,
      defaultSecondaryStrength: 48,
      defaultReach: 50,
    })
  }
  const adj = c.adjustments
  c.bgPrompt = refs.coverBgPromptInput?.value || ""
  c.compositionHint = refs.coverCompositionSelect?.value || "editorial-sandwich"

  const zoomSource =
    event?.target === refs.coverStageZoomRange
      ? refs.coverStageZoomRange?.value
      : refs.coverBgZoomInput?.value
  const targetZoom = clampCoverBgZoom(zoomSource ?? c.bgZoom)
  if (Math.abs(targetZoom - c.bgZoom) > 0.0005) {
    const dims = currentCoverBgDimensions()
    const transformed = computeCoverFocalZoomTransform({
      imgWidth: dims.width,
      imgHeight: dims.height,
      currentZoom: c.bgZoom,
      currentPanX: c.bgPanX,
      currentPanY: c.bgPanY,
      nextZoom: targetZoom,
      snapToUnit: true,
    })
    c.bgZoom = transformed.zoom
    c.bgPanX = transformed.panX
    c.bgPanY = transformed.panY
  }
  const zoomLabel = formatCoverZoomPercent(c.bgZoom)
  if (refs.coverBgZoomInput) refs.coverBgZoomInput.value = String(c.bgZoom)
  if (refs.coverStageZoomRange) refs.coverStageZoomRange.value = String(c.bgZoom)
  if (refs.coverBgZoomValue) refs.coverBgZoomValue.textContent = zoomLabel
  if (refs.coverZoomResetButton) refs.coverZoomResetButton.textContent = zoomLabel

  // Sync tone & local gradient controls
  adj.brightness = Math.round(clampNumber(refs.coverBrightnessRange?.value, -50, 50, 0))
  adj.contrast = Math.round(clampNumber(refs.coverContrastRange?.value, -40, 40, 0))
  adj.saturation = Math.round(clampNumber(refs.coverSaturationRange?.value, -50, 40, 0))
  adj.maskMode = refs.coverScrimSelect?.value || "dual-vertical"
  c.scrimMode = adj.maskMode
  adj.maskTone = refs.coverMaskToneSelect?.value || "dark"
  if (refs.coverMaskCustomColorInput) {
    adj.maskCustomColor = normalizeHexColor(refs.coverMaskCustomColorInput.value, "#0F241D")
    refs.coverMaskCustomColorInput.classList.toggle("hidden", adj.maskTone !== "custom")
  }
  adj.maskStrength = Math.round(clampNumber(refs.coverMaskStrengthRange?.value, 0, 95, 38))
  adj.maskSecondaryStrength = Math.round(clampNumber(refs.coverMaskSecondaryRange?.value, 0, 95, 48))
  adj.maskReach = Math.round(clampNumber(refs.coverMaskReachRange?.value, 15, 90, 50))
  adj.vignette = Math.round(clampNumber(refs.coverVignetteRange?.value, 0, 80, 0))
  if (
    [
      refs.coverBrightnessRange,
      refs.coverContrastRange,
      refs.coverSaturationRange,
      refs.coverMaskToneSelect,
      refs.coverMaskStrengthRange,
      refs.coverMaskSecondaryRange,
      refs.coverMaskReachRange,
      refs.coverVignetteRange,
    ].includes(event?.target)
  ) {
    adj.preset = "custom"
  }

  c.productId.text = refs.coverProductIdInput?.value ?? c.productId.text
  c.logo.variant = refs.coverLogoVariantSelect?.value || "plain-white"
  c.logo.position = refs.coverLogoPosSelect?.value === "top-right" ? "top-right" : "top-left"
  c.eyebrow.enabled = Boolean(refs.coverEyebrowEnabled?.checked)
  c.eyebrow.text = refs.coverEyebrowInput?.value ?? ""

  if (event?.target === refs.coverTitleColorPicker) {
    applyTitleColorChoice("cover", refs.coverTitleColorPicker.value, { showHud: false })
    return
  }
  const prevTitle = c.title.text || ""
  const prevTitleSize = c.title.fontSize
  const prevSpacing = c.title.letterSpacing
  const nextTitle = refs.coverTitleInput?.value ?? prevTitle
  if (nextTitle !== prevTitle) {
    const recStyles = reconcileAllCharStylesOnTextEdit(
      prevTitle,
      {
        charColors: c.title.charColors,
        charScales: c.title.charScales,
        charDecos: c.title.charDecos,
      },
      nextTitle,
      c.title.color,
    )
    c.title.charColors = recStyles.charColors
    c.title.charScales = recStyles.charScales
    c.title.charDecos = recStyles.charDecos
    c.title.text = nextTitle
    state.coverCharSel.indices.clear()
    state.coverCharSel.painted = false
  }
  c.title.fontSize = clampCoverTitleSize(refs.coverTitleSizeNumber?.value ?? c.title.fontSize)
  if (refs.coverTitleSizeRange) refs.coverTitleSizeRange.value = String(c.title.fontSize)
  c.title.fontFamily = normalizeCoverFontKey(refs.coverTitleFontSelect?.value)
  ensureComposerWebFontLoaded(c.title.fontFamily)
  c.title.align = refs.coverTitleAlignSelect?.value || "center"
  c.title.effect = refs.coverTitleEffectSelect?.value || "soft-shadow"
  c.title.letterSpacing = refs.coverTitleSpacingSelect?.value || "normal"
  if (
    c.title.align === "center" &&
    (c.title.text !== prevTitle || c.title.fontSize !== prevTitleSize || c.title.letterSpacing !== prevSpacing)
  ) {
    delete c.title.x
  }

  c.dualPill.enabled = Boolean(refs.coverDualPillEnabled?.checked)
  refs.coverDualPillFields?.classList.toggle("hidden", !c.dualPill.enabled)
  c.dualPill.leftText = refs.coverDualPillLeftInput?.value ?? ""
  c.dualPill.rightText = refs.coverDualPillRightInput?.value ?? ""
  c.dualPill.theme = refs.coverDualPillThemeSelect?.value || "bronze"
  c.dualPill.fontSize = Math.round(clampNumber(refs.coverDualPillSizeNumber?.value, 24, 52, 36))
  if (event?.target === refs.coverDualPillLeftInput || event?.target === refs.coverDualPillRightInput) {
    delete c.dualPill.x
  }

  c.subtitles.fontFamily = normalizeCoverFontKey(refs.coverSubtitleFontSelect?.value)
  ensureComposerWebFontLoaded(c.subtitles.fontFamily)
  if (event?.target === refs.coverSubtitleColorPicker) {
    c.subtitles.followTitleColor = false
    c.subtitles.color = normalizeHexColor(refs.coverSubtitleColorPicker.value, "#FAF4E4")
  } else if (c.subtitles.followTitleColor !== false) {
    c.subtitles.color = c.title.color
  }
  c.subtitles.align = c.title.align
  c.subtitles.effect = c.title.effect
  c.subtitles.gap = Math.round(clampNumber(refs.coverSubtitleGapNumber?.value, 8, 48, 20))

  c.price.enabled = Boolean(refs.coverPriceEnabled?.checked)
  refs.coverPriceFields?.classList.toggle("hidden", !c.price.enabled)
  c.price.amount = refs.coverPriceAmountInput?.value ?? ""
  c.price.unit = refs.coverPriceUnitInput?.value ?? "元"
  const parsedSuf = parsePriceSuffixPair(refs.coverPriceSuffixInput?.value)
  c.price.suffixTop = parsedSuf.top
  c.price.suffixBottom = parsedSuf.bottom
  c.price.fontSize = Math.round(clampNumber(refs.coverPriceSizeNumber?.value, 72, 168, 132))
  c.price.topTag = refs.coverPriceTopTagInput?.value ?? ""
  c.price.bottomTag = refs.coverPriceBottomTagInput?.value ?? ""
  if (event?.target === refs.coverPriceColorPicker) {
    c.price.color = normalizeHexColor(refs.coverPriceColorPicker.value, "#FFFFFF")
  }

  c.highlights.style = refs.coverHighlightStyleSelect?.value === "cards" ? "cards" : "divider"
  refs.coverHighlightDividerPane?.classList.toggle("hidden", c.highlights.style !== "divider")
  refs.coverHighlightCardsPane?.classList.toggle("hidden", c.highlights.style !== "cards")
  c.highlights.badgeEnabled = refs.coverBadgeEnabled?.checked !== false
  c.highlights.badgeText = refs.coverBadgeTextInput?.value ?? ""
  c.highlights.fontSize = clampCoverHighlightSize(refs.coverHighlightSizeNumber?.value ?? c.highlights.fontSize)
  c.highlights.fontFamily = c.title.fontFamily
  if (event?.target === refs.coverHighlightColorPicker) {
    c.highlights.followTitleColor = false
    c.highlights.color = normalizeHexColor(refs.coverHighlightColorPicker.value, "#FAF4E4")
  } else if (c.highlights.followTitleColor !== false) {
    c.highlights.color = c.title.color
  }
  if (event?.target === refs.coverBadgeTextInput || event?.target === refs.coverHighlightSizeNumber) {
    delete c.highlights.x
  }

  if (!c.badge) c.badge = { key: "none", position: "top-right", customText: "", scale: 1, fontSize: null }
  const prevCoverBadgeKey = c.badge.key || "none"
  c.badge.key = refs.coverMarketingBadgeSelect?.value || "none"
  if (
    event?.target === refs.coverMarketingBadgeSelect &&
    c.badge.key === "custom" &&
    prevCoverBadgeKey !== "custom"
  ) {
    if (!Number.isFinite(Number(c.badge.fontSize)) || Number(c.badge.fontSize) <= 0) {
      c.badge.fontSize = 28
    }
    window.setTimeout(() => refs.coverMarketingBadgeTextInput?.focus(), 0)
  }
  if (event?.target === refs.coverMarketingBadgePosSelect) {
    c.badge.position = refs.coverMarketingBadgePosSelect.value || "top-right"
    delete c.badge.x
    delete c.badge.y
  } else if (!c.badge.position) {
    c.badge.position = refs.coverMarketingBadgePosSelect?.value || "top-right"
  }
  c.badge.customText = refs.coverMarketingBadgeTextInput?.value ?? ""
  if (event?.target === refs.coverMarketingBadgeSizeRange) {
    const sz = clampMarketingBadgeFontSize(refs.coverMarketingBadgeSizeRange.value, 28)
    if (refs.coverMarketingBadgeSizeNumber) refs.coverMarketingBadgeSizeNumber.value = String(sz)
    c.badge.fontSize = sz
  } else if (event?.target === refs.coverMarketingBadgeSizeNumber) {
    c.badge.fontSize = clampMarketingBadgeFontSize(refs.coverMarketingBadgeSizeNumber.value, 28)
  }

  if (!c.sticker) {
    c.sticker = { enabled: false, position: "bottom-right", size: 152, qrFrame: true, caption: "扫码咨询定制师" }
  }
  c.sticker.enabled = Boolean(refs.coverStickerEnabled?.checked)
  c.sticker.size = Math.round(clampNumber(refs.coverStickerSizeRange?.value, 72, 260, 152))
  c.sticker.qrFrame = refs.coverStickerQrFrameCheck?.checked !== false
  c.sticker.caption = refs.coverStickerCaptionInput?.value ?? ""

  c.showGuides = refs.coverShowGuidesCheckbox?.checked !== false
  c.linkTitleGroup = Boolean(refs.coverLinkGroupCheckbox?.checked)
  state.lastComposerCoalesceKey = event?.target?.type === "range" ? `cover:${event.target.id}` : ""
  syncCoverControlsFromState()
  redrawCoverStage()
  state.lastComposerCoalesceKey = ""
  scheduleWorkspacePersist()
}

function applyCoverFocalZoom(
  nextZoom,
  { focalX = COVER_SPEC.width / 2, focalY = COVER_SPEC.height / 2, snapToUnit = false, hudMessage = "" } = {},
) {
  const dims = currentCoverBgDimensions()
  const transformed = computeCoverFocalZoomTransform({
    imgWidth: dims.width,
    imgHeight: dims.height,
    currentZoom: state.cover.bgZoom,
    currentPanX: state.cover.bgPanX,
    currentPanY: state.cover.bgPanY,
    nextZoom,
    focalX,
    focalY,
    snapToUnit,
  })
  state.cover.bgZoom = transformed.zoom
  state.cover.bgPanX = transformed.panX
  state.cover.bgPanY = transformed.panY
  syncCoverControlsFromState()
  redrawCoverStage()
  flashCoverCanvasHud(hudMessage || `底图 ${formatCoverZoomPercent(transformed.zoom)}`)
  scheduleWorkspacePersist()
}

function resetCoverBgFraming({ showHud = true } = {}) {
  state.cover.bgZoom = 1
  state.cover.bgPanX = 0
  state.cover.bgPanY = 0
  syncCoverControlsFromState()
  redrawCoverStage()
  if (showHud) {
    flashCoverCanvasHud("底图已恢复 100% 铺满居中")
  }
  scheduleWorkspacePersist()
}

function centerAlignAllCoverLayers() {
  const canvas = refs.coverEditorCanvas
  if (!canvas) {
    return
  }
  const ctx = canvas.getContext("2d")
  state.cover.title.align = "center"
  state.cover.subtitles.align = "center"
  const m = measureCoverLayers(ctx, state.cover)
  for (const key of ["title", "dualPill", "subtitles", "price", "highlights"]) {
    if (m[key] && state.cover[key]) {
      state.cover[key].x = Math.round((COVER_SPEC.width - m[key].width) / 2)
    }
  }
  syncCoverControlsFromState()
  redrawCoverStage()
  flashCoverCanvasHud("全部图层已水平居中对齐")
}

function loadCoverBackgroundFromSrc(
  src,
  { name = "cover-bg.png", generatedImageId = null, recordBgHistory = true } = {},
) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      const asset = {
        name,
        src,
        imageEl: img,
        generatedImageId,
      }
      state.coverBackgroundAsset = asset
      if (recordBgHistory) {
        pushComposerBgHistory("cover", asset)
      }
      state.cover.bgPanX = 0
      state.cover.bgPanY = 0
      state.cover.bgZoom = 1
      if (refs.coverUploadTitle) {
        refs.coverUploadTitle.textContent = `已载入底图：${name}`
      }
      if (refs.coverUploadMeta) {
        refs.coverUploadMeta.textContent = `原图尺寸 ${img.naturalWidth}×${img.naturalHeight}，已智能铺满 1200×1600 画布`
      }
      syncCoverControlsFromState()
      redrawCoverStage()
      scheduleWorkspacePersist()
      resolve(img)
    }
    img.onerror = () => reject(new Error("无法加载封面首图底图图片"))
    img.src = src
  })
}

async function useCoverUploadedFile(file) {
  if (!file || !String(file.type || "").startsWith("image/")) {
    setError("请选择有效的图片文件（PNG / JPG / WebP）。")
    return
  }
  const reader = new FileReader()
  const dataUrl = await new Promise((resolve, reject) => {
    reader.onload = () => resolve(String(reader.result || ""))
    reader.onerror = () => reject(new Error("读取本地图片失败"))
    reader.readAsDataURL(file)
  })
  await loadCoverBackgroundFromSrc(dataUrl, { name: file.name || "uploaded-cover.jpg" })
  setError("")
  setStatusMessage(`已加载封面底图「${file.name}」，可直接在右侧 1200×1600 画布拖放调整文案与取景。`)
}

async function submitCoverGenerateBackground() {
  if (state.isBusy) {
    return
  }
  const userContextEpoch = state.userContextEpoch
  const prompt = refs.coverBgPromptInput?.value.trim() || ""
  if (!prompt) {
    setError("请先输入封面首图底图画面描述，例如：西双版纳原始雨林溪谷与苔藓巨木。")
    refs.coverBgPromptInput?.focus()
    return
  }
  try {
    setError("")
    const settings = getSettings()
    const canOverrideExecution = canManageExecutionSettings()
    const imageModel =
      refs.generateModelInput?.value.trim() || state.serverConfig?.default_model || "gpt-image-2.6-sunburst"
    setBusy(true, "正在生成封面底图", {
      progressLabel: "正在生成 3:4 纯净无字封面摄影底图",
      expectedCount: 1,
      estimatedSecondsPerImage: 24,
    })
    const result = await postJSON(
      "api/cover/generate-background",
      {
        prompt,
        composition_hint: refs.coverCompositionSelect?.value || "editorial-sandwich",
        api_key: canOverrideExecution ? settings.apiKey || undefined : undefined,
        model: canOverrideExecution ? imageModel : undefined,
      },
      {
        mode: "cover",
        progressLabel: "生成 3:4 纯净封面底图",
        waitingLabel: "正在渲染 1200×1600 底图",
        userContextEpoch,
      },
    )
    ensureUserContextCurrent(userContextEpoch)
    const imgSrc =
      result.saved_image_url ||
      result.image_data_url ||
      result.images?.[0]?.saved_image_url ||
      result.images?.[0]?.image_data_url
    if (!imgSrc) {
      throw new Error("未获取到生成的封面底图。")
    }
    await loadCoverBackgroundFromSrc(imgSrc, {
      name: `${prompt.slice(0, 18)}.png`,
      generatedImageId: result.generated_image_id || null,
    })
    await refreshGallery()
    await refreshGenerationJobs()
    setStatusMessage("1200×1600 纯净封面底图已载入画布！可自由编辑或拖放标题与底部亮点后下载/保存。")
  } catch (error) {
    if (!userContextIsCurrent(userContextEpoch)) {
      return
    }
    setError(error.cancelled ? "已中断封面底图生成。" : error.message, error.details)
  } finally {
    if (userContextIsCurrent(userContextEpoch)) {
      setBusy(false, "空闲", { cancelled: state.activeRequestCancelled })
      state.activeRequestCancelled = false
    }
  }
}

async function downloadCoverImage(format = "jpeg", specKey = "cover-3x4") {
  try {
    const compliance = scanTravelCompliance(collectComposerTextItems("cover"))
    if (compliance.blocked) {
      setError(compliance.blockedReason || RESTRICTED_DESTINATION_ERROR)
      return
    }
    await ensurePromoLogoImagesLoaded()
    const assets = currentCoverAssets()
    let exported
    let dimTag = "1200x1600"
    if (specKey !== "cover-3x4") {
      exported = await exportCoverToMultiSpecJpeg(state.cover, assets, specKey)
      dimTag = `${exported.width}x${exported.height}`
    } else {
      exported =
        format === "png"
          ? await exportCoverCanvasToPng(state.cover, assets)
          : await exportCoverCanvasToJpeg(state.cover, assets)
    }
    const ext = format === "png" && specKey === "cover-3x4" ? "png" : "jpg"
    const url = URL.createObjectURL(exported.blob)
    const a = document.createElement("a")
    const slug =
      (state.cover.title.text.split(/\r?\n/)[0] || "6renyou-cover")
        .replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]+/g, "")
        .slice(0, 20) || "cover"
    const idPart = state.cover.productId?.text ? `-${state.cover.productId.text.replace(/[^a-zA-Z0-9_-]/g, "")}` : ""
    a.href = url
    a.download = `${slug}${idPart}-${dimTag}.${ext}`
    document.body.append(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 5000)
    const kb = (exported.bytes / 1024).toFixed(1)
    setStatusMessage(`下载成功：${dimTag.replace("x", "×")} ${ext.toUpperCase()}（${kb} KB）。`)
  } catch (error) {
    setError(error.message || "导出封面首图失败。")
  }
}

function summarizeCoverPayload() {
  const c = state.cover
  const subs = []
  if (c.dualPill?.enabled) {
    subs.push([c.dualPill.leftText, c.dualPill.rightText].filter(Boolean).join(" | "))
  }
  ;(c.subtitles?.rows || []).forEach((r) => {
    if (r?.text?.trim()) subs.push(r.text.trim())
  })
  const highlightsSummary =
    c.highlights?.style === "cards"
      ? (c.highlights.cards || [])
          .map((card) => [card.title, card.desc].filter(Boolean).join(":"))
          .filter(Boolean)
          .join(" | ")
      : (c.highlights?.items || []).filter(Boolean).join(" | ")
  const priceText =
    c.price?.enabled && c.price?.amount
      ? `${c.price.amount}${c.price.unit || "元"}${c.price.suffixTop || ""}${c.price.suffixBottom ? "/" + c.price.suffixBottom : ""}`
      : ""
  return {
    subtitle_summary: subs.join(" · ").slice(0, 400),
    highlights_summary: highlightsSummary.slice(0, 500),
    price_text: priceText.slice(0, 120),
  }
}

async function saveCoverToGallery() {
  if (state.isBusy) {
    return
  }
  try {
    setError("")
    if (refs.coverSaveGalleryButton) {
      refs.coverSaveGalleryButton.disabled = true
      refs.coverSaveGalleryButton.textContent = "⊕ 正在保存..."
    }
    await ensurePromoLogoImagesLoaded()
    const exported = await exportCoverCanvasToJpeg(state.cover, currentCoverAssets())
    const summary = summarizeCoverPayload()
    const bgPayload = serializeComposerAssetForSave(state.coverBackgroundAsset)
    const extraPayloads = [
      serializeComposerAssetForSave(state.coverExtraBgAssets[0]),
      serializeComposerAssetForSave(state.coverExtraBgAssets[1]),
      serializeComposerAssetForSave(state.coverStickerAsset),
    ]
    const result = await postJSON("api/cover/save", {
      image_data_url: exported.dataUrl,
      product_id: state.cover.productId?.text || "",
      title: state.cover.title.text,
      subtitle_summary: summary.subtitle_summary,
      highlights_summary: summary.highlights_summary,
      price_text: summary.price_text,
      template_style: state.cover.templateStyle === "showcase" ? "showcase" : "editorial",
      source_generated_image_id: state.coverBackgroundAsset?.generatedImageId || undefined,
      composer_state: state.cover,
      background_image_url: bgPayload.url || undefined,
      background_data_url: bgPayload.dataUrl || undefined,
      extra_bg_urls: extraPayloads.map((x) => x.url),
      extra_bg_data_urls: extraPayloads.map((x) => x.dataUrl),
    })
    const savedKb = ((result.saved_image_bytes || exported.bytes) / 1024).toFixed(1)
    await refreshGallery()
    await refreshGenerationJobs()
    setStatusMessage(`封面首图已保存至作品库（1200×1600 JPG · ${savedKb} KB）。`)
  } catch (error) {
    setError(error.message || "保存封面首图至作品库失败。", error.details)
  } finally {
    if (refs.coverSaveGalleryButton) {
      refs.coverSaveGalleryButton.disabled = false
      refs.coverSaveGalleryButton.textContent = "⊕ 保存至作品库"
    }
  }
}

function bindCoverCanvasInteractions() {
  const canvas = refs.coverEditorCanvas
  if (!canvas) {
    return
  }
  const activePointers = new Map()
  const toCanvasPoint = (event) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = COVER_SPEC.width / Math.max(1, rect.width)
    const scaleY = COVER_SPEC.height / Math.max(1, rect.height)
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    }
  }

  const startTwoPointerPinch = () => {
    const pts = Array.from(activePointers.values())
    if (pts.length < 2) {
      return
    }
    const [p1, p2] = pts
    const initDist = Math.max(12, Math.hypot(p2.x - p1.x, p2.y - p1.y))
    state.coverDrag = {
      mode: "pinch",
      initDist,
      initMidX: (p1.x + p2.x) / 2,
      initMidY: (p1.y + p2.y) / 2,
      initZoom: clampCoverBgZoom(state.cover.bgZoom),
      initPanX: state.cover.bgPanX,
      initPanY: state.cover.bgPanY,
    }
    canvas.classList.add("is-dragging")
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) {
      return
    }
    const pt = toCanvasPoint(event)
    activePointers.set(event.pointerId, pt)
    canvas.setPointerCapture?.(event.pointerId)

    if (activePointers.size >= 2) {
      startTwoPointerPinch()
      return
    }

    const hitKey = event.altKey ? null : hitTestCoverLayer(state.coverBoxes, pt.x, pt.y)
    if (hitKey) {
      state.cover.selectedLayer = hitKey
      const initPositions = {}
      for (const k of ["title", "dualPill", "subtitles", "price", "highlights", "badge", "sticker"]) {
        if (state.coverBoxes?.[k]) {
          initPositions[k] = { x: state.coverBoxes[k].x, y: state.coverBoxes[k].y }
        }
      }
      state.coverDrag = {
        mode: "layer",
        layerKey: hitKey,
        pointerId: event.pointerId,
        startX: pt.x,
        startY: pt.y,
        initPositions,
      }
      canvas.classList.add("is-dragging")
      canvas.focus({ preventScroll: true })
      redrawCoverStage()
      return
    }

    state.coverDrag = {
      mode: "bg",
      pointerId: event.pointerId,
      moved: false,
      startX: pt.x,
      startY: pt.y,
      initPanX: state.cover.bgPanX,
      initPanY: state.cover.bgPanY,
    }
    canvas.focus({ preventScroll: true })
  })

  canvas.addEventListener("pointermove", (event) => {
    const pt = toCanvasPoint(event)
    if (activePointers.has(event.pointerId)) {
      activePointers.set(event.pointerId, pt)
    }

    if (!state.coverDrag) {
      const hoverKey = event.altKey ? null : hitTestCoverLayer(state.coverBoxes, pt.x, pt.y)
      canvas.style.cursor = hoverKey ? "move" : "grab"
      return
    }

    if (state.coverDrag.mode === "pinch" && activePointers.size >= 2) {
      const [p1, p2] = Array.from(activePointers.values())
      const dist = Math.max(12, Math.hypot(p2.x - p1.x, p2.y - p1.y))
      const midX = (p1.x + p2.x) / 2
      const midY = (p1.y + p2.y) / 2
      const dims = currentCoverBgDimensions()
      const zoomed = computeCoverFocalZoomTransform({
        imgWidth: dims.width,
        imgHeight: dims.height,
        currentZoom: state.coverDrag.initZoom,
        currentPanX: state.coverDrag.initPanX,
        currentPanY: state.coverDrag.initPanY,
        nextZoom: state.coverDrag.initZoom * (dist / state.coverDrag.initDist),
        focalX: state.coverDrag.initMidX,
        focalY: state.coverDrag.initMidY,
      })
      const panned = computeCoverPixelPanTransform({
        imgWidth: dims.width,
        imgHeight: dims.height,
        zoom: zoomed.zoom,
        initPanX: zoomed.panX,
        initPanY: zoomed.panY,
        deltaX: midX - state.coverDrag.initMidX,
        deltaY: midY - state.coverDrag.initMidY,
      })
      state.cover.bgZoom = zoomed.zoom
      state.cover.bgPanX = panned.panX
      state.cover.bgPanY = panned.panY
      syncCoverControlsFromState()
      redrawCoverStage()
      flashCoverCanvasHud(`底图 ${formatCoverZoomPercent(zoomed.zoom)}`)
      return
    }

    const dx = pt.x - state.coverDrag.startX
    const dy = pt.y - state.coverDrag.startY

    if (state.coverDrag.mode === "bg") {
      if (!state.coverDrag.moved) {
        if (Math.hypot(dx, dy) < 4) {
          return
        }
        state.coverDrag.moved = true
        state.cover.selectedLayer = null
        canvas.classList.add("is-dragging")
        const dims = currentCoverBgDimensions()
        const curRect = computeCoverBgDrawRect(
          dims.width,
          dims.height,
          state.cover.bgZoom,
          state.cover.bgPanX,
          state.cover.bgPanY,
        )
        if (curRect.maxOffsetX < 1 && curRect.maxOffsetY < 1) {
          state.cover.bgZoom = 1.12
          state.cover.bgPanX = 0
          state.cover.bgPanY = 0
          state.coverDrag.startX = pt.x
          state.coverDrag.startY = pt.y
          state.coverDrag.initPanX = 0
          state.coverDrag.initPanY = 0
          syncCoverControlsFromState()
        }
      }
      const dims = currentCoverBgDimensions()
      const nextPan = computeCoverPixelPanTransform({
        imgWidth: dims.width,
        imgHeight: dims.height,
        zoom: state.cover.bgZoom,
        initPanX: state.coverDrag.initPanX,
        initPanY: state.coverDrag.initPanY,
        deltaX: pt.x - state.coverDrag.startX,
        deltaY: pt.y - state.coverDrag.startY,
      })
      state.cover.bgPanX = nextPan.panX
      state.cover.bgPanY = nextPan.panY
      redrawCoverStage()
      flashCoverCanvasHud(`拖动取景 · 底图 ${formatCoverZoomPercent(state.cover.bgZoom)}`)
      return
    }

    const activeKey = state.coverDrag.layerKey
    const activeBox = state.coverBoxes?.[activeKey]
    if (!activeBox) {
      return
    }

    const titleGroupKeys = ["title", "dualPill", "subtitles"].filter((k) => state.coverBoxes?.[k])
    if (state.cover.linkTitleGroup && titleGroupKeys.includes(activeKey)) {
      let minDx = -Infinity
      let maxDx = Infinity
      let minDy = -Infinity
      let maxDy = Infinity
      titleGroupKeys.forEach((k) => {
        const b = state.coverBoxes[k]
        const initP = state.coverDrag.initPositions[k]
        minDx = Math.max(minDx, COVER_SPEC.safeBox.x0 - initP.x)
        maxDx = Math.min(maxDx, COVER_SPEC.safeBox.x1 - b.width - initP.x)
        minDy = Math.max(minDy, COVER_SPEC.safeBox.y0 - initP.y)
        maxDy = Math.min(maxDy, COVER_SPEC.safeBox.y1 - b.height - initP.y)
      })
      const clampedDx = Math.round(clampNumber(dx, minDx, Math.max(minDx, maxDx), 0))
      const clampedDy = Math.round(clampNumber(dy, minDy, Math.max(minDy, maxDy), 0))
      titleGroupKeys.forEach((k) => {
        state.cover[k].x = state.coverDrag.initPositions[k].x + clampedDx
        state.cover[k].y = state.coverDrag.initPositions[k].y + clampedDy
      })
      state.coverSnapGuides = []
    } else {
      const initPos = state.coverDrag.initPositions[activeKey]
      const snapped = computeCoverSnapPosition(initPos.x + dx, initPos.y + dy, activeBox.width, activeBox.height)
      if (activeKey === "badge") {
        if (!state.cover.badge) state.cover.badge = { key: "none", position: "custom", customText: "", scale: 1, fontSize: null }
        state.cover.badge.position = "custom"
        state.cover.badge.x = snapped.x
        state.cover.badge.y = snapped.y
      } else if (activeKey === "sticker") {
        if (!state.cover.sticker) state.cover.sticker = { enabled: true }
        state.cover.sticker.x = snapped.x
        state.cover.sticker.y = snapped.y
      } else if (activeKey === "highlights" && state.cover.highlights.style === "cards") {
        // 3-column full-width card bar stays horizontally locked to safeBox.x0, moves vertically
        state.cover.highlights.x = COVER_SPEC.safeBox.x0
        state.cover.highlights.y = snapped.y
      } else {
        state.cover[activeKey].x = snapped.x
        state.cover[activeKey].y = snapped.y
      }
      state.coverSnapGuides = snapped.guides
    }
    redrawCoverStage()
  })

  const endDrag = (event) => {
    if (event?.pointerId !== undefined) {
      activePointers.delete(event.pointerId)
      try {
        canvas.releasePointerCapture?.(event.pointerId)
      } catch {
        // Ignore
      }
    }
    if (!state.coverDrag) {
      return
    }
    if (state.coverDrag.mode === "pinch" && activePointers.size === 1) {
      const [remainingId, remainingPt] = Array.from(activePointers.entries())[0]
      state.coverDrag = {
        mode: "bg",
        pointerId: remainingId,
        moved: true,
        startX: remainingPt.x,
        startY: remainingPt.y,
        initPanX: state.cover.bgPanX,
        initPanY: state.cover.bgPanY,
      }
      return
    }
    if (state.coverDrag.mode === "bg" && !state.coverDrag.moved) {
      state.cover.selectedLayer = null
    }
    state.coverDrag = null
    state.coverSnapGuides = []
    canvas.classList.remove("is-dragging")
    redrawCoverStage()
    scheduleWorkspacePersist()
  }

  canvas.addEventListener("pointerup", endDrag)
  canvas.addEventListener("pointercancel", endDrag)

  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault()
      const pt = toCanvasPoint(event)
      const sensitivity = event.ctrlKey ? 0.0085 : 0.0016
      const factor = clampNumber(Math.exp(-event.deltaY * sensitivity), 0.8, 1.25, 1)
      const nextZoom = clampCoverBgZoom(state.cover.bgZoom * factor)
      applyCoverFocalZoom(nextZoom, { focalX: pt.x, focalY: pt.y })
    },
    { passive: false },
  )

  canvas.addEventListener("dblclick", (event) => {
    const pt = toCanvasPoint(event)
    if (hitTestCoverLayer(state.coverBoxes, pt.x, pt.y)) {
      return
    }
    resetCoverBgFraming({ showHud: true })
  })

  canvas.addEventListener("keydown", (event) => {
    if (event.key === "+" || event.key === "=") {
      event.preventDefault()
      applyCoverFocalZoom(state.cover.bgZoom + COVER_BG_ZOOM.buttonStep, { snapToUnit: true })
      return
    }
    if (event.key === "-" || event.key === "_") {
      event.preventDefault()
      applyCoverFocalZoom(state.cover.bgZoom - COVER_BG_ZOOM.buttonStep, { snapToUnit: true })
      return
    }
    if (event.key === "0") {
      event.preventDefault()
      resetCoverBgFraming({ showHud: true })
      return
    }
    const key = state.cover.selectedLayer
    const box = key ? state.coverBoxes?.[key] : null
    if (!box || !state.cover[key]) {
      return
    }
    const step = event.shiftKey ? 10 : 2
    let nx = box.x
    let ny = box.y
    if (event.key === "ArrowLeft") nx -= step
    else if (event.key === "ArrowRight") nx += step
    else if (event.key === "ArrowUp") ny -= step
    else if (event.key === "ArrowDown") ny += step
    else return
    event.preventDefault()
    const clamped = clampCoverBoxToSafeArea(nx, ny, box.width, box.height)
    state.cover[key].x = clamped.x
    state.cover[key].y = clamped.y
    redrawCoverStage()
    scheduleWorkspacePersist()
  })
}

// ==================== v0.1.90 Composer Suite: Undo/Redo, Smart Paste, Collage, Sticker, Preflight, Re-Edit & Brush ====================

function serializeComposerAssetForSave(asset) {
  if (!asset || !asset.src) {
    return { url: "", dataUrl: "" }
  }
  const s = String(asset.src)
  if (s.startsWith("data:image/")) {
    return { url: "", dataUrl: s }
  }
  return { url: s, dataUrl: "" }
}

function loadImageElementFromSrc(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("无法加载图像素材"))
    img.src = src
  })
}

function pushComposerBgHistory(kind, asset) {
  if (!asset?.src) {
    return
  }
  const listKey = kind === "cover" ? "coverBgHistory" : "promoBgHistory"
  const cur = Array.isArray(state[listKey]) ? state[listKey] : []
  const filtered = cur.filter((item) => item?.src !== asset.src)
  filtered.unshift({
    name: asset.name || "底图",
    src: asset.src,
    generatedImageId: asset.generatedImageId || null,
  })
  state[listKey] = filtered.slice(0, 6)
}

function renderComposerBgHistoryStrip(kind) {
  const strip = kind === "cover" ? refs.coverBgHistoryStrip : refs.promoBgHistoryStrip
  if (!strip) {
    return
  }
  const list = kind === "cover" ? state.coverBgHistory : state.promoBgHistory
  const activeSrc =
    kind === "cover" ? state.coverBackgroundAsset?.src || "" : state.promoBackgroundAsset?.src || ""
  if (!Array.isArray(list) || list.length < 2) {
    strip.classList.add("hidden")
    strip.replaceChildren()
    return
  }
  strip.classList.remove("hidden")
  strip.replaceChildren()
  list.forEach((entry, idx) => {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = `ps-bg-history-thumb${entry.src === activeSrc ? " active" : ""}`
    btn.title = `切回底图 ${idx + 1}：${entry.name || "历史底图"}`
    const im = document.createElement("img")
    im.src = entry.src
    im.alt = entry.name || `历史底图 ${idx + 1}`
    btn.append(im)
    btn.addEventListener("click", () => {
      if (kind === "cover") {
        void loadCoverBackgroundFromSrc(entry.src, {
          name: entry.name,
          generatedImageId: entry.generatedImageId,
          recordBgHistory: false,
        })
      } else {
        void loadPromoBackgroundFromSrc(entry.src, {
          name: entry.name,
          generatedImageId: entry.generatedImageId,
          recordBgHistory: false,
        })
      }
    })
    strip.append(btn)
  })
}

function recordComposerHistorySnapshot(kind, coalesceKey = "") {
  const stack = kind === "cover" ? state.coverHistory : state.promoHistory
  const target = kind === "cover" ? state.cover : state.promo
  if (!stack || !target) {
    return
  }
  stack.record(target, { coalesceKey })
  updateComposerUndoRedoButtons(kind)
}

function updateComposerUndoRedoButtons(kind) {
  if (kind === "cover") {
    if (refs.coverUndoBtn) refs.coverUndoBtn.disabled = !state.coverHistory?.canUndo()
    if (refs.coverRedoBtn) refs.coverRedoBtn.disabled = !state.coverHistory?.canRedo()
  } else {
    if (refs.promoUndoBtn) refs.promoUndoBtn.disabled = !state.promoHistory?.canUndo()
    if (refs.promoRedoBtn) refs.promoRedoBtn.disabled = !state.promoHistory?.canRedo()
  }
}

function undoComposerHistory(kind) {
  const stack = kind === "cover" ? state.coverHistory : state.promoHistory
  const current = kind === "cover" ? state.cover : state.promo
  if (!stack?.canUndo()) {
    return
  }
  const prev = stack.undo(current)
  if (!prev) {
    return
  }
  state.suppressComposerHistoryRecord = true
  try {
    if (kind === "cover") {
      state.cover = prev
      state.coverCharSel.indices.clear()
      syncCoverControlsFromState({ rebuildLists: true })
      redrawCoverStage({ skipHistory: true })
      flashCoverCanvasHud("↶ 已撤销上一步")
    } else {
      state.promo = prev
      state.promoCharSel.indices.clear()
      syncPromoControlsFromState()
      redrawPromoStage({ skipHistory: true })
      flashPromoCanvasHud("↶ 已撤销上一步")
    }
    updateComposerUndoRedoButtons(kind)
    scheduleWorkspacePersist()
  } finally {
    state.suppressComposerHistoryRecord = false
  }
}

function redoComposerHistory(kind) {
  const stack = kind === "cover" ? state.coverHistory : state.promoHistory
  const current = kind === "cover" ? state.cover : state.promo
  if (!stack?.canRedo()) {
    return
  }
  const next = stack.redo(current)
  if (!next) {
    return
  }
  state.suppressComposerHistoryRecord = true
  try {
    if (kind === "cover") {
      state.cover = next
      state.coverCharSel.indices.clear()
      syncCoverControlsFromState({ rebuildLists: true })
      redrawCoverStage({ skipHistory: true })
      flashCoverCanvasHud("↷ 已重做")
    } else {
      state.promo = next
      state.promoCharSel.indices.clear()
      syncPromoControlsFromState()
      redrawPromoStage({ skipHistory: true })
      flashPromoCanvasHud("↷ 已重做")
    }
    updateComposerUndoRedoButtons(kind)
    scheduleWorkspacePersist()
  } finally {
    state.suppressComposerHistoryRecord = false
  }
}

function collectComposerTextItems(kind) {
  if (kind === "cover") {
    const c = state.cover
    const items = [
      { field: "title", label: "大标题", text: c.title?.text || "" },
      { field: "productId", label: "产品 ID", text: c.productId?.text || "" },
    ]
    if (c.eyebrow?.enabled) items.push({ field: "eyebrow", label: "眉标", text: c.eyebrow.text || "" })
    if (c.dualPill?.enabled) {
      items.push({ field: "dualPillLeft", label: "卖点左签", text: c.dualPill.leftText || "" })
      items.push({ field: "dualPillRight", label: "卖点长句", text: c.dualPill.rightText || "" })
    }
    ;(c.subtitles?.rows || []).forEach((r, idx) => {
      items.push({ field: `subtitle:${idx}`, label: `小标题 ${idx + 1}`, text: r?.text || "" })
    })
    if (c.price?.enabled) {
      items.push({ field: "priceTop", label: "价格说明", text: c.price.topTag || "" })
      items.push({ field: "priceBottom", label: "出行标签", text: c.price.bottomTag || "" })
    }
    if (c.highlights?.style === "cards") {
      ;(c.highlights.cards || []).forEach((card, idx) => {
        items.push({ field: `cardTitle:${idx}`, label: `卡片 ${idx + 1}`, text: card?.title || "" })
        items.push({ field: `cardDesc:${idx}`, label: `卡片内文 ${idx + 1}`, text: card?.desc || "" })
      })
    } else {
      if (c.highlights?.badgeEnabled) {
        items.push({ field: "hlBadge", label: "胶囊标题", text: c.highlights.badgeText || "" })
      }
      ;(c.highlights?.items || []).forEach((it, idx) => {
        items.push({ field: `hlItem:${idx}`, label: `亮点 ${idx + 1}`, text: it || "" })
      })
    }
    if (c.badge?.key && c.badge.key !== "none" && c.badge.customText) {
      items.push({ field: "badgeCustom", label: "角标文案", text: c.badge.customText })
    }
    if (c.sticker?.enabled && c.sticker.caption) {
      items.push({ field: "stickerCaption", label: "二维码说明", text: c.sticker.caption })
    }
    return items
  }

  const p = state.promo
  const items = [
    { field: "title", label: "大标题", text: p.title?.text || "" },
    { field: "subtitle", label: "副标题", text: p.subtitle?.text || "" },
  ]
  if (p.cta?.enabled) items.push({ field: "cta", label: "按钮文案", text: p.cta.text || "" })
  if (p.badge?.key && p.badge.key !== "none" && p.badge.customText) {
    items.push({ field: "badgeCustom", label: "角标文案", text: p.badge.customText })
  }
  if (p.sticker?.enabled && p.sticker.caption) {
    items.push({ field: "stickerCaption", label: "二维码说明", text: p.sticker.caption })
  }
  return items
}

function replaceComposerFieldTerm(kind, field, term, replacement) {
  if (kind === "cover") {
    const c = state.cover
    if (field === "title") c.title.text = applyComplianceReplacement(c.title.text, term, replacement)
    else if (field === "dualPillLeft") c.dualPill.leftText = applyComplianceReplacement(c.dualPill.leftText, term, replacement)
    else if (field === "dualPillRight") c.dualPill.rightText = applyComplianceReplacement(c.dualPill.rightText, term, replacement)
    else if (field.startsWith("subtitle:")) {
      const idx = Number(field.split(":")[1])
      if (c.subtitles.rows[idx]) {
        c.subtitles.rows[idx].text = applyComplianceReplacement(c.subtitles.rows[idx].text, term, replacement)
      }
    } else if (field.startsWith("hlItem:")) {
      const idx = Number(field.split(":")[1])
      if (c.highlights.items[idx] !== undefined) {
        c.highlights.items[idx] = applyComplianceReplacement(c.highlights.items[idx], term, replacement)
      }
    } else if (field.startsWith("cardTitle:")) {
      const idx = Number(field.split(":")[1])
      if (c.highlights.cards[idx]) {
        c.highlights.cards[idx].title = applyComplianceReplacement(c.highlights.cards[idx].title, term, replacement)
      }
    } else if (field.startsWith("cardDesc:")) {
      const idx = Number(field.split(":")[1])
      if (c.highlights.cards[idx]) {
        c.highlights.cards[idx].desc = applyComplianceReplacement(c.highlights.cards[idx].desc, term, replacement)
      }
    } else if (field === "badgeCustom" && c.badge) {
      c.badge.customText = applyComplianceReplacement(c.badge.customText, term, replacement)
    }
    syncCoverControlsFromState({ rebuildLists: true })
    redrawCoverStage()
    scheduleWorkspacePersist()
    return
  }

  const p = state.promo
  if (field === "title") p.title.text = applyComplianceReplacement(p.title.text, term, replacement)
  else if (field === "subtitle") p.subtitle.text = applyComplianceReplacement(p.subtitle.text, term, replacement)
  else if (field === "cta") p.cta.text = applyComplianceReplacement(p.cta.text, term, replacement)
  else if (field === "badgeCustom" && p.badge) {
    p.badge.customText = applyComplianceReplacement(p.badge.customText, term, replacement)
  }
  syncPromoControlsFromState()
  redrawPromoStage()
  scheduleWorkspacePersist()
}

function sampleCanvasBoxLuminance(canvas, box) {
  if (!canvas || !box) {
    return 0.25
  }
  try {
    const ctx = canvas.getContext("2d")
    const sx = Math.max(0, Math.min(canvas.width - 2, Math.round(box.x || 0)))
    const sy = Math.max(0, Math.min(canvas.height - 2, Math.round(box.y || 0)))
    const sw = Math.max(2, Math.min(canvas.width - sx, Math.round(box.width || 60)))
    const sh = Math.max(2, Math.min(canvas.height - sy, Math.round(box.height || 40)))
    const data = ctx.getImageData(sx, sy, sw, sh).data
    let sum = 0
    let count = 0
    for (let i = 0; i < data.length; i += 32) {
      const r = data[i] / 255
      const g = data[i + 1] / 255
      const b = data[i + 2] / 255
      const lin = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      sum += 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
      count += 1
    }
    return count ? sum / count : 0.25
  } catch {
    return 0.25
  }
}

function scheduleComposerPreflightAudit(kind) {
  const timerKey = kind === "cover" ? "coverPreflightTimer" : "promoPreflightTimer"
  window.clearTimeout(state[timerKey])
  state[timerKey] = window.setTimeout(() => {
    const banner = kind === "cover" ? refs.coverPreflightBanner : refs.promoPreflightBanner
    if (!banner) {
      return
    }
    const compliance = scanTravelCompliance(collectComposerTextItems(kind))
    const warnings = Array.isArray(compliance.warnings) ? compliance.warnings : []

    // Sample background contrast on an offscreen background-only canvas so glyph pixels don't skew bg luminance!
    let contrastAudit = { hasLowContrast: false, lowLayers: [] }
    try {
      const off = document.createElement("canvas")
      if (kind === "cover") {
        off.width = COVER_SPEC.width
        off.height = COVER_SPEC.height
        const octx = off.getContext("2d")
        renderCoverCanvas(
          octx,
          {
            ...state.cover,
            title: { ...state.cover.title, text: "" },
            dualPill: { ...state.cover.dualPill, enabled: false },
            subtitles: { ...state.cover.subtitles, rows: [] },
            price: { ...state.cover.price, enabled: false },
            highlights: { ...state.cover.highlights, items: [], cards: [], badgeEnabled: false },
          },
          { ...currentCoverAssets(), logoImages: {} },
          { includeGuides: false },
        )
        const layers = []
        if (state.coverBoxes?.title) {
          layers.push({
            key: "title",
            label: "大标题",
            fgHex: state.cover.title.color,
            bgLuminance: sampleCanvasBoxLuminance(off, state.coverBoxes.title),
            effect: state.cover.title.effect,
          })
        }
        if (state.coverBoxes?.highlights && state.cover.highlights.style === "divider") {
          layers.push({
            key: "highlights",
            label: "底部亮点",
            fgHex: resolveCoverHighlightsColor(state.cover),
            bgLuminance: sampleCanvasBoxLuminance(off, state.coverBoxes.highlights),
            effect: state.cover.title.effect,
          })
        }
        contrastAudit = auditTextLayersContrast(layers)
      } else {
        off.width = PROMO_SPEC.width
        off.height = PROMO_SPEC.height
        const octx = off.getContext("2d")
        renderPromoCanvas(
          octx,
          {
            ...state.promo,
            title: { ...state.promo.title, text: "" },
            subtitle: { ...state.promo.subtitle, text: "" },
            cta: { ...state.promo.cta, enabled: false },
          },
          { ...currentPromoAssets(), logoImages: {} },
          { includeGuides: false },
        )
        const layers = []
        if (state.promoBoxes?.title) {
          layers.push({
            key: "title",
            label: "大标题",
            fgHex: state.promo.title.color,
            bgLuminance: sampleCanvasBoxLuminance(off, state.promoBoxes.title),
            effect: state.promo.title.effect,
          })
        }
        contrastAudit = auditTextLayersContrast(layers)
      }
    } catch {
      // Ignore offscreen contrast probe failures
    }

    if (!compliance.blocked && !warnings.length && !contrastAudit.hasLowContrast) {
      banner.classList.add("hidden")
      banner.replaceChildren()
      return
    }

    banner.classList.remove("hidden")
    banner.replaceChildren()
    const msgSpan = document.createElement("span")
    const actionsDiv = document.createElement("div")
    actionsDiv.className = "ps-preflight-actions"

    if (compliance.blocked) {
      msgSpan.textContent = `⚠ 合规拦截：${compliance.blockedReason || RESTRICTED_DESTINATION_ERROR}`
    } else if (warnings.length > 0) {
      const w = warnings[0]
      msgSpan.textContent = `💡 《广告法》合规提醒：${w.label}含敏感极限词「${w.term}」，建议替换为「${w.replacement}」`
      const fixBtn = document.createElement("button")
      fixBtn.type = "button"
      fixBtn.className = "ps-preflight-chip-btn"
      fixBtn.textContent = `一键替换为「${w.replacement}」`
      fixBtn.addEventListener("click", () => replaceComposerFieldTerm(kind, w.field, w.term, w.replacement))
      actionsDiv.append(fixBtn)
    } else if (contrastAudit.hasLowContrast) {
      msgSpan.textContent = `☀ 可读性提示：${contrastAudit.summary || "部分文字与底图明暗接近，可能影响阅读"}`
      const rescueBtn = document.createElement("button")
      rescueBtn.type = "button"
      rescueBtn.className = "ps-preflight-chip-btn"
      rescueBtn.textContent = "✦ 一键分区护字增晰"
      rescueBtn.addEventListener("click", () => runSmartTextColorRescue(kind))
      actionsDiv.append(rescueBtn)
    }

    banner.append(msgSpan, actionsDiv)
  }, 160)
}

function applySmartTravelCopyToComposer(kind) {
  const input = kind === "cover" ? refs.coverSmartPasteInput : refs.promoSmartPasteInput
  const raw = input?.value?.trim() || ""
  if (!raw) {
    setError("请先粘贴一段微信、携程或飞猪线路文案。")
    input?.focus()
    return
  }
  const parsed = parseTravelCopyToFields(raw)
  setError("")

  if (kind === "cover") {
    // One paste = one product: fields missing from the new copy are cleared, never inherited
    // from the previous paste or the demo template (see applySmartCopyToCoverState).
    const { cleared, needsReview } = applySmartCopyToCoverState(state.cover, parsed)
    const clearedNote = cleared.length
      ? `；原文未包含${cleared.join("、")}，已清空上一条内容（可 Ctrl+Z 撤回）`
      : ""
    state.coverCharSel.indices.clear()
    syncCoverControlsFromState({ rebuildLists: true })
    redrawCoverStage()
    if (needsReview) {
      const reasonText = {
        "multi-amount": "文案中有多个价格",
        "secondary-label": "价格属于儿童价 / 单房差 / 定金等附加项",
        "unclear-unit": "计价单位不是「/人」（如 /团、/车）",
        "missing-unit": "原文未写明计价单位（如 /人）",
      }[parsed.price.reviewReason] || "价格信息不明确"
      const amounts = (parsed.price.detectedAmounts || [])
        .slice(0, 4)
        .map((a) => `¥${Number(a).toLocaleString("en-US")}`)
        .join(" / ")
      flashCoverCanvasHud("⚠ 价格已留空，请手动确认")
      setStatusMessage(
        `已填入识别到的标题、卖点等信息；${reasonText}${amounts ? `（识别到 ${amounts}）` : ""}，为避免错价已将价格留空，请对照原文手动填写金额与「起/人」${clearedNote}。`,
      )
      refs.coverPriceAmountInput?.focus()
      scheduleWorkspacePersist()
      return
    }
    flashCoverCanvasHud(`✦ 已智能拆解填入 ${parsed.matchedFieldsCount || 4} 组信息`)
    setStatusMessage(
      (cleared.length
        ? "已从粘贴文案填入识别到的信息"
        : parsed.price?.enabled
          ? "已从粘贴文案自动拆解并填入标题、产品 ID、卖点、价格与亮点"
          : "已从粘贴文案自动拆解并填入标题、产品 ID、卖点与亮点") +
        `${clearedNote}${parsed.price?.enabled ? "，导出前请再核对一遍价格" : ""}！`,
    )
    scheduleWorkspacePersist()
    return
  }

  const { cleared: promoCleared } = applySmartCopyToPromoState(state.promo, parsed)
  state.promoCharSel.indices.clear()
  syncPromoControlsFromState()
  redrawPromoStage()
  flashPromoCanvasHud("✦ 已自动提炼标题与卖点")
  setStatusMessage(
    `已从粘贴文案自动提炼推广图标题、卖点副标题与画面提示词${
      promoCleared.length ? `；原文未包含${promoCleared.join("、")}，已清空上一条内容（可 Ctrl+Z 撤回）` : ""
    }！`,
  )
  scheduleWorkspacePersist()
}

function syncCoverToPromoWorkbench() {
  state.promo = convertCoverToPromoState(state.cover, createDefaultPromoState())
  if (state.coverBackgroundAsset) {
    state.promoBackgroundAsset = { ...state.coverBackgroundAsset }
    pushComposerBgHistory("promo", state.promoBackgroundAsset)
  }
  state.promoExtraBgAssets = state.coverExtraBgAssets.map((a) => (a ? { ...a } : null))
  state.promoStickerAsset = state.coverStickerAsset ? { ...state.coverStickerAsset } : null
  state.promoCharSel.indices.clear()
  if (state.uiMode === "simple") {
    applyUiMode("professional", { persist: true, sync: true })
  }
  setMode("promo")
  syncPromoControlsFromState()
  redrawPromoStage()
  flashPromoCanvasHud("⇄ 已同步封面首图底图、标题局部配色与滤镜")
  setStatusMessage("已将 3:4 封面首图一键同步转换为 16:9 推广图，可直接微调后下载 <500KB JPG！")
  scheduleWorkspacePersist()
}

function syncPromoToCoverWorkbench() {
  state.cover = convertPromoToCoverState(state.promo, createDefaultCoverState(state.cover.templateStyle))
  if (state.promoBackgroundAsset) {
    state.coverBackgroundAsset = { ...state.promoBackgroundAsset }
    pushComposerBgHistory("cover", state.coverBackgroundAsset)
  }
  state.coverExtraBgAssets = state.promoExtraBgAssets.map((a) => (a ? { ...a } : null))
  state.coverStickerAsset = state.promoStickerAsset ? { ...state.promoStickerAsset } : null
  state.coverCharSel.indices.clear()
  if (state.uiMode === "simple") {
    applyUiMode("professional", { persist: true, sync: true })
  }
  setMode("cover")
  syncCoverControlsFromState({ rebuildLists: true })
  redrawCoverStage()
  flashCoverCanvasHud("⇄ 已同步推广图底图、标题局部配色与滤镜")
  setStatusMessage("已将 16:9 推广图一键同步转换为 3:4 封面首图！")
  scheduleWorkspacePersist()
}

async function loadExtraCollageSlotFromSrc(kind, slotNumber, src, name = "collage-photo.jpg") {
  const idx = slotNumber === 3 ? 1 : 0
  const img = await loadImageElementFromSrc(src)
  const arr = kind === "cover" ? state.coverExtraBgAssets : state.promoExtraBgAssets
  arr[idx] = { name, src, imageEl: img }
  if (kind === "cover") {
    redrawCoverStage()
    flashCoverCanvasHud(`已载入实拍副图 ${slotNumber}`)
  } else {
    redrawPromoStage()
    flashPromoCanvasHud(`已载入实拍副图 ${slotNumber}`)
  }
  scheduleWorkspacePersist()
}

async function loadComposerStickerFromFile(kind, file) {
  if (!file || !String(file.type || "").startsWith("image/")) {
    setError("请选择有效的二维码或贴纸图片（PNG / JPG / WebP）。")
    return
  }
  const dataUrl = await fileToDataURL(file)
  const img = await loadImageElementFromSrc(dataUrl)
  if (kind === "cover") {
    state.coverStickerAsset = { name: file.name || "sticker.png", src: dataUrl, imageEl: img }
    if (!state.cover.sticker) state.cover.sticker = {}
    state.cover.sticker.enabled = true
    syncCoverControlsFromState()
    redrawCoverStage()
    flashCoverCanvasHud("已挂载二维码/贴纸，可直接在画布拖动位置")
  } else {
    state.promoStickerAsset = { name: file.name || "sticker.png", src: dataUrl, imageEl: img }
    if (!state.promo.sticker) state.promo.sticker = {}
    state.promo.sticker.enabled = true
    syncPromoControlsFromState()
    redrawPromoStage()
    flashPromoCanvasHud("已挂载二维码/贴纸，可直接在画布拖动位置")
  }
  scheduleWorkspacePersist()
}

function openComposerFromSimpleMode(targetMode) {
  applyUiMode("professional", { persist: true, sync: true })
  setMode(targetMode === "promo" ? "promo" : "cover")
  setStatusMessage(
    targetMode === "promo"
      ? "已打开 1280×720 推广图工作台：支持 AI 底图或上传实拍图，自动嵌入 25px 合规亮证。"
      : "已打开 1200×1600 封面首图工作台：支持一键粘贴线路文案填表、局部选字改色与实拍拼图。",
  )
}

function resolveBestCleanSourceFromGalleryItem(item) {
  const meta = item?.metadata || {}
  return (
    meta.composer_bg_url ||
    item?.original_saved_image_url ||
    item?.saved_image_url ||
    item?.image_url ||
    ""
  )
}

async function sendCurrentResultToComposerBg(targetKind) {
  const item = state.activeGalleryItemRecord
  const candidate = selectedResultCandidate()
  const cleanSrc =
    (item && resolveBestCleanSourceFromGalleryItem(item)) ||
    candidate?.original_saved_image_url ||
    candidate?.saved_image_url ||
    state.resultPreview?.src ||
    ""
  if (!cleanSrc) {
    setError("当前没有可用作底图的图片。")
    return
  }
  const genId = item?.id || item?.generated_image_id || candidate?.generated_image_id || null
  const name = item?.saved_image_name || candidate?.saved_image_name || "gallery-photo.jpg"
  if (state.uiMode === "simple") {
    applyUiMode("professional", { persist: true, sync: true })
  }
  if (targetKind === "promo") {
    setMode("promo")
    await loadPromoBackgroundFromSrc(cleanSrc, { name, generatedImageId: genId })
    flashPromoCanvasHud("已载入纯净底图")
    setStatusMessage("已将所选图片设为 1280×720 推广图底图！")
  } else {
    setMode("cover")
    await loadCoverBackgroundFromSrc(cleanSrc, { name, generatedImageId: genId })
    flashCoverCanvasHud("已载入纯净底图")
    setStatusMessage("已将所选图片设为 1200×1600 封面首图底图！")
  }
}

async function reeditSavedComposerFromGalleryItem(item = state.activeGalleryItemRecord) {
  const meta = item?.metadata || {}
  const recipe = meta.composer_state
  if (!recipe || typeof recipe !== "object") {
    setError("该历史作品未包含图层配方，可使用「设为封面底图 / 设为推广底图」重新排字。")
    return
  }
  const kind = meta.composer_kind === "promo" || item?.mode === "promo" ? "promo" : "cover"
  const bgUrl = meta.composer_bg_url || item?.original_saved_image_url || ""
  const extraUrls = Array.isArray(meta.composer_extra_bg_urls) ? meta.composer_extra_bg_urls : []

  if (state.uiMode === "simple") {
    applyUiMode("professional", { persist: true, sync: true })
  }

  if (kind === "promo") {
    state.promo = { ...createDefaultPromoState(), ...JSON.parse(JSON.stringify(recipe)) }
    state.promoExtraBgAssets = [null, null]
    state.promoStickerAsset = null
    setMode("promo")
    if (bgUrl) {
      await loadPromoBackgroundFromSrc(bgUrl, {
        name: item?.saved_image_name || "restored-promo-bg.jpg",
        generatedImageId: item?.source_generated_image_id || null,
      }).catch(() => {})
    }
    for (const slotIdx of [0, 1]) {
      if (extraUrls[slotIdx]) {
        await loadExtraCollageSlotFromSrc("promo", slotIdx + 2, extraUrls[slotIdx]).catch(() => {})
      }
    }
    if (extraUrls[2]) {
      const sImg = await loadImageElementFromSrc(extraUrls[2]).catch(() => null)
      if (sImg) state.promoStickerAsset = { name: "sticker.png", src: extraUrls[2], imageEl: sImg }
    }
    syncPromoControlsFromState()
    redrawPromoStage()
    flashPromoCanvasHud("✎ 已完整还原历史排版配方，可直接改字导出")
    setStatusMessage("已还原该推广图的全部文字图层与无字原底图，可直接修改文字后 0 成本重新导出！")
    return
  }

  state.cover = { ...createDefaultCoverState(recipe.templateStyle), ...JSON.parse(JSON.stringify(recipe)) }
  state.coverExtraBgAssets = [null, null]
  state.coverStickerAsset = null
  setMode("cover")
  if (bgUrl) {
    await loadCoverBackgroundFromSrc(bgUrl, {
      name: item?.saved_image_name || "restored-cover-bg.jpg",
      generatedImageId: item?.source_generated_image_id || null,
    }).catch(() => {})
  }
  for (const slotIdx of [0, 1]) {
    if (extraUrls[slotIdx]) {
      await loadExtraCollageSlotFromSrc("cover", slotIdx + 2, extraUrls[slotIdx]).catch(() => {})
    }
  }
  if (extraUrls[2]) {
    const sImg = await loadImageElementFromSrc(extraUrls[2]).catch(() => null)
    if (sImg) state.coverStickerAsset = { name: "sticker.png", src: extraUrls[2], imageEl: sImg }
  }
  syncCoverControlsFromState({ rebuildLists: true })
  redrawCoverStage()
  flashCoverCanvasHud("✎ 已完整还原历史排版与报价，可直接改价导出")
  setStatusMessage("已还原该封面首图的全部图层、渐变与无字原底图，改完价格或团期即可 0 成本秒出新图！")
}

async function openComposerGalleryPickerModal(kind, slotNumber = 0) {
  if (!refs.composerGalleryPickerModal || !refs.composerGalleryPickerGrid) {
    return
  }
  if (!Array.isArray(state.galleryItems) || state.galleryItems.length === 0) {
    await refreshGallery().catch(() => {})
  }
  prepareModalOpen()
  state.galleryPickerTarget = { kind, slotNumber }
  refs.composerGalleryPickerGrid.replaceChildren()
  const items = Array.isArray(state.galleryItems) ? state.galleryItems : []
  if (!items.length) {
    const empty = document.createElement("p")
    empty.className = "empty-history"
    empty.textContent = "作品库暂无图片，请先生成或上传本地图片。"
    refs.composerGalleryPickerGrid.append(empty)
  } else {
    items.slice(0, 48).forEach((item) => {
      const thumbSrc = item.saved_image_url || item.image_url || ""
      const cleanSrc = resolveBestCleanSourceFromGalleryItem(item)
      if (!thumbSrc || !cleanSrc) {
        return
      }
      const card = document.createElement("button")
      card.type = "button"
      card.className = "ps-gallery-picker-item"
      const im = document.createElement("img")
      im.src = thumbSrc
      im.alt = item.prompt || "作品库图片"
      const cap = document.createElement("span")
      cap.textContent = item.prompt || item.saved_image_name || "未命名作品"
      card.append(im, cap)
      card.addEventListener("click", async () => {
        closeComposerGalleryPickerModal()
        if (slotNumber >= 2) {
          await loadExtraCollageSlotFromSrc(kind, slotNumber, cleanSrc, item.saved_image_name || "gallery-slot.jpg")
        } else if (kind === "cover") {
          await loadCoverBackgroundFromSrc(cleanSrc, {
            name: item.saved_image_name || "gallery-cover.jpg",
            generatedImageId: item.id || item.generated_image_id || null,
          })
        } else {
          await loadPromoBackgroundFromSrc(cleanSrc, {
            name: item.saved_image_name || "gallery-promo.jpg",
            generatedImageId: item.id || item.generated_image_id || null,
          })
        }
      })
      refs.composerGalleryPickerGrid.append(card)
    })
  }
  refs.composerGalleryPickerModal.classList.remove("hidden")
  refs.composerGalleryPickerModal.setAttribute("aria-hidden", "false")
  syncModalOpenState()
}

function closeComposerGalleryPickerModal() {
  refs.composerGalleryPickerModal?.classList.add("hidden")
  refs.composerGalleryPickerModal?.setAttribute("aria-hidden", "true")
  syncModalOpenState()
}

async function openInpaintBrushModal(origin = "edit") {
  if (!refs.inpaintBrushModal || !refs.inpaintBrushCanvas) {
    return
  }
  let src = ""
  let name = "clean-photo.png"
  if (origin === "cover") {
    src = state.coverBackgroundAsset?.src || ""
    name = state.coverBackgroundAsset?.name || "cover-bg.png"
  } else if (origin === "promo") {
    src = state.promoBackgroundAsset?.src || ""
    name = state.promoBackgroundAsset?.name || "promo-bg.png"
  } else {
    src = getAssetDisplaySrc(state.editImage) || getAssetDisplaySrc(state.lastResultImage) || ""
    name = state.editImage?.name || state.lastResultImage?.name || "edit-source.png"
  }
  if (!src) {
    setError("请先载入或上传一张照片，再打开画笔涂抹消除。")
    return
  }
  try {
    const img = await loadImageElementFromSrc(src)
    prepareModalOpen()
    const iw = img.naturalWidth || img.width || 800
    const ih = img.naturalHeight || img.height || 600
    refs.inpaintBrushCanvas.width = iw
    refs.inpaintBrushCanvas.height = ih
    state.inpaintBrush = {
      open: true,
      origin,
      sourceAsset: { src, name, imageEl: img, width: iw, height: ih },
      strokes: [],
      currentStroke: null,
      brushSize: Math.round(clampNumber(refs.inpaintBrushSizeRange?.value, 12, 140, 42)),
    }
    redrawInpaintBrushCanvas()
    refs.inpaintBrushModal.classList.remove("hidden")
    refs.inpaintBrushModal.setAttribute("aria-hidden", "false")
    syncModalOpenState()
  } catch (err) {
    setError(err.message || "无法载入涂抹源图。")
  }
}

function closeInpaintBrushModal() {
  state.inpaintBrush.open = false
  state.inpaintBrush.currentStroke = null
  refs.inpaintBrushModal?.classList.add("hidden")
  refs.inpaintBrushModal?.setAttribute("aria-hidden", "true")
  syncModalOpenState()
}

function redrawInpaintBrushCanvas() {
  const canvas = refs.inpaintBrushCanvas
  const srcImg = state.inpaintBrush.sourceAsset?.imageEl
  if (!canvas || !srcImg) {
    return
  }
  const ctx = canvas.getContext("2d")
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(srcImg, 0, 0, canvas.width, canvas.height)

  const allStrokes = [...state.inpaintBrush.strokes]
  if (state.inpaintBrush.currentStroke) {
    allStrokes.push(state.inpaintBrush.currentStroke)
  }
  if (!allStrokes.length) {
    return
  }
  ctx.save()
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  ctx.strokeStyle = "rgba(242, 95, 41, 0.58)"
  ctx.fillStyle = "rgba(242, 95, 41, 0.58)"
  allStrokes.forEach((stroke) => {
    const pts = stroke.points || []
    if (!pts.length) return
    ctx.lineWidth = stroke.size
    if (pts.length === 1) {
      ctx.beginPath()
      ctx.arc(pts[0].x, pts[0].y, stroke.size / 2, 0, Math.PI * 2)
      ctx.fill()
      return
    }
    ctx.beginPath()
    ctx.moveTo(pts[0].x, pts[0].y)
    for (let i = 1; i < pts.length; i += 1) {
      ctx.lineTo(pts[i].x, pts[i].y)
    }
    ctx.stroke()
  })
  ctx.restore()
}

async function applyInpaintBrushToEditPanel({ runImmediately = false } = {}) {
  const srcAsset = state.inpaintBrush.sourceAsset
  if (!srcAsset?.imageEl) {
    return
  }
  if (!state.inpaintBrush.strokes.length) {
    setError("请先在图片上涂抹需要消除的路人、杂物或水印区域。")
    return
  }
  // Build source PNG dataURL + OpenAI transparent-erased RGBA PNG mask (alpha=0 on painted strokes, alpha=255 elsewhere)
  const w = srcAsset.width
  const h = srcAsset.height
  const srcCanvas = document.createElement("canvas")
  srcCanvas.width = w
  srcCanvas.height = h
  srcCanvas.getContext("2d").drawImage(srcAsset.imageEl, 0, 0, w, h)
  const srcDataUrl = srcCanvas.toDataURL("image/png")

  const maskCanvas = document.createElement("canvas")
  maskCanvas.width = w
  maskCanvas.height = h
  const mctx = maskCanvas.getContext("2d")
  mctx.fillStyle = "rgba(0, 0, 0, 1)"
  mctx.fillRect(0, 0, w, h)
  mctx.globalCompositeOperation = "destination-out"
  mctx.lineCap = "round"
  mctx.lineJoin = "round"
  state.inpaintBrush.strokes.forEach((stroke) => {
    const pts = stroke.points || []
    if (!pts.length) return
    mctx.lineWidth = stroke.size
    if (pts.length === 1) {
      mctx.beginPath()
      mctx.arc(pts[0].x, pts[0].y, stroke.size / 2, 0, Math.PI * 2)
      mctx.fill()
      return
    }
    mctx.beginPath()
    mctx.moveTo(pts[0].x, pts[0].y)
    for (let i = 1; i < pts.length; i += 1) {
      mctx.lineTo(pts[i].x, pts[i].y)
    }
    mctx.stroke()
  })
  const maskDataUrl = maskCanvas.toDataURL("image/png")

  closeInpaintBrushModal()
  setMode("edit", { autoLoadLatest: false })
  state.editImage = {
    name: srcAsset.name || "inpaint-source.png",
    type: "image/png",
    dataUrl: srcDataUrl,
    width: w,
    height: h,
    description: `${srcAsset.name || "inpaint-source.png"} · ${w}×${h}`,
  }
  state.editMaskImage = {
    name: "brush-mask.png",
    type: "image/png",
    dataUrl: maskDataUrl,
    width: w,
    height: h,
    description: `brush-mask.png · ${w}×${h} 网页画笔透明选区`,
  }
  const promptText =
    refs.inpaintBrushPromptInput?.value?.trim() ||
    "自然消除涂抹区域的路人、杂物或水印，无缝补全周围自然背景纹理，保持其余画面完全不变"
  if (refs.editPromptInput) {
    refs.editPromptInput.value = promptText
  }
  updateEditSourceUI()
  updateEditMaskUI()
  updatePromptCounters()
  applySourcePreview(state.editImage, "待净化底图")
  scheduleWorkspacePersist()

  if (runImmediately) {
    await submitEdit()
  } else {
    setStatusMessage("已将涂抹选区自动生成透明 Mask 载入编辑面板，点击「▶ 开始编辑」即可消除杂物！")
  }
}

function bindInpaintBrushCanvasEvents() {
  const canvas = refs.inpaintBrushCanvas
  if (!canvas) {
    return
  }
  const toPt = (event) => {
    const r = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - r.left) * canvas.width) / Math.max(1, r.width),
      y: ((event.clientY - r.top) * canvas.height) / Math.max(1, r.height),
    }
  }
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) return
    event.preventDefault()
    canvas.setPointerCapture?.(event.pointerId)
    const scaleFactor = Math.max(1, canvas.width / 800)
    state.inpaintBrush.currentStroke = {
      size: Math.round((state.inpaintBrush.brushSize || 42) * scaleFactor),
      points: [toPt(event)],
    }
    redrawInpaintBrushCanvas()
  })
  canvas.addEventListener("pointermove", (event) => {
    if (!state.inpaintBrush.currentStroke) return
    state.inpaintBrush.currentStroke.points.push(toPt(event))
    redrawInpaintBrushCanvas()
  })
  const finishStroke = (event) => {
    if (event?.pointerId !== undefined) {
      try {
        canvas.releasePointerCapture?.(event.pointerId)
      } catch {
        // Ignore
      }
    }
    if (state.inpaintBrush.currentStroke) {
      state.inpaintBrush.strokes.push(state.inpaintBrush.currentStroke)
      state.inpaintBrush.currentStroke = null
      redrawInpaintBrushCanvas()
    }
  }
  canvas.addEventListener("pointerup", finishStroke)
  canvas.addEventListener("pointercancel", finishStroke)
}

function buildComposerWorkspaceSnapshot() {
  return {
    promo: state.promo,
    promoSourceTab: state.promoSourceTab,
    promoBg: state.promoBackgroundAsset
      ? {
          name: state.promoBackgroundAsset.name,
          src: state.promoBackgroundAsset.src,
          generatedImageId: state.promoBackgroundAsset.generatedImageId || null,
        }
      : null,
    promoExtraBgs: state.promoExtraBgAssets.map((a) => (a ? { name: a.name, src: a.src } : null)),
    promoSticker: state.promoStickerAsset
      ? { name: state.promoStickerAsset.name, src: state.promoStickerAsset.src }
      : null,
    cover: state.cover,
    coverSourceTab: state.coverSourceTab,
    coverBg: state.coverBackgroundAsset
      ? {
          name: state.coverBackgroundAsset.name,
          src: state.coverBackgroundAsset.src,
          generatedImageId: state.coverBackgroundAsset.generatedImageId || null,
        }
      : null,
    coverExtraBgs: state.coverExtraBgAssets.map((a) => (a ? { name: a.name, src: a.src } : null)),
    coverSticker: state.coverStickerAsset
      ? { name: state.coverStickerAsset.name, src: state.coverStickerAsset.src }
      : null,
  }
}

async function restoreComposerWorkspaceSnapshot(composerDrafts) {
  if (!composerDrafts || typeof composerDrafts !== "object") {
    return
  }
  state.suppressComposerHistoryRecord = true
  try {
    if (composerDrafts.promo && typeof composerDrafts.promo === "object") {
      state.promo = { ...createDefaultPromoState(), ...composerDrafts.promo }
    }
    if (composerDrafts.promoSourceTab) {
      switchPromoSourceTab(composerDrafts.promoSourceTab)
    }
    if (composerDrafts.cover && typeof composerDrafts.cover === "object") {
      state.cover = {
        ...createDefaultCoverState(composerDrafts.cover.templateStyle),
        ...composerDrafts.cover,
      }
    }
    if (composerDrafts.coverSourceTab) {
      switchCoverSourceTab(composerDrafts.coverSourceTab)
    }
    syncPromoControlsFromState()
    syncCoverControlsFromState({ rebuildLists: true })
  } finally {
    state.suppressComposerHistoryRecord = false
  }

  // Restore images asynchronously without blocking initial shell interactivity
  if (composerDrafts.promoBg?.src) {
    loadPromoBackgroundFromSrc(composerDrafts.promoBg.src, {
      name: composerDrafts.promoBg.name || "promo-bg.jpg",
      generatedImageId: composerDrafts.promoBg.generatedImageId || null,
    }).catch(() => {})
  }
  ;(composerDrafts.promoExtraBgs || []).forEach((slot, idx) => {
    if (slot?.src) {
      loadExtraCollageSlotFromSrc("promo", idx + 2, slot.src, slot.name).catch(() => {})
    }
  })
  if (composerDrafts.promoSticker?.src) {
    loadImageElementFromSrc(composerDrafts.promoSticker.src)
      .then((img) => {
        state.promoStickerAsset = { ...composerDrafts.promoSticker, imageEl: img }
        redrawPromoStage({ skipHistory: true })
      })
      .catch(() => {})
  }

  if (composerDrafts.coverBg?.src) {
    loadCoverBackgroundFromSrc(composerDrafts.coverBg.src, {
      name: composerDrafts.coverBg.name || "cover-bg.jpg",
      generatedImageId: composerDrafts.coverBg.generatedImageId || null,
    }).catch(() => {})
  }
  ;(composerDrafts.coverExtraBgs || []).forEach((slot, idx) => {
    if (slot?.src) {
      loadExtraCollageSlotFromSrc("cover", idx + 2, slot.src, slot.name).catch(() => {})
    }
  })
  if (composerDrafts.coverSticker?.src) {
    loadImageElementFromSrc(composerDrafts.coverSticker.src)
      .then((img) => {
        state.coverStickerAsset = { ...composerDrafts.coverSticker, imageEl: img }
        redrawCoverStage({ skipHistory: true })
      })
      .catch(() => {})
  }
}

function serverShareableImageUrl(candidate = {}) {
  const candidates = [
    candidate.saved_image_url,
    state.lastResultImage?.savedUrl,
    state.lastResultImage?.fileUrl,
    state.resultPreview?.src,
  ]
  return candidates.find((value) => value && !String(value).startsWith("data:")) || ""
}

async function saveCurrentResultToGroupAssets() {
  if (currentResultIsShared()) {
    setStatusMessage("收到的分享需要先编辑生成自己的作品，才能存入部门群。")
    return
  }
  const generatedImageId = selectedGeneratedImageId()
  if (!generatedImageId) {
    setStatusMessage("这张图还没有服务端记录，暂时不能存入部门群。")
    return
  }
  if (refs.saveGroupAssetButton) {
    refs.saveGroupAssetButton.disabled = true
  }
  try {
    const { response, data } = await fetchJSON("/api/team-chat/group-assets", {
      method: "POST",
      body: JSON.stringify({
        generated_image_id: generatedImageId,
        title: state.lastResultPrompt ? state.lastResultPrompt.slice(0, 80) : "优秀作品",
        note: "用户手动存入部门群优秀资产",
      }),
    })
    if (!response.ok) {
      setStatusMessage(data.error || "存入部门群失败。")
      return
    }
    setStatusMessage("已存入部门群优秀资产。")
    await Promise.all([refreshTeamChatGroupContext(), refreshAdminOrgContext()])
  } catch {
    setStatusMessage("存入部门群失败。")
  } finally {
    if (refs.saveGroupAssetButton) {
      refs.saveGroupAssetButton.disabled = !selectedGeneratedImageId()
    }
  }
}

function setFeedbackStatus(text) {
  if (refs.feedbackStatus) {
    refs.feedbackStatus.textContent = text
  }
}

function buildSharePayload() {
  const candidate = state.resultCandidates[state.selectedCandidateIndex] || {}
  return {
    recipient_ids: Array.from(state.shareSelectedRecipientIds).map((value) => Number(value)).filter(Boolean),
    prompt: state.lastResultPrompt || "",
    mode: state.lastResultMode || "",
    model: state.lastResultModel || "",
    rating: state.lastFeedbackRating || "",
    generated_image_id: candidate.generated_image_id || state.lastResultImage?.generatedImageId || null,
    saved_image_path: candidate.saved_image_path || state.lastResultImage?.savedPath || "",
    saved_image_url: serverShareableImageUrl(candidate),
    note: refs.shareResultNoteInput?.value.trim() || "",
  }
}

function setShareStatus(text) {
  if (refs.shareResultStatus) {
    refs.shareResultStatus.textContent = text
  }
}

function filteredShareRecipients() {
  const query = refs.shareRecipientSearchInput?.value.trim().toLowerCase() || ""
  if (!query) {
    return state.shareRecipients
  }
  return state.shareRecipients.filter((user) => String(user.username || "").toLowerCase().includes(query))
}

function renderShareRecipientOptions() {
  if (!refs.shareRecipientsList) {
    return
  }
  refs.shareRecipientsList.replaceChildren()
  const users = filteredShareRecipients()
  if (!state.shareRecipients.length) {
    const empty = document.createElement("p")
    empty.className = "admin-empty"
    empty.textContent = "暂无可分享用户。"
    refs.shareRecipientsList.appendChild(empty)
    setShareStatus("暂无接收人")
    return
  }
  if (!users.length) {
    const empty = document.createElement("p")
    empty.className = "admin-empty"
    empty.textContent = "没有匹配的用户。"
    refs.shareRecipientsList.appendChild(empty)
    setShareStatus("未找到")
    return
  }
  users.forEach((user) => {
    const userId = Number(user.id || 0)
    const label = document.createElement("label")
    label.className = "share-recipient-option"
    const input = document.createElement("input")
    input.type = "checkbox"
    input.value = String(userId)
    input.checked = state.shareSelectedRecipientIds.has(userId)
    input.addEventListener("change", () => {
      if (input.checked) {
        state.shareSelectedRecipientIds.add(userId)
      } else {
        state.shareSelectedRecipientIds.delete(userId)
      }
      setShareStatus(state.shareSelectedRecipientIds.size ? `已选 ${state.shareSelectedRecipientIds.size} 人` : "选择接收人")
    })
    const name = document.createElement("span")
    name.textContent = user.username || ""
    label.append(input, name)
    refs.shareRecipientsList.appendChild(label)
  })
  setShareStatus(state.shareSelectedRecipientIds.size ? `已选 ${state.shareSelectedRecipientIds.size} 人` : "选择接收人")
}

function renderShareRecipients(users) {
  state.shareRecipients = Array.isArray(users) ? users : []
  renderShareRecipientOptions()
}

async function refreshShareRecipients() {
  if (!state.currentUser || !refs.shareRecipientsList) {
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/users", { cache: "no-store" })
    if (response.ok) {
      renderShareRecipients(data.users)
      return
    }
  } catch (error) {
    if (error?.staleUserContext) {
      return
    }
    // fall through to local status
  }
  refs.shareRecipientsList.innerHTML = '<p class="admin-empty">用户列表暂时不可用。</p>'
  setShareStatus("读取失败")
}

function showSharePanel() {
  if (!state.resultPreview?.src || currentResultIsShared()) {
    return
  }
  refs.shareResultPanel?.classList.remove("hidden")
  state.shareSelectedRecipientIds = new Set()
  if (refs.shareRecipientSearchInput) {
    refs.shareRecipientSearchInput.value = ""
  }
  setShareStatus("选择接收人")
  void refreshShareRecipients()
}

async function submitShareResult() {
  if (!state.resultPreview?.src || currentResultIsShared()) {
    setError("当前没有可分享的结果图。")
    return
  }
  const payload = buildSharePayload()
  if (!payload.recipient_ids.length) {
    setShareStatus("请选择接收人")
    return
  }
  if (refs.submitShareResultButton) {
    refs.submitShareResultButton.disabled = true
  }
  setShareStatus("分享中")
  try {
    const { response, data } = await fetchJSON("/api/shares", {
      method: "POST",
      body: JSON.stringify(payload),
    })
    if (!response.ok) {
      setShareStatus("分享失败")
      setError(data.error || "分享失败")
      return
    }
    const count = Array.isArray(data.shares) ? data.shares.length : payload.recipient_ids.length
    if (refs.shareResultNoteInput) {
      refs.shareResultNoteInput.value = ""
    }
    state.shareSelectedRecipientIds = new Set()
    renderShareRecipientOptions()
    setShareStatus(`已分享给 ${count} 人`)
  } catch {
    setShareStatus("分享失败")
    setError("分享时网络连接错误")
  } finally {
    if (refs.submitShareResultButton) {
      refs.submitShareResultButton.disabled = false
    }
  }
}

function sharedResultItemsMarkup(shares, { simple = false } = {}) {
  const itemClass = simple ? "simple-shared-result-item" : "shared-result-item"
  const copyClass = simple ? "simple-shared-result-copy" : "shared-result-copy"
  return shares.slice(0, 10).map((share) => {
    const imageUrl = share.saved_image_url || ""
    const sender = share.sender_username || "用户"
    const prompt = share.prompt || "未附提示词"
    return `
      <button class="${itemClass}" type="button" data-share-id="${Number(share.id || 0)}">
        ${imageUrl ? `<img src="${escapeHTML(imageUrl)}" alt="">` : '<span class="shared-result-thumb"></span>'}
        <span class="${copyClass}">
          <strong>${escapeHTML(sender)}</strong>
          <span>${escapeHTML(share.mode || "生成")}</span>
          <p>${escapeHTML(prompt)}</p>
        </span>
      </button>
    `
  }).join("")
}

function renderSharedResults(shares) {
  state.sharedResults = Array.isArray(shares) ? [...shares] : []
  if (refs.railSharedBadge) {
    refs.railSharedBadge.textContent = String(state.sharedResults.length)
    refs.railSharedBadge.classList.toggle("hidden", state.sharedResults.length === 0)
  }
  const targets = [
    { list: refs.sharedResultsList, empty: refs.sharedResultsEmpty, simple: false },
    { list: refs.simpleSharedResultsList, empty: refs.simpleSharedResultsEmpty, simple: true },
  ]
  targets.forEach(({ list, empty, simple }) => {
    if (!list || !empty) {
      return
    }
    empty.classList.toggle("hidden", state.sharedResults.length > 0)
    list.innerHTML = state.sharedResults.length
      ? sharedResultItemsMarkup(state.sharedResults, { simple })
      : ""
  })
}

async function refreshSharedResults() {
  if (!state.currentUser || (!refs.sharedResultsList && !refs.simpleSharedResultsList)) {
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/shares/inbox", { cache: "no-store" })
    if (response.ok) {
      renderSharedResults(data.shares)
      return
    }
  } catch (error) {
    if (error?.staleUserContext) {
      return
    }
    // handled below
  }
  ;[refs.sharedResultsList, refs.simpleSharedResultsList].forEach((list) => {
    if (list) {
      list.innerHTML = '<p class="empty-history">收到分享暂时不可用。</p>'
    }
  })
  refs.sharedResultsEmpty?.classList.add("hidden")
  refs.simpleSharedResultsEmpty?.classList.add("hidden")
}

function resetReviewStateForExternalResult() {
  // Historical/shared images do not carry the current form's replay snapshot.
  state.lastRegenerationRequest = null
  state.currentComparisonSource = null
  state.resultGenerationSeq += 1
  state.copyrightRiskRequestSeq += 1
  state.textFidelityRequestSeq += 1
  state.generatedImageDetailRequestSeq += 1
  state.checkedCandidateIndex = null
  state.candidateReviewStates = {}
  state.lastReviewPayload = null
  state.lastFeedbackPayload = null
  state.lastFeedbackRating = null
  if (typeof refs !== "undefined") {
    refs?.versionHistoryPanel?.classList?.add("hidden")
    refs?.galleryEditorPanel?.classList?.add("hidden")
  }
  if (typeof clearSourcePreview === "function" && state.activeMode !== "edit") {
    clearSourcePreview()
  }
  setResultCountNotice("")
  setResultSizeWarning("")
  setError("")
  setRiskPanel("未检查", "这张图片尚未在当前工作区进行版权风险检查。")
  setTextFidelityPanel("未检查", "这张图片尚未在当前工作区进行文字一致性检查。")
}

function openSharedResult(shareId) {
  if (state.isBusy) {
    setStatusMessage("当前任务生成中，完成后再打开收到的分享。")
    return
  }
  const share = state.sharedResults.find((item) => Number(item.id) === Number(shareId))
  const asset = shareToAsset(share)
  if (!share || !asset) {
    setError("这条分享没有可打开的图片。")
    return
  }
  resetReviewStateForExternalResult()
  state.activeGalleryItemRecord = share?.metadata ? share : null
  if (state.activeMode === "cover" || state.activeMode === "promo") {
    // Fix Dead Click Bug: #resultPanel is hidden while on Cover/Promo stage, so reveal result view cleanly!
    setMode("generate", { autoLoadLatest: false })
  }
  state.resultCandidates = [{
    saved_image_url: share.saved_image_url || "",
    saved_image_path: share.saved_image_path || "",
    shared_generated_image_id: share.generated_image_id || null,
    image_url: share.saved_image_url || "",
    asset,
  }]
  state.selectedCandidateIndex = 0
  state.lastResultPrompt = share.prompt || ""
  state.lastResultModel = share.model || ""
  state.lastResultMode = share.mode || "share"
  state.lastReviewPayload = {
    prompt: state.lastResultPrompt,
    mode: state.lastResultMode,
    model: state.lastResultModel,
    size: "",
    text_contract: {},
  }
  state.lastResultImage = cloneImageAsset(asset)
  state.resultPreview = { src: getAssetDisplaySrc(asset), mode: state.lastResultMode }
  refs.resultPreviewLabel.textContent = "收到分享"
  refs.resultImage.src = state.resultPreview.src
  refs.resultImage.classList.add("visible")
  refs.resultPreviewEmpty.classList.add("hidden")
  refs.resultPrompt.textContent = state.lastResultPrompt || "未附提示词"
  refs.resultMeta.textContent = `来自 ${share.sender_username || "用户"}`
  refs.resultTiming.textContent = ""
  refs.resultStorage.textContent = share.saved_image_path ? `已落盘到 ${share.saved_image_path}` : ""
  setDownloadAvailable(state.resultPreview.src, asset.name)
  updateFeedbackSelection(null)
  setFeedbackStatus("等待评价")
  refs.shareResultPanel?.classList.add("hidden")
  setGalleryEditorMeta(null)
  renderResultCandidates()
  updateFeedbackPanelVisibility()
  updatePreviewAvailability()
  updateResultActionSurface()
  scheduleWorkspacePersist()
  document.querySelector("#resultPanel")?.scrollIntoView({ behavior: "smooth", block: "start" })
}

function bindSharedResultsList(list) {
  list?.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null
    const button = target?.closest("[data-share-id]")
    if (!button || !list.contains(button)) {
      return
    }
    openSharedResult(button.dataset.shareId)
  })
}

function galleryItemToAsset(item) {
  if (!item?.saved_image_url) {
    return null
  }
  const metadata = item.metadata && typeof item.metadata === "object" ? item.metadata : {}
  const originalSavedUrl = item.original_saved_image_url || item.source_saved_image_url || metadata.source_saved_image_url || ""
  const originalSavedPath = item.original_saved_image_path || item.source_saved_image_path || metadata.source_saved_image_path || metadata.source_image_path || ""
  return {
    dataUrl: "",
    file: null,
    name: item.saved_image_name || `gallery-${item.id || Date.now()}.png`,
    type: item.saved_image_mime || "image/png",
    size: Number(item.saved_image_bytes || 0),
    width: item.saved_image_width || null,
    height: item.saved_image_height || null,
    savedUrl: item.saved_image_url || "",
    savedPath: item.saved_image_path || "",
    fileUrl: item.saved_image_url || "",
    src: item.saved_image_url || "",
    originalDataUrl: "",
    originalSavedUrl,
    originalFileUrl: originalSavedUrl,
    originalSavedPath,
    generatedImageId: item.generated_image_id || item.id || null,
    sourceGeneratedImageId: item.source_generated_image_id || null,
    origin: "gallery",
    description: `作品库 · ${item.username || "我的作品"}`,
    logoOverlayApplied: Boolean(item.logo_overlay_applied),
  }
}

function galleryTagsText(tags) {
  return Array.isArray(tags) ? tags.filter(Boolean).join(", ") : ""
}

function setGalleryEditorMeta(item) {
  const generatedImageId = item?.generated_image_id || item?.id || null
  const isFavorite = Boolean(item?.is_favorite)
  const tags = Array.isArray(item?.tags) ? item.tags : []
  state.currentGalleryMeta = { generatedImageId, isFavorite, tags }
  refs.galleryEditorPanel?.classList.toggle("hidden", !generatedImageId)
  if (refs.galleryFavoriteInput) {
    refs.galleryFavoriteInput.checked = isFavorite
  }
  if (refs.galleryTagsInput) {
    refs.galleryTagsInput.value = galleryTagsText(tags)
  }
  if (refs.galleryEditorStatus) {
    refs.galleryEditorStatus.textContent = isFavorite ? "已收藏" : "未收藏"
  }
}

function renderSimpleGalleryItems(items = state.galleryItems) {
  if (!refs.simpleGalleryList || !refs.simpleGalleryEmpty) {
    return
  }
  const galleryItems = Array.isArray(items) ? items : []
  refs.simpleGalleryList.replaceChildren()
  refs.simpleGalleryEmpty.classList.toggle("hidden", galleryItems.length > 0)
  galleryItems.slice(0, 4).forEach((item) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "simple-gallery-item"
    button.setAttribute("aria-label", item.prompt ? `打开作品：${item.prompt}` : "打开作品")
    const image = document.createElement("img")
    image.src = item.saved_image_url || ""
    image.alt = ""
    const label = document.createElement("span")
    label.textContent = item.prompt || "未记录提示词"
    button.append(image, label)
    button.addEventListener("click", () => {
      if (item.local_only) {
        openGalleryLikeImage(item, "最近作品")
      } else {
        void openGalleryItem(item.id || item.generated_image_id)
      }
    })
    refs.simpleGalleryList.append(button)
  })
}

function rememberAnonymousGalleryResult(candidate, payload, imageSource) {
  if (state.serverConfig?.auth_enabled !== false || !imageSource) {
    return
  }
  const localItem = {
    local_only: true,
    saved_image_url: imageSource,
    saved_image_name: candidate.saved_image_name || `picgen-${payload.mode || "result"}.png`,
    saved_image_mime: candidate.saved_image_mime || "image/png",
    saved_image_width: candidate.saved_image_width || payload.saved_image_width || null,
    saved_image_height: candidate.saved_image_height || payload.saved_image_height || null,
    prompt: payload.prompt || state.lastResultPrompt || "",
    mode: payload.mode || "generate",
    model: payload.model || "",
    created_at: new Date().toISOString(),
  }
  state.galleryItems = [
    localItem,
    ...state.galleryItems.filter((item) => item.saved_image_url !== imageSource),
  ].slice(0, 4)
  renderSimpleGalleryItems(state.galleryItems)
}

function renderGalleryItems(items = state.galleryItems) {
  state.galleryItems = Array.isArray(items) ? items : []
  renderSimpleGalleryItems(state.galleryItems)
  if (!refs.galleryList || !refs.galleryEmpty) {
    return
  }
  refs.galleryList.replaceChildren()
  refs.galleryEmpty.classList.toggle("hidden", state.galleryItems.length > 0)
  state.galleryItems.slice(0, 30).forEach((item) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "gallery-item"
    button.dataset.galleryId = String(item.id || item.generated_image_id || "")

    const image = document.createElement("img")
    image.alt = ""
    image.src = item.saved_image_url || ""

    const copy = document.createElement("span")
    copy.className = "gallery-item-copy"

    const top = document.createElement("span")
    top.className = "gallery-item-top"
    const title = document.createElement("strong")
    title.textContent = item.is_favorite ? "★ 收藏作品" : "作品"
    const time = document.createElement("time")
    time.textContent = formatTimestamp(item.created_at)
    top.append(title, time)

    const prompt = document.createElement("span")
    prompt.className = "gallery-item-prompt"
    prompt.textContent = item.prompt || "未记录提示词"

    const meta = document.createElement("span")
    meta.className = "gallery-item-meta"
    const metaParts = [item.mode || "生成"]
    if (canViewExecutionDetails() && item.model) {
      metaParts.push(item.model)
    }
    if (item.logo_overlay_applied) {
      metaParts.push("LOGO")
    }
    meta.textContent = metaParts.filter(Boolean).join(" · ")

    const tags = document.createElement("span")
    tags.className = "gallery-item-tags"
    tags.textContent = galleryTagsText(item.tags)

    copy.append(top, prompt, meta)
    if (tags.textContent) {
      copy.append(tags)
    }
    button.append(image, copy)
    button.addEventListener("click", () => openGalleryItem(item.id || item.generated_image_id))
    refs.galleryList.appendChild(button)
  })
}

function toggleRailSection(sectionName, forceExpanded = null) {
  const section = document.querySelector(`[data-rail-section="${sectionName}"]`)
  const toggle = document.querySelector(`[data-rail-toggle="${sectionName}"]`)
  if (!section || !toggle) {
    return
  }
  const shouldExpand = forceExpanded === null
    ? section.classList.contains("collapsed")
    : Boolean(forceExpanded)
  section.classList.toggle("collapsed", !shouldExpand)
  toggle.setAttribute("aria-expanded", String(shouldExpand))
}

function syncMyFavoritesSummary() {
  const favoriteOnly = Boolean(refs.galleryFavoriteOnlyInput?.checked)
  refs.teamInspirationFeed?.classList.toggle("hidden", !favoriteOnly)
}

function openTeamInspirationFeed() {
  toggleRailSection("gallery", true)
  if (refs.galleryFavoriteOnlyInput) {
    refs.galleryFavoriteOnlyInput.checked = true
  }
  state.galleryFavoriteOnly = true
  syncMyFavoritesSummary()
  void refreshGallery()
  refs.gallerySearchInput?.focus()
}

function initializeRailDisclosure() {
  if (!window.matchMedia("(max-width: 820px)").matches) {
    return
  }
  refs.railToggleButtons.forEach((button) => {
    toggleRailSection(button.dataset.railToggle || "", false)
  })
}

async function refreshGallery() {
  if (state.serverConfig?.auth_enabled === false) {
    renderSimpleGalleryItems(state.galleryItems)
    return
  }
  if (!state.currentUser || !refs.galleryList) {
    return
  }
  const params = new URLSearchParams()
  // 控件存在时以控件为准（包括“空”）；用 || 合并旧状态会导致清空搜索框、
  // 取消勾选收藏后旧筛选悄悄复活。
  const query = refs.gallerySearchInput ? refs.gallerySearchInput.value.trim() : state.gallerySearch || ""
  const favoriteOnly = refs.galleryFavoriteOnlyInput
    ? refs.galleryFavoriteOnlyInput.checked
    : Boolean(state.galleryFavoriteOnly)
  state.gallerySearch = query
  state.galleryFavoriteOnly = favoriteOnly
  if (query) {
    params.set("q", query)
  }
  if (favoriteOnly) {
    params.set("favorite", "1")
  }
  const url = params.toString() ? `/api/gallery?${params}` : "/api/gallery"
  // 防抖搜索和生成后的自动刷新可能并发；慢的旧响应回来时不能覆盖新列表。
  const requestSeq = (state.galleryRequestSeq || 0) + 1
  state.galleryRequestSeq = requestSeq
  try {
    const { response, data } = await fetchJSON(url, { cache: "no-store" })
    if (requestSeq !== state.galleryRequestSeq) {
      return
    }
    if (response.ok) {
      renderGalleryItems(data.items)
      return
    }
  } catch {
    // handled below
  }
  if (requestSeq !== state.galleryRequestSeq) {
    return
  }
  refs.galleryList.innerHTML = '<p class="empty-history">作品库暂时不可用。</p>'
  refs.galleryEmpty?.classList.add("hidden")
}

function jobStatusLabel(status) {
  if (status === "succeeded") return "已完成"
  if (status === "failed") return "失败"
  if (status === "started") return "生成中"
  return status || "未知"
}

function renderGenerationJobs(jobs = state.generationJobs) {
  state.generationJobs = Array.isArray(jobs) ? jobs : []
  updateSimpleTimingEstimate()
  if (!refs.jobCenterList || !refs.jobCenterEmpty) {
    return
  }
  refs.jobCenterList.replaceChildren()
  refs.jobCenterEmpty.classList.toggle("hidden", state.generationJobs.length > 0)
  state.generationJobs.forEach((job) => {
    const item = document.createElement("article")
    item.className = `job-center-item ${job.status === "failed" ? "failed" : ""}`
    const thumb = document.createElement("button")
    thumb.type = "button"
    thumb.className = "job-center-thumb"
    thumb.disabled = !job.first_generated_image_id
    if (job.first_saved_image_url) {
      const image = document.createElement("img")
      image.src = job.first_saved_image_url
      image.alt = ""
      thumb.append(image)
    } else {
      thumb.textContent = job.status === "failed" ? "!" : "…"
    }
    thumb.addEventListener("click", () => {
      if (job.first_generated_image_id) {
        void openGeneratedImageDetail(job.first_generated_image_id)
      }
    })

    const copy = document.createElement("div")
    copy.className = "job-center-copy"
    const top = document.createElement("div")
    top.className = "job-center-top"
    const status = document.createElement("strong")
    status.textContent = jobStatusLabel(job.status)
    const time = document.createElement("time")
    time.textContent = formatTimestamp(job.started_at)
    top.append(status, time)
    const prompt = document.createElement("p")
    prompt.textContent = job.original_prompt || job.prompt || "未记录提示词"
    const meta = document.createElement("span")
    const modeLabel = job.prompt_mode === "recipe" ? "配方辅助" : "精确提示词"
    const isAdmin = state.currentUser?.is_admin || state.currentUser?.role === "admin"
    const executionMeta = isAdmin
      ? [job.transport, job.model, job.reasoning_effort ? `reasoning=${job.reasoning_effort}` : ""]
      : []
    meta.textContent = [
      job.mode || "生成",
      modeLabel,
      job.recipe_id || "",
      job.size || "",
      `${Number(job.image_count || 0)} 张`,
      ...executionMeta,
    ].filter(Boolean).join(" · ")
    copy.append(top, prompt, meta)
    if (job.error_message) {
      const error = document.createElement("small")
      error.textContent = job.error_message
      copy.append(error)
    }
    item.append(thumb, copy)
    refs.jobCenterList.append(item)
  })
}

function renderGenerationJobsPagination({ failed = false } = {}) {
  if (!refs.loadMoreJobsButton) {
    return
  }
  refs.loadMoreJobsButton.classList.toggle("hidden", !state.generationJobsNextBeforeId)
  refs.loadMoreJobsButton.disabled = Boolean(state.generationJobsLoading)
  refs.loadMoreJobsButton.textContent = state.generationJobsLoading
    ? "正在加载…"
    : failed ? "加载失败，点击重试" : "加载更早任务"
}

async function refreshGenerationJobs({ append = false } = {}) {
  if (!state.currentUser || !refs.jobCenterList) {
    return
  }
  if (append && (!state.generationJobsNextBeforeId || state.generationJobsLoading)) {
    return
  }
  const requestUserContextEpoch = state.userContextEpoch
  const requestSeq = (state.generationJobsRequestSeq || 0) + 1
  state.generationJobsRequestSeq = requestSeq
  state.generationJobsLoading = true
  renderGenerationJobsPagination()
  const requestIsCurrent = () => (
    requestSeq === state.generationJobsRequestSeq
    && requestUserContextEpoch === state.userContextEpoch
  )
  const url = append
    ? `/api/jobs?limit=20&before_id=${encodeURIComponent(state.generationJobsNextBeforeId)}`
    : "/api/jobs?limit=20"
  let failed = false
  try {
    const { response, data } = await fetchJSON(url, { cache: "no-store" })
    if (!requestIsCurrent()) {
      return
    }
    if (response.ok) {
      const incomingJobs = Array.isArray(data.jobs) ? data.jobs : []
      const jobs = append ? [...state.generationJobs, ...incomingJobs] : incomingJobs
      const seenIds = new Set()
      const uniqueJobs = jobs.filter((job) => {
        if (seenIds.has(job.id)) return false
        seenIds.add(job.id)
        return true
      })
      const nextBeforeId = Number(data.next_before_id)
      state.generationJobsNextBeforeId = Number.isSafeInteger(nextBeforeId) && nextBeforeId > 0
        ? nextBeforeId : null
      renderGenerationJobs(uniqueJobs)
      return
    }
    failed = true
  } catch (error) {
    if (error?.staleUserContext) {
      return
    }
    failed = true
  } finally {
    if (requestIsCurrent()) {
      state.generationJobsLoading = false
      renderGenerationJobsPagination({ failed })
    }
  }
  if (!requestIsCurrent() || append) {
    return
  }
  refs.jobCenterList.innerHTML = '<p class="empty-history">任务中心暂时不可用。</p>'
  refs.jobCenterEmpty?.classList.add("hidden")
}

async function openGeneratedImageDetail(generatedImageId) {
  if (!generatedImageId || state.isBusy) {
    if (state.isBusy) {
      setStatusMessage("当前任务生成中，完成后再打开任务结果。")
    }
    return
  }
  const requestSeq = state.generatedImageDetailRequestSeq += 1
  try {
    const { response, data } = await fetchJSON(`/api/generated-images/${encodeURIComponent(generatedImageId)}`, {
      cache: "no-store",
    })
    if (requestSeq !== state.generatedImageDetailRequestSeq) {
      return
    }
    if (!response.ok || !data.image) {
      setError(data.error || "无法打开这张任务结果。")
      return
    }
    openGalleryLikeImage(data.image, "任务结果")
  } catch {
    if (requestSeq === state.generatedImageDetailRequestSeq) {
      setError("打开任务结果时网络连接错误。")
    }
  }
}

function openGalleryLikeImage(item, label = "作品库") {
  if (state.isBusy) {
    setStatusMessage("当前任务生成中，完成后再查看其它作品。")
    return
  }
  const asset = galleryItemToAsset(item)
  if (!item || !asset) {
    setError("这条记录没有可打开的图片。")
    return
  }
  resetReviewStateForExternalResult()
  state.activeGalleryItemRecord = item
  if (state.activeMode === "cover" || state.activeMode === "promo") {
    // Fix Dead Click Bug: #resultPanel is hidden while on Cover/Promo stage, so reveal result view cleanly!
    setMode("generate", { autoLoadLatest: false })
  }
  state.resultCandidates = [{
    saved_image_url: item.saved_image_url || "",
    saved_image_path: item.saved_image_path || "",
    saved_image_name: item.saved_image_name || asset.name,
    generated_image_id: item.generated_image_id || item.id || null,
    image_url: item.saved_image_url || "",
    logo_overlay_applied: Boolean(item.logo_overlay_applied),
    source_generated_image_id: item.source_generated_image_id || null,
    asset,
  }]
  state.selectedCandidateIndex = 0
  const lineage = item.lineage || {}
  state.lastResultPrompt = lineage.original_prompt || item.prompt || ""
  state.lastResultModel = item.model || lineage.model || ""
  state.lastResultMode = item.mode || "gallery"
  state.lastReviewPayload = {
    prompt: state.lastResultPrompt,
    mode: state.lastResultMode,
    model: state.lastResultModel,
    size: item.size || lineage.size || "",
    text_contract: {},
  }
  state.lastResultImage = cloneImageAsset(asset)
  state.resultPreview = { src: getAssetDisplaySrc(asset), mode: state.lastResultMode }
  refs.resultPreviewLabel.textContent = label
  refs.resultImage.src = state.resultPreview.src
  refs.resultImage.classList.add("visible")
  refs.resultPreviewEmpty.classList.add("hidden")
  refs.resultPrompt.textContent = state.lastResultPrompt || "未记录提示词"
  const promptMode = lineage.prompt_mode === "recipe" ? "配方辅助" : ""
  refs.resultMeta.textContent = [
    item.mode || "生成",
    canViewExecutionDetails() ? item.model || "" : "",
    promptMode,
    item.username || "",
  ].filter(Boolean).join(" · ")
  refs.resultTiming.textContent = lineage.elapsed_ms ? `${(Number(lineage.elapsed_ms) / 1000).toFixed(1)}s` : ""
  refs.resultStorage.textContent = item.saved_image_path ? `已落盘到 ${item.saved_image_path}` : ""
  setDownloadAvailable(state.resultPreview.src, asset.name)
  updateFeedbackSelection(null)
  setFeedbackStatus("等待评价")
  refs.shareResultPanel?.classList.add("hidden")
  setGalleryEditorMeta(item)
  renderResultCandidates()
  updateFeedbackPanelVisibility()
  updatePreviewAvailability()
  scheduleWorkspacePersist()
  document.querySelector("#resultPanel")?.scrollIntoView({ behavior: "smooth", block: "start" })
}

function openGalleryItem(galleryId) {
  const item = state.galleryItems.find((entry) => Number(entry.id || entry.generated_image_id) === Number(galleryId))
  openGalleryLikeImage(item, "作品库")
}

function imageVersionLabel(item, index) {
  if (!item.source_generated_image_id) {
    return "原始版本"
  }
  if (item.logo_overlay_applied) {
    return "LOGO 成品"
  }
  if (item.mode === "variant") {
    return `延展版本 ${index + 1}`
  }
  if (item.mode === "edit") {
    return `编辑版本 ${index + 1}`
  }
  return `版本 ${index + 1}`
}

function renderImageVersions(versions = [], currentGeneratedImageId = selectedGeneratedImageId()) {
  if (!refs.versionHistoryPanel || !refs.versionHistoryList) {
    return
  }
  refs.versionHistoryList.replaceChildren()
  refs.versionHistoryPanel.classList.toggle("hidden", versions.length === 0)
  if (refs.versionHistoryStatus) {
    refs.versionHistoryStatus.textContent = versions.length > 1 ? `${versions.length} 个版本` : "暂无可回退版本"
  }
  versions.forEach((item, index) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "version-history-item"
    button.classList.toggle(
      "active",
      Number(item.generated_image_id || item.id) === Number(currentGeneratedImageId),
    )

    const image = document.createElement("img")
    image.src = item.saved_image_url || ""
    image.alt = imageVersionLabel(item, index)

    const copy = document.createElement("span")
    copy.className = "version-history-copy"

    const title = document.createElement("strong")
    title.textContent = imageVersionLabel(item, index)

    const meta = document.createElement("span")
    meta.textContent = [
      formatTimestamp(item.created_at),
      item.mode || "",
      item.logo_overlay_applied ? "已集成 LOGO" : "",
    ].filter(Boolean).join(" · ")

    const prompt = document.createElement("span")
    prompt.textContent = item.lineage?.original_prompt || item.prompt || "未记录提示词"

    copy.append(title, meta, prompt)
    button.append(image, copy)
    button.addEventListener("click", () => {
      openGalleryLikeImage(item, "版本记录")
      refs.versionHistoryPanel?.classList.add("hidden")
      setStatusMessage("已找回所选图片版本，可继续编辑或下载。")
    })
    refs.versionHistoryList.appendChild(button)
  })
}

async function showImageVersions() {
  if (currentResultIsShared()) {
    setStatusMessage("收到的分享没有你的版本记录。")
    return
  }
  const generatedImageId = selectedGeneratedImageId()
  if (!generatedImageId) {
    setStatusMessage("当前图片还没有服务端版本记录。")
    return
  }
  if (refs.showVersionsButton) {
    refs.showVersionsButton.disabled = true
  }
  if (refs.versionHistoryStatus) {
    refs.versionHistoryStatus.textContent = "读取版本中"
  }
  refs.versionHistoryPanel?.classList.remove("hidden")
  try {
    const { response, data } = await fetchJSON(
      `/api/generated-images/${encodeURIComponent(generatedImageId)}/versions`,
      { method: "GET" },
    )
    if (!response.ok) {
      setStatusMessage(data.error || "版本记录暂时不可用。")
      refs.versionHistoryPanel?.classList.add("hidden")
      return
    }
    renderImageVersions(Array.isArray(data.versions) ? data.versions : [], generatedImageId)
  } catch {
    setStatusMessage("版本记录读取失败。")
    refs.versionHistoryPanel?.classList.add("hidden")
  } finally {
    if (refs.showVersionsButton) {
      refs.showVersionsButton.disabled = !selectedGeneratedImageId()
    }
  }
}

function parseGalleryTagsInput() {
  const raw = refs.galleryTagsInput?.value || ""
  return raw
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean)
}

async function saveGalleryMeta() {
  const generatedImageId = state.currentGalleryMeta.generatedImageId
  if (!generatedImageId) {
    setStatusMessage("请先打开一张自己的作品。")
    return
  }
  const payload = {
    is_favorite: Boolean(refs.galleryFavoriteInput?.checked),
    tags: parseGalleryTagsInput(),
  }
  if (refs.saveGalleryMetaButton) {
    refs.saveGalleryMetaButton.disabled = true
  }
  try {
    const { response, data } = await fetchJSON(`/api/gallery/${generatedImageId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    })
    if (!response.ok) {
      setError(data.error || "作品整理保存失败")
      return
    }
    setGalleryEditorMeta(data.item)
    state.galleryItems = state.galleryItems.map((item) => (
      Number(item.id || item.generated_image_id) === Number(generatedImageId) ? data.item : item
    ))
    renderGalleryItems()
    setStatusMessage("作品整理已保存。")
  } catch {
    setError("作品整理保存时网络连接错误")
  } finally {
    if (refs.saveGalleryMetaButton) {
      refs.saveGalleryMetaButton.disabled = false
    }
  }
}

function openBugReportModal() {
  prepareModalOpen()
  refs.bugReportModal?.classList.remove("hidden")
  refs.bugReportModal?.setAttribute("aria-hidden", "false")
  syncModalOpenState()
  if (refs.bugReportStatus) {
    refs.bugReportStatus.textContent = ""
  }
  window.setTimeout(() => refs.bugReportDescriptionInput?.focus(), 0)
}

function closeBugReportModal() {
  refs.bugReportModal?.classList.add("hidden")
  refs.bugReportModal?.setAttribute("aria-hidden", "true")
  syncModalOpenState()
}

/* ==================== Release Notes ("What's New") & Stale-Tab Refresh Hint ==================== */

function markReleaseVersionSeen(version = CURRENT_CLIENT_VERSION, { syncServer = true } = {}) {
  const cleanVersion = normalizeVersion(version) || CURRENT_CLIENT_VERSION
  saveJSON(lastSeenVersionStorageKey(), cleanVersion)
  if (state.userPreferences) {
    state.userPreferences.last_seen_version = cleanVersion
  }
  if (syncServer && state.serverConfig?.auth_enabled !== false && state.currentUser) {
    void syncUserPreferences({
      quiet: true,
      endpoint: "/api/preferences/last-seen-version",
      method: "PATCH",
      preferencesPayload: { version: cleanVersion },
    })
  }
}

function applyReleaseNoteCta(cta) {
  closeReleaseNotesModal({ markSeen: true })
  if (!cta) {
    return
  }
  if (cta.uiMode && state.uiMode !== cta.uiMode) {
    applyUiMode(cta.uiMode, { persist: true, sync: true })
  }
  if (cta.mode) {
    setMode(cta.mode)
  }
}

function renderReleaseNotesEntries(entries, { showPerCardJump = false, omitCtaTarget = null } = {}) {
  if (!refs.releaseNotesList) {
    return
  }
  refs.releaseNotesList.replaceChildren()
  entries.forEach((entry) => {
    const card = document.createElement("article")
    card.className = "release-note-card"
    if (entry.version === CURRENT_CLIENT_VERSION) {
      card.classList.add("is-latest")
    }

    const head = document.createElement("div")
    head.className = "release-note-card-head"
    const titleGroup = document.createElement("div")
    titleGroup.className = "release-note-title-group"

    const verChip = document.createElement("span")
    verChip.className = "release-note-ver"
    verChip.textContent = `v${entry.version}`
    titleGroup.append(verChip)

    if (entry.badge) {
      const badge = document.createElement("span")
      badge.className = "release-note-badge"
      badge.textContent = entry.badge
      titleGroup.append(badge)
    }

    const dateEl = document.createElement("span")
    dateEl.className = "release-note-date"
    dateEl.textContent = entry.date || ""
    head.append(titleGroup, dateEl)

    const heading = document.createElement("h3")
    heading.className = "release-note-heading"
    heading.textContent = entry.title || ""

    const list = document.createElement("ul")
    list.className = "release-note-items"
    ;(entry.highlights || []).forEach((item) => {
      const li = document.createElement("li")
      if (item.tag) {
        const tagEl = document.createElement("span")
        tagEl.className = "release-item-tag"
        tagEl.textContent = item.tag
        li.append(tagEl)
      }
      const textEl = document.createElement("span")
      textEl.textContent = item.text || ""
      li.append(textEl)
      list.append(li)
    })

    card.append(head, heading, list)

    const isSameAsFooterCta =
      omitCtaTarget &&
      entry.cta &&
      (entry.cta.uiMode || "") === (omitCtaTarget.uiMode || "") &&
      (entry.cta.mode || "") === (omitCtaTarget.mode || "")

    if (showPerCardJump && entry.cta?.label && !isSameAsFooterCta) {
      const jumpRow = document.createElement("div")
      jumpRow.className = "release-note-jump-row"
      const jumpBtn = document.createElement("button")
      jumpBtn.type = "button"
      jumpBtn.className = "ghost-button small-button"
      jumpBtn.textContent = entry.cta.label
      jumpBtn.addEventListener("click", () => applyReleaseNoteCta(entry.cta))
      jumpRow.append(jumpBtn)
      card.append(jumpRow)
    }

    refs.releaseNotesList.append(card)
  })
}

function syncReleaseNotesDialogChrome() {
  const modalState = state.releaseNotesModalState || {
    mode: "history",
    missedNotable: [],
    primaryCta: null,
    showingAll: true,
  }
  const showingAll = Boolean(modalState.showingAll || modalState.mode === "history")
  const entries = showingAll ? RELEASE_NOTES : modalState.missedNotable

  if (refs.accountReleaseVersionBadge) {
    refs.accountReleaseVersionBadge.textContent = `v${CURRENT_CLIENT_VERSION}`
  }
  if (refs.releaseNotesVersionChip) {
    refs.releaseNotesVersionChip.textContent = `v${CURRENT_CLIENT_VERSION}`
  }

  if (showingAll) {
    if (refs.releaseNotesKicker) refs.releaseNotesKicker.textContent = "版本更新记录"
    if (refs.releaseNotesTitle) refs.releaseNotesTitle.textContent = "PicGen 近期更新日志"
    if (refs.releaseNotesSubtitle) {
      refs.releaseNotesSubtitle.textContent = "随时可在此回看近期上线的新功能与交互改进。"
    }
    if (refs.dismissReleaseNotesButton) refs.dismissReleaseNotesButton.textContent = "关闭"
    refs.tryReleaseFeatureButton?.classList.add("hidden")
    if (refs.toggleAllReleaseNotesButton) {
      const canCollapseBack = modalState.mode === "whats-new" && modalState.missedNotable.length > 0
      refs.toggleAllReleaseNotesButton.classList.toggle("hidden", !canCollapseBack)
      refs.toggleAllReleaseNotesButton.textContent = "返回本次更新摘要"
    }
    renderReleaseNotesEntries(entries, { showPerCardJump: true })
  } else {
    if (refs.releaseNotesKicker) refs.releaseNotesKicker.textContent = "新版本已就绪"
    if (refs.releaseNotesTitle) {
      refs.releaseNotesTitle.textContent =
        entries.length > 1 ? `为您汇总近期 ${entries.length} 项实用升级` : (entries[0]?.title || "本次更新亮点")
    }
    if (refs.releaseNotesSubtitle) {
      refs.releaseNotesSubtitle.textContent = "仅在上线实用新功能时提醒一次，点“知道了”后多设备同步不再重弹。"
    }
    if (refs.dismissReleaseNotesButton) refs.dismissReleaseNotesButton.textContent = "知道了"
    const cta = modalState.primaryCta
    if (refs.tryReleaseFeatureButton) {
      refs.tryReleaseFeatureButton.classList.toggle("hidden", !cta?.label)
      if (cta?.label) {
        refs.tryReleaseFeatureButton.textContent = cta.label
      }
    }
    if (refs.toggleAllReleaseNotesButton) {
      const hasMore = RELEASE_NOTES.length > entries.length
      refs.toggleAllReleaseNotesButton.classList.toggle("hidden", !hasMore)
      refs.toggleAllReleaseNotesButton.textContent = "查看近期全部版本记录"
    }
    renderReleaseNotesEntries(entries, { showPerCardJump: entries.length > 1, omitCtaTarget: cta })
  }
}

function openReleaseNotesModal({ mode = "history", missedNotable = [], primaryCta = null } = {}) {
  state.releaseNotesModalState = {
    mode,
    missedNotable,
    primaryCta,
    showingAll: mode === "history",
  }
  syncReleaseNotesDialogChrome()
  prepareModalOpen()
  refs.releaseNotesModal?.classList.remove("hidden")
  refs.releaseNotesModal?.setAttribute("aria-hidden", "false")
  syncModalOpenState()
  window.setTimeout(() => refs.dismissReleaseNotesButton?.focus(), 0)
}

function closeReleaseNotesModal({ markSeen = true } = {}) {
  const wasOpen = refs.releaseNotesModal && !refs.releaseNotesModal.classList.contains("hidden")
  if (wasOpen && markSeen) {
    markReleaseVersionSeen(CURRENT_CLIENT_VERSION)
  }
  refs.releaseNotesModal?.classList.add("hidden")
  refs.releaseNotesModal?.setAttribute("aria-hidden", "true")
  syncModalOpenState()
}

function showNewVersionRefreshBanner(serverVersion) {
  const cleanVer = normalizeVersion(serverVersion)
  if (!cleanVer || state.isBusy || state.dismissedNewVersionBanner === cleanVer) {
    return
  }
  if (document.body.classList.contains("auth-gate")) {
    return
  }
  state.detectedNewServerVersion = cleanVer
  if (refs.newVersionBannerText) {
    refs.newVersionBannerText.textContent = `发现新版本 v${cleanVer} 已上线，空闲时刷新即可体验新功能。`
  }
  refs.newVersionBanner?.classList.remove("hidden")
}

function hideNewVersionRefreshBanner({ dismissCurrent = false } = {}) {
  if (dismissCurrent && state.detectedNewServerVersion) {
    state.dismissedNewVersionBanner = state.detectedNewServerVersion
  }
  refs.newVersionBanner?.classList.add("hidden")
}

async function probeServerVersionIfIdle({ force = false } = {}) {
  if (state.isBusy || document.body.classList.contains("auth-gate")) {
    return
  }
  const now = Date.now()
  if (!force && now - Number(state.lastVersionProbeAt || 0) < 45_000) {
    return
  }
  state.lastVersionProbeAt = now
  try {
    const resp = await fetch("api/ready", { cache: "no-store" })
    if (!resp.ok) {
      return
    }
    const payload = await resp.json()
    if (
      payload?.version &&
      detectNewerServerVersion({
        clientVersion: CURRENT_CLIENT_VERSION,
        serverVersion: payload.version,
      })
    ) {
      showNewVersionRefreshBanner(payload.version)
    }
  } catch {
    // Silent best-effort check
  }
}

function startNewVersionWatchdog() {
  if (state.newVersionWatchdogBound) {
    return
  }
  state.newVersionWatchdogBound = true
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      void probeServerVersionIfIdle()
    }
  })
  window.setInterval(() => {
    if (document.visibilityState === "visible") {
      void probeServerVersionIfIdle()
    }
  }, 10 * 60 * 1000)
}

function evaluateReleaseNotesOnReady() {
  if (refs.accountReleaseVersionBadge) {
    refs.accountReleaseVersionBadge.textContent = `v${CURRENT_CLIENT_VERSION}`
  }
  // If open browser tab is already older than deployed backend, suggest refresh instead
  if (
    detectNewerServerVersion({
      clientVersion: CURRENT_CLIENT_VERSION,
      serverVersion: state.serverConfig?.app_version || "",
    })
  ) {
    showNewVersionRefreshBanner(state.serverConfig.app_version)
    return
  }

  const userScopeId = state.currentUser?.id ?? "anonymous"
  if (state.releaseNotesCheckedUserScope === userScopeId) {
    return
  }
  state.releaseNotesCheckedUserScope = userScopeId

  const isFirstRunNewUser =
    state.history.length === 0 &&
    Number(state.userGeneratedImageCount || 0) === 0 &&
    !state.userPreferences?.updated_at

  const plan = resolveUnreadReleasePlan({
    currentVersion: CURRENT_CLIENT_VERSION,
    serverLastSeen: state.userPreferences?.last_seen_version || "",
    localLastSeen: loadJSON(lastSeenVersionStorageKey(), ""),
    isFirstRunNewUser,
  })

  if (plan.markSilentlyAs) {
    markReleaseVersionSeen(plan.markSilentlyAs)
    return
  }

  if (plan.shouldAutoOpen && !document.body.classList.contains("modal-open")) {
    openReleaseNotesModal({
      mode: "whats-new",
      missedNotable: plan.missedNotable,
      primaryCta: plan.primaryCta,
    })
  }
}

function openChangePasswordModal() {
  prepareModalOpen()
  refs.changePasswordModal?.classList.remove("hidden")
  refs.changePasswordModal?.setAttribute("aria-hidden", "false")
  syncModalOpenState()
  refs.changePasswordForm?.reset()
  if (refs.changePasswordStatus) {
    refs.changePasswordStatus.textContent = ""
    refs.changePasswordStatus.classList.remove("is-error")
  }
  window.setTimeout(() => refs.currentPasswordInput?.focus(), 0)
}

function closeChangePasswordModal() {
  refs.changePasswordModal?.classList.add("hidden")
  refs.changePasswordModal?.setAttribute("aria-hidden", "true")
  syncModalOpenState()
}

function renderProfileOrgAssignment(user) {
  const assignments = [
    [refs.profileCompanyInput, user.company || "", user.company || "未分配"],
    [refs.profileDepartmentInput, user.department || "", user.department || "未分配"],
  ]
  assignments.forEach(([select, value, label]) => {
    if (!select) {
      return
    }
    const option = document.createElement("option")
    option.value = value
    option.textContent = label
    select.replaceChildren(option)
    select.value = value
    select.disabled = true
    select.setAttribute("aria-readonly", "true")
  })
}

function fillProfileForm() {
  const user = state.currentUser || {}
  if (refs.profileUsernameInput) {
    refs.profileUsernameInput.value = user.username || ""
  }
  if (refs.profileDisplayNameInput) {
    refs.profileDisplayNameInput.value = user.display_name || ""
  }
  if (refs.profileWechatInput) {
    refs.profileWechatInput.value = user.wechat || ""
  }
  if (refs.profileEmailInput) {
    refs.profileEmailInput.value = user.email || ""
  }
  if (refs.profilePhoneCountryCodeInput) {
    refs.profilePhoneCountryCodeInput.value = user.phone_country_code || "+86"
  }
  if (refs.profilePhoneInput) {
    refs.profilePhoneInput.value = user.phone || ""
  }
  renderProfileOrgAssignment(user)
  if (refs.profileTeamInput) {
    refs.profileTeamInput.value = user.team || ""
  }
  if (refs.profileJobTitleInput) {
    refs.profileJobTitleInput.value = user.job_title || ""
  }
  if (refs.profileNoteInput) {
    refs.profileNoteInput.value = user.note || ""
  }
  if (refs.profileCurrentPasswordInput) {
    refs.profileCurrentPasswordInput.value = ""
  }
  renderAvatarElement(refs.profileAvatarPreview, user, "profile-avatar-image")
  updateProfileUsernamePasswordHint()
}

function updateProfileUsernamePasswordHint() {
  const currentUsername = state.currentUser?.username || ""
  const nextUsername = refs.profileUsernameInput?.value.trim() || ""
  const changed = Boolean(nextUsername && currentUsername && nextUsername !== currentUsername)
  refs.profileCurrentPasswordLabel?.classList.toggle("hidden", !changed)
  if (!changed && refs.profileCurrentPasswordInput) {
    refs.profileCurrentPasswordInput.value = ""
  }
}

function openProfileModal() {
  if (!state.currentUser) {
    return
  }
  prepareModalOpen()
  refs.profileModal?.classList.remove("hidden")
  refs.profileModal?.setAttribute("aria-hidden", "false")
  syncModalOpenState()
  fillProfileForm()
  if (refs.profileStatus) {
    refs.profileStatus.textContent = ""
    refs.profileStatus.classList.remove("is-error")
  }
  window.setTimeout(() => refs.profileDisplayNameInput?.focus(), 0)
}

function closeProfileModal() {
  refs.profileModal?.classList.add("hidden")
  refs.profileModal?.setAttribute("aria-hidden", "true")
  syncModalOpenState()
}

async function submitProfile(event) {
  event.preventDefault()
  const username = refs.profileUsernameInput?.value.trim() || ""
  const currentPassword = refs.profileCurrentPasswordInput?.value || ""
  if (!username) {
    refs.profileStatus.textContent = "请填写登录用户名。"
    refs.profileStatus.classList.add("is-error")
    return
  }
  if ((state.currentUser?.username || "") !== username && !currentPassword) {
    refs.profileStatus.textContent = "修改登录用户名需要填写当前密码。"
    refs.profileStatus.classList.add("is-error")
    return
  }
  if (refs.submitProfileButton) {
    refs.submitProfileButton.disabled = true
  }
  refs.profileStatus.textContent = "保存中"
  refs.profileStatus.classList.remove("is-error")
  try {
    const { response, data } = await fetchJSON("/api/me/profile", {
      method: "PUT",
      body: JSON.stringify({
        username,
        current_password: currentPassword,
        display_name: refs.profileDisplayNameInput?.value.trim() || "",
        wechat: refs.profileWechatInput?.value.trim() || "",
        email: refs.profileEmailInput?.value.trim() || "",
        phone_country_code: refs.profilePhoneCountryCodeInput?.value || "+86",
        phone: refs.profilePhoneInput?.value.trim() || "",
        company: state.currentUser?.company || "",
        department: state.currentUser?.department || "",
        team: refs.profileTeamInput?.value.trim() || "",
        job_title: refs.profileJobTitleInput?.value.trim() || "",
        note: refs.profileNoteInput?.value.trim() || "",
      }),
    })
    if (!response.ok) {
      refs.profileStatus.textContent = data.error || "资料保存失败"
      refs.profileStatus.classList.add("is-error")
      return
    }
    setCurrentUser(data.user || state.currentUser)
    fillProfileForm()
    refs.profileStatus.textContent = "资料已保存。"
    refs.profileStatus.classList.remove("is-error")
    setStatusMessage("个人资料已保存。")
  } catch {
    refs.profileStatus.textContent = "网络连接错误"
    refs.profileStatus.classList.add("is-error")
  } finally {
    if (refs.submitProfileButton) {
      refs.submitProfileButton.disabled = false
    }
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ""))
    reader.onerror = () => reject(reader.error || new Error("读取文件失败"))
    reader.readAsDataURL(file)
  })
}

async function uploadProfileAvatar() {
  const file = refs.profileAvatarInput?.files?.[0]
  if (!file) {
    return
  }
  if (file.size > 2 * 1024 * 1024) {
    refs.profileStatus.textContent = "头像文件不能超过 2 MB。"
    refs.profileStatus.classList.add("is-error")
    refs.profileAvatarInput.value = ""
    return
  }
  refs.profileStatus.textContent = "上传头像中"
  refs.profileStatus.classList.remove("is-error")
  try {
    const dataUrl = await readFileAsDataUrl(file)
    const { response, data } = await fetchJSON("/api/me/avatar", {
      method: "POST",
      body: JSON.stringify({
        image: {
          name: file.name,
          type: file.type,
          data_url: dataUrl,
        },
      }),
    })
    if (!response.ok) {
      refs.profileStatus.textContent = data.error || "头像上传失败"
      refs.profileStatus.classList.add("is-error")
      return
    }
    setCurrentUser(data.user || state.currentUser)
    renderAvatarElement(refs.profileAvatarPreview, state.currentUser, "profile-avatar-image")
    refs.profileStatus.textContent = "头像已更新。"
    refs.profileStatus.classList.remove("is-error")
  } catch {
    refs.profileStatus.textContent = "头像上传失败"
    refs.profileStatus.classList.add("is-error")
  } finally {
    refs.profileAvatarInput.value = ""
  }
}

function teamChatRoomParams(room = state.teamChatRoom) {
  const params = new URLSearchParams({ room_type: room.type || "team" })
  if (room.recipientUserId) {
    params.set("recipient_user_id", String(room.recipientUserId))
  }
  return params
}

function teamChatReadPayload(room = state.teamChatRoom, messageId = state.teamChatLastMessageId) {
  return {
    room_type: room.type || "team",
    recipient_user_id: room.recipientUserId || null,
    message_id: Number(messageId || 0),
  }
}

function teamChatSendPayload(content, room = state.teamChatRoom) {
  return {
    room_type: room.type || "team",
    recipient_user_id: room.recipientUserId || null,
    content,
  }
}

function teamChatDisplayName(member) {
  return member?.display_name || member?.username || "用户"
}

function teamChatAvatarLabel(member) {
  return teamChatDisplayName(member).slice(0, 1).toUpperCase() || "?"
}

function normalizeTeamChatGroup(group = {}) {
  const company = group.company || "6renyou"
  const department = group.department || "PD & OPS"
  return {
    company,
    department,
    roomKey: group.room_key || "",
    title: group.title || department || "部门群",
    subtitle: group.subtitle || `${company} · 部门群`,
    memberCount: Number(group.member_count || 0),
  }
}

function teamChatGroupDisplayTitle() {
  return state.teamChatGroup.title || state.teamChatGroup.department || "部门群"
}

function teamChatGroupDisplayMeta() {
  const count = Number(state.teamChatGroup.memberCount || state.teamChatHumanMembers.length || 0)
  const base = state.teamChatGroup.subtitle || `${state.teamChatGroup.company || "6renyou"} · 部门群`
  return count > 0 ? `${base} · ${count} 位成员` : base
}

function teamChatBotMember() {
  return state.teamChatBot || state.teamChatMembers.find((member) => member.type === "bot") || {
    id: "gpt-bot",
    type: "bot",
    username: "GPT-BOT",
    display_name: "GPT-BOT",
    avatar_url: "",
  }
}

function findTeamChatHumanMember(userId) {
  const targetId = Number(userId || 0)
  return state.teamChatHumanMembers.find((member) => Number(member.id || 0) === targetId) || null
}

function hydrateTeamChatRecentDmsFromMembers() {
  if (!state.teamChatRecentDms.length) {
    return
  }
  state.teamChatRecentDms = state.teamChatRecentDms.map((item) => findTeamChatHumanMember(item.id) || item)
}

function normalizeTeamChatRecentDm(member) {
  if (!member || member.type === "bot") {
    return null
  }
  const id = Number(member.id || 0)
  if (!id) {
    return null
  }
  return {
    id,
    type: "user",
    username: String(member.username || ""),
    display_name: String(member.display_name || ""),
    avatar_url: String(member.avatar_url || ""),
  }
}

function loadTeamChatRecentDms() {
  const rows = loadJSON(teamChatRecentDmStorageKey(), [])
  state.teamChatRecentDms = Array.isArray(rows)
    ? rows.map(normalizeTeamChatRecentDm).filter(Boolean).slice(0, TEAM_CHAT_MAX_RECENT_DMS)
    : []
}

function saveTeamChatRecentDms() {
  saveJSON(teamChatRecentDmStorageKey(), state.teamChatRecentDms.slice(0, TEAM_CHAT_MAX_RECENT_DMS))
}

function rememberTeamChatRecentDm(member, { persist = true } = {}) {
  const normalized = normalizeTeamChatRecentDm(member)
  if (!normalized) {
    return
  }
  state.teamChatRecentDms = [
    normalized,
    ...state.teamChatRecentDms.filter((item) => Number(item.id || 0) !== normalized.id),
  ].slice(0, TEAM_CHAT_MAX_RECENT_DMS)
  if (persist) {
    saveTeamChatRecentDms()
  }
}

function updateTeamChatUnreadBadge(total = state.teamChatUnreadTotal) {
  state.teamChatUnreadTotal = Number(total || 0)
  const hasUnread = state.teamChatUnreadTotal > 0
  refs.teamChatButton?.classList.toggle("has-unread", hasUnread)
  refs.teamChatUnreadBadge?.classList.toggle("hidden", !hasUnread)
  if (refs.teamChatUnreadBadge) {
    refs.teamChatUnreadBadge.textContent = String(Math.min(state.teamChatUnreadTotal, 99))
  }
}

function resetTeamChatState() {
  stopTeamChatPolling()
  state.teamChatMembers = []
  state.teamChatHumanMembers = []
  state.teamChatBot = null
  state.teamChatMessages = []
  state.teamChatRoom = {
    type: "team",
    recipientUserId: null,
    title: "部门群",
    meta: "部门群",
  }
  state.teamChatLastMessageId = 0
  state.teamChatMessageRequestSeq += 1
  renderTeamChatMessages()
  clearTeamChatQuote()
  state.teamChatOpenMenuId = null
  updateTeamChatUnreadBadge(0)
  refs.teamChatModal?.classList.add("hidden")
  refs.teamChatModal?.setAttribute("aria-hidden", "true")
  document.body.classList.remove("chat-open")
  syncModalOpenState()
}

function renderTeamChatMemberAvatar(container, member) {
  container.replaceChildren()
  if (member?.avatar_url) {
    const image = document.createElement("img")
    image.src = member.avatar_url
    image.alt = ""
    container.append(image)
    return
  }
  container.textContent = teamChatAvatarLabel(member)
}

function renderTeamChatMembers() {
  if (!refs.teamChatMembers) {
    return
  }
  if (refs.teamChatTeamRoomName) {
    refs.teamChatTeamRoomName.textContent = teamChatGroupDisplayTitle()
  }
  if (refs.teamChatTeamRoomMeta) {
    refs.teamChatTeamRoomMeta.textContent = teamChatGroupDisplayMeta()
  }
  refs.teamChatTeamRoomButton?.classList.toggle("active", state.teamChatRoom.type === "team")
  refs.teamChatMembers.replaceChildren()
  const bot = teamChatBotMember()
  const directMember = state.teamChatRoom.type === "dm" ? findTeamChatHumanMember(state.teamChatRoom.recipientUserId) : null
  const recentDms = [...state.teamChatRecentDms]
  if (directMember && !recentDms.some((member) => Number(member.id || 0) === Number(directMember.id || 0))) {
    recentDms.unshift(directMember)
  }
  const conversations = [bot, ...recentDms]
  conversations.forEach((member, index) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "team-chat-member"
    const isBot = member.type === "bot"
    if (!isBot && index > 0) {
      const hasRecentLabel = refs.teamChatMembers.querySelector(".team-chat-recent-dm-label")
      if (!hasRecentLabel) {
        const label = document.createElement("p")
        label.className = "team-chat-conversation-label team-chat-current-dm-label team-chat-recent-dm-label"
        label.textContent = "最近私聊"
        refs.teamChatMembers.append(label)
      }
    }
    const memberId = isBot ? "gpt-bot" : Number(member.id || 0)
    const active = isBot
      ? state.teamChatRoom.type === "bot"
      : state.teamChatRoom.type === "dm" && Number(state.teamChatRoom.recipientUserId) === memberId
    button.classList.toggle("active", active)
    button.classList.toggle("team-chat-current-dm", Boolean(!isBot && active))
    button.dataset.memberType = member.type || "user"
    button.dataset.memberId = String(memberId)
    const avatar = document.createElement("span")
    avatar.className = isBot ? "team-chat-avatar bot" : "team-chat-avatar"
    renderTeamChatMemberAvatar(avatar, member)
    const copy = document.createElement("span")
    const name = document.createElement("strong")
    name.textContent = teamChatDisplayName(member)
    const subtitle = document.createElement("small")
    subtitle.textContent = isBot ? "AI Chat" : `私聊 @${member.username || ""}`
    copy.append(name, subtitle)
    button.append(avatar, copy)
    button.addEventListener("click", () => {
      if (isBot) {
        void switchTeamChatRoom({ type: "bot", recipientUserId: null, title: "GPT-BOT", meta: "AI 创意与图片质量助手。" })
        return
      }
      void switchTeamChatDirectMember(member)
    })
    refs.teamChatMembers.append(button)
  })
}

function renderTeamChatGroupMembers() {
  if (!refs.teamChatGroupMembers) {
    return
  }
  const members = state.teamChatHumanMembers
  refs.teamChatGroupMembers.replaceChildren()
  if (refs.teamChatGroupMemberCount) {
    refs.teamChatGroupMemberCount.textContent = members.length ? `${members.length} 位` : "暂无成员"
  }
  if (!members.length) {
    const empty = document.createElement("p")
    empty.className = "team-chat-empty"
    empty.textContent = "当前部门暂时没有其他成员。"
    refs.teamChatGroupMembers.append(empty)
    return
  }
  members.forEach((member) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "team-chat-group-member"
    const avatar = document.createElement("span")
    avatar.className = "team-chat-avatar"
    renderTeamChatMemberAvatar(avatar, member)
    const copy = document.createElement("span")
    const name = document.createElement("strong")
    name.textContent = teamChatDisplayName(member)
    const subtitle = document.createElement("small")
    subtitle.textContent = `@${member.username || ""}`
    copy.append(name, subtitle)
    button.append(avatar, copy)
    button.addEventListener("click", () => {
      void switchTeamChatDirectMember(member)
    })
    refs.teamChatGroupMembers.append(button)
  })
}

function renderTeamChatAnnouncement(announcement) {
  if (!refs.teamChatAnnouncement) {
    return
  }
  const content = announcement?.content || ""
  refs.teamChatAnnouncement.classList.toggle("hidden", !content)
  refs.teamChatAnnouncement.textContent = content ? `公告：${content}` : ""
}

function renderTeamChatGroupContextDisclosure() {
  const expanded = state.teamChatRoom.type === "team" && state.teamChatGroupContextExpanded
  refs.teamChatGroupContext?.classList.toggle("is-collapsed", !expanded)
  refs.teamChatGroupContextToggle?.setAttribute("aria-expanded", String(expanded))
  refs.teamChatGroupContextBody?.classList.toggle("hidden", !expanded)
}

function renderTeamChatGroupStats(stats) {
  if (!refs.teamChatGroupStats) {
    return
  }
  if (!stats) {
    refs.teamChatGroupStats.innerHTML = '<p>统计暂时不可用。</p>'
    return
  }
  refs.teamChatGroupStats.innerHTML = `
    <h4>部门群统计</h4>
    <p>${Number(stats.users?.member_count || 0)} 位成员 · ${Number(stats.usage?.generated_image_count || 0)} 张图 · ${Number(stats.assets?.asset_count || 0)} 个优秀资产</p>
    <p>满意 ${Number(stats.feedback?.totals?.good || 0)} · 一般 ${Number(stats.feedback?.totals?.ok || 0)} · 不好 ${Number(stats.feedback?.totals?.bad || 0)}</p>
  `
}

function renderTeamChatGroupSummary(summary) {
  if (!refs.teamChatGroupSummary) {
    return
  }
  const text = summary?.text || "暂无周报。"
  refs.teamChatGroupSummary.innerHTML = `
    <h4>部门群周报</h4>
    <p>${escapeHTML(text)}</p>
  `
}

function renderTeamChatGroupAssets(assets) {
  if (!refs.teamChatGroupAssets) {
    return
  }
  const rows = Array.isArray(assets) ? assets.slice(0, 4) : []
  if (!rows.length) {
    refs.teamChatGroupAssets.innerHTML = '<h4>优秀资产</h4><p>满意作品会自动沉淀到这里，仅作可选参考，不会强制融入新提示词。</p>'
    return
  }
  refs.teamChatGroupAssets.innerHTML = `
    <h4>优秀资产</h4>
    <div class="team-chat-asset-list">
      ${rows.map((asset, index) => `
        <article class="team-chat-asset-card" data-asset-index="${index}">
          ${asset.saved_image_url ? `<img src="${escapeHTML(asset.saved_image_url)}" alt="">` : ""}
          <div>
            <strong>${escapeHTML(asset.title || "满意作品")}</strong>
            <p>${escapeHTML(asset.prompt || "未记录提示词")}</p>
            <span>${escapeHTML(asset.username || "")}</span>
            <button class="text-button team-chat-use-asset-button" type="button" data-asset-index="${index}">作为参考</button>
          </div>
        </article>
      `).join("")}
    </div>
  `
  refs.teamChatGroupAssets.querySelectorAll(".team-chat-use-asset-button").forEach((button) => {
    button.addEventListener("click", () => {
      const asset = rows[Number(button.dataset.assetIndex || 0)]
      useGroupAssetAsReference(asset)
    })
  })
}

function useGroupAssetAsReference(asset) {
  if (!asset) {
    return
  }
  setMode("generate", { autoLoadLatest: false })
  setGenerateIntent("fresh")
  if (asset.prompt && !refs.generatePromptInput.value.trim()) {
    detachProGlobalTemplate({ keepPrompt: false })
    refs.generatePromptInput.value = asset.prompt
    updateWishfulPromptGuardUI()
  }
  if (asset.saved_image_url) {
    invalidateLatestFileReadChannels(
      FILE_READ_CHANNELS.styleReference,
      FILE_READ_CHANNELS.materialReference,
      FILE_READ_CHANNELS.generateReference,
    )
    const description = `部门群优秀资产 · 仅作可选参考 · ${asset.title || "满意作品"}`
    state.generateReferenceImage = null
    state.materialReferenceImage = null
    state.styleReferenceImage = {
      // dataUrl must stay empty: ensureAssetDataUrl returns it verbatim when
      // truthy, and a "/files/..." URL here would be sent as base64 payload
      // and rejected by the backend. savedUrl drives the fetch-and-convert.
      dataUrl: "",
      file: null,
      name: asset.title || "group-asset.png",
      type: "image/png",
      size: 0,
      description,
      savedUrl: asset.saved_image_url,
      savedPath: asset.saved_image_path || "",
      origin: "group-asset",
    }
    updateGenerateReferenceUI()
  }
  updatePromptCounters()
  scheduleWorkspacePersist()
  setStatusMessage("已把部门群优秀资产作为可选参考。")
  closeTeamChatModal()
  refs.generatePromptInput.focus()
}

async function refreshTeamChatGroupContext() {
  refs.teamChatGroupContext?.classList.toggle("hidden", state.teamChatRoom.type !== "team")
  if (!state.currentUser || !refs.teamChatGroupContext || state.teamChatRoom.type !== "team") {
    renderTeamChatAnnouncement(null)
    renderTeamChatGroupMembers()
    return
  }
  renderTeamChatGroupMembers()
  try {
    const [announcementResponse, statsResponse, summaryResponse, assetsResponse] = await Promise.all([
      fetchJSON("/api/team-chat/group-announcement", { cache: "no-store" }),
      fetchJSON("/api/team-chat/group-stats", { cache: "no-store" }),
      fetchJSON("/api/team-chat/group-summary?days=7", { cache: "no-store" }),
      fetchJSON("/api/team-chat/group-assets", { cache: "no-store" }),
    ])
    renderTeamChatAnnouncement(
      announcementResponse.response.ok ? announcementResponse.data.announcement : null
    )
    renderTeamChatGroupStats(statsResponse.response.ok ? statsResponse.data.stats : null)
    renderTeamChatGroupSummary(summaryResponse.response.ok ? summaryResponse.data.summary : null)
    renderTeamChatGroupAssets(assetsResponse.response.ok ? assetsResponse.data.assets : [])
  } catch {
    renderTeamChatAnnouncement(null)
    renderTeamChatGroupStats(null)
    renderTeamChatGroupSummary(null)
    renderTeamChatGroupAssets([])
  }
}

function updateTeamChatLastMessageId() {
  state.teamChatLastMessageId = state.teamChatMessages.reduce((latest, message) => {
    return Math.max(latest, Number(message.id || 0))
  }, 0)
}

function teamChatMessageRenderSignature(message = {}) {
  const messageId = Number(message.id || 0)
  const identity = messageId > 0 ? `id:${messageId}` : `client:${message.client_id || ""}`
  return JSON.stringify([
    identity,
    message.room_key || "",
    Number(message.sender_user_id || 0),
    message.sender_type || "",
    message.sender_name || "",
    message.content || "",
    message.created_at || "",
    Boolean(message.pending),
  ])
}

function mergeTeamChatMessages(incomingMessages = [], { replace = false } = {}) {
  const source = replace ? [] : state.teamChatMessages
  const byId = new Map()
  const byClientId = new Map()
  source.forEach((message) => {
    const messageId = Number(message.id || 0)
    if (messageId > 0) {
      byId.set(messageId, message)
    } else if (message.client_id) {
      byClientId.set(message.client_id, message)
    }
  })
  incomingMessages.forEach((message) => {
    const messageId = Number(message.id || 0)
    if (messageId > 0) {
      if (message.client_id) {
        byClientId.delete(message.client_id)
      }
      byId.set(messageId, message)
    } else if (message.client_id) {
      byClientId.set(message.client_id, message)
    }
  })
  const nextMessages = [...Array.from(byId.values()), ...Array.from(byClientId.values())].sort((left, right) => {
    const leftId = Number(left.id || 0)
    const rightId = Number(right.id || 0)
    if (leftId > 0 && rightId > 0) {
      return leftId - rightId
    }
    return String(left.created_at || "").localeCompare(String(right.created_at || ""))
  })
  const changed = nextMessages.length !== state.teamChatMessages.length
    || nextMessages.some((message, index) => (
      teamChatMessageRenderSignature(message)
      !== teamChatMessageRenderSignature(state.teamChatMessages[index])
    ))
  if (!changed) {
    return false
  }
  state.teamChatMessages = nextMessages
  updateTeamChatLastMessageId()
  return true
}

function isOwnTeamChatMessage(message) {
  return Number(message?.sender_user_id || 0) === Number(state.currentUser?.id || 0)
}

function parseTeamChatQuotedContent(content = "") {
  const text = String(content || "")
  const match = text.match(/^引用 ([^：:\n]{1,80})[：:](.*?)(?:\n{2,}([\s\S]*))$/)
  if (!match) {
    return { quoteAuthor: "", quoteText: "", body: text }
  }
  return {
    quoteAuthor: match[1].trim(),
    quoteText: match[2].trim(),
    body: (match[3] || "").trim(),
  }
}

function renderTeamChatBubbleContent(container, message) {
  container.replaceChildren()
  const parsed = parseTeamChatQuotedContent(message.content || "")
  if (parsed.quoteAuthor || parsed.quoteText) {
    const quote = document.createElement("blockquote")
    quote.className = "team-chat-message-quote"
    const author = document.createElement("strong")
    author.textContent = parsed.quoteAuthor ? `引用 ${parsed.quoteAuthor}` : "引用消息"
    const text = document.createElement("span")
    text.textContent = parsed.quoteText || "原消息"
    quote.append(author, text)
    container.append(quote)
  }
  const bodyText = document.createElement("span")
  bodyText.className = "team-chat-message-text"
  bodyText.textContent = parsed.body || message.content || ""
  container.append(bodyText)
}

function renderTeamChatMessages({ scrollToBottom = true } = {}) {
  if (!refs.teamChatMessages) {
    return
  }
  refs.teamChatMessages.replaceChildren()
  if (!state.teamChatMessages.length) {
    const empty = document.createElement("p")
    empty.className = "team-chat-empty"
    empty.textContent = "还没有消息。"
    refs.teamChatMessages.append(empty)
    return
  }
  state.teamChatMessages.forEach((message) => {
    const item = document.createElement("article")
    item.className = "team-chat-message"
    item.classList.toggle("mine", Number(message.sender_user_id || 0) === Number(state.currentUser?.id || 0))
    item.classList.toggle("bot", message.sender_type === "bot")
    item.classList.toggle("pending", Boolean(message.pending))
    const meta = document.createElement("div")
    meta.className = "team-chat-message-meta"
    const sender = document.createElement("strong")
    sender.textContent = message.sender_name || (message.sender_type === "bot" ? "GPT-BOT" : "用户")
    const time = document.createElement("span")
    time.textContent = formatTeamChatTime(message.created_at)
    meta.append(sender, time)
    const body = document.createElement("div")
    body.className = "team-chat-message-body"
    const bubble = document.createElement("div")
    bubble.className = "team-chat-message-bubble"
    renderTeamChatBubbleContent(bubble, message)
    const actions = document.createElement("div")
    actions.className = "team-chat-message-actions"
    const moreButton = document.createElement("button")
    moreButton.className = "team-chat-message-more"
    moreButton.type = "button"
    moreButton.setAttribute("aria-haspopup", "menu")
    moreButton.setAttribute("aria-expanded", String(String(state.teamChatOpenMenuId) === String(message.id)))
    moreButton.setAttribute("aria-label", "更多操作")
    moreButton.textContent = "⋯"
    moreButton.addEventListener("click", (event) => {
      event.stopPropagation()
      openTeamChatMessageMenu(message.id)
    })
    actions.append(moreButton)
    if (String(state.teamChatOpenMenuId) === String(message.id)) {
      actions.append(createTeamChatMessageMenu(message))
    }
    body.append(bubble, actions)
    item.append(meta, body)
    refs.teamChatMessages.append(item)
  })
  if (scrollToBottom) {
    refs.teamChatMessages.scrollTop = refs.teamChatMessages.scrollHeight
  }
}

function createOptimisticTeamChatMessage(content) {
  const displayName = state.currentUser?.display_name || state.currentUser?.username || "我"
  state.teamChatLocalMessageSeq += 1
  return {
    id: -state.teamChatLocalMessageSeq,
    client_id: `local-${Date.now()}-${state.teamChatLocalMessageSeq}`,
    room_key: currentTeamChatRoomKey(),
    room_type: state.teamChatRoom.type,
    sender_user_id: state.currentUser?.id || 0,
    sender_type: "user",
    sender_name: displayName,
    content,
    mentions: [],
    created_at: new Date().toISOString(),
    pending: true,
  }
}

function replaceOptimisticTeamChatMessage(clientId, serverMessages = []) {
  if (!clientId) {
    mergeTeamChatMessages(serverMessages)
    return
  }
  const withoutPending = state.teamChatMessages.filter((message) => message.client_id !== clientId)
  state.teamChatMessages = withoutPending
  mergeTeamChatMessages(serverMessages.map((message) => ({ ...message, client_id: clientId })))
}

function currentTeamChatRoomKey() {
  if (state.teamChatRoom.type === "team") {
    return state.teamChatGroup.roomKey || ""
  }
  if (state.teamChatRoom.type === "bot") {
    return `bot:${state.currentUser?.id || 0}`
  }
  const currentUserId = Number(state.currentUser?.id || 0)
  const recipientId = Number(state.teamChatRoom.recipientUserId || 0)
  const [low, high] = [currentUserId, recipientId].sort((left, right) => left - right)
  return low && high ? `dm:${low}:${high}` : ""
}

function scheduleTeamChatFastPolling() {
  state.teamChatFastPollRemaining = TEAM_CHAT_FAST_POLL_LIMIT
}

function getTeamChatMessageById(messageId) {
  return state.teamChatMessages.find((message) => String(message.id) === String(messageId)) || null
}

function createTeamChatMessageMenu(message) {
  const menu = document.createElement("div")
  menu.className = "team-chat-message-menu"
  menu.setAttribute("role", "menu")
  const actions = [
    ["copy", "复制", () => copyTeamChatMessage(message)],
    ["quote", "引用", () => quoteTeamChatMessage(message)],
  ]
  if (isOwnTeamChatMessage(message)) {
    actions.push(["recall", "撤回", jokeRecallTeamChatMessage])
  }
  actions.forEach(([action, label, handler]) => {
    const button = document.createElement("button")
    button.type = "button"
    button.setAttribute("role", "menuitem")
    button.dataset.action = action
    button.textContent = label
    button.addEventListener("click", (event) => {
      event.stopPropagation()
      closeTeamChatMessageMenu()
      handler()
    })
    menu.append(button)
  })
  return menu
}

function openTeamChatMessageMenu(messageId) {
  if (!getTeamChatMessageById(messageId)) {
    return
  }
  state.teamChatOpenMenuId = String(state.teamChatOpenMenuId) === String(messageId) ? null : messageId
  renderTeamChatMessages({ scrollToBottom: false })
  if (state.teamChatOpenMenuId && refs.teamChatMessages) {
    const openMenu = refs.teamChatMessages.querySelector(".team-chat-message-menu")
    if (openMenu) {
      const containerRect = refs.teamChatMessages.getBoundingClientRect()
      const menuRect = openMenu.getBoundingClientRect()
      openMenu.classList.toggle("align-up", menuRect.bottom > containerRect.bottom - 6)
    }
  }
}

function closeTeamChatMessageMenu() {
  if (!state.teamChatOpenMenuId) {
    return
  }
  state.teamChatOpenMenuId = null
  renderTeamChatMessages({ scrollToBottom: false })
}

async function copyTeamChatMessage(message) {
  const content = message?.content || ""
  if (!content) {
    setStatusMessage("这条消息没有可复制的内容。")
    return
  }
  try {
    await navigator.clipboard.writeText(content)
    setStatusMessage("消息已复制。")
  } catch {
    setTeamChatStatus("浏览器不允许复制到剪贴板。", true)
  }
}

function summarizeTeamChatQuote(message) {
  const text = String(message?.content || "").replace(/\s+/g, " ").trim()
  return text.length > 80 ? `${text.slice(0, 80)}...` : text
}

function quoteTeamChatMessage(message) {
  if (!message) {
    return
  }
  state.teamChatQuotedMessage = {
    id: message.id,
    senderName: message.sender_name || (message.sender_type === "bot" ? "GPT-BOT" : "用户"),
    content: summarizeTeamChatQuote(message),
  }
  renderTeamChatQuotePreview()
  setStatusMessage("已引用这条消息。")
  refs.teamChatMessageInput?.focus()
}

function clearTeamChatQuote() {
  state.teamChatQuotedMessage = null
  renderTeamChatQuotePreview()
}

function renderTeamChatQuotePreview() {
  const quoted = state.teamChatQuotedMessage
  refs.teamChatQuotePreview?.classList.toggle("hidden", !quoted)
  if (refs.teamChatQuoteAuthor) {
    refs.teamChatQuoteAuthor.textContent = quoted ? `引用 ${quoted.senderName}` : ""
  }
  if (refs.teamChatQuoteText) {
    refs.teamChatQuoteText.textContent = quoted?.content || ""
  }
}

function formatTeamChatOutgoingContent(content) {
  const quoted = state.teamChatQuotedMessage
  if (!quoted) {
    return content
  }
  return `引用 ${quoted.senderName}：${quoted.content}\n\n${content}`.slice(0, TEAM_CHAT_MAX_MESSAGE_LENGTH)
}

function jokeRecallTeamChatMessage() {
  setTeamChatStatus("逗你的，撤回不了。")
}

function formatTeamChatTime(value) {
  if (!value) {
    return ""
  }
  // Server timestamps are UTC, written either as an ISO offset form
  // ("2026-06-14T10:00:00+00:00") or a legacy naive form ("2026-06-14 10:00:00").
  // Only append "Z" when there is no timezone designator yet — appending it to the
  // offset form produces "...+00:00Z", an Invalid Date (which blanked every timestamp).
  let normalized = String(value).trim().replace(" ", "T")
  if (!/[zZ]$/.test(normalized) && !/[+-]\d\d:?\d\d$/.test(normalized)) {
    normalized = `${normalized}Z`
  }
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) {
    return ""
  }
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function teamChatInputPlaceholder() {
  if (state.teamChatRoom.type === "bot") {
    return "向 GPT-BOT 提问，例如：这张海报怎么优化？"
  }
  if (state.teamChatRoom.type === "dm") {
    return `发给 ${state.teamChatRoom.title || "对方"}`
  }
  return "输入群消息，可以 @GPT-BOT"
}

function updateTeamChatRoomHeader() {
  const fallbackTitle = state.teamChatRoom.type === "team" ? teamChatGroupDisplayTitle() : "部门群"
  const fallbackMeta = state.teamChatRoom.type === "team" ? teamChatGroupDisplayMeta() : state.teamChatGroup.subtitle
  if (refs.teamChatRoomTitle) {
    refs.teamChatRoomTitle.textContent = state.teamChatRoom.title || fallbackTitle
  }
  if (refs.teamChatRoomMeta) {
    refs.teamChatRoomMeta.textContent = state.teamChatRoom.meta || fallbackMeta || "部门群"
  }
  if (refs.teamChatMessageInput) {
    refs.teamChatMessageInput.placeholder = teamChatInputPlaceholder()
  }
  renderTeamChatMembers()
  renderTeamChatGroupMembers()
  refs.teamChatGroupMemberPanel?.classList.toggle("hidden", state.teamChatRoom.type !== "team")
  refs.teamChatMain?.classList.toggle("without-member-panel", state.teamChatRoom.type !== "team")
  renderTeamChatGroupContextDisclosure()
}

function setTeamChatStatus(message = "", isError = false) {
  if (!refs.teamChatStatus) {
    return
  }
  refs.teamChatStatus.textContent = message
  refs.teamChatStatus.classList.toggle("is-error", Boolean(isError))
}

function setTeamChatSending(isSending) {
  state.teamChatSending = Boolean(isSending)
  if (refs.sendTeamChatButton) {
    refs.sendTeamChatButton.disabled = isSending
    refs.sendTeamChatButton.textContent = isSending ? "发送中" : "发送"
  }
}

function restoreTeamChatDraft(draftContent, draftQuote) {
  if (refs.teamChatMessageInput && !refs.teamChatMessageInput.value.trim()) {
    refs.teamChatMessageInput.value = draftContent
  }
  if (!state.teamChatQuotedMessage && draftQuote) {
    state.teamChatQuotedMessage = draftQuote
    renderTeamChatQuotePreview()
  }
}

async function refreshTeamChatMembers() {
  if (!state.currentUser || !refs.teamChatMembers) {
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/team-chat/members", { cache: "no-store" })
    if (!response.ok) {
      setTeamChatStatus(data.error || "成员列表读取失败", true)
      return
    }
    state.teamChatGroup = normalizeTeamChatGroup(data.group || state.teamChatGroup)
    const allMembers = Array.isArray(data.members) ? data.members : []
    state.teamChatBot = data.bot || allMembers.find((member) => member.type === "bot") || null
    state.teamChatHumanMembers = Array.isArray(data.human_members)
      ? data.human_members
      : allMembers.filter((member) => member.type !== "bot")
    state.teamChatMembers = allMembers.length ? allMembers : [state.teamChatBot, ...state.teamChatHumanMembers].filter(Boolean)
    state.teamChatGroup = {
      ...state.teamChatGroup,
      memberCount: Number(data.group?.member_count || state.teamChatHumanMembers.length || 0),
    }
    hydrateTeamChatRecentDmsFromMembers()
    saveTeamChatRecentDms()
    if (state.teamChatRoom.type === "team") {
      state.teamChatRoom = {
        ...state.teamChatRoom,
        title: teamChatGroupDisplayTitle(),
        meta: teamChatGroupDisplayMeta(),
      }
    }
    renderTeamChatMembers()
    renderTeamChatGroupMembers()
  } catch {
    setTeamChatStatus("成员列表暂时不可用", true)
  }
}

async function refreshTeamChatMessages({ append = false } = {}) {
  // 返回是否成功：调用方只有在成功时才清空状态栏，否则这里刚写入的
  // 错误提示会被 0ms 后的 setTeamChatStatus("") 抹掉，失败看起来像空房间。
  if (!state.currentUser || !refs.teamChatMessages) {
    return false
  }
  const requestedRoomKey = currentTeamChatRoomKey()
  const requestSeq = Number(state.teamChatMessageRequestSeq || 0) + 1
  state.teamChatMessageRequestSeq = requestSeq
  const requestIsCurrent = () => (
    requestSeq === state.teamChatMessageRequestSeq
    && requestedRoomKey === currentTeamChatRoomKey()
  )
  const params = teamChatRoomParams()
  if (append && state.teamChatLastMessageId) {
    params.set("after_id", String(state.teamChatLastMessageId))
  }
  try {
    const { response, data } = await fetchJSON(`/api/team-chat/messages?${params.toString()}`, { cache: "no-store" })
    if (!requestIsCurrent()) {
      return false
    }
    if (!response.ok) {
      setTeamChatStatus(data.error || "消息读取失败", true)
      return false
    }
    const messages = Array.isArray(data.messages)
      ? data.messages.filter((message) => !message.room_key || message.room_key === requestedRoomKey)
      : []
    const messagesChanged = mergeTeamChatMessages(messages, { replace: !append })
    if (messagesChanged) {
      renderTeamChatMessages({ scrollToBottom: messages.length > 0 || !append })
    }
    if (!refs.teamChatModal?.classList.contains("hidden")) {
      await markCurrentTeamChatRead()
    }
    return requestIsCurrent()
  } catch {
    if (requestIsCurrent()) {
      setTeamChatStatus("消息读取失败", true)
    }
    return false
  }
}

async function markCurrentTeamChatRead() {
  if (!state.currentUser || !state.teamChatLastMessageId) {
    return
  }
  try {
    await fetchJSON("/api/team-chat/read", {
      method: "POST",
      body: JSON.stringify(teamChatReadPayload()),
    })
    await refreshTeamChatUnread()
  } catch {
    // Best effort only; unread can recover on next poll.
  }
}

async function refreshTeamChatUnread() {
  if (!state.currentUser || !refs.teamChatButton) {
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/team-chat/unread", { cache: "no-store" })
    if (response.ok) {
      updateTeamChatUnreadBadge(data.unread?.total || 0)
    }
  } catch {
    // Keep the previous badge state.
  }
}

function startTeamChatPolling() {
  stopTeamChatPolling()
  state.teamChatUnreadTimer = window.setInterval(refreshTeamChatUnread, 15000)
  let regularPollTicks = 0
  state.teamChatPollTimer = window.setInterval(() => {
    if (!refs.teamChatModal?.classList.contains("hidden")) {
      if (state.teamChatFastPollRemaining > 0) {
        state.teamChatFastPollRemaining -= 1
        void refreshTeamChatMessages({ append: true })
        return
      }
      regularPollTicks += 1
      if (regularPollTicks >= 5) {
        regularPollTicks = 0
        void refreshTeamChatMessages({ append: true })
      }
    }
  }, 1500)
}

function stopTeamChatPolling() {
  if (state.teamChatUnreadTimer) {
    window.clearInterval(state.teamChatUnreadTimer)
    state.teamChatUnreadTimer = null
  }
  if (state.teamChatPollTimer) {
    window.clearInterval(state.teamChatPollTimer)
    state.teamChatPollTimer = null
  }
}

async function switchTeamChatRoom(nextRoom) {
  state.teamChatMessageRequestSeq += 1
  state.teamChatRoom = {
    type: nextRoom.type || "team",
    recipientUserId: nextRoom.recipientUserId || null,
    title: nextRoom.title || (nextRoom.type === "team" ? teamChatGroupDisplayTitle() : "部门群"),
    meta: nextRoom.meta || (nextRoom.type === "team" ? teamChatGroupDisplayMeta() : state.teamChatGroup.subtitle) || "部门群",
  }
  state.teamChatMessages = []
  state.teamChatLastMessageId = 0
  clearTeamChatQuote()
  state.teamChatOpenMenuId = null
  updateTeamChatRoomHeader()
  renderTeamChatMessages()
  await refreshTeamChatGroupContext()
  setTeamChatStatus("读取消息中")
  if (await refreshTeamChatMessages()) {
    setTeamChatStatus("")
  }
  refs.teamChatMessageInput?.focus()
}

function switchTeamChatDirectMember(member) {
  if (!member || member.type === "bot") {
    return switchTeamChatRoom({ type: "bot", recipientUserId: null, title: "GPT-BOT", meta: "AI 创意与图片质量助手。" })
  }
  rememberTeamChatRecentDm(member)
  renderTeamChatMembers()
  return switchTeamChatRoom({
    type: "dm",
    recipientUserId: Number(member.id || 0),
    title: teamChatDisplayName(member),
    meta: `私聊 @${member.username || teamChatDisplayName(member)}`,
  })
}

async function openTeamChatModal() {
  if (!state.currentUser) {
    return
  }
  prepareModalOpen()
  refs.teamChatModal?.classList.remove("hidden")
  refs.teamChatModal?.setAttribute("aria-hidden", "false")
  document.body.classList.add("chat-open")
  syncModalOpenState()
  setTeamChatStatus("读取中")
  await refreshTeamChatMembers()
  updateTeamChatRoomHeader()
  await refreshTeamChatGroupContext()
  if (await refreshTeamChatMessages()) {
    setTeamChatStatus("")
  }
  refs.teamChatMessageInput?.focus()
}

function closeTeamChatModal() {
  clearTeamChatQuote()
  state.teamChatOpenMenuId = null
  refs.teamChatModal?.classList.add("hidden")
  refs.teamChatModal?.setAttribute("aria-hidden", "true")
  document.body.classList.remove("chat-open")
  syncModalOpenState()
  void refreshTeamChatUnread()
}

async function submitTeamChatMessage(event) {
  event.preventDefault()
  if (state.teamChatSending) {
    return
  }
  const content = refs.teamChatMessageInput?.value.trim() || ""
  if (!content) {
    setTeamChatStatus("请输入消息", true)
    return
  }
  const outgoingContent = formatTeamChatOutgoingContent(content)
  const outgoingRoom = { ...state.teamChatRoom }
  const outgoingRoomKey = currentTeamChatRoomKey()
  const outgoingRoomIsCurrent = () => outgoingRoomKey === currentTeamChatRoomKey()
  const draftContent = refs.teamChatMessageInput?.value || ""
  const draftQuote = state.teamChatQuotedMessage
  if (refs.teamChatMessageInput) {
    refs.teamChatMessageInput.value = ""
  }
  clearTeamChatQuote()
  const optimistic = createOptimisticTeamChatMessage(outgoingContent)
  mergeTeamChatMessages([optimistic])
  renderTeamChatMessages()
  setTeamChatSending(true)
  setTeamChatStatus("发送中")
  try {
    const { response, data } = await fetchJSON("/api/team-chat/messages", {
      method: "POST",
      body: JSON.stringify(teamChatSendPayload(outgoingContent, outgoingRoom)),
    })
    if (!response.ok) {
      if (!outgoingRoomIsCurrent()) {
        return
      }
      state.teamChatMessages = state.teamChatMessages.filter((message) => message.client_id !== optimistic.client_id)
      renderTeamChatMessages()
      restoreTeamChatDraft(draftContent, draftQuote)
      setTeamChatStatus(data.error || "发送失败", true)
      return
    }
    if (!outgoingRoomIsCurrent()) {
      return
    }
    const messages = Array.isArray(data.messages)
      ? data.messages.filter((message) => !message.room_key || message.room_key === outgoingRoomKey)
      : []
    replaceOptimisticTeamChatMessage(optimistic.client_id, messages)
    renderTeamChatMessages()
    await markCurrentTeamChatRead()
    if (!outgoingRoomIsCurrent()) {
      return
    }
    if (data.bot_reply_pending) {
      scheduleTeamChatFastPolling()
      void refreshTeamChatMessages({ append: true })
      setTeamChatStatus("已发送，GPT-BOT 正在思考")
    } else {
      setTeamChatStatus("已发送")
    }
  } catch {
    if (!outgoingRoomIsCurrent()) {
      return
    }
    state.teamChatMessages = state.teamChatMessages.filter((message) => message.client_id !== optimistic.client_id)
    renderTeamChatMessages()
    restoreTeamChatDraft(draftContent, draftQuote)
    setTeamChatStatus("网络连接错误", true)
  } finally {
    setTeamChatSending(false)
    refs.teamChatMessageInput?.focus()
  }
}

async function submitChangePassword(event) {
  event.preventDefault()
  const currentPassword = refs.currentPasswordInput?.value || ""
  const newPassword = refs.newPasswordInput?.value || ""
  if (!currentPassword || !newPassword) {
    if (refs.changePasswordStatus) {
      refs.changePasswordStatus.textContent = "请填写当前密码和新密码。"
      refs.changePasswordStatus.classList.add("is-error")
    }
    return
  }
  if (refs.submitChangePasswordButton) {
    refs.submitChangePasswordButton.disabled = true
  }
  if (refs.changePasswordStatus) {
    refs.changePasswordStatus.textContent = "保存中"
    refs.changePasswordStatus.classList.remove("is-error")
  }
  try {
    const { response, data } = await fetchJSON("/api/me/password", {
      method: "PUT",
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    })
    if (!response.ok) {
      refs.changePasswordStatus.textContent = data.error || "密码修改失败"
      refs.changePasswordStatus.classList.add("is-error")
      return
    }
    setCurrentUser(data.user || state.currentUser)
    refs.changePasswordForm?.reset()
    refs.changePasswordStatus.textContent = "密码已更新，其它登录会话已失效。"
    refs.changePasswordStatus.classList.remove("is-error")
    setStatusMessage("密码已更新。")
  } catch {
    refs.changePasswordStatus.textContent = "网络连接错误"
    refs.changePasswordStatus.classList.add("is-error")
  } finally {
    if (refs.submitChangePasswordButton) {
      refs.submitChangePasswordButton.disabled = false
    }
  }
}

async function submitBugReport(event) {
  event.preventDefault()
  const title = refs.bugReportTitleInput?.value.trim() || ""
  const description = refs.bugReportDescriptionInput?.value.trim() || ""
  const contact = refs.bugReportContactInput?.value.trim() || ""
  if (!description) {
    if (refs.bugReportStatus) {
      refs.bugReportStatus.textContent = "请填写问题描述。"
    }
    return
  }
  if (refs.submitBugReportButton) {
    refs.submitBugReportButton.disabled = true
  }
  if (refs.bugReportStatus) {
    refs.bugReportStatus.textContent = "提交中"
  }
  try {
    const { response, data } = await fetchJSON("/api/bug-reports", {
      method: "POST",
      body: JSON.stringify({
        title,
        description,
        contact,
        page_url: window.location.href,
      }),
    })
    if (!response.ok) {
      refs.bugReportStatus.textContent = data.error || "提交失败"
      return
    }
    const notified = data.notification?.sent
    refs.bugReportStatus.textContent = notified ? "已提交，并已发送通知。" : "已提交，管理员可在后台查看。"
    refs.bugReportForm?.reset()
    await refreshBugReports()
  } catch {
    refs.bugReportStatus.textContent = "提交时网络连接错误"
  } finally {
    if (refs.submitBugReportButton) {
      refs.submitBugReportButton.disabled = false
    }
  }
}

function updateFeedbackSelection(rating) {
  state.lastFeedbackRating = rating || null
  refs.feedbackRatingButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.rating === rating)
  })
}

async function submitResultFeedback(rating, { reason = "", showReason = true } = {}) {
  if (!state.resultPreview?.src || currentResultIsShared()) {
    setError("当前没有可评价的结果图。")
    return false
  }
  if (state.feedbackSubmitting) {
    // Keep the visible selection bound to the request already in flight.
    return false
  }
  const feedbackResultGenerationSeq = state.resultGenerationSeq
  const feedbackCandidateIndex = state.selectedCandidateIndex
  const feedbackTargetIsCurrent = () => (
    feedbackResultGenerationSeq === state.resultGenerationSeq
    && feedbackCandidateIndex === state.selectedCandidateIndex
  )
  updateFeedbackSelection(rating)
  if (rating === "bad" && showReason) {
    refs.feedbackReasonPanel?.classList.remove("hidden")
    refs.feedbackReasonInput?.focus()
    setFeedbackStatus("可补充原因")
    return false
  }
  state.feedbackSubmitting = true
  const payload = buildFeedbackPayload(rating, reason)
  state.lastFeedbackPayload = payload
  setFeedbackStatus("提交中")
  try {
    const { response, data } = await fetchJSON("/api/feedback", {
      method: "POST",
      body: JSON.stringify(payload),
    })
    if (!feedbackTargetIsCurrent()) {
      return false
    }
    if (!response.ok) {
      setFeedbackStatus("提交失败")
      setError(data.error || "反馈提交失败")
      return false
    }
    setFeedbackStatus(rating === "good" ? "已记录满意" : rating === "ok" ? "已记录一般" : "已记录不好")
    if (rating === "good") {
      showSharePanel()
    } else {
      refs.shareResultPanel?.classList.add("hidden")
    }
    await refreshFeedbackSummary()
    return feedbackTargetIsCurrent()
  } catch {
    if (feedbackTargetIsCurrent()) {
      setFeedbackStatus("提交失败")
      setError("反馈提交时网络连接错误")
    }
    return false
  } finally {
    state.feedbackSubmitting = false
  }
}

async function submitBadFeedbackReason() {
  const reason = refs.feedbackReasonInput?.value.trim() || ""
  const submitted = await submitResultFeedback("bad", { reason, showReason: false })
  if (submitted && state.uiMode === "simple" && !currentResultIsShared()) {
    await rerunLastGeneration()
  }
}

async function regenerateFromBadFeedback() {
  if (currentResultIsShared() || state.feedbackSubmitting || state.rerunInProgress || state.isBusy) {
    return
  }
  const reason = refs.feedbackReasonInput?.value.trim() || ""
  const submitted = await submitResultFeedback("bad", { reason, showReason: false })
  if (!submitted) {
    return
  }
  await rerunLastGeneration()
}

function validateAuthFormInputs() {
  const username = refs.authUsernameInput?.value.trim() || ""
  const password = refs.authPasswordInput?.value || ""
  if (!username || username.length < 2) {
    if (refs.authError) {
      refs.authError.textContent = "用户名至少需要 2 个字符。"
    }
    refs.authUsernameInput?.focus()
    return false
  }
  if (!password || password.length < 8) {
    if (refs.authError) {
      refs.authError.textContent = "密码至少需要 8 位。"
    }
    refs.authPasswordInput?.focus()
    return false
  }
  if (refs.authError) {
    refs.authError.textContent = ""
  }
  return true
}

async function submitAuthForm(event) {
  event.preventDefault()
  if (!validateAuthFormInputs()) {
    return
  }
  const username = refs.authUsernameInput.value.trim()
  const password = refs.authPasswordInput.value
  const endpoint = state.authMode === "register" ? "/api/auth/register" : "/api/auth/login"
  const authPayload = { username, password }
  refs.authError.textContent = ""
  refs.loginAuthButton.disabled = true
  if (refs.registerAuthButton) {
    refs.registerAuthButton.disabled = true
  }
  try {
    const { response, data } = await fetchJSON(endpoint, {
      method: "POST",
      body: JSON.stringify(authPayload),
    })
    if (!response.ok) {
      refs.authError.textContent = data.error || "认证失败"
      return
    }
    setCurrentUser(data.user)
    refs.authPasswordInput.value = ""
    if (await startAuthenticatedApp()) {
      enterAppShell()
    }
  } catch {
    refs.authError.textContent = "网络连接错误"
  } finally {
    refs.loginAuthButton.disabled = false
    if (refs.registerAuthButton) {
      refs.registerAuthButton.disabled = false
    }
  }
}

async function submitPasswordResetRequest(event) {
  event.preventDefault()
  const username = refs.passwordResetUsernameInput?.value.trim() || ""
  if (!username) {
    if (refs.passwordResetRequestStatus) {
      refs.passwordResetRequestStatus.textContent = "请输入用户名。"
      refs.passwordResetRequestStatus.classList.add("is-error")
    }
    return
  }
  if (refs.passwordResetRequestStatus) {
    refs.passwordResetRequestStatus.textContent = ""
    refs.passwordResetRequestStatus.classList.remove("is-error")
  }
  if (refs.submitPasswordResetRequestButton) {
    refs.submitPasswordResetRequestButton.disabled = true
  }
  try {
    const { response, data } = await fetchJSON("/api/password-reset-requests", {
      method: "POST",
      body: JSON.stringify({ username }),
    })
    if (!response.ok) {
      if (refs.passwordResetRequestStatus) {
        refs.passwordResetRequestStatus.textContent = data.error || "提交失败"
        refs.passwordResetRequestStatus.classList.add("is-error")
      }
      return
    }
    if (refs.passwordResetRequestStatus) {
      refs.passwordResetRequestStatus.textContent = data.message || "如果账号存在且已填写邮箱，会收到重置邮件；否则管理员会看到申请。"
      refs.passwordResetRequestStatus.classList.remove("is-error")
    }
  } catch {
    if (refs.passwordResetRequestStatus) {
      refs.passwordResetRequestStatus.textContent = "网络连接错误"
      refs.passwordResetRequestStatus.classList.add("is-error")
    }
  } finally {
    if (refs.submitPasswordResetRequestButton) {
      refs.submitPasswordResetRequestButton.disabled = false
    }
  }
}

async function submitPasswordResetConfirm(event) {
  event.preventDefault()
  const password = refs.passwordResetNewPasswordInput?.value || ""
  const confirmed = refs.passwordResetConfirmPasswordInput?.value || ""
  if (!state.passwordResetToken) {
    if (refs.passwordResetConfirmStatus) {
      refs.passwordResetConfirmStatus.textContent = "重置链接无效，请重新申请。"
      refs.passwordResetConfirmStatus.classList.add("is-error")
    }
    return
  }
  if (!password || password.length < 8) {
    if (refs.passwordResetConfirmStatus) {
      refs.passwordResetConfirmStatus.textContent = "新密码至少需要 8 位。"
      refs.passwordResetConfirmStatus.classList.add("is-error")
    }
    return
  }
  if (password !== confirmed) {
    if (refs.passwordResetConfirmStatus) {
      refs.passwordResetConfirmStatus.textContent = "两次输入的新密码不一致。"
      refs.passwordResetConfirmStatus.classList.add("is-error")
    }
    return
  }
  if (refs.passwordResetConfirmStatus) {
    refs.passwordResetConfirmStatus.textContent = ""
    refs.passwordResetConfirmStatus.classList.remove("is-error")
  }
  if (refs.submitPasswordResetConfirmButton) {
    refs.submitPasswordResetConfirmButton.disabled = true
  }
  try {
    const { response, data } = await fetchJSON("/api/password-reset/confirm", {
      method: "POST",
      body: JSON.stringify({ token: state.passwordResetToken, password }),
    })
    if (!response.ok) {
      if (refs.passwordResetConfirmStatus) {
        refs.passwordResetConfirmStatus.textContent = data.error || "重置链接无效或已过期，请重新申请。"
        refs.passwordResetConfirmStatus.classList.add("is-error")
      }
      return
    }
    state.passwordResetToken = ""
    if (refs.passwordResetConfirmStatus) {
      refs.passwordResetConfirmStatus.textContent = data.message || "密码已重置，请使用新密码登录。"
      refs.passwordResetConfirmStatus.classList.remove("is-error")
    }
    const cleanUrl = new URL(window.location.href)
    cleanUrl.searchParams.delete("reset_token")
    window.history.replaceState(null, "", `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`)
    window.setTimeout(() => enterAuthGate("login", "密码已重置，请使用新密码登录。"), 900)
  } catch {
    if (refs.passwordResetConfirmStatus) {
      refs.passwordResetConfirmStatus.textContent = "网络连接错误"
      refs.passwordResetConfirmStatus.classList.add("is-error")
    }
  } finally {
    if (refs.submitPasswordResetConfirmButton) {
      refs.submitPasswordResetConfirmButton.disabled = false
    }
  }
}

async function logout() {
  try {
    await fetchJSON("/api/auth/logout", { method: "POST" })
  } catch {
    // 网络断开时也要完成本地登出，且不能留下未处理的 rejection。
  } finally {
    window.clearTimeout(state.persistTimer)
    state.persistTimer = null
    state.persistenceReady = false
    state.appReady = false
    state.lastReadyUserId = null
    state.history = []
    state.shareRecipients = []
    state.sharedResults = []
    state.galleryItems = []
    state.generationJobs = []
    state.userPreferences = null
    state.lastRegenerationRequest = null
    state.workspaceUiMode = ""
    state.simpleDraft = { scenarioId: "", view: "picker", values: {} }
    state.simpleFirstRunEligible = null
    state.savedApiKey = ""
    if (refs.apiKeyInput) {
      refs.apiKeyInput.value = ""
    }
    renderSimpleGalleryItems([])
    renderGalleryItems([])
    renderSharedResults([])
    renderGenerationJobs([])
    clearResult()
    clearGenerateForm()
    clearEditForm()
    resetItineraryMapExample()
    setCurrentUser(null)
    enterAuthGate("login")
    if (refs.userUsageSummary) {
      refs.userUsageSummary.textContent = "登录后自动统计。"
    }
    refs.userImageStats?.classList.add("hidden")
    updateAdminPanelVisibility()
  }
}

function resetWorkspaceForUserScope() {
  window.clearTimeout(state.persistTimer)
  state.persistTimer = null
  state.persistenceReady = false
  state.suppressSettingsPersist = false
  cancelPendingPromptConfirmation()

  state.uiMode = "professional"
  state.workspaceUiMode = ""
  state.userPreferences = null
  state.userGeneratedImageCount = null
  state.simpleFirstRunEligible = null
  state.releaseNotesCheckedUserScope = null
  refs.newVersionBanner?.classList.add("hidden")
  state.simpleChecklist = { steps: [], dismissed: false, completed: false }
  state.lastRegenerationRequest = null
  state.rerunInProgress = false
  state.rerunExecutionSnapshot = null
  state.galleryRequestSeq = (state.galleryRequestSeq || 0) + 1
  state.generatedImageDetailRequestSeq += 1
  state.generationJobsRequestSeq = (state.generationJobsRequestSeq || 0) + 1
  state.generationJobsNextBeforeId = null
  state.generationJobsLoading = false
  renderGenerationJobs([])
  renderGenerationJobsPagination()
  state.galleryItems = []
  state.sharedResults = []
  renderGalleryItems([])
  renderSharedResults([])
  restoreSimpleDraft(null)

  setBusy(false, "空闲", { cancelled: true })
  state.activeRequestCancelled = false
  clearResult()
  clearGenerateForm()
  clearEditForm()
  resetItineraryMapExample()
  clearSourcePreview("原图")
  if (refs.itinerarySizeSelect) {
    refs.itinerarySizeSelect.value = "auto"
  }
  if (refs.itineraryThemeSelect) {
    refs.itineraryThemeSelect.value = "comic"
  }
  if (refs.itineraryLogoEnabled) {
    refs.itineraryLogoEnabled.checked = true
  }
  state.promptMode = "free"
  state.selectedRecipeId = ""
  state.activeGalleryItemRecord = null
  if (typeof createDefaultPromoState === "function") {
    state.promo = createDefaultPromoState()
  }
  if (typeof createDefaultCoverState === "function") {
    state.cover = createDefaultCoverState()
  }
  state.promoBackgroundAsset = null
  state.coverBackgroundAsset = null
  state.promoExtraBgAssets = [null, null]
  state.coverExtraBgAssets = [null, null]
  state.promoStickerAsset = null
  state.coverStickerAsset = null
  state.promoBgHistory = []
  state.coverBgHistory = []
  state.promoHistory?.clear?.()
  state.coverHistory?.clear?.()
  refs.promptModeInputs.forEach((input) => {
    input.checked = input.value === "free"
  })
  setError("")
}

function openWorkspaceDb() {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(WORKSPACE_DB_NAME, WORKSPACE_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(WORKSPACE_STORE_NAME)) {
        db.createObjectStore(WORKSPACE_STORE_NAME)
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error("打开工作台数据库失败"))
  })
}

async function loadWorkspaceSnapshot() {
  const storageKey = workspaceStorageKey()
  const db = await openWorkspaceDb()

  return await new Promise((resolve, reject) => {
    const tx = db.transaction(WORKSPACE_STORE_NAME, "readonly")
    const store = tx.objectStore(WORKSPACE_STORE_NAME)
    const request = store.get(storageKey)

    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error || new Error("读取工作台快照失败"))
    tx.oncomplete = () => db.close()
    tx.onabort = () => reject(tx.error || new Error("读取工作台快照失败"))
  })
}

async function saveWorkspaceSnapshot(snapshot, storageKey = workspaceStorageKey()) {
  const db = await openWorkspaceDb()

  return await new Promise((resolve, reject) => {
    const tx = db.transaction(WORKSPACE_STORE_NAME, "readwrite")
    const store = tx.objectStore(WORKSPACE_STORE_NAME)
    store.put(snapshot, storageKey)

    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => reject(tx.error || new Error("保存工作台快照失败"))
    tx.onabort = () => reject(tx.error || new Error("保存工作台快照失败"))
  })
}

function sanitizeRawResponse(value) {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeRawResponse(item))
  }

  if (value && typeof value === "object") {
    const sanitized = {}
    for (const [key, nestedValue] of Object.entries(value)) {
      if (key === "b64_json" && typeof nestedValue === "string") {
        sanitized[key] = `[base64 image omitted, ${Math.round((nestedValue.length * 3) / 4 / 1024)} KB]`
        continue
      }
      sanitized[key] = sanitizeRawResponse(nestedValue)
    }
    return sanitized
  }

  return value
}

function renderRawResponsePreview() {
  refs.rawResponseOutput.textContent = JSON.stringify(state.rawResponsePreview || {}, null, 2)
}

function appendDebugLine(message, fields = {}) {
  const timestamp = new Date().toLocaleTimeString("zh-CN", { hour12: false })
  const fieldText = Object.entries(fields)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${key}=${value}`)
    .join(" ")
  const line = `[${timestamp}] ${message}${fieldText ? ` ${fieldText}` : ""}`
  state.debugLines = [...state.debugLines, line].slice(-80)
  refs.debugOutput.textContent = state.debugLines.join("\n")
}

function resetDebugLog(message = "开始新的请求") {
  state.debugLines = []
  refs.debugOutput.textContent = ""
  appendDebugLine(message)
}

function summarizePayloadForDebug(payload) {
  return {
    endpoint: payload.endpoint_url,
    model: payload.model,
    transport: payload.transport,
    responsesModel: payload.responses_model,
    size: payload.size,
    quality: payload.quality,
    background: payload.background,
    outputFormat: payload.output_format,
    outputCompression: payload.output_compression,
    moderation: payload.moderation,
    sampleCount: payload.sample_count,
    logoRequested: payload.logo_requested,
    promptChars: String(payload.prompt || "").length,
    hasApiKey: Boolean(payload.api_key),
    imageName: payload.image?.name,
    imageType: payload.image?.type,
    imageBytesApprox: payload.image?.data_url ? Math.round((payload.image.data_url.length * 3) / 4) : undefined,
    maskName: payload.mask?.name,
  }
}

window.addEventListener("error", (event) => {
  appendDebugLine("前端脚本错误", {
    message: event.message,
    source: event.filename ? `${event.filename}:${event.lineno}` : "",
  })
})

window.addEventListener("unhandledrejection", (event) => {
  appendDebugLine("前端异步错误", {
    reason: event.reason?.message || event.reason,
  })
})

function createWorkspaceSnapshot() {
  return {
    version: WORKSPACE_VERSION,
    ownerUserId: state.currentUser?.id ?? null,
    savedAt: new Date().toISOString(),
    activeMode: state.activeMode,
    generateIntent: state.generateIntent,
    uiMode: state.uiMode,
    simpleDraft: simpleDraftSnapshot(),
    forms: {
      generatePrompt: refs.generatePromptInput.value,
      generateModel: refs.generateModelInput.value,
      generateSizePreset: refs.generateSizePreset.value,
      generateWidth: refs.generateWidthInput.value,
      generateHeight: refs.generateHeightInput.value,
      quality: "high",
      background: "auto",
      outputFormat: "png",
      outputCompression: "100",
      moderation: "auto",
      generateSampleCount: refs.generateSampleCountInput.value,
      creativeBrief: {},
      itineraryTitle: refs.itineraryTitleInput?.value || "",
      itinerarySubtitle: refs.itinerarySubtitleInput?.value || "",
      itineraryLayout: refs.itineraryLayoutSelect?.value || "auto",
      itinerarySize: refs.itinerarySizeSelect?.value || "auto",
      itineraryTheme: normalizeItineraryStyleValue(refs.itineraryThemeSelect?.value),
      itineraryRouteProductId: refs.itineraryRouteProductIdInput?.value || "",
      itineraryDescription: refs.itineraryDescriptionInput?.value || "",
      itineraryLogoEnabled: refs.itineraryLogoEnabled?.checked !== false,
      itineraryExcludeGatewayEnabled: refs.itineraryExcludeGatewayEnabled?.checked !== false,
      editPrompt: refs.editPromptInput.value,
      editModel: refs.editModelInput.value,
      responsesModel: refs.responsesModelInput.value,
      responsesModelStorageVersion: RESPONSES_MODEL_STORAGE_VERSION,
      responsesReasoningEffort: refs.responsesReasoningEffortSelect.value,
      responsesReasoningStorageVersion: RESPONSES_REASONING_STORAGE_VERSION,
      imageTransport: getImageTransport(),
      logoOverlayEnabled: refs.logoOverlayEnabled.checked,
      itineraryIdEnabled: refs.itineraryIdEnabled?.checked || false,
      itineraryId: refs.itineraryIdInput?.value || "",
    },
    result: {
      promptText: refs.resultPrompt.textContent,
      metaText: refs.resultMeta.textContent,
      timingText: refs.resultTiming.textContent,
      storageText: refs.resultStorage.textContent,
      countNoticeText: refs.resultCountNoticeText?.textContent || "",
      sizeWarningText: refs.resultSizeWarningText?.textContent || "",
      labelText: refs.resultPreviewLabel.textContent,
      imageSrc: state.resultPreview?.src || refs.resultImage.getAttribute("src") || "",
      lastResultPrompt: state.lastResultPrompt,
      lastResultModel: state.lastResultModel,
      lastResultMode: state.lastResultMode,
      lastResultImage: state.lastResultImage,
      currentComparisonSource: state.currentComparisonSource,
      rawResponsePreview: state.rawResponsePreview,
      copyrightRisk: state.copyrightRisk,
      textFidelity: state.textFidelity,
      resultCandidates: state.resultCandidates,
      selectedCandidateIndex: state.selectedCandidateIndex,
      checkedCandidateIndex: state.checkedCandidateIndex,
    },
    source: {
      labelText: refs.sourcePreviewLabel.textContent,
      displayedSourceImage: state.displayedSourceImage,
      editImage: state.editImage,
      editMaskImage: state.editMaskImage,
      generateReferenceImage: state.generateReferenceImage,
      styleReferenceImage: state.styleReferenceImage,
      materialReferenceImage: state.materialReferenceImage,
    },
    composerDrafts: buildComposerWorkspaceSnapshot(),
  }
}

function scheduleWorkspacePersist() {
  if (!state.persistenceReady || state.suppressSettingsPersist) {
    return
  }

  const persistUserContextEpoch = state.userContextEpoch
  const storageKey = workspaceStorageKey()
  window.clearTimeout(state.persistTimer)
  state.persistTimer = window.setTimeout(() => {
    state.persistTimer = null
    if (
      !state.persistenceReady
      || state.suppressSettingsPersist
      || !userContextIsCurrent(persistUserContextEpoch)
    ) {
      return
    }
    saveWorkspaceSnapshot(createWorkspaceSnapshot(), storageKey).catch((error) => {
      console.error("Persist workspace failed", error)
    })
  }, 180)
}

async function restoreWorkspaceState() {
  const userContextEpoch = state.userContextEpoch
  const ownerUserId = state.currentUser?.id ?? null
  let snapshot

  try {
    snapshot = await loadWorkspaceSnapshot()
  } catch (error) {
    console.error("Restore workspace failed", error)
    return false
  }

  if (!userContextIsCurrent(userContextEpoch)) {
    return false
  }

  if (!snapshot || typeof snapshot !== "object") {
    return false
  }
  if (Object.hasOwn(snapshot, "ownerUserId") && snapshot.ownerUserId !== ownerUserId) {
    return false
  }

  const forms = snapshot.forms || {}
  sanitizeLegacyWorkspacePrompt(forms)
  state.workspaceUiMode = normalizeUiMode(snapshot.uiMode)
  restoreSimpleDraft(snapshot.simpleDraft)
  state.generateIntent = snapshot.generateIntent === "variant" ? "variant" : "fresh"
  refs.generatePromptInput.value = forms.generatePrompt || ""
  refs.generateModelInput.value = migrateStoredImageModel(forms.generateModel, state.serverConfig.default_model)
  refs.generateWidthInput.value = forms.generateWidth || ""
  refs.generateHeightInput.value = forms.generateHeight || ""
  refs.generateSizePreset.value = forms.generateSizePreset || "custom"
  refs.generateSampleCountInput.value = forms.generateSampleCount || "1"
  syncSampleSegmentedButtons()
  if (refs.itineraryTitleInput) {
    refs.itineraryTitleInput.value = forms.itineraryTitle || refs.itineraryTitleInput.value
  }
  if (refs.itinerarySubtitleInput) {
    refs.itinerarySubtitleInput.value = forms.itinerarySubtitle || refs.itinerarySubtitleInput.value
  }
  if (refs.itineraryLayoutSelect) {
    refs.itineraryLayoutSelect.value = forms.itineraryLayout || "auto"
  }
  if (refs.itinerarySizeSelect) {
    refs.itinerarySizeSelect.value = normalizeItinerarySizeValue(forms.itinerarySize)
  }
  if (refs.itineraryThemeSelect) {
    refs.itineraryThemeSelect.value = normalizeItineraryStyleValue(forms.itineraryTheme)
  }
  if (refs.itineraryRouteProductIdInput) {
    refs.itineraryRouteProductIdInput.value = forms.itineraryRouteProductId || ""
  }
  if (refs.itineraryDescriptionInput) {
    const savedDesc = forms.itineraryDescription || forms.itineraryStops || ""
    const isOldPlaceholder = savedDesc.includes("抵达城市 A") && savedDesc.includes("景区 B")
    refs.itineraryDescriptionInput.value = (!isOldPlaceholder && savedDesc) || refs.itineraryDescriptionInput.value || AI_ITINERARY_EXAMPLE
  }
  if (refs.itineraryLogoEnabled) {
    refs.itineraryLogoEnabled.checked = forms.itineraryLogoEnabled !== false
  }
  if (refs.itineraryExcludeGatewayEnabled) {
    refs.itineraryExcludeGatewayEnabled.checked = forms.itineraryExcludeGatewayEnabled !== false
  }
  if (forms.generateSizePreset === "auto" && !refs.generateWidthInput.value && !refs.generateHeightInput.value) {
    // “自动比例”的快照是空宽高 + preset=auto。先跑 syncSizePresetFromInputs
    // 会把空输入判成 custom，再被下面的默认值填成固定 1088x2240 ——
    // 用户选的自动档就这样在每次刷新后被悄悄改掉。
    setGenerateSize("auto")
  } else {
    syncSizePresetFromInputs()
    if (!refs.generateWidthInput.value || !refs.generateHeightInput.value) {
      setGenerateSize(state.serverConfig.default_size || "auto")
    }
  }

  refs.editPromptInput.value = forms.editPrompt || ""
  refs.editModelInput.value = migrateStoredImageModel(forms.editModel, state.serverConfig.default_model)
  const currentResponsesModel = normalizeResponsesModel(refs.responsesModelInput.value)
  const workspaceResponsesSettings = migrateStoredResponsesReasoningSettings(
    migrateStoredResponsesSettings(
      {
        responsesModel: forms.responsesModel,
        responsesModelStorageVersion: forms.responsesModelStorageVersion,
        responsesReasoningEffort: forms.responsesReasoningEffort,
        responsesReasoningStorageVersion: forms.responsesReasoningStorageVersion,
      },
      currentResponsesModel,
    ),
  )
  refs.responsesModelInput.value = normalizeResponsesModel(
    workspaceResponsesSettings.responsesModel || refs.responsesModelInput.value,
  )
  refs.responsesReasoningEffortSelect.value = workspaceResponsesSettings.responsesReasoningEffort || ""
  refs.logoOverlayEnabled.checked = forms.logoOverlayEnabled !== false
  if (refs.itineraryIdEnabled) {
    refs.itineraryIdEnabled.checked = Boolean(forms.itineraryIdEnabled)
  }
  if (refs.itineraryIdInput) {
    refs.itineraryIdInput.value = forms.itineraryId || ""
  }
  updateLogoControlUI()
  updateItineraryIdControlUI()
  if (forms.imageTransport) {
    setImageTransport(forms.imageTransport)
  }
  updatePromptCounters()

  const result = snapshot.result || {}
  state.lastResultPrompt = result.lastResultPrompt || ""
  state.lastResultModel = result.lastResultModel || ""
  state.lastResultMode = result.lastResultMode || null
  state.lastResultImage = cloneImageAsset(result.lastResultImage)
  state.currentComparisonSource = cloneImageAsset(result.currentComparisonSource)
  state.resultCandidates = Array.isArray(result.resultCandidates) ? result.resultCandidates : []
  state.selectedCandidateIndex = Number.isInteger(result.selectedCandidateIndex) ? result.selectedCandidateIndex : 0
  const persistedCheckOwner = Number.isInteger(result.checkedCandidateIndex)
    && result.checkedCandidateIndex >= 0
    && result.checkedCandidateIndex < state.resultCandidates.length
  const legacyMultiCandidateCheck = state.resultCandidates.length > 1 && !persistedCheckOwner
  state.checkedCandidateIndex = persistedCheckOwner
    ? result.checkedCandidateIndex
    : state.resultCandidates.length === 1 && (result.copyrightRisk || result.textFidelity)
      ? 0
      : null
  state.resultPreview = result.imageSrc
    ? {
        src: result.imageSrc,
        mode: result.lastResultMode || null,
      }
    : null
  state.rawResponsePreview = result.rawResponsePreview || null
  if (legacyMultiCandidateCheck) {
    state.copyrightRisk = {
      status: "未检查",
      text: "旧工作区没有记录检查对应的候选，下载前请重新核对。",
      hidden: false,
    }
    state.textFidelity = {
      status: "未检查",
      text: "旧工作区没有记录检查对应的候选，下载前请重新核对文字。",
      hidden: false,
    }
  } else {
    const restoredRisk = normalizeRestoredReviewState(result.copyrightRisk, "copyright")
    const restoredFidelity = normalizeRestoredReviewState(result.textFidelity, "text")
    if (restoredRisk) {
      state.copyrightRisk = restoredRisk
    }
    if (restoredFidelity) {
      state.textFidelity = restoredFidelity
    }
  }
  state.candidateReviewStates = state.checkedCandidateIndex === null
    ? {}
    : {
        [state.checkedCandidateIndex]: {
          copyrightRisk: { ...state.copyrightRisk },
          textFidelity: { ...state.textFidelity },
        },
      }
  state.lastReviewPayload = state.resultCandidates.length
    ? {
        prompt: state.lastResultPrompt,
        mode: state.lastResultMode,
        model: state.lastResultModel,
        text_contract: {},
      }
    : null

  if (state.resultPreview?.src) {
    refs.resultPreviewLabel.textContent = result.labelText || "输出"
    refs.resultImage.src = state.resultPreview.src
    refs.resultImage.classList.add("visible")
    refs.resultPreviewEmpty.classList.add("hidden")
    refs.resultPrompt.textContent = result.promptText || "结果已恢复"
    refs.resultMeta.textContent = result.metaText || ""
    refs.resultTiming.textContent = result.timingText || ""
    refs.resultStorage.textContent = result.storageText || ""
    setResultCountNotice(result.countNoticeText || "")
    setResultSizeWarning(result.sizeWarningText || "")
    setDownloadAvailable(
      state.resultPreview.src,
      state.lastResultImage?.name || `picgen-${state.lastResultMode || "result"}-restored.png`,
    )
    renderResultCandidates()
    restoreCopyrightRiskPanel()
    restoreTextFidelityPanel()
  }

  const source = snapshot.source || {}
  state.editImage = cloneImageAsset(source.editImage)
  state.editMaskImage = cloneImageAsset(source.editMaskImage)
  state.generateReferenceImage = cloneImageAsset(source.generateReferenceImage)
  state.styleReferenceImage = cloneImageAsset(source.styleReferenceImage)
  state.materialReferenceImage = cloneImageAsset(source.materialReferenceImage)
  if (!state.materialReferenceImage && state.generateReferenceImage) {
    state.materialReferenceImage = cloneImageAsset(state.generateReferenceImage, {
      role: "material",
      origin: "material",
    })
  }
  state.generateReferenceImage = state.materialReferenceImage || state.styleReferenceImage || state.generateReferenceImage

  if (getAssetDisplaySrc(source.displayedSourceImage)) {
    applySourcePreview(source.displayedSourceImage, source.labelText || "输入图")
  } else {
    clearSourcePreview(source.labelText || "原图")
  }

  renderRawResponsePreview()
  renderResultCandidates()
  void restoreComposerWorkspaceSnapshot(snapshot.composerDrafts)
  setMode(snapshot.activeMode || "generate", { autoLoadLatest: false })
  updateGenerateIntentUI()
  updateGenerateReferenceUI()
  updateEditSourceUI()
  updateEditMaskUI()
  updateOpenAIOptionUI()
  updatePreviewAvailability()
  updateWorkflowStatus()
  return true
}

function sanitizeLegacyWorkspacePrompt(forms) {
  if (!forms || typeof forms !== "object") {
    return false
  }
  if (!isLegacyProgramLayoutBackgroundPrompt(forms.generatePrompt)) {
    return false
  }
  forms.generatePrompt = ""
  setStatusMessage("已清空旧程序排版背景底图提示词，请输入要直接生成的完整海报文案。")
  return true
}

function cloneImageAsset(asset, overrides = {}) {
  if (!asset) {
    return null
  }
  return { ...asset, ...overrides }
}

function imageAssetDimensions(asset) {
  const width = Math.round(Number(asset?.width || asset?.saved_image_width || 0))
  const height = Math.round(Number(asset?.height || asset?.saved_image_height || 0))
  return width > 0 && height > 0 ? { width, height } : null
}

function modelInputAssetForLogoWorkflow(asset) {
  if (!asset?.logoOverlayApplied) {
    return asset
  }

  const source = {
    ...asset,
    name: imageDataUrlName(asset.name || "picgen-result.png", "base"),
    dataUrl: asset.originalDataUrl || "",
    savedUrl: asset.originalSavedUrl || "",
    fileUrl: asset.originalFileUrl || "",
    src: asset.originalDataUrl || asset.originalSavedUrl || asset.originalFileUrl || "",
    savedPath: asset.originalSavedPath || asset.savedPath || "",
    generatedImageId: asset.generatedImageId || null,
    sourceGeneratedImageId: asset.sourceGeneratedImageId || null,
    logoOverlayApplied: false,
    description: `未贴 LOGO 的生成主体图 · ${asset.name || "最新结果"}`,
  }
  return getAssetDisplaySrc(source) ? source : asset
}

function getAssetDisplaySrc(asset) {
  return asset?.savedUrl || asset?.dataUrl || asset?.fileUrl || asset?.src || ""
}

function sourceImageIdentityFields(asset) {
  return {
    source_saved_image_url: asset?.savedUrl || asset?.fileUrl || asset?.src || "",
    source_saved_image_path: asset?.savedPath || "",
    source_original_saved_image_url: asset?.originalSavedUrl || "",
    source_original_saved_image_path: asset?.originalSavedPath || "",
  }
}

function shareToAsset(share) {
  const imageSrc = share?.saved_image_url || ""
  if (!imageSrc) {
    return null
  }
  return {
    name: `shared-${share.id || Date.now()}.png`,
    type: "",
    dataUrl: "",
    savedUrl: imageSrc,
    savedPath: share.saved_image_path || "",
    fileUrl: imageSrc,
    origin: "share",
    description: `来自 ${share.sender_username || "用户"} 的分享`,
    src: imageSrc,
  }
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return ""
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }
  return `${Math.round(bytes / 1024)} KB`
}

function formatCharacterCount(text) {
  return `${(text || "").trim().length} 字`
}

function updatePromptCounters() {
  refs.generatePromptCount.textContent = formatCharacterCount(refs.generatePromptInput.value)
  refs.editPromptCount.textContent = formatCharacterCount(refs.editPromptInput.value)
}

function isLikelyVariationPrompt(prompt) {
  const normalized = (prompt || "").trim()
  if (!normalized || !state.lastResultImage) {
    return false
  }

  const compact = normalized.replace(/\s+/g, "")
  const strongPatterns = [
    /换个?风格/,
    /改成.+风格/,
    /保持.+不变/,
    /主体.+不变/,
    /只改/,
    /换一种/,
    /继续.+调整/,
  ]

  if (strongPatterns.some((pattern) => pattern.test(compact))) {
    return true
  }

  if (compact.length <= 24 && /(换|改|调|风格|色调|光线|氛围|材质|背景|镜头|构图)/.test(compact)) {
    return true
  }

  return false
}

function setGenerateIntent(intent) {
  state.generateIntent = intent === "variant" ? "variant" : "fresh"
  updateGenerateIntentUI()
  scheduleWorkspacePersist()
}

function updateGenerateIntentUI() {
  const hasResultAnchor = Boolean(state.lastResultImage)
  const isVariant = state.generateIntent === "variant"
  const hasReference = Boolean(state.generateReferenceImage || state.materialReferenceImage || state.styleReferenceImage)

  refs.freshGenerateMode.classList.toggle("active", !isVariant)
  refs.variantGenerateMode.classList.toggle("active", isVariant)
  refs.variantGenerateMode.disabled = !hasResultAnchor

  if (!hasResultAnchor && isVariant) {
    state.generateIntent = "fresh"
  }

  refs.freshGenerateMode.classList.toggle("active", state.generateIntent === "fresh")
  refs.variantGenerateMode.classList.toggle("active", state.generateIntent === "variant")

  refs.variantIntentContainer?.classList.toggle("hidden", !hasResultAnchor)
  refs.variantSourceCard.classList.toggle("hidden", !(hasResultAnchor && state.generateIntent === "variant"))
  refs.variantSourceName.textContent = hasResultAnchor
    ? `${state.lastResultImage.name || "最新结果"}`
    : "尚未生成结果"

  if (refs.generateIntentHint) {
    refs.generateIntentHint.textContent = state.generateIntent === "variant"
      ? "当前会拿最新结果做参考图，适合“换个风格、改灯光、换质感”，尽量保持上一张图的主体关系。"
      : hasReference
        ? "全新开题会带上你添加的参考图，经由编辑接口生成；提示词仍按新主题处理。"
        : "全新开题会忽略当前结果，适合重新换题。若只是想换风格、光线、材质或色调，请用“基于当前结果延展”。"
  }

  refs.variantSuggestion.classList.toggle(
    "hidden",
    !(hasResultAnchor && state.generateIntent === "fresh" && isLikelyVariationPrompt(refs.generatePromptInput.value)),
  )

  const generateLabel = state.generateIntent === "variant"
    ? "基于当前结果延展"
    : hasReference
      ? "参考图生成"
      : "开始海报生成"
  // textContent 会连 HTML 里的 ▶ 和 <kbd>Ctrl ↵</kbd> 快捷键提示一起抹掉，
  // 重建为子节点保留提示。
  refs.generateButton.replaceChildren(`▶ ${generateLabel} `)
  const shortcutHint = document.createElement("kbd")
  shortcutHint.textContent = "Ctrl ↵"
  refs.generateButton.append(shortcutHint)
  updateGenerateSampleCountUI()
}

function generateReferenceImages() {
  if (state.uiMode === "simple") {
    if (state.simpleDraft?.view === "global-template") {
      return state.simpleTplReferenceImage ? [state.simpleTplReferenceImage] : []
    }
    if (!simpleScenarioAcceptsReferenceImage()) {
      return []
    }
    const simpleReference = simpleImageAsset(simpleSceneRecipe())
    return simpleReference ? [simpleReference] : []
  }
  if (state.styleReferenceImage || state.materialReferenceImage) {
    return [state.styleReferenceImage, state.materialReferenceImage].filter(Boolean)
  }
  return state.generateReferenceImage ? [state.generateReferenceImage] : []
}

function simpleScenarioAcceptsReferenceImage(recipe = simpleSceneRecipe()) {
  return recipe?.scene_card?.submit?.kind === "generate"
    && (recipe.scene_card.fields || []).some((field) => field.kind === "image")
}

function hasStyleTransferReferences() {
  if (state.uiMode === "simple") {
    return false
  }
  return Boolean(state.styleReferenceImage && state.materialReferenceImage)
}

function styleTransferPrompt(userPrompt) {
  return [
    "使用第 1 张图片作为风格模板，提取它的视觉风格、材质质感、光影、色调、排版氛围和整体艺术方向。",
    "同时识别第 1 张风格模板中有明确品牌或活动含义的视觉元素，例如 6人游 Logo、2022、冬奥会相关文字、徽章、角标、标题、装饰条和版式结构；请把这些元素放到最终成品中合适且自然的位置。",
    "使用第 2 张图片作为素材主体，保留它的主体结构、人物/物体身份、关键文字、Logo、比例关系和可识别特征。",
    "请把第 2 张素材图转换成第 1 张风格模板的完整视觉效果，让模板里的品牌/活动信息与素材画面融合成一张最终效果图。",
    "不要生成左右对比图，不要把两张参考图并排放入结果。不要机械复制模板里无意义的小噪点；只迁移有设计价值或品牌/活动含义的文字和图形元素。输出完整单张成品图。",
    userPrompt.trim(),
  ].filter(Boolean).join("\n")
}

function updateWorkflowStatus() {
  const hasResult = Boolean(state.resultPreview?.src)
  const hasSource = Boolean(getAssetDisplaySrc(state.displayedSourceImage))
  refs.resultActions?.classList.toggle("hidden", !hasResult)
  refs.resultHoverActions?.classList.toggle("hidden", !hasResult)
  refs.comparisonGrid?.classList.toggle("single-result", !hasSource)
  refs.sourcePreviewCard?.classList.toggle("hidden", !hasSource)
  updateResultActionSurface()
}

function appendPromptSnippet(target, snippet) {
  const input = target === "edit" ? refs.editPromptInput : refs.generatePromptInput
  const currentValue = input.value
  const normalized = currentValue.trim()
  input.value = normalized ? `${currentValue.trimEnd()}，${snippet}` : snippet
  input.focus()
  updatePromptCounters()
  scheduleWorkspacePersist()
}

function focusActivePrompt() {
  const target = state.activeMode === "edit" ? refs.editPromptInput : refs.generatePromptInput
  target.focus()
}

function isTypingElement(element) {
  if (!element) {
    return false
  }

  const tagName = element.tagName?.toLowerCase()
  return tagName === "input" || tagName === "textarea" || element.isContentEditable
}

function saveSettings() {
  // 重放历史参数时表单上是历史快照，不能把它当成用户的新默认设置存起来。
  if (state.suppressSettingsPersist) {
    return
  }
  const local = loadJSON(settingsStorageKey(), {})
  const legacy = loadJSON(legacySettingsStorageKey(), {})
  const newApiKey = refs.apiKeyInput.value.trim()
  const nextApiKey = newApiKey || local.apiKey || legacy.apiKey || ""
  const payload = {
    apiKey: nextApiKey,
    generateUrl: refs.generateUrlInput.value.trim(),
    editUrl: refs.editUrlInput.value.trim(),
    responsesUrl: refs.responsesUrlInput.value.trim(),
    generateModel: refs.generateModelInput.value.trim(),
    editModel: refs.editModelInput.value.trim(),
    responsesModel: refs.responsesModelInput.value.trim(),
    responsesReasoningEffort: refs.responsesReasoningEffortSelect.value,
    responsesModelStorageVersion: RESPONSES_MODEL_STORAGE_VERSION,
    responsesReasoningStorageVersion: RESPONSES_REASONING_STORAGE_VERSION,
    imageTransport: getImageTransport(),
  }
  if (!saveJSON(settingsStorageKey(), payload)) {
    flashHint("浏览器本地存储空间不足，设置未保存；API Key 输入已保留。")
    updateWorkflowStatus()
    return false
  }
  state.savedApiKey = nextApiKey
  refs.apiKeyInput.value = ""
  flashHint(newApiKey ? "新 API Key 已保存在当前浏览器本地；输入框已清空，不会回显 key。" : "设置已保存；API Key 未变更。")
  void syncUserPreferences()
  updateWorkflowStatus()
  return true
}

function loadSettings() {
  const storedLocal = loadJSON(settingsStorageKey(), {})
  const migratedModelSettings = migrateStoredResponsesSettings(
    storedLocal,
    state.serverConfig?.default_responses_model || DEFAULT_RESPONSES_MODEL,
  )
  const local = migrateStoredResponsesReasoningSettings(migratedModelSettings)
  if (local !== storedLocal) {
    saveJSON(settingsStorageKey(), local)
  }
  const legacy = loadJSON(legacySettingsStorageKey(), {})
  const prefs = state.userPreferences || {}
  const localResponsesUrl = local.responsesUrl || ""
  const responsesUrl = DEPRECATED_RESPONSES_URLS.has(localResponsesUrl) && state.serverConfig.responses_url
    ? state.serverConfig.responses_url
    : localResponsesUrl || state.serverConfig.responses_url || ""
  state.savedApiKey = local.apiKey || legacy.apiKey || ""
  refs.apiKeyInput.value = ""
  refs.generateUrlInput.value = local.generateUrl || legacy.generateUrl || state.serverConfig.generate_url || ""
  refs.editUrlInput.value = local.editUrl || legacy.editUrl || state.serverConfig.edit_url || ""
  refs.responsesUrlInput.value = responsesUrl
  refs.responsesModelInput.value = normalizeResponsesModel(
    local.responsesModel || prefs.default_responses_model || state.serverConfig.default_responses_model,
  )

  refs.generateModelInput.value = migrateStoredImageModel(local.generateModel || prefs.default_model, state.serverConfig.default_model)
  refs.editModelInput.value = migrateStoredImageModel(local.editModel || prefs.default_model, state.serverConfig.default_model)
  updateResponsesReasoningDefaultOption()
  refs.responsesReasoningEffortSelect.value = local.responsesReasoningEffort || ""
  setGenerateSize(prefs.default_size || state.serverConfig.default_size || "auto")
  if (typeof prefs.logo_overlay_enabled === "boolean") {
    refs.logoOverlayEnabled.checked = prefs.logo_overlay_enabled
  }
  setImageTransport(local.imageTransport || prefs.default_image_transport || "auto")

  if (state.savedApiKey) {
    refs.settingsHint.textContent = "浏览器本地已保存 API Key。输入框只用于填入新 key，不会回显现有 key。"
  } else if (state.serverConfig.has_default_api_key) {
    refs.settingsHint.textContent = "服务端已预设默认 API Key。你可以在这里填入新 key 覆盖。"
  }

  updateWorkflowStatus()
}

function currentUserPreferencesPayload() {
  let size = ""
  try {
    size = getGenerateSize()
  } catch {
    size = getSizeSnapshotValue()
  }
  // 半填状态下快照可能是 "custom" 这类占位字符串；存进服务端偏好后
  // 下次登录会被静默解析成 1024x1024。只持久化合法的尺寸值。
  if (size !== "auto" && !/^\d+x\d+$/.test(size)) {
    size = ""
  }
  return {
    default_model: refs.generateModelInput.value.trim(),
    default_responses_model: normalizeResponsesModel(refs.responsesModelInput.value),
    responses_model_storage_version: RESPONSES_MODEL_STORAGE_VERSION,
    default_size: size,
    default_quality: "high",
    default_output_format: "png",
    default_image_transport: getImageTransport(),
    logo_overlay_enabled: refs.logoOverlayEnabled.checked,
    auto_copyright_check_enabled: true,
    simple_checklist_completed: state.simpleChecklist.completed,
    ui_mode: state.uiMode,
  }
}

function uiModePreferencesPayload() {
  return {
    ui_mode: state.uiMode,
  }
}

async function loadUserPreferences() {
  if (state.serverConfig?.auth_enabled === false || !state.currentUser) {
    state.userPreferences = null
    return
  }
  try {
    const { response, data } = await fetchJSON("/api/preferences", { cache: "no-store" })
    state.userPreferences = response.ok ? data.preferences || null : null
  } catch (error) {
    if (error?.staleUserContext) {
      return
    }
    state.userPreferences = null
  }
}

async function syncUserPreferences({
  quiet = true,
  preferencesPayload = null,
  endpoint = "/api/preferences",
  method = "PUT",
} = {}) {
  if (state.suppressSettingsPersist) {
    return
  }
  if (state.serverConfig?.auth_enabled === false || !state.currentUser) {
    return
  }
  const userId = state.currentUser.id
  const userContextEpoch = state.userContextEpoch
  const payload = preferencesPayload || currentUserPreferencesPayload()
  const syncCurrentPreferences = async () => {
    if (!userContextIsCurrent(userContextEpoch) || state.currentUser?.id !== userId) {
      return
    }
    const controller = new AbortController()
    state.preferenceSyncController = controller
    try {
      const { response, data } = await fetchJSON(endpoint, {
        method,
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
      if (!userContextIsCurrent(userContextEpoch) || state.currentUser?.id !== userId) {
        return
      }
      if (response.ok) {
        state.userPreferences = data.preferences || null
        return
      }
      if (!quiet) {
        flashHint(data.error || "偏好保存失败，本地配置仍已保存。")
      }
    } catch (error) {
      if (error?.name === "AbortError") {
        return
      }
      if (!quiet && userContextIsCurrent(userContextEpoch) && state.currentUser?.id === userId) {
        flashHint("偏好保存暂时不可用，本地配置仍已保存。")
      }
    } finally {
      if (state.preferenceSyncController === controller) {
        state.preferenceSyncController = null
      }
    }
  }
  const pending = state.preferenceSyncTail.catch(() => {}).then(syncCurrentPreferences)
  state.preferenceSyncTail = pending
  return pending
}

function getImageTransport() {
  const checked = refs.imageTransportInputs.find((input) => input.checked)
  return ["auto", "images", "responses"].includes(checked?.value) ? checked.value : "auto"
}

function setImageTransport(value) {
  const normalized = ["auto", "images", "responses"].includes(value) ? value : "auto"
  refs.imageTransportInputs.forEach((input) => {
    input.checked = input.value === normalized
  })
  updateImageTransportUI()
}

function updateImageTransportUI() {
  const transport = getImageTransport()
  const isResponses = transport === "responses"
  if (refs.imageTransportHint) {
    refs.imageTransportHint.textContent = transport === "auto"
      ? "自动模式由服务端根据尺寸、模式和输入图选择实际通道。"
      : isResponses
        ? `所有任务优先走 Responses + image_generation（默认 ${DEFAULT_RESPONSES_MODEL}）。`
        : "原生尺寸优先走 Images API；非原生精确尺寸仍由服务端切换到 Responses。"
  }
  const editFieldset = refs.responsesUrlInput?.closest("label")
  const modelFieldset = refs.responsesModelInput?.closest("label")
  const reasoningFieldset = refs.responsesReasoningEffortSelect?.closest("label")
  ;[editFieldset, modelFieldset, reasoningFieldset].forEach((node) => {
    if (!node) return
    node.classList.toggle("is-dimmed", transport === "images")
  })
}

function flashHint(text) {
  refs.settingsHint.textContent = text
  window.clearTimeout(flashHint.timeoutId)
  flashHint.timeoutId = window.setTimeout(() => {
    if (state.savedApiKey) {
      refs.settingsHint.textContent = "浏览器本地已保存 API Key。输入框只用于填入新 key，不会回显现有 key。"
      return
    }
    if (state.serverConfig?.has_default_api_key) {
      refs.settingsHint.textContent = "服务端已预设默认 API Key。你可以在这里填入新 key 覆盖。"
      return
    }
    refs.settingsHint.textContent = "API Key 仅保存在当前浏览器本地存储；输入框只用于填入新 key，不会回显现有 key。"
  }, 2200)
}

function serverDefaultResponsesReasoningEffort() {
  const configured = String(
    state.serverConfig?.default_responses_reasoning_effort || "",
  ).trim().toLowerCase()
  return RESPONSES_REASONING_EFFORTS.has(configured)
    ? configured
    : DEFAULT_RESPONSES_REASONING_EFFORT
}

function updateResponsesReasoningDefaultOption() {
  const option = refs.responsesReasoningEffortSelect?.querySelector('option[value=""]')
  if (option) {
    option.textContent = `服务端默认 (${serverDefaultResponsesReasoningEffort()})`
  }
}

function getSettings() {
  return {
    apiKey: refs.apiKeyInput.value.trim() || state.savedApiKey || "",
    generateUrl: refs.generateUrlInput.value.trim(),
    editUrl: refs.editUrlInput.value.trim(),
    responsesUrl: refs.responsesUrlInput.value.trim(),
    responsesModel: normalizeResponsesModel(refs.responsesModelInput.value),
    responsesReasoningEffort: refs.responsesReasoningEffortSelect.value,
    imageTransport: getImageTransport(),
  }
}

function imageJobAdvancedOptions(settings, mode = "generate") {
  if (!canManageExecutionSettings()) {
    return undefined
  }
  const imagesModel = mode === "edit"
    ? refs.editModelInput.value.trim()
    : refs.generateModelInput.value.trim()
  return {
    api_key: settings.apiKey || undefined,
    generate_url: settings.generateUrl || undefined,
    edit_url: settings.editUrl || undefined,
    responses_url: settings.responsesUrl || undefined,
    images_model: imagesModel || undefined,
    responses_model: settings.responsesModel || undefined,
    preferred_transport: settings.imageTransport || "auto",
    reasoning_effort: settings.responsesReasoningEffort || undefined,
  }
}

function updateLogoControlUI() {
  refs.logoComposeStatus.textContent = refs.logoOverlayEnabled.checked ? "本地贴图" : "未启用"
  updateGenerateSampleCountUI()
}

function shouldUseCompanyLogo() {
  return Boolean(refs.logoOverlayEnabled?.checked)
}

function updateItineraryIdControlUI() {
  const enabled = Boolean(refs.itineraryIdEnabled?.checked)
  if (refs.itineraryIdInput) {
    refs.itineraryIdInput.disabled = !enabled
  }
}

function getExplicitItineraryId() {
  if (state.uiMode === "simple") {
    if (state.simpleDraft?.view === "global-template") {
      return String(refs.simpleTplProductIdInput?.value || "").trim()
    }
    return String(state.simpleDraft?.values?.itinerary_id || "").trim()
  }
  if (!refs.itineraryIdEnabled?.checked) {
    return ""
  }
  return (refs.itineraryIdInput?.value || "").trim()
}

function withTextRenderingFidelityPrompt(prompt) {
  const basePrompt = String(prompt || "").trim()
  const textContract = buildVisibleTextContract(basePrompt)
  return [
    basePrompt,
    TEXT_RENDERING_FIDELITY_PROMPT,
    formatVisibleTextContractPrompt(textContract),
  ].filter(Boolean).join("\n\n")
}

function withLogoLayoutPrompt(prompt, logoRequested = shouldUseCompanyLogo()) {
  const requestText = String(prompt || "").trim()
  const textLockedPrompt = withTextRenderingFidelityPrompt(requestText)
  return logoRequested ? `${textLockedPrompt}\n\n${COMPANY_LOGO_LAYOUT_PROMPT}` : textLockedPrompt
}

function withEditPreservePrompt(prompt, logoRequested = shouldUseCompanyLogo()) {
  const basePrompt = withTextRenderingFidelityPrompt(prompt)
  const logoInstruction = logoRequested ? COMPANY_LOGO_LAYOUT_PROMPT : ""
  return [basePrompt, EDIT_PRESERVE_PROMPT, logoInstruction].filter(Boolean).join("\n\n")
}

function updatePromptConfirmButtonState() {
  if (!refs.submitPromptConfirmButton) {
    return
  }
  const hasText = Boolean(refs.promptConfirmTextInput?.value.trim())
  refs.submitPromptConfirmButton.disabled = !(refs.promptConfirmCheckbox && refs.promptConfirmCheckbox.checked && hasText)
}

function closePromptConfirmModal() {
  refs.promptConfirmModal?.classList.add("hidden")
  refs.promptConfirmModal?.setAttribute("aria-hidden", "true")
  refs.promptConfirmCheckbox && (refs.promptConfirmCheckbox.checked = false)
  syncModalOpenState()
  updatePromptConfirmButtonState()
}

function cancelPendingPromptConfirmation() {
  if (typeof state.promptConfirmCancel === "function") {
    state.promptConfirmCancel()
    return
  }
  closePromptConfirmModal()
}

function openPromptConfirmModal({ title, description, text }) {
  if (!refs.promptConfirmModal || !refs.promptConfirmTextInput) {
    return Promise.resolve(String(text || "").trim())
  }
  if (state.promptConfirmCancel || !refs.promptConfirmModal.classList.contains("hidden")) {
    // 弹窗已打开说明上一个提交流程还挂着自己的监听器；再叠一套会
    // 让旧流程的闭包在下一次确认时带着过期参数复活。
    return Promise.resolve(null)
  }
  prepareModalOpen()
  refs.promptConfirmTitle.textContent = title || "提交前确认提示词"
  refs.promptConfirmDescription.textContent = description || "请检查标题、地名、日期、正文和标点。"
  refs.promptConfirmTextInput.value = String(text || "").trim()
  if (refs.promptConfirmCheckbox) {
    refs.promptConfirmCheckbox.checked = false
  }
  refs.promptConfirmModal.classList.remove("hidden")
  refs.promptConfirmModal.setAttribute("aria-hidden", "false")
  syncModalOpenState()
  updatePromptConfirmButtonState()
  refs.promptConfirmTextInput.focus()
  refs.promptConfirmTextInput.setSelectionRange(0, 0)

  return new Promise((resolve) => {
    const cleanup = () => {
      refs.submitPromptConfirmButton?.removeEventListener("click", handleSubmit)
      refs.cancelPromptConfirmButton?.removeEventListener("click", handleCancel)
      refs.closePromptConfirmButton?.removeEventListener("click", handleCancel)
      refs.promptConfirmBackdrop?.removeEventListener("click", handleCancel)
      if (state.promptConfirmCancel === handleCancel) {
        state.promptConfirmCancel = null
      }
    }
    const handleSubmit = () => {
      const confirmedText = refs.promptConfirmTextInput.value.trim()
      if (!refs.promptConfirmCheckbox?.checked || !confirmedText) {
        updatePromptConfirmButtonState()
        return
      }
      cleanup()
      closePromptConfirmModal()
      resolve(confirmedText)
    }
    const handleCancel = () => {
      cleanup()
      closePromptConfirmModal()
      resolve(null)
    }
    refs.submitPromptConfirmButton?.addEventListener("click", handleSubmit)
    refs.cancelPromptConfirmButton?.addEventListener("click", handleCancel)
    refs.closePromptConfirmButton?.addEventListener("click", handleCancel)
    refs.promptConfirmBackdrop?.addEventListener("click", handleCancel)
    state.promptConfirmCancel = handleCancel
  })
}

async function confirmPromptBeforeRun(kind, text) {
  if (state.uiMode === "simple") {
    return String(text || "").trim()
  }
  const labels = {
    generate: {
      title: "生成海报前确认提示词",
      description: "请逐字检查海报标题、地名、日期、正文、序号和底部贴士。",
    },
    itinerary: {
      title: "生成路线图前确认提示词",
      description: "请核对标题、日期和每天的地点顺序。",
    },
    edit: {
      title: "开始编辑前确认提示词",
      description: "请逐字检查本次要修改的内容；模型会尽量只改这些文字描述的部分。",
    },
  }
  return openPromptConfirmModal({ ...(labels[kind] || labels.generate), text })
}

function syncSampleSegmentedButtons() {
  const activeCount = String(refs.generateSampleCountInput?.value || "1").trim() || "1"
  refs.sampleSegButtons?.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.sampleCount === activeCount)
  })
}

function updateGenerateSampleCountUI() {
  const hasReference = Boolean(generateReferenceImages().length)
  const isVariant = state.generateIntent === "variant"
  const disabled = hasReference || isVariant
  if (refs.generateSampleCountInput) {
    refs.generateSampleCountInput.disabled = disabled
  }
  refs.sampleSegButtons?.forEach((btn) => {
    btn.disabled = disabled
  })
  syncSampleSegmentedButtons()
  if (refs.generateSampleCountHint) {
    refs.generateSampleCountHint.textContent = isVariant
      ? "基于当前结果延展固定 1 张。"
      : hasReference
        ? "带参考图生成按参考模式输出。"
        : "纯文字生图可填 1-3。"
  }
}

function normalizeResponsesModel(value) {
  const model = String(value || "").trim()
  if (!model || model === "gpt-5.6-sol" || model === "gpt-5.5" || DEPRECATED_RESPONSES_MODELS.has(model)) {
    return state.serverConfig?.default_responses_model || DEFAULT_RESPONSES_MODEL
  }
  return model
}

function formatTimestamp(isoLike) {
  const date = new Date(isoLike)
  if (Number.isNaN(date.getTime())) {
    return ""
  }
  return date.toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function parseSizeValue(size) {
  const matched = /^(\d+)x(\d+)$/i.exec(String(size || "").trim())
  if (!matched) {
    return null
  }

  const width = Number.parseInt(matched[1], 10)
  const height = Number.parseInt(matched[2], 10)

  if (!Number.isInteger(width) || !Number.isInteger(height)) {
    return null
  }

  return { width, height }
}

function formatSizeValue(width, height) {
  return `${width}x${height}`
}

function formatActualSize(payload) {
  const width = Number(payload.saved_image_width)
  const height = Number(payload.saved_image_height)
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return ""
  }
  return formatSizeValue(width, height)
}

function isSameSize(requestedSize, actualSize) {
  const requested = parseSizeValue(requestedSize)
  const actual = parseSizeValue(actualSize)
  return Boolean(requested && actual && requested.width === actual.width && requested.height === actual.height)
}

function resolveSizeMismatchWarning(payload, actualSize) {
  const requestedSize = String(payload?.size || "").trim()
  const measuredMismatch = Boolean(
    requestedSize && requestedSize !== "auto" && actualSize && !isSameSize(requestedSize, actualSize),
  )
  if (payload?.size_mismatch !== true && !measuredMismatch) {
    return ""
  }
  const serverMessage = String(payload?.size_mismatch_message || "").trim()
  if (serverMessage) {
    return serverMessage
  }
  if (measuredMismatch) {
    return `上游返回尺寸为 ${actualSize}，与请求尺寸 ${requestedSize} 不一致。图片已按上游原始返回保存，本地没有缩放。`
  }
  const requestedDescription = requestedSize && requestedSize !== "auto" ? ` ${requestedSize}` : ""
  return `部分候选图与请求尺寸${requestedDescription}不一致。图片已按上游原始返回保存，本地没有缩放。`
}

function setGenerateSize(size) {
  if (String(size || "").trim() === "auto") {
    refs.generateWidthInput.value = ""
    refs.generateHeightInput.value = ""
    refs.generateSizePreset.value = "auto"
    updateVisualSizePicker("auto")
    if (typeof updateEditSizeStrategyBadge === "function") {
      updateEditSizeStrategyBadge()
    }
    return
  }
  const parsed = parseSizeValue(size) || { width: 1024, height: 1024 }
  refs.generateWidthInput.value = String(parsed.width)
  refs.generateHeightInput.value = String(parsed.height)
  refs.generateSizePreset.value = SIZE_PRESETS.includes(formatSizeValue(parsed.width, parsed.height))
    ? formatSizeValue(parsed.width, parsed.height)
    : "custom"
  updateVisualSizePicker(refs.generateSizePreset.value)
  if (typeof updateEditSizeStrategyBadge === "function") {
    updateEditSizeStrategyBadge()
  }
}

function syncSizePresetFromInputs() {
  const width = Number.parseInt(refs.generateWidthInput.value, 10)
  const height = Number.parseInt(refs.generateHeightInput.value, 10)
  if (!Number.isInteger(width) || !Number.isInteger(height)) {
    refs.generateSizePreset.value = "custom"
    return
  }
  const value = formatSizeValue(width, height)
  refs.generateSizePreset.value = SIZE_PRESETS.includes(value) ? value : "custom"
  // 自定义尺寸时要点亮"自定义"卡片；传原始 "WxH" 匹配不到任何选项。
  updateVisualSizePicker(refs.generateSizePreset.value)
}

function getGenerateSize() {
  if (refs.generateSizePreset.value === "auto" && !refs.generateWidthInput.value && !refs.generateHeightInput.value) {
    return "auto"
  }

  const width = Number.parseInt(refs.generateWidthInput.value, 10)
  const height = Number.parseInt(refs.generateHeightInput.value, 10)

  if (!Number.isInteger(width) || !Number.isInteger(height)) {
    throw new Error("请填写有效的宽高尺寸。")
  }

  if (width < 64 || height < 64) {
    throw new Error("宽高都不能小于 64。")
  }

  if (width > 3840 || height > 3840) {
    throw new Error("宽高都不能超过 3840。")
  }

  const ratio = Math.max(width, height) / Math.min(width, height)
  if (ratio > 3) {
    throw new Error("宽高比例不能超过 3:1。")
  }

  // 与服务端 MAX_EXACT_IMAGE_PIXELS 一致；不在这里拦，用户要等到
  // 确认弹窗提交后才收到一条裸像素数的 400。
  if (width * height > 8294400) {
    throw new Error("宽 × 高的总像素不能超过 3840x2160（约 829 万），请调小尺寸。")
  }

  return formatSizeValue(width, height)
}

function updateVisualSizePicker(value) {
  refs.visualSizeInputs.forEach((input) => {
    const selected = input.value === value
    input.checked = selected
    input.closest("label")?.classList.toggle("selected", selected)
  })
  refs.customSizeManualField?.classList.toggle("hidden", value !== "custom")
}

function getOpenAIImageOptions() {
  return {
    quality: "high",
    background: "auto",
    output_format: "png",
    moderation: "auto",
  }
}

function currentFormSnapshot() {
  return {
    activeMode: state.activeMode,
    generateIntent: state.generateIntent,
    imageTransport: getImageTransport(),
    promptMode: state.promptMode,
    promptRecipeId: refs.promptRecipeSelect?.value || state.selectedRecipeId || "",
    generatePrompt: refs.generatePromptInput.value,
    generateModel: refs.generateModelInput.value,
    generateSize: getSizeSnapshotValue(),
    generateSizePreset: refs.generateSizePreset.value,
    generateWidth: refs.generateWidthInput.value,
    generateHeight: refs.generateHeightInput.value,
    quality: "high",
    background: "auto",
    outputFormat: "png",
    outputCompression: "100",
    moderation: "auto",
    generateSampleCount: refs.generateSampleCountInput.value,
    itineraryTitle: refs.itineraryTitleInput?.value || "",
    itinerarySubtitle: refs.itinerarySubtitleInput?.value || "",
    itineraryLayout: refs.itineraryLayoutSelect?.value || "auto",
    itinerarySize: refs.itinerarySizeSelect?.value || "auto",
    itineraryTheme: normalizeItineraryStyleValue(refs.itineraryThemeSelect?.value),
    itineraryRouteProductId: refs.itineraryRouteProductIdInput?.value || "",
    itineraryDescription: refs.itineraryDescriptionInput?.value || "",
    itineraryLogoEnabled: refs.itineraryLogoEnabled?.checked !== false,
    itineraryExcludeGatewayEnabled: refs.itineraryExcludeGatewayEnabled?.checked !== false,
    logoOverlayEnabled: refs.logoOverlayEnabled.checked,
    itineraryIdEnabled: refs.itineraryIdEnabled?.checked || false,
    itineraryId: refs.itineraryIdInput?.value || "",
    editPrompt: refs.editPromptInput.value,
    editModel: refs.editModelInput.value,
  }
}

function getSizeSnapshotValue() {
  if (refs.generateSizePreset.value === "auto" && !refs.generateWidthInput.value && !refs.generateHeightInput.value) {
    return "auto"
  }
  if (refs.generateWidthInput.value && refs.generateHeightInput.value) {
    return `${refs.generateWidthInput.value}x${refs.generateHeightInput.value}`
  }
  return refs.generateSizePreset.value || "auto"
}

function applyFormSnapshot(snapshot) {
  if (!snapshot) {
    return
  }
  setImageTransport(snapshot.imageTransport || "images")
  state.promptMode = snapshot.promptMode || "free"
  refs.promptModeInputs.forEach((input) => {
    input.checked = input.value === state.promptMode
  })
  state.selectedRecipeId = snapshot.promptRecipeId || ""
  if (refs.promptRecipeSelect) {
    refs.promptRecipeSelect.value = state.selectedRecipeId
  }
  refs.generatePromptInput.value = snapshot.generatePrompt || ""
  refs.generateModelInput.value = snapshot.generateModel || state.serverConfig?.default_model || "gpt-image-2.5-sunburst"
  if (Object.hasOwn(snapshot, "generateWidth") || Object.hasOwn(snapshot, "generateHeight")) {
    refs.generateWidthInput.value = snapshot.generateWidth || ""
    refs.generateHeightInput.value = snapshot.generateHeight || ""
    refs.generateSizePreset.value = snapshot.generateSizePreset || snapshot.generateSize || "custom"
    updateVisualSizePicker(refs.generateSizePreset.value)
  } else {
    setGenerateSize(snapshot.generateSize || "auto")
  }
  refs.generateSampleCountInput.value = snapshot.generateSampleCount || "1"
  syncSampleSegmentedButtons()
  if (refs.itineraryTitleInput) {
    refs.itineraryTitleInput.value = snapshot.itineraryTitle || refs.itineraryTitleInput.value
  }
  if (refs.itinerarySubtitleInput) {
    refs.itinerarySubtitleInput.value = snapshot.itinerarySubtitle || refs.itinerarySubtitleInput.value
  }
  if (refs.itineraryLayoutSelect) {
    refs.itineraryLayoutSelect.value = snapshot.itineraryLayout || "auto"
  }
  if (refs.itinerarySizeSelect) {
    refs.itinerarySizeSelect.value = normalizeItinerarySizeValue(snapshot.itinerarySize)
  }
  if (refs.itineraryThemeSelect) {
    refs.itineraryThemeSelect.value = normalizeItineraryStyleValue(snapshot.itineraryTheme)
  }
  if (refs.itineraryRouteProductIdInput) {
    refs.itineraryRouteProductIdInput.value = snapshot.itineraryRouteProductId || ""
  }
  if (refs.itineraryDescriptionInput) {
    refs.itineraryDescriptionInput.value = snapshot.itineraryDescription || snapshot.itineraryStops || refs.itineraryDescriptionInput.value || AI_ITINERARY_EXAMPLE
  }
  if (refs.itineraryLogoEnabled) {
    refs.itineraryLogoEnabled.checked = snapshot.itineraryLogoEnabled !== false
  }
  if (refs.itineraryExcludeGatewayEnabled) {
    refs.itineraryExcludeGatewayEnabled.checked = snapshot.itineraryExcludeGatewayEnabled !== false
  }
  refs.logoOverlayEnabled.checked = snapshot.logoOverlayEnabled !== false
  if (refs.itineraryIdEnabled) {
    refs.itineraryIdEnabled.checked = Boolean(snapshot.itineraryIdEnabled)
  }
  if (refs.itineraryIdInput) {
    refs.itineraryIdInput.value = snapshot.itineraryId || ""
  }
  refs.editPromptInput.value = snapshot.editPrompt || ""
  refs.editModelInput.value = snapshot.editModel || state.serverConfig?.default_model || "gpt-image-2.5-sunburst"
  setGenerateIntent(snapshot.generateIntent || "fresh")
  setMode(snapshot.activeMode || "generate", { autoLoadLatest: false })
  updateLogoControlUI()
  updateItineraryIdControlUI()
  updatePromptCounters()
  updatePromptModeUI()
}

function rememberRegenerationRequest(kind, snapshot) {
  state.lastRegenerationRequest = {
    kind,
    snapshot: { ...snapshot },
  }
}

function isPlainSnapshotObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function mergeRerunDraftSnapshots(original, executionBaseline, latest) {
  if (!executionBaseline) {
    return { ...original }
  }
  const keys = new Set([
    ...Object.keys(original || {}),
    ...Object.keys(executionBaseline || {}),
    ...Object.keys(latest || {}),
  ])
  return Object.fromEntries([...keys].map((key) => {
    const originalValue = original?.[key]
    const baselineValue = executionBaseline?.[key]
    const latestValue = latest?.[key]
    if (isPlainSnapshotObject(baselineValue) && isPlainSnapshotObject(latestValue)) {
      return [key, mergeRerunDraftSnapshots(
        isPlainSnapshotObject(originalValue) ? originalValue : {},
        baselineValue,
        latestValue,
      )]
    }
    return [key, Object.is(latestValue, baselineValue) ? originalValue : latestValue]
  }))
}

async function rerunLastGeneration() {
  if (state.isBusy || state.rerunInProgress) {
    return
  }
  if (!state.lastRegenerationRequest) {
    setError("当前没有可复用的生成参数。")
    return
  }
  const userContextEpoch = state.userContextEpoch
  const currentSnapshot = currentFormSnapshot()
  const { kind, snapshot } = state.lastRegenerationRequest
  state.rerunInProgress = true
  state.rerunExecutionSnapshot = null
  state.suppressSettingsPersist = true
  window.clearTimeout(state.persistTimer)
  try {
    applyFormSnapshot(snapshot)
    if (kind === "edit") {
      await submitEdit()
    } else if (kind === "itinerary") {
      await submitAIItineraryMap()
    } else {
      await submitGenerate()
    }
  } finally {
    if (!userContextIsCurrent(userContextEpoch)) {
      return
    }
    const latestSnapshot = currentFormSnapshot()
    const restoredSnapshot = mergeRerunDraftSnapshots(
      currentSnapshot,
      state.rerunExecutionSnapshot,
      latestSnapshot,
    )
    state.suppressSettingsPersist = false
    try {
      applyFormSnapshot(restoredSnapshot)
    } finally {
      state.rerunExecutionSnapshot = null
      state.rerunInProgress = false
    }
  }
}

function getGenerateSampleCount() {
  const rawValue = refs.generateSampleCountInput.value.trim()
  if (!rawValue) {
    return 1
  }
  const parsed = Number(rawValue)
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 3) {
    throw new Error("生成数量必须在 1 到 3 之间。")
  }
  return parsed
}

function updateOpenAIOptionUI() {
  syncSampleSegmentedButtons()
}

function applyOpenAIOptions(payload) {
  return {
    ...payload,
    ...getOpenAIImageOptions(),
  }
}

function inferMimeFromDataUrl(dataUrl) {
  const matched = /^data:([^;]+);base64,/i.exec(dataUrl || "")
  return matched?.[1] || "image/png"
}

function estimateProgress(elapsedMs, phase) {
  if (phase === "preparing") {
    return Math.min(18, 6 + elapsedMs / 180)
  }
  if (phase === "uploading") {
    return Math.min(34, 18 + elapsedMs / 240)
  }
  if (phase === "waiting") {
    return Math.min(78, 34 + elapsedMs / 1250)
  }
  if (phase === "receiving") {
    return Math.min(92, 78 + elapsedMs / 500)
  }
  return 0
}

function progressHintForPhase(phase, label) {
  if (state.uiMode === "simple") {
    const elapsedMs = state.progressStartedAt ? performance.now() - state.progressStartedAt : 0
    if (phase === "preparing") {
      return "正在整理你填写的内容。"
    }
    if (phase === "uploading") {
      return "图片和内容已提交，正在开始生成。"
    }
    if (phase === "waiting" && elapsedMs >= 5 * 60 * 1000) {
      return "等待时间较长，上游偶尔排队，可点中断后重试。"
    }
    if (phase === "waiting") {
      return refs.simpleTimingEstimate?.textContent || "通常需要 1–3 分钟"
    }
    if (phase === "receiving") {
      return "图片已返回，正在保存成品。"
    }
  }
  const expectedCount = Math.max(1, Number(state.progressExpectedCount) || 1)
  if (phase === "waiting" && expectedCount > 1 && state.progressStartedAt) {
    const elapsedSeconds = Math.max(0, (performance.now() - state.progressStartedAt) / 1000)
    const estimatePerImage = Math.max(60, Number(state.progressEstimatedSecondsPerImage) || 210)
    const estimatedTotal = estimatePerImage * expectedCount
    const currentImage = Math.min(expectedCount, Math.max(1, Math.floor(elapsedSeconds / estimatePerImage) + 1))
    const remainingSeconds = Math.max(0, estimatedTotal - elapsedSeconds)
    return `正在生成第 ${currentImage}/${expectedCount} 张，预计还需要约 ${formatDuration(remainingSeconds)} 完成全部候选。`
  }
  if (phase === "preparing") {
    return "正在整理参数和本地输入。"
  }
  if (phase === "uploading") {
    return "请求已交给本地代理，正在连接上游接口。"
  }
  if (phase === "waiting") {
    return UPSTREAM_RETRY_HINT
  }
  if (phase === "receiving") {
    return "上游已响应，正在解析结果并保存到本地。"
  }
  return label || "等待操作。"
}

function formatDuration(seconds) {
  const safeSeconds = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(safeSeconds / 60)
  const rest = safeSeconds % 60
  if (minutes <= 0) {
    return `${rest} 秒`
  }
  return `${minutes} 分 ${rest} 秒`
}

function renderProgress() {
  if (!state.progressStartedAt) {
    return
  }

  const elapsedMs = performance.now() - state.progressStartedAt
  const progress = estimateProgress(elapsedMs, state.progressPhase)
  const hint = progressHintForPhase(state.progressPhase, state.progressLabel)
  refs.requestProgressFill.style.width = `${progress.toFixed(1)}%`
  refs.progressElapsed.textContent = `${(elapsedMs / 1000).toFixed(1)}s`
  refs.resultTiming.textContent = `请求进行中 ${(elapsedMs / 1000).toFixed(1)}s`
  refs.progressStageLabel.textContent = state.progressLabel || "处理中"
  refs.progressHint.textContent = hint
  if (state.progressPhase === "waiting") {
    refs.resultPreviewEmpty.textContent = hint
  }
  refs.generationOverlayTitle.textContent = state.progressLabel || "处理中"
  refs.generationOverlaySubtitle.textContent = hint
  renderGenerationOverlaySteps(state.progressPhase)
  refs.generationOrbit?.style.setProperty("--progress-degrees", `${(progress * 3.6).toFixed(1)}deg`)
  refs.generationOrbit?.setAttribute("data-progress", `${Math.round(progress)}%`)
}

function renderGenerationOverlaySteps(activePhase = state.progressPhase) {
  const order = ["preparing", "uploading", "waiting", "receiving"]
  const activeIndex = Math.max(0, order.indexOf(activePhase))
  refs.generationOverlaySteps?.querySelectorAll("[data-progress-step]").forEach((item) => {
    const step = item.dataset.progressStep || ""
    const stepIndex = order.indexOf(step)
    item.classList.toggle("active", stepIndex === activeIndex || (step === "waiting" && activePhase === "uploading"))
    item.classList.toggle("done", stepIndex >= 0 && stepIndex < activeIndex)
  })
}

function updateGenerationOverlay(title, subtitle, phase = state.progressPhase) {
  if (refs.generationOverlayTitle) {
    refs.generationOverlayTitle.textContent = title
  }
  if (refs.generationOverlaySubtitle) {
    refs.generationOverlaySubtitle.textContent = subtitle
  }
  renderGenerationOverlaySteps(phase)
}

function setProgressPhase(phase, label) {
  if (!state.isBusy) {
    return
  }
  state.progressPhase = phase
  state.progressLabel = label
  updateGenerationOverlay(label, progressHintForPhase(phase, label), phase)
  renderProgress()
}

function startProgress(label, options = {}) {
  window.clearInterval(state.progressTimer)
  state.progressStartedAt = performance.now()
  state.progressPhase = "preparing"
  state.progressLabel = label
  state.progressExpectedCount = Math.max(1, Number(options.expectedCount) || 1)
  state.progressEstimatedSecondsPerImage = Math.max(60, Number(options.estimatedSecondsPerImage) || 210)
  refs.progressInspectorItem.classList.remove("hidden")
  refs.generationOverlay.classList.remove("hidden")
  refs.resultPreviewTrigger.classList.add("preview-frame-busy")
  refs.requestProgressFill.style.width = "6%"
  refs.generationOrbit?.style.setProperty("--progress-degrees", "21.6deg")
  refs.generationOrbit?.setAttribute("data-progress", "6%")
  refs.progressElapsed.textContent = "0.0s"
  refs.progressStageLabel.textContent = label
  refs.progressHint.textContent = progressHintForPhase("preparing", label)
  updateGenerationOverlay(label, progressHintForPhase("preparing", label), "preparing")
  state.progressTimer = window.setInterval(renderProgress, 100)
}

function setPendingResultFailure(message, details = "") {
  const safeMessage = String(message || "生成失败，请稍后再试。").trim()
  const safeDetails = String(details || "").trim()
  refs.resultPreviewLabel.textContent = "生成失败"
  refs.resultImage.removeAttribute("src")
  refs.resultImage.classList.remove("visible")
  refs.resultPreviewEmpty.classList.remove("hidden")
  refs.resultPreviewEmpty.classList.add("failure")
  refs.resultPreviewEmpty.textContent = safeMessage
  refs.resultTiming.textContent = "已多次尝试仍未成功"
  refs.resultStorage.textContent = safeDetails ? "可展开错误详情查看技术信息。" : ""
  updateGenerationOverlay("生成失败", safeMessage, "receiving")
  refs.requestProgressFill.style.width = "100%"
  refs.generationOrbit?.style.setProperty("--progress-degrees", "360deg")
  refs.generationOrbit?.setAttribute("data-progress", "失败")
}

function stopProgress({ cancelled = false } = {}) {
  window.clearInterval(state.progressTimer)
  state.progressTimer = null
  state.progressStartedAt = 0
  state.progressPhase = "idle"
  state.progressExpectedCount = 1
  refs.requestProgressFill.style.width = cancelled ? "0%" : "100%"
  refs.generationOrbit?.style.setProperty("--progress-degrees", cancelled ? "0deg" : "360deg")
  refs.generationOrbit?.setAttribute("data-progress", cancelled ? "0%" : "100%")
  window.setTimeout(() => {
    if (state.isBusy) {
      return
    }
    refs.progressInspectorItem.classList.add("hidden")
    refs.generationOverlay.classList.add("hidden")
    refs.resultPreviewTrigger.classList.remove("preview-frame-busy")
    refs.requestProgressFill.style.width = "0%"
    refs.generationOrbit?.style.setProperty("--progress-degrees", "0deg")
    refs.generationOrbit?.setAttribute("data-progress", "0%")
    renderGenerationOverlaySteps("idle")
  }, 420)
}

function setBusy(isBusy, label, options = {}) {
  if (isBusy && state.rerunInProgress && !state.rerunExecutionSnapshot) {
    state.rerunExecutionSnapshot = currentFormSnapshot()
  }
  state.isBusy = isBusy
  if (isBusy) {
    refs.newVersionBanner?.classList.add("hidden")
  }
  if (isBusy && state.uiMode === "simple") {
    markSimpleChecklistStep(2)
  }
  if (!isBusy) {
    state.activeRequestController = null
    refs.cancelRequestButton.textContent = "中断生成"
    if (refs.overlayCancelButton) {
      refs.overlayCancelButton.textContent = "中断生成"
    }
    ;[refs.simpleCancelButton, refs.simpleTplCancelButton, refs.editCancelButton, refs.itineraryCancelButton, refs.promoCancelBgButton, refs.coverCancelBgButton].forEach((btn) => {
      if (btn) btn.textContent = "中断生成"
    })
  }
  refs.generateButton.disabled = isBusy
  if (refs.promoGenerateBgButton) {
    refs.promoGenerateBgButton.disabled = isBusy
  }
  if (refs.coverGenerateBgButton) {
    refs.coverGenerateBgButton.disabled = isBusy
  }
  if (refs.simpleTplSubmitButton) {
    refs.simpleTplSubmitButton.disabled = isBusy
  }
  refs.editButton.disabled = isBusy
  refs.generateTab.disabled = isBusy
  if (refs.coverTab) {
    refs.coverTab.disabled = isBusy
  }
  if (refs.promoTab) {
    refs.promoTab.disabled = isBusy
  }
  refs.editTab.disabled = isBusy
  if (refs.itineraryTab) {
    refs.itineraryTab.disabled = isBusy
  }
  if (refs.uiModeToggleButton) {
    refs.uiModeToggleButton.disabled = isBusy
  }
  if (refs.simpleBackButton) {
    refs.simpleBackButton.disabled = isBusy
  }
  if (refs.simpleTplBackButton) {
    refs.simpleTplBackButton.disabled = isBusy
  }
  if (refs.clearGenerateButton) {
    refs.clearGenerateButton.disabled = isBusy
  }
  if (refs.clearEditButton) {
    refs.clearEditButton.disabled = isBusy
  }
  if (refs.clearItineraryMapButton) {
    refs.clearItineraryMapButton.disabled = isBusy
  }
  refs.simpleScenarioGrid?.querySelectorAll(".simple-scenario-card").forEach((card) => {
    if (!card.dataset.latestFileReadChannel) {
      card.disabled = isBusy
    }
  })
  refs.navModeButtons?.forEach((button) => {
    button.disabled = isBusy
  })
  if (refs.renderItineraryMapButton) {
    refs.renderItineraryMapButton.disabled = isBusy
  }
  refs.simpleModePanel?.setAttribute("aria-busy", String(isBusy))
  refs.simpleScenarioForm?.setAttribute("aria-busy", String(isBusy))
  refs.simpleGlobalTemplateForm?.setAttribute("aria-busy", String(isBusy))
  refs.simpleWorkflowSteps[0]?.parentElement?.setAttribute("aria-busy", String(isBusy))
  refs.resultPanel?.setAttribute("aria-busy", String(isBusy))
  syncSimpleBusyControls(isBusy)
  syncLatestFileReadControls()
  ;[
    refs.cancelRequestButton,
    refs.simpleCancelButton,
    refs.simpleTplCancelButton,
    refs.editCancelButton,
    refs.itineraryCancelButton,
    refs.promoCancelBgButton,
    refs.coverCancelBgButton,
  ].forEach((btn) => {
    btn?.classList.toggle("hidden", !isBusy)
    if (btn) {
      btn.disabled = !isBusy
    }
  })
  refs.overlayCancelButton?.classList.toggle("hidden", !isBusy)
  if (refs.overlayCancelButton) {
    refs.overlayCancelButton.disabled = !isBusy
  }
  refs.requestStatus.textContent = label
  refs.requestBadge.textContent = label
  refs.requestBadge.className = `status-badge ${isBusy ? "working" : "idle"}`
  if (isBusy) {
    state.activeRequestCancelled = false
    startProgress(options.progressLabel || label, options)
  } else {
    stopProgress({ cancelled: options.cancelled === true })
  }
  renderSimpleGenerateButton()
  updateSimpleResultSurface()
}

function cancelActiveRequest() {
  if (!state.isBusy) {
    return
  }
  state.activeRequestCancelled = true
  appendDebugLine("用户已中断当前生成")
  setProgressPhase("receiving", "正在中断生成")
  refs.cancelRequestButton.disabled = true
  refs.cancelRequestButton.textContent = "正在中断"
  if (refs.overlayCancelButton) {
    refs.overlayCancelButton.disabled = true
    refs.overlayCancelButton.textContent = "正在中断"
  }
  state.activeRequestController?.abort()
}

function ensureRequestNotCancelled() {
  if (!state.activeRequestCancelled) {
    return
  }
  const requestError = new Error("用户已中断当前生成。")
  requestError.cancelled = true
  throw requestError
}

function setError(message = "", details = "") {
  refs.errorMessage.classList.remove("neutral")
  refs.errorMessage.textContent = message
  if (refs.promoErrorMessage) {
    refs.promoErrorMessage.textContent = message
    refs.promoErrorMessage.classList.toggle("hidden", !message)
  }
  if (refs.simpleResultAlertText) {
    refs.simpleResultAlertText.textContent = message
  }
  refs.simpleResultAlert?.classList.toggle("hidden", !message)
  // Keep the alert to one plain-language sentence; technical details (raw
  // upstream JSON, stack-ish text) go into a collapsed panel so non-technical
  // users aren't faced with a scary wall of text, while a helper can still
  // expand it when needed.
  const hasDetails = Boolean(message && details)
  if (refs.errorDetails) {
    refs.errorDetails.classList.toggle("hidden", !hasDetails)
    if (!hasDetails) {
      refs.errorDetails.open = false
    }
  }
  if (refs.errorDetailsText) {
    refs.errorDetailsText.textContent = hasDetails ? details : ""
  }
}

function errorDetailsWithRequestId(data = {}) {
  const details = data.details || ""
  const requestId = data.request_id || ""
  if (!requestId) {
    return details
  }
  return details ? `${details}\n\nrequest_id: ${requestId}` : `request_id: ${requestId}`
}

function isLocalAuthUnauthorized(response, data) {
  return response.status === 401 && data?.code === "unauthorized"
}

function setStatusMessage(message = "") {
  if (!refs.toastMessage || !message) {
    return
  }
  if (refs.toastMessageText) {
    refs.toastMessageText.textContent = message
  } else {
    refs.toastMessage.textContent = message
  }
  window.clearTimeout(state.toastHideTimer)
  refs.toastMessage.classList.remove("hidden")
  window.requestAnimationFrame(() => refs.toastMessage?.classList.add("is-visible"))
  window.clearTimeout(state.toastTimer)
  state.toastTimer = window.setTimeout(() => {
    refs.toastMessage?.classList.remove("is-visible")
    state.toastHideTimer = window.setTimeout(() => {
      refs.toastMessage?.classList.add("hidden")
    }, 200)
  }, 2600)
}

function normalizeRestoredReviewState(review, kind) {
  if (!review || typeof review !== "object") {
    return null
  }
  if (["检查中", "等待检查"].includes(review.status)) {
    return {
      status: "未检查",
      text: kind === "text"
        ? "页面刷新已终止上一次文字检查，下载前请重新核对文字。"
        : "页面刷新已终止上一次版权检查，下载前请重新核对。",
      hidden: false,
    }
  }
  return { ...review }
}

function normalizePendingReviewSnapshot(snapshot) {
  const candidateReviewStates = Object.fromEntries(
    Object.entries(snapshot.candidateReviewStates || {}).map(([index, review]) => [
      index,
      {
        copyrightRisk: normalizeRestoredReviewState(review?.copyrightRisk, "copyright"),
        textFidelity: normalizeRestoredReviewState(review?.textFidelity, "text"),
      },
    ])
  )
  return {
    ...snapshot,
    copyrightRisk: normalizeRestoredReviewState(snapshot.copyrightRisk, "copyright"),
    textFidelity: normalizeRestoredReviewState(snapshot.textFidelity, "text"),
    candidateReviewStates,
  }
}

function reviewStatusNeedsRetry(review) {
  return !review || ["等待检查", "检查中", "未检查", "检查失败"].includes(review.status)
}

function rememberCandidateReview(candidateIndex, key, review) {
  if (!Number.isInteger(candidateIndex) || candidateIndex < 0) {
    return
  }
  const previous = state.candidateReviewStates[candidateIndex] || {}
  state.candidateReviewStates = {
    ...state.candidateReviewStates,
    [candidateIndex]: {
      ...previous,
      [key]: { ...review },
    },
  }
}

function reviewPayloadForCandidate() {
  return state.lastReviewPayload ? structuredClone(state.lastReviewPayload) : null
}

function simpleReviewText(kind, status, text) {
  if (state.uiMode !== "simple") {
    return text
  }
  const cleanStatus = String(status || "").trim()
  if (cleanStatus === "未检查") {
    return text || ""
  }
  const tone = classifyReviewPanelTone(cleanStatus, text)
  const count = String(text || "").match(/(\d+)\s*处/)
  if (tone === "pending") {
    return kind === "text" ? "正在自动核对画面文字…" : "正在自动检查素材版权风险…"
  }
  const lead = kind === "text"
    ? count
      ? `检查了图里的字，有 ${count[1]} 处要注意。`
      : tone === "pass"
        ? "检查了图里的字，暂未发现明显问题。"
        : "画面文字建议人工复核。"
    : tone === "pass"
      ? "检查了图片版权，暂未发现明显风险。"
      : "图片版权建议人工复核。"
  return `${lead}${text ? ` ${text}` : ""}`
}

function renderReviewCopyForMode() {
  if (refs.copyrightRiskText) {
    refs.copyrightRiskText.textContent = simpleReviewText(
      "copyright",
      state.copyrightRisk?.status || "",
      state.copyrightRisk?.text || "",
    )
  }
  if (refs.textFidelityText) {
    refs.textFidelityText.textContent = simpleReviewText(
      "text",
      state.textFidelity?.status || "",
      state.textFidelity?.text || "",
    )
  }
  if (refs.simpleReviewSummary && refs.simpleReviewSummaryText) {
    const visibleReviews = [
      state.copyrightRisk?.hidden === false ? { kind: "copyright", ...state.copyrightRisk } : null,
      state.textFidelity?.hidden === false ? { kind: "text", ...state.textFidelity } : null,
    ].filter(Boolean)
    if (!visibleReviews.length || visibleReviews.every((item) => item.status === "等待检查")) {
      refs.simpleReviewSummaryText.textContent = ""
      refs.simpleReviewSummary.classList.add("hidden")
    } else if (visibleReviews.some((item) => ["检查中", "等待检查"].includes(item.status))) {
      refs.simpleReviewSummary.className = "ux-alert ux-alert-info simple-review-summary"
      refs.simpleReviewSummaryText.textContent = "正在自动检查文字准确性与版权风险…"
    } else {
      const hasAttention = visibleReviews.some((item) =>
        /高风险|中风险|不通过|不一致|缺失|疑似错误|错字|漏字|失败|未检查/.test(`${item.status} ${item.text}`),
      )
      refs.simpleReviewSummary.className = hasAttention
        ? "ux-alert ux-alert-warning simple-review-summary"
        : "ux-alert ux-alert-success simple-review-summary"
      refs.simpleReviewSummaryText.textContent = visibleReviews
        .map((item) => simpleReviewText(item.kind, item.status || "", item.text || ""))
        .join(" ")
    }
  }
}

function setRiskPanel(status, text, { hidden = false, candidateIndex = null } = {}) {
  state.copyrightRisk = { status, text, hidden }
  rememberCandidateReview(candidateIndex, "copyrightRisk", state.copyrightRisk)
  refs.copyrightRiskPanel?.classList.toggle("hidden", hidden)
  if (typeof applyReviewPanelTone === "function") {
    applyReviewPanelTone(refs.copyrightRiskPanel, status, text)
  }
  if (refs.copyrightRiskStatus) {
    refs.copyrightRiskStatus.textContent = status
  }
  renderReviewCopyForMode()
  scheduleWorkspacePersist()
}

function setTextFidelityPanel(status, text, { hidden = false, candidateIndex = null } = {}) {
  state.textFidelity = { status, text, hidden }
  rememberCandidateReview(candidateIndex, "textFidelity", state.textFidelity)
  refs.textFidelityPanel?.classList.toggle("hidden", hidden)
  if (typeof applyReviewPanelTone === "function") {
    applyReviewPanelTone(refs.textFidelityPanel, status, text)
  }
  if (refs.textFidelityStatus) {
    refs.textFidelityStatus.textContent = status
  }
  renderReviewCopyForMode()
  scheduleWorkspacePersist()
}

function restoreCopyrightRiskPanel() {
  const risk = state.copyrightRisk || {}
  setRiskPanel(
    risk.status || "等待检查",
    risk.text || "生成完成后自动检查。",
    { hidden: risk.hidden !== false },
  )
}

function restoreTextFidelityPanel() {
  const fidelity = state.textFidelity || {}
  setTextFidelityPanel(
    fidelity.status || "等待检查",
    fidelity.text || "生成完成后自动检查用户文案。",
    { hidden: fidelity.hidden !== false },
  )
}

function updateGenerateReferenceUI() {
  const hasStyle = Boolean(state.styleReferenceImage)
  const hasMaterial = Boolean(state.materialReferenceImage)
  const hasReference = Boolean(state.generateReferenceImage || hasStyle || hasMaterial)
  refs.styleReferenceDropzone.classList.toggle("ready", hasStyle)
  refs.materialReferenceDropzone.classList.toggle("ready", hasMaterial)
  refs.clearGenerateReferenceButton.classList.toggle("hidden", !hasReference)
  if (refs.referenceSummaryBadge) {
    const refCount = (hasStyle ? 1 : 0) + (hasMaterial ? 1 : 0) || (hasReference ? 1 : 0)
    refs.referenceSummaryBadge.textContent = refCount > 0 ? `已添加 ${refCount} 张` : "未添加"
    refs.referenceSummaryBadge.classList.toggle("has-ref", refCount > 0)
  }
  if (hasReference && refs.referenceAssetsDetails) {
    refs.referenceAssetsDetails.open = true
  }

  if (hasStyle) {
    refs.styleReferenceTitle.textContent = "已加载风格模板"
    refs.styleReferenceMeta.textContent = state.styleReferenceImage.description || state.styleReferenceImage.name
  } else {
    refs.styleReferenceTitle.textContent = "左：风格模板"
    refs.styleReferenceMeta.textContent = "取色调、材质、光影和版式氛围。"
  }

  if (hasMaterial) {
    refs.materialReferenceTitle.textContent = "已加载素材图"
    refs.materialReferenceMeta.textContent = state.materialReferenceImage.description || state.materialReferenceImage.name
  } else {
    refs.materialReferenceTitle.textContent = "右：素材图"
    refs.materialReferenceMeta.textContent = "保留主体、结构、文字和可识别信息。"
  }

  if (hasStyle && hasMaterial) {
    refs.generateReferenceMeta.textContent = "将按左图风格处理右图素材，默认返回 3 张候选效果图。"
  } else if (hasStyle || hasMaterial || state.generateReferenceImage) {
    refs.generateReferenceMeta.textContent = "请补齐左右两张图以生成 3 张风格效果图；仅一张图时按单参考图生成。"
  } else {
    refs.generateReferenceMeta.textContent = "两张都上传时默认生成 3 张效果图；仅上传右侧素材时按单参考图生成。"
  }

  updateGenerateIntentUI()
  updateGenerateSampleCountUI()
}

function setGenerateReferenceImage(
  asset,
  { showPreview = state.activeMode === "generate", preserveLatestFileRead = false } = {},
) {
  if (!preserveLatestFileRead) {
    invalidateLatestFileReadChannel(FILE_READ_CHANNELS.generateReference)
  }
  state.generateReferenceImage = cloneImageAsset(asset)
  updateGenerateReferenceUI()
  if (showPreview && getAssetDisplaySrc(state.generateReferenceImage)) {
    applySourcePreview(state.generateReferenceImage, "参考图")
  }
  scheduleWorkspacePersist()
}

function setStyleReferenceImage(
  asset,
  { showPreview = state.activeMode === "generate", preserveLatestFileRead = false } = {},
) {
  if (!preserveLatestFileRead) {
    invalidateLatestFileReadChannel(FILE_READ_CHANNELS.styleReference)
  }
  state.styleReferenceImage = cloneImageAsset(asset, { role: "style_template" })
  state.generateReferenceImage = state.materialReferenceImage || state.styleReferenceImage
  updateGenerateReferenceUI()
  if (showPreview && getAssetDisplaySrc(state.styleReferenceImage)) {
    applySourcePreview(state.styleReferenceImage, "风格模板")
  }
  scheduleWorkspacePersist()
}

function setMaterialReferenceImage(
  asset,
  { showPreview = state.activeMode === "generate", preserveLatestFileRead = false } = {},
) {
  if (!preserveLatestFileRead) {
    invalidateLatestFileReadChannel(FILE_READ_CHANNELS.materialReference)
  }
  state.materialReferenceImage = cloneImageAsset(asset, { role: "material" })
  state.generateReferenceImage = state.materialReferenceImage
  updateGenerateReferenceUI()
  if (showPreview && getAssetDisplaySrc(state.materialReferenceImage)) {
    applySourcePreview(state.materialReferenceImage, "素材图")
  }
  scheduleWorkspacePersist()
}

function clearGenerateReferenceImage({ clearInput = true } = {}) {
  invalidateLatestFileReadChannels(
    FILE_READ_CHANNELS.styleReference,
    FILE_READ_CHANNELS.materialReference,
    FILE_READ_CHANNELS.generateReference,
  )
  state.generateReferenceImage = null
  state.styleReferenceImage = null
  state.materialReferenceImage = null
  if (clearInput) {
    refs.styleReferenceInput.value = ""
    refs.materialReferenceInput.value = ""
  }
  updateGenerateReferenceUI()
  if (state.activeMode === "generate") {
    clearSourcePreview("原图")
  }
  scheduleWorkspacePersist()
}

function clearSourcePreview(label = state.activeMode === "edit" ? "输入图" : "原图") {
  state.displayedSourceImage = null
  refs.sourcePreviewLabel.textContent = label
  refs.sourcePreviewImage.removeAttribute("src")
  refs.sourcePreviewImage.classList.remove("visible")
  refs.sourcePreviewEmpty.classList.remove("hidden")
  refs.sourcePreviewEmpty.textContent = state.activeMode === "edit"
    ? "当前没有可作为输入的图片。生成成功后切到编辑模式会自动带入；也可以手动上传。"
    : "切到编辑模式并上传图片后，这里会显示原图。"
}

function applySourcePreview(asset, label = "输入图") {
  const previewSrc = getAssetDisplaySrc(asset)
  if (!previewSrc) {
    clearSourcePreview(label)
    updatePreviewAvailability()
    return
  }

  state.displayedSourceImage = cloneImageAsset(asset)
  refs.sourcePreviewLabel.textContent = label
  refs.sourcePreviewImage.src = previewSrc
  refs.sourcePreviewImage.classList.add("visible")
  refs.sourcePreviewEmpty.classList.add("hidden")
  updatePreviewAvailability()
}

function updateEditSourceUI() {
  refs.imageDropzone.classList.toggle("ready", Boolean(state.editImage))

  if (state.editImage) {
    if (state.editImage.origin === "result") {
      refs.imageDropzoneTitle.textContent = "已自动读取最新结果"
      refs.imageDropzoneSubtitle.textContent = "直接输入编辑指令即可；如果要换图，点击这里选择或拖拽替换。"
    } else {
      refs.imageDropzoneTitle.textContent = "已加载待编辑图片"
      refs.imageDropzoneSubtitle.textContent = "现在就能直接编辑；如果要换图，点击这里选择或拖拽替换。"
    }

    refs.editImageMeta.textContent = state.editImage.description || state.editImage.name
    return
  }

  if (state.lastResultImage) {
    refs.imageDropzoneTitle.textContent = "切到编辑模式会自动使用最新结果"
    refs.imageDropzoneSubtitle.textContent = "也可以点击这里选择或拖拽其他图片。"
    refs.editImageMeta.textContent = ""
    return
  }

  refs.imageDropzoneTitle.textContent = "拖拽图片到这里，或点击选择"
  refs.imageDropzoneSubtitle.textContent = "也支持在编辑模式下直接粘贴剪贴板图片"
  refs.editImageMeta.textContent = ""
  updateWorkflowStatus()
}

function updateEditMaskUI() {
  const hasMask = Boolean(state.editMaskImage)
  refs.maskDropzone.classList.toggle("ready", hasMask)
  refs.clearEditMaskButton.classList.toggle("hidden", !hasMask)

  if (hasMask) {
    refs.maskDropzoneTitle.textContent = "已加载编辑 mask"
    refs.maskDropzoneSubtitle.textContent = "透明区域会被重新生成；不透明区域用于约束保留。"
    refs.editMaskMeta.textContent = state.editMaskImage.description || state.editMaskImage.name
    return
  }

  refs.maskDropzoneTitle.textContent = "可选：上传透明区域 mask"
  refs.maskDropzoneSubtitle.textContent = "透明区域会被模型重新生成；留空则按整图编辑。"
  refs.editMaskMeta.textContent = ""
}

function setEditImage(
  asset,
  {
    showPreview = state.activeMode === "edit",
    previewLabel = "输入图",
    preserveLatestFileRead = false,
  } = {},
) {
  if (!preserveLatestFileRead) {
    invalidateLatestFileReadChannel(FILE_READ_CHANNELS.editImage)
  }
  state.editImage = cloneImageAsset(asset)
  if (
    state.editMaskImage
    && (!asset || (asset.width && state.editMaskImage.width && (asset.width !== state.editMaskImage.width || asset.height !== state.editMaskImage.height)))
  ) {
    clearEditMaskImage()
  }
  updateEditSourceUI()
  if (state.activeMode === "edit" && typeof syncEditSizeFromStrategy === "function") {
    syncEditSizeFromStrategy()
  } else if (typeof updateEditSizeStrategyBadge === "function") {
    updateEditSizeStrategyBadge()
  }

  if (showPreview) {
    applySourcePreview(state.editImage, previewLabel)
  }

  scheduleWorkspacePersist()
}

function setEditMaskImage(asset, { preserveLatestFileRead = false } = {}) {
  if (!preserveLatestFileRead) {
    invalidateLatestFileReadChannel(FILE_READ_CHANNELS.editMask)
  }
  state.editMaskImage = cloneImageAsset(asset)
  updateEditMaskUI()
  scheduleWorkspacePersist()
}

function clearEditMaskImage({ clearInput = true } = {}) {
  invalidateLatestFileReadChannel(FILE_READ_CHANNELS.editMask)
  state.editMaskImage = null
  if (clearInput) {
    refs.editMaskInput.value = ""
  }
  updateEditMaskUI()
  scheduleWorkspacePersist()
}

function useLastResultAsEditSource({ showPreview = true, focus = false } = {}) {
  invalidateLatestFileReadChannel(FILE_READ_CHANNELS.editImage)
  if (!state.lastResultImage) {
    return false
  }

  const inputAsset = modelInputAssetForLogoWorkflow(state.lastResultImage)
  const usesBaseImage = inputAsset !== state.lastResultImage
  const asset = cloneImageAsset(inputAsset, {
    origin: "result",
    generatedImageId: state.lastResultImage.generatedImageId,
    sourceGeneratedImageId: state.lastResultImage.sourceGeneratedImageId || null,
    description: usesBaseImage
      ? `自动使用未贴 LOGO 的主体图 · ${inputAsset.name}`
      : `自动使用最新结果 · ${inputAsset.name}`,
  })
  setEditImage(asset, { showPreview, previewLabel: "输入图" })

  if (!refs.editModelInput.value.trim() && state.lastResultModel) {
    refs.editModelInput.value = state.lastResultModel
  }

  if (focus && !refs.editPromptInput.value.trim()) {
    refs.editPromptInput.value = [
      "请基于当前图做精细修改：",
      "- 只修改我接下来明确说明的部分；",
      "- 保留现有构图、路线、地点、日期、距离标注、交通工具图标、文字层级和整体风格；",
      "- 保留 6 人游 LOGO 安全区，最终 LOGO 由程序使用官方 PNG 原样贴入，不要重绘或改造 LOGO。",
      "",
      "需要修改：",
    ].join("\n")
    updatePromptCounters()
  }

  if (focus) {
    refs.editPromptInput.focus()
  }

  setError("")
  return true
}

function setMode(mode, options = {}) {
  const previousMode = state.activeMode
  if (previousMode !== mode) {
    invalidateLatestFileReads()
  }
  state.activeMode = mode

  refs.generateTab.classList.toggle("active", mode === "generate")
  refs.coverTab?.classList.toggle("active", mode === "cover")
  refs.promoTab?.classList.toggle("active", mode === "promo")
  refs.editTab.classList.toggle("active", mode === "edit")
  refs.itineraryTab?.classList.toggle("active", mode === "itinerary")
  refs.navModeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode)
  })
  refs.generatePanel.classList.toggle("hidden", mode !== "generate")
  refs.coverPanel?.classList.toggle("hidden", mode !== "cover")
  refs.promoPanel?.classList.toggle("hidden", mode !== "promo")
  refs.editPanel.classList.toggle("hidden", mode !== "edit")
  refs.itineraryPanel?.classList.toggle("hidden", mode !== "itinerary")
  const showPromoStage = state.uiMode !== "simple" && mode === "promo"
  const showCoverStage = state.uiMode !== "simple" && mode === "cover"
  refs.promoStagePanel?.classList.toggle("hidden", !showPromoStage)
  refs.coverStagePanel?.classList.toggle("hidden", !showCoverStage)
  refs.resultPanel?.classList.toggle("hidden", showPromoStage || showCoverStage)
  if (mode === "promo") {
    void ensurePromoLogoImagesLoaded()
    syncPromoControlsFromState()
    redrawPromoStage()
  }
  if (mode === "cover") {
    void ensurePromoLogoImagesLoaded()
    syncCoverControlsFromState({ rebuildLists: true })
    redrawCoverStage()
  }
  refs.sourcePreviewCard.classList.toggle("subtle", mode !== "edit")

  if (mode === "edit" && previousMode !== "edit" && options.autoLoadLatest !== false && state.lastResultImage) {
    useLastResultAsEditSource({ showPreview: true })
  } else if (mode === "generate" && getAssetDisplaySrc(state.materialReferenceImage || state.generateReferenceImage || state.styleReferenceImage)) {
    applySourcePreview(state.materialReferenceImage || state.generateReferenceImage || state.styleReferenceImage, state.materialReferenceImage ? "素材图" : "参考图")
  } else if (mode !== "edit" && state.lastResultMode !== "edit") {
    clearSourcePreview("原图")
  }

  if (mode === "edit" && !state.displayedSourceImage && getAssetDisplaySrc(state.editImage)) {
    applySourcePreview(state.editImage, "输入图")
  }
  if (typeof syncEditSizeFromStrategy === "function") {
    syncEditSizeFromStrategy({ leavingEditMode: previousMode === "edit" && mode !== "edit" })
  }
  updateGenerateIntentUI()
  updateEditSourceUI()
  updatePreviewAvailability()
  updateWorkflowStatus()
  scheduleWorkspacePersist()
}

function canComparePreviews() {
  return Boolean(
    ["edit", "variant", "itinerary"].includes(state.lastResultMode) &&
    getAssetDisplaySrc(state.currentComparisonSource) &&
    state.resultPreview?.src,
  )
}

function updatePreviewAvailability() {
  const hasSource = Boolean(getAssetDisplaySrc(state.displayedSourceImage))
  const hasResult = Boolean(state.resultPreview?.src)
  const sharedResult = currentResultIsShared()

  refs.sourcePreviewTrigger.classList.toggle("preview-frame-clickable", hasSource)
  refs.resultPreviewTrigger.classList.toggle("preview-frame-clickable", hasResult)
  refs.previewCompareButton.disabled = !canComparePreviews()
  refs.previewCompareModeButton.disabled = !canComparePreviews()
  refs.continueEditButton.disabled = !state.lastResultImage
  if (refs.useAsCoverBgButton) {
    refs.useAsCoverBgButton.disabled = !hasResult
  }
  if (refs.useAsPromoBgButton) {
    refs.useAsPromoBgButton.disabled = !hasResult
  }
  if (refs.reeditComposerButton) {
    const hasRecipe = Boolean(state.activeGalleryItemRecord?.metadata?.composer_state)
    refs.reeditComposerButton.classList.toggle("hidden", !hasRecipe || !hasResult)
  }
  const canRerunInSimple = state.uiMode !== "simple" || Boolean(state.lastRegenerationRequest)
  refs.startVariantButton.disabled = !state.lastResultImage || sharedResult || !canRerunInSimple
  if (refs.hoverVariantButton) {
    refs.hoverVariantButton.disabled = !state.lastResultImage || sharedResult
  }
  if (refs.regenerateFromBadFeedbackButton) {
    refs.regenerateFromBadFeedbackButton.disabled = !state.lastRegenerationRequest
  }
  refs.saveGroupAssetButton.disabled = !selectedGeneratedImageId() || sharedResult
  updateFeedbackPanelVisibility()
  updateWorkflowStatus()
}

function closePreview() {
  refs.previewModal.classList.add("hidden")
  refs.previewModal.setAttribute("aria-hidden", "true")
  syncModalOpenState()
  stopPreviewDrag()
}

function resetPreviewZoom() {
  state.previewZoom = {
    scale: 1,
    x: 0,
    y: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    startX: 0,
    startY: 0,
  }
  applyPreviewZoom()
}

function activePreviewFrameAndImage() {
  const isCompare = state.preview.mode === "compare" && canComparePreviews()
  if (isCompare) {
    return {
      frame: refs.previewComparePane?.querySelector?.(".preview-modal-compare-frame") || null,
      images: [refs.previewCompareSourceImage, refs.previewCompareResultImage].filter(Boolean),
    }
  }
  return {
    frame: refs.previewSinglePane?.querySelector?.(".preview-modal-single-wrap") || null,
    images: [refs.previewSingleImage].filter(Boolean),
  }
}

function getPreviewPanBounds(scale = state.previewZoom.scale) {
  if (scale <= 1.01) {
    return { maxX: 0, maxY: 0 }
  }
  const { frame, images } = activePreviewFrameAndImage()
  const primaryImage = images[0]
  if (!frame || !primaryImage) {
    return { maxX: 800, maxY: 1600 }
  }
  const frameWidth = Math.max(1, frame.clientWidth - 24)
  const frameHeight = Math.max(1, frame.clientHeight - 24)
  const imgWidth = primaryImage.offsetWidth || primaryImage.clientWidth || frameWidth
  const imgHeight = primaryImage.offsetHeight || primaryImage.clientHeight || frameHeight
  const maxX = Math.max(0, Math.round((imgWidth * scale - frameWidth) / 2))
  const maxY = Math.max(0, Math.round((imgHeight * scale - frameHeight) / 2))
  return { maxX, maxY }
}

function clampPreviewPan() {
  const zoom = state.previewZoom
  if (zoom.scale <= 1.01) {
    zoom.x = 0
    zoom.y = 0
    return
  }
  const { maxX, maxY } = getPreviewPanBounds(zoom.scale)
  zoom.x = Math.max(-maxX, Math.min(maxX, Math.round(zoom.x)))
  zoom.y = Math.max(-maxY, Math.min(maxY, Math.round(zoom.y)))
}

function applyPreviewZoom() {
  const zoom = state.previewZoom
  clampPreviewPan()
  const isZoomed = zoom.scale > 1.01
  const transformValue = `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`
  ;[refs.previewSingleImage, refs.previewCompareSourceImage, refs.previewCompareResultImage]
    .filter(Boolean)
    .forEach((img) => {
      img.style.transform = transformValue
      img.classList.toggle("is-zoomed", isZoomed)
    })
  refs.previewSinglePane?.querySelector?.(".preview-modal-single-wrap")?.classList.toggle("is-zoomed", isZoomed)
  refs.previewComparePane?.querySelectorAll?.(".preview-modal-compare-frame")?.forEach((frame) => {
    frame.classList.toggle("is-zoomed", isZoomed)
  })
  refs.previewZoomOutButton.disabled = !isZoomed
  refs.previewZoomResetButton.disabled = !isZoomed && zoom.x === 0 && zoom.y === 0
}

function isLikelyLongImageAsset(asset = state.lastResultImage) {
  const width = Number(asset?.width || asset?.saved_image_width || 0)
  const height = Number(asset?.height || asset?.saved_image_height || 0)
  if (width > 0 && height > 0) {
    return height / width >= 1.45 || width / height >= 1.45
  }
  const name = String(asset?.name || asset?.saved_image_name || "")
  return name.includes("1088x2240") || name.includes("2160x3840")
}

function changePreviewZoom(delta, { alignTopIfFreshZoom = false } = {}) {
  const previousScale = state.previewZoom.scale || 1
  const nextScale = Math.max(1, Math.min(4, Number((previousScale + delta).toFixed(2))))
  if (nextScale <= 1.01) {
    state.previewZoom.scale = 1
    state.previewZoom.x = 0
    state.previewZoom.y = 0
    applyPreviewZoom()
    return
  }
  const ratio = nextScale / previousScale
  state.previewZoom.scale = nextScale
  if (alignTopIfFreshZoom && previousScale <= 1.01) {
    const { maxY } = getPreviewPanBounds(nextScale)
    state.previewZoom.x = 0
    state.previewZoom.y = maxY
  } else {
    state.previewZoom.x *= ratio
    state.previewZoom.y *= ratio
  }
  applyPreviewZoom()
}

function stopPreviewDrag() {
  state.previewZoom.dragging = false
  refs.previewSinglePane?.classList.remove("is-dragging")
  refs.previewComparePane?.classList.remove("is-dragging")
  refs.previewSinglePane?.querySelector?.(".preview-modal-single-wrap")?.classList.remove("is-dragging")
  refs.previewComparePane?.querySelectorAll?.(".preview-modal-compare-frame")?.forEach((frame) => {
    frame.classList.remove("is-dragging")
  })
}

function startPreviewDrag(event) {
  if (state.previewZoom.scale <= 1.01 || event.button !== 0) {
    return
  }
  event.preventDefault()
  state.previewZoom.dragging = true
  state.previewZoom.dragStartX = event.clientX
  state.previewZoom.dragStartY = event.clientY
  state.previewZoom.startX = state.previewZoom.x
  state.previewZoom.startY = state.previewZoom.y
  refs.previewSinglePane?.classList.add("is-dragging")
  refs.previewComparePane?.classList.add("is-dragging")
  refs.previewSinglePane?.querySelector?.(".preview-modal-single-wrap")?.classList.add("is-dragging")
  refs.previewComparePane?.querySelectorAll?.(".preview-modal-compare-frame")?.forEach((frame) => {
    frame.classList.add("is-dragging")
  })
}

function movePreviewDrag(event) {
  if (!state.previewZoom.dragging) {
    return
  }
  event.preventDefault()
  state.previewZoom.x = state.previewZoom.startX + event.clientX - state.previewZoom.dragStartX
  state.previewZoom.y = state.previewZoom.startY + event.clientY - state.previewZoom.dragStartY
  applyPreviewZoom()
}

function handlePreviewWheel(event) {
  event.preventDefault()
  event.stopPropagation()
  if (event.ctrlKey || event.metaKey) {
    changePreviewZoom(event.deltaY < 0 ? 0.2 : -0.2)
    return
  }
  if (state.previewZoom.scale > 1.01) {
    state.previewZoom.x -= event.deltaX
    state.previewZoom.y -= event.deltaY
    applyPreviewZoom()
  }
}

function getPreviewItem(target) {
  if (target === "source") {
    const sourceSrc = getAssetDisplaySrc(state.displayedSourceImage)
    if (!sourceSrc) {
      return null
    }
    return {
      src: sourceSrc,
      label: refs.sourcePreviewLabel.textContent || "输入图",
      meta: state.displayedSourceImage.description || state.displayedSourceImage.name || "",
    }
  }

  if (!state.resultPreview?.src) {
    return null
  }

  return {
    src: state.resultPreview.src,
    label: refs.resultPreviewLabel.textContent || "输出",
    meta: refs.resultMeta.textContent || "",
  }
}

function renderPreviewModal() {
  const compareEnabled = canComparePreviews()
  const previewMode = state.preview.mode === "compare" && compareEnabled ? "compare" : "single"
  const singleItem = getPreviewItem(state.preview.target) || getPreviewItem("result")

  refs.previewSingleModeButton.classList.toggle("active-toggle", previewMode === "single")
  refs.previewCompareModeButton.classList.toggle("active-toggle", previewMode === "compare")

  refs.previewSinglePane.classList.toggle("hidden", previewMode !== "single")
  refs.previewComparePane.classList.toggle("hidden", previewMode !== "compare")

  if (previewMode === "single" && singleItem) {
    refs.previewModalTitle.textContent = state.preview.mode === "cinema" ? "长图检查" : `${singleItem.label}预览`
    refs.previewModalMeta.textContent = state.preview.mode === "cinema"
      ? `${singleItem.meta || "输出图"} · 可放大、拖拽检查人物、文字和 LOGO 拼接。`
      : singleItem.meta
    refs.previewSingleImage.src = singleItem.src
    applyPreviewZoom()
    return
  }

  const isItineraryCompare = state.lastResultMode === "itinerary"
  refs.previewModalTitle.textContent = isItineraryCompare ? "真实 GIS 蓝图与高定成图对比" : "编辑前后对比"
  refs.previewModalMeta.textContent = isItineraryCompare
    ? "左侧是程序锁定的真实 Web Mercator 地理蓝图，右侧是 AI 高定精修手绘路线图。"
    : "左侧是本次编辑前的输入图，右侧是本次输出图。"
  const srcLabelEl = document.querySelector("#previewCompareSourceLabel")
  const resLabelEl = document.querySelector("#previewCompareResultLabel")
  if (srcLabelEl) {
    srcLabelEl.textContent = isItineraryCompare ? "真实 GIS 蓝图" : (state.lastResultMode === "variant" ? "延展前" : "编辑前")
  }
  if (resLabelEl) {
    resLabelEl.textContent = isItineraryCompare ? "高定手绘成图" : (state.lastResultMode === "variant" ? "延展后" : "编辑后")
  }
  refs.previewCompareSourceImage.src = getAssetDisplaySrc(state.currentComparisonSource)
  refs.previewCompareResultImage.src = state.resultPreview.src
}

function openPreview(target = "result", mode = "single") {
  const previewItem = getPreviewItem(target)
  if (!previewItem) {
    return
  }

  prepareModalOpen()
  state.preview.target = target
  state.preview.mode = mode
  resetPreviewZoom()
  renderPreviewModal()
  refs.previewModal.classList.remove("hidden")
  refs.previewModal.setAttribute("aria-hidden", "false")
  syncModalOpenState()
  if (mode === "cinema") {
    state.previewZoom.scale = isLikelyLongImageAsset() ? 1.35 : 1.2
    const { maxY } = getPreviewPanBounds(state.previewZoom.scale)
    state.previewZoom.y = maxY
  }
  applyPreviewZoom()
  window.setTimeout(() => refs.closePreviewButton?.focus(), 0)
}

function clearResult() {
  state.activeGalleryItemRecord = null
  refs.resultPreviewLabel.textContent = "输出"
  refs.resultImage.removeAttribute("src")
  refs.resultImage.classList.remove("visible")
  refs.resultPreviewEmpty.classList.remove("hidden")
  refs.resultPreviewEmpty.classList.remove("failure")
  refs.resultPreviewEmpty.textContent = "生成或编辑成功后，这里会显示输出结果。"
  refs.resultPrompt.textContent = "还没有结果。"
  refs.resultMeta.textContent = ""
  refs.resultTiming.textContent = ""
  refs.resultStorage.textContent = ""
  setResultCountNotice("")
  setResultSizeWarning("")
  refs.logoComposeStatus.textContent = refs.logoOverlayEnabled?.checked ? "本地贴图" : "未启用"
  refs.rawResponseOutput.textContent = "{}"
  refs.debugOutput.textContent = "等待操作。"
  setRiskPanel("等待检查", "生成完成后自动检查。", { hidden: true })
  setTextFidelityPanel("等待检查", "生成完成后自动检查用户文案。", { hidden: true })
  setDownloadDisabled()
  refs.feedbackReasonPanel?.classList.add("hidden")
  if (refs.feedbackReasonInput) {
    refs.feedbackReasonInput.value = ""
  }
  refs.shareResultPanel?.classList.add("hidden")
  if (refs.shareResultNoteInput) {
    refs.shareResultNoteInput.value = ""
  }
  updateFeedbackSelection(null)
  setFeedbackStatus("等待评价")

  state.lastResultPrompt = ""
  state.lastResultImage = null
  state.lastResultModel = ""
  state.lastResultMode = null
  state.currentComparisonSource = null
  state.resultPreview = null
  state.resultGenerationSeq += 1
  state.resultCandidates = []
  state.selectedCandidateIndex = 0
  state.checkedCandidateIndex = null
  state.candidateReviewStates = {}
  state.lastReviewPayload = null
  state.rawResponsePreview = null
  state.lastFeedbackPayload = null
  state.lastFeedbackRating = null
  state.debugLines = []
  state.generateIntent = "fresh"
  setGalleryEditorMeta(null)
  updateOriginalDownloadButton(null)

  closePreview()
  renderRawResponsePreview()
  renderResultCandidates()
  updateGenerateIntentUI()
  updatePreviewAvailability()
  updateWorkflowStatus()
  scheduleWorkspacePersist()
}

function snapshotCurrentResultState() {
  return {
    label: refs.resultPreviewLabel.textContent,
    imageSrc: refs.resultImage.getAttribute("src") || "",
    imageVisible: refs.resultImage.classList.contains("visible"),
    emptyHidden: refs.resultPreviewEmpty.classList.contains("hidden"),
    emptyFailure: refs.resultPreviewEmpty.classList.contains("failure"),
    emptyText: refs.resultPreviewEmpty.textContent,
    prompt: refs.resultPrompt.textContent,
    meta: refs.resultMeta.textContent,
    timing: refs.resultTiming.textContent,
    storage: refs.resultStorage.textContent,
    countNoticeText: refs.resultCountNoticeText?.textContent || "",
    sizeWarningText: refs.resultSizeWarningText?.textContent || "",
    logoStatus: refs.logoComposeStatus.textContent,
    rawResponse: state.rawResponsePreview,
    debugLines: [...state.debugLines],
    lastResultPrompt: state.lastResultPrompt,
    lastResultImage: cloneImageAsset(state.lastResultImage),
    lastResultModel: state.lastResultModel,
    lastResultMode: state.lastResultMode,
    currentComparisonSource: cloneImageAsset(state.currentComparisonSource),
    resultPreview: state.resultPreview ? { ...state.resultPreview } : null,
    resultGenerationSeq: state.resultGenerationSeq,
    resultCandidates: state.resultCandidates.map((candidate) => ({
      ...candidate,
      asset: cloneImageAsset(candidate.asset),
    })),
    selectedCandidateIndex: state.selectedCandidateIndex,
    checkedCandidateIndex: state.checkedCandidateIndex,
    candidateReviewStates: structuredClone(state.candidateReviewStates),
    lastReviewPayload: state.lastReviewPayload ? structuredClone(state.lastReviewPayload) : null,
    rawResponsePreview: state.rawResponsePreview,
    lastFeedbackPayload: state.lastFeedbackPayload ? { ...state.lastFeedbackPayload } : null,
    lastFeedbackRating: state.lastFeedbackRating,
    galleryMeta: state.currentGalleryMeta ? { ...state.currentGalleryMeta } : null,
    copyrightRisk: state.copyrightRisk ? { ...state.copyrightRisk } : null,
    textFidelity: state.textFidelity ? { ...state.textFidelity } : null,
    download: refs.downloadButton
      ? {
          href: refs.downloadButton.getAttribute("href") || "",
          filename: refs.downloadButton.getAttribute("download") || "",
          logoReady: refs.downloadButton.classList.contains("download-ready-logo"),
          label: refs.downloadButton.textContent,
        }
      : null,
  }
}

function restoreResultStateSnapshot(snapshot) {
  if (!snapshot) {
    return
  }
  refs.resultPreviewLabel.textContent = snapshot.label || "输出"
  if (snapshot.imageSrc) {
    refs.resultImage.src = snapshot.imageSrc
  } else {
    refs.resultImage.removeAttribute("src")
  }
  refs.resultImage.classList.toggle("visible", Boolean(snapshot.imageVisible))
  refs.resultPreviewEmpty.classList.toggle("hidden", Boolean(snapshot.emptyHidden))
  refs.resultPreviewEmpty.classList.toggle("failure", Boolean(snapshot.emptyFailure))
  refs.resultPreviewEmpty.textContent = snapshot.emptyText || "生成或编辑成功后，这里会显示输出结果。"
  refs.resultPrompt.textContent = snapshot.prompt || "还没有结果。"
  refs.resultMeta.textContent = snapshot.meta || ""
  refs.resultTiming.textContent = snapshot.timing || ""
  refs.resultStorage.textContent = snapshot.storage || ""
  setResultCountNotice(snapshot.countNoticeText || "")
  setResultSizeWarning(snapshot.sizeWarningText || "")
  refs.logoComposeStatus.textContent = snapshot.logoStatus || (refs.logoOverlayEnabled?.checked ? "本地贴图" : "未启用")

  state.lastResultPrompt = snapshot.lastResultPrompt || ""
  state.lastResultImage = cloneImageAsset(snapshot.lastResultImage)
  state.lastResultModel = snapshot.lastResultModel || ""
  state.lastResultMode = snapshot.lastResultMode || null
  state.currentComparisonSource = cloneImageAsset(snapshot.currentComparisonSource)
  state.resultPreview = snapshot.resultPreview ? { ...snapshot.resultPreview } : null
  state.resultGenerationSeq = Number(snapshot.resultGenerationSeq || state.resultGenerationSeq)
  state.resultCandidates = Array.isArray(snapshot.resultCandidates)
    ? snapshot.resultCandidates.map((candidate) => ({
        ...candidate,
        asset: cloneImageAsset(candidate.asset),
      }))
    : []
  state.selectedCandidateIndex = Number(snapshot.selectedCandidateIndex || 0)
  state.checkedCandidateIndex = Number.isInteger(snapshot.checkedCandidateIndex)
    ? snapshot.checkedCandidateIndex
    : null
  state.candidateReviewStates = snapshot.candidateReviewStates
    ? structuredClone(normalizePendingReviewSnapshot(snapshot).candidateReviewStates)
    : {}
  state.lastReviewPayload = snapshot.lastReviewPayload
    ? structuredClone(snapshot.lastReviewPayload)
    : null
  state.rawResponsePreview = snapshot.rawResponsePreview || snapshot.rawResponse || null
  state.lastFeedbackPayload = snapshot.lastFeedbackPayload ? { ...snapshot.lastFeedbackPayload } : null
  state.lastFeedbackRating = snapshot.lastFeedbackRating || null
  state.debugLines = Array.isArray(snapshot.debugLines) ? [...snapshot.debugLines] : []
  state.copyrightRisk = normalizeRestoredReviewState(snapshot.copyrightRisk, "copyright") || state.copyrightRisk
  state.textFidelity = normalizeRestoredReviewState(snapshot.textFidelity, "text") || state.textFidelity
  setGalleryEditorMeta(snapshot.galleryMeta || null)

  renderRawResponsePreview()
  renderResultCandidates()
  restoreCopyrightRiskPanel()
  restoreTextFidelityPanel()
  // 恢复主下载按钮：previewPendingResult 会禁用它，取消生成后如果不
  // 恢复，旧结果虽然回来了但下载按钮永远是死链（单候选时没有候选条，
  // 也就没有任何入口能重新点亮它）。
  if (snapshot.download && snapshot.download.href) {
    setDownloadAvailable(snapshot.download.href, snapshot.download.filename, {
      logoReady: snapshot.download.logoReady,
      candidate: selectedResultCandidate(),
    })
  } else {
    setDownloadDisabled()
    updateOriginalDownloadButton(selectedResultCandidate())
  }
  updatePreviewAvailability()
  updateResultActionSurface()
  updateWorkflowStatus()
  scheduleWorkspacePersist()
}

function restorePendingResultAfterCancellation() {
  if (!state.pendingResultSnapshot) {
    return false
  }
  restoreResultStateSnapshot(state.pendingResultSnapshot)
  state.pendingResultSnapshot = null
  return true
}

function previewPendingResult({ mode, prompt, model, size, sourceName = "" }) {
  const label = mode === "variant"
    ? "延展中"
    : mode === "edit"
      ? "编辑中"
      : mode === "reference"
        ? "参考生成中"
        : mode === "itinerary"
          ? "行程路线生成中"
          : "生成中"
  const metaLabel = mode === "variant"
    ? "延展"
    : mode === "edit"
      ? "编辑"
      : mode === "reference"
        ? "参考生成"
        : mode === "itinerary"
          ? "行程路线"
          : "生成"
  const metaParts = [metaLabel, canViewExecutionDetails() ? model : ""]

  if (size) {
    metaParts.push(size)
  }
  if (sourceName) {
    metaParts.push(`参考图 ${sourceName}`)
  }

  state.pendingResultSnapshot = normalizePendingReviewSnapshot(snapshotCurrentResultState())
  state.resultGenerationSeq += 1
  state.copyrightRiskRequestSeq += 1
  state.textFidelityRequestSeq += 1
  state.generatedImageDetailRequestSeq += 1
  refs.resultPreviewLabel.textContent = label
  refs.resultImage.removeAttribute("src")
  refs.resultImage.classList.remove("visible")
  refs.resultPreviewEmpty.classList.remove("hidden")
  refs.resultPreviewEmpty.classList.remove("failure")
  refs.resultPreviewEmpty.textContent = "请求已提交，正在等待上游返回新图。"
  refs.resultPrompt.textContent = prompt || "本次请求已提交。"
  refs.resultMeta.textContent = metaParts.filter(Boolean).join(" · ")
  refs.resultTiming.textContent = "请求进行中 0.0s"
  refs.resultStorage.textContent = ""
  setResultCountNotice("")
  setResultSizeWarning("")
  setDownloadDisabled()
  refs.shareResultPanel?.classList.add("hidden")
  state.resultCandidates = []
  state.selectedCandidateIndex = 0
  state.checkedCandidateIndex = null
  state.candidateReviewStates = {}
  state.lastReviewPayload = null
  setRiskPanel("等待检查", "新结果返回后自动检查。", { hidden: true })
  setTextFidelityPanel("等待检查", "新结果返回后自动检查用户文案。", { hidden: true })
  renderResultCandidates()
}

function candidateImageSource(candidate) {
  return candidate?.saved_image_url || candidate?.image_data_url || candidate?.image_url || ""
}

function candidateAsset(candidate, payload, index) {
  const imageSource = candidateImageSource(candidate)
  if (!imageSource) {
    return null
  }
  const metadata = candidate.metadata && typeof candidate.metadata === "object" ? candidate.metadata : {}
  const originalSavedUrl = candidate.original_saved_image_url || candidate.source_saved_image_url || metadata.source_saved_image_url || ""
  const originalSavedPath = candidate.original_saved_image_path || candidate.source_saved_image_path || metadata.source_saved_image_path || metadata.source_image_path || ""
  return {
    name: candidate.saved_image_name || `picgen-${payload.mode}-${index + 1}-${Date.now()}.png`,
    type: candidate.saved_image_mime || (candidate.image_data_url ? inferMimeFromDataUrl(candidate.image_data_url) : ""),
    width: candidate.saved_image_width || candidate.width || payload.saved_image_width || null,
    height: candidate.saved_image_height || candidate.height || payload.saved_image_height || null,
    dataUrl: candidate.image_data_url || "",
    savedUrl: candidate.saved_image_url || "",
    savedPath: candidate.saved_image_path || "",
    generatedImageId: candidate.generated_image_id || null,
    sourceGeneratedImageId: candidate.source_generated_image_id || null,
    metadataPath: candidate.saved_metadata_path || "",
    fileUrl: candidate.saved_image_url || candidate.image_url || "",
    originalDataUrl: "",
    originalSavedUrl,
    originalFileUrl: originalSavedUrl,
    originalSavedPath,
    itineraryId: String(
      candidate.itinerary_id
      || metadata.itinerary_id
      || payload.itinerary_id
      || payload.metadata?.itinerary_id
      || ""
    ).trim(),
    origin: "result",
    description: canViewExecutionDetails() && payload.model
      ? `候选 ${index + 1} · ${payload.model}`
      : `候选 ${index + 1}`,
    src: imageSource,
    logoOverlayApplied: Boolean(candidate.logo_overlay_applied),
  }
}

function selectedResultCandidate() {
  return state.resultCandidates[state.selectedCandidateIndex] || state.resultCandidates[0] || null
}

function currentResultIsShared() {
  const candidate = selectedResultCandidate()
  return candidate?.asset?.origin === "share" || state.lastResultImage?.origin === "share"
}

function originalCandidateDownloadSource(candidate = selectedResultCandidate()) {
  const asset = candidate?.asset || {}
  return {
    href: asset.originalSavedUrl || asset.originalFileUrl || asset.originalDataUrl || candidate?.saved_image_url || candidateImageSource(candidate),
    filename: imageDataUrlName(asset.name || candidate?.saved_image_name || "picgen-original.png", "original"),
  }
}

function updateOriginalDownloadButton(candidate = selectedResultCandidate()) {
  if (!refs.downloadOriginalButton) {
    return
  }
  const source = originalCandidateDownloadSource(candidate)
  refs.downloadOriginalButton.disabled = !source.href
  refs.downloadOriginalButton.dataset.href = source.href || ""
  refs.downloadOriginalButton.dataset.filename = source.filename || "picgen-original.png"
}

function setDownloadAvailable(href, filename, options = {}) {
  if (!refs.downloadButton) {
    return
  }
  const safeHref = sanitizeDownloadHref(href)
  if (!safeHref) {
    setDownloadDisabled()
    return
  }
  refs.downloadButton.href = safeHref
  refs.downloadButton.classList.remove("disabled-link")
  refs.downloadButton.setAttribute("aria-disabled", "false")
  refs.downloadButton.classList.toggle("download-ready-logo", Boolean(options.logoReady))
  const professionalLabel = options.logoReady
    ? "下载带 6 人游 LOGO 成品"
    : "下载图像"
  refs.downloadButton.dataset.professionalLabel = professionalLabel
  refs.downloadButton.textContent = professionalLabel
  refs.downloadButton.download = filename
  updateOriginalDownloadButton(options.candidate)
  updateResultActionLabelsForMode()
}

function setDownloadDisabled(label = "下载图像") {
  if (!refs.downloadButton) {
    return
  }
  refs.downloadButton.classList.add("disabled-link")
  refs.downloadButton.setAttribute("aria-disabled", "true")
  refs.downloadButton.removeAttribute("href")
  refs.downloadButton.removeAttribute("download")
  refs.downloadButton.classList.remove("download-ready-logo")
  refs.downloadButton.dataset.professionalLabel = label
  refs.downloadButton.textContent = label
  updateResultActionLabelsForMode()
}

function setDownloadPendingLogo() {
  setDownloadDisabled("LOGO 成品保存中")
}

function updateSelectedCandidateStorageText(selectedCandidate = selectedResultCandidate()) {
  if (!selectedCandidate) {
    refs.resultStorage.textContent = ""
    return
  }
  const actualSize = formatActualSize({
    saved_image_width: selectedCandidate.saved_image_width || selectedCandidate.width || selectedCandidate.actual_width,
    saved_image_height: selectedCandidate.saved_image_height || selectedCandidate.height || selectedCandidate.actual_height,
  })
  if (selectedCandidate.logo_preserved) {
    refs.resultStorage.textContent = selectedCandidate.saved_image_path
      ? `已有官方 LOGO 已保留 · 已落盘到 ${selectedCandidate.saved_image_path}${actualSize ? ` · 实际尺寸 ${actualSize}` : ""}`
      : `已有官方 LOGO 已保留${actualSize ? ` · 实际尺寸 ${actualSize}` : ""}`
    return
  }
  if (selectedCandidate.logo_overlay_applied) {
    refs.resultStorage.textContent = selectedCandidate.saved_image_path
      ? `LOGO 成品已落盘到 ${selectedCandidate.saved_image_path}${actualSize ? ` · 实际尺寸 ${actualSize}` : ""}`
      : `LOGO 已在浏览器本地贴入，分享前需要重新保存${actualSize ? ` · 实际尺寸 ${actualSize}` : ""}`
    return
  }
  refs.resultStorage.textContent = selectedCandidate.saved_image_path
    ? `已落盘到 ${selectedCandidate.saved_image_path}${actualSize ? ` · 实际尺寸 ${actualSize}` : ""}`
    : actualSize
      ? `实际尺寸 ${actualSize}`
      : ""
}

function updateResultActionSurface() {
  const hasResult = Boolean(state.resultPreview?.src)
  const hasImage = Boolean(state.lastResultImage)
  const sharedResult = currentResultIsShared()
  refs.continueEditButton.disabled = !hasImage
  refs.startVariantButton.disabled = !hasImage || sharedResult
  refs.hoverContinueEditButton && (refs.hoverContinueEditButton.disabled = !hasImage)
  refs.hoverVariantButton && (refs.hoverVariantButton.disabled = !hasImage || sharedResult)
  refs.inspectLongImageButton && (refs.inspectLongImageButton.disabled = !hasResult)
  refs.hoverShareButton && (refs.hoverShareButton.disabled = !selectedGeneratedImageId() || sharedResult)
  refs.proShareResultButton && (refs.proShareResultButton.disabled = !selectedGeneratedImageId() || sharedResult)
  refs.proMoreActionsButton && (refs.proMoreActionsButton.disabled = !hasResult)
  refs.showVersionsButton && (refs.showVersionsButton.disabled = !selectedGeneratedImageId())
  if (!hasResult) {
    refs.versionHistoryPanel?.classList.add("hidden")
  }
  updateOriginalDownloadButton()
  updateSimpleResultSurface()
}

function selectResultCandidate(index, { persist = true } = {}) {
  const candidate = state.resultCandidates[index]
  const imageSource = candidateImageSource(candidate)
  if (!candidate || !imageSource) {
    return
  }

  const previousIndex = state.selectedCandidateIndex
  if (previousIndex !== index) {
    state.copyrightRiskRequestSeq += 1
    state.textFidelityRequestSeq += 1
  }
  state.selectedCandidateIndex = index
  refs.resultImage.src = imageSource
  refs.resultImage.classList.add("visible")
  refs.resultPreviewEmpty.classList.add("hidden")
  state.resultPreview = {
    src: imageSource,
    mode: state.lastResultMode,
  }
  state.lastResultImage = cloneImageAsset(candidate.asset)
  setDownloadAvailable(
    candidate.saved_image_url || imageSource,
    candidate.saved_image_name || `picgen-${state.lastResultMode || "result"}-${index + 1}.png`,
    {
      candidate,
      logoReady: Boolean(candidate.logo_overlay_applied || candidate.logo_final_persisted),
    },
  )
  refs.feedbackReasonPanel?.classList.add("hidden")
  if (refs.feedbackReasonInput) {
    refs.feedbackReasonInput.value = ""
  }
  updateFeedbackSelection(null)
  setFeedbackStatus("等待评价")
  setError("")
  const cachedReview = state.candidateReviewStates[index] || null
  const cachedRisk = normalizeRestoredReviewState(cachedReview?.copyrightRisk, "copyright")
  const cachedFidelity = normalizeRestoredReviewState(cachedReview?.textFidelity, "text")
  const needsReview = reviewStatusNeedsRetry(cachedReview?.copyrightRisk)
    || reviewStatusNeedsRetry(cachedReview?.textFidelity)
  state.checkedCandidateIndex = cachedRisk || cachedFidelity ? index : null
  if (cachedRisk) {
    setRiskPanel(cachedRisk.status, cachedRisk.text, { hidden: cachedRisk.hidden, candidateIndex: index })
  } else {
    setRiskPanel("未检查", `候选 ${index + 1} 尚未进行版权风险检查。`)
  }
  if (cachedFidelity) {
    setTextFidelityPanel(cachedFidelity.status, cachedFidelity.text, {
      hidden: cachedFidelity.hidden,
      candidateIndex: index,
    })
  } else {
    setTextFidelityPanel("未检查", `候选 ${index + 1} 尚未进行文字一致性检查。`)
  }
  setGalleryEditorMeta(candidate)
  updateSelectedCandidateStorageText(candidate)
  const candidateActualSize = formatActualSize(candidate)
  setResultSizeWarning(resolveSizeMismatchWarning(candidate, candidateActualSize))
  renderResultCandidates()
  updateFeedbackPanelVisibility()
  updatePreviewAvailability()
  updateResultActionSurface()
  const reviewPayload = needsReview ? reviewPayloadForCandidate() : null
  if (reviewPayload) {
    void Promise.allSettled([
      checkCopyrightRisk(reviewPayload),
      checkTextFidelity(reviewPayload),
    ])
  }
  if (persist) {
    scheduleWorkspacePersist()
  }
}

function retrySelectedCandidateReview() {
  if (state.isBusy || !state.resultPreview?.src) {
    return
  }
  const reviewPayload = reviewPayloadForCandidate()
  if (!reviewPayload) {
    setStatusMessage("当前结果缺少可复用的检查上下文。")
    return
  }
  const candidateIndex = state.selectedCandidateIndex ?? 0
  state.candidateReviewStates = Object.fromEntries(
    Object.entries(state.candidateReviewStates).filter(([index]) => Number(index) !== candidateIndex)
  )
  state.checkedCandidateIndex = candidateIndex
  setError("")
  setRiskPanel("等待检查", "正在重新准备版权风险检查。", { candidateIndex })
  setTextFidelityPanel("等待检查", "正在重新准备文字一致性检查。", { candidateIndex })
  void Promise.allSettled([
    checkCopyrightRisk(reviewPayload),
    checkTextFidelity(reviewPayload),
  ])
}

function renderResultCandidates() {
  if (!refs.resultCandidateStrip) {
    return
  }
  refs.resultCandidateStrip.replaceChildren()
  refs.resultCandidateStrip.classList.toggle("hidden", state.resultCandidates.length <= 1)

  state.resultCandidates.forEach((candidate, index) => {
    const imageSource = candidateImageSource(candidate)
    if (!imageSource) {
      return
    }
    const button = document.createElement("button")
    button.type = "button"
    button.className = "candidate-button"
    button.classList.toggle("active", index === state.selectedCandidateIndex)
    const img = document.createElement("img")
    img.src = imageSource
    img.alt = `候选 ${index + 1}`
    const label = document.createElement("span")
    label.textContent = `候选 ${index + 1}`
    button.append(img, label)
    button.addEventListener("click", () => selectResultCandidate(index))
    refs.resultCandidateStrip.appendChild(button)
  })
}

function applyPrimaryResultCandidate(firstCandidate, payload, imageSource, durationMs) {
  const actualSize = formatActualSize(payload)
  refs.resultImage.src = imageSource
  refs.resultImage.classList.add("visible")
  refs.resultPreviewEmpty.classList.add("hidden")
  refs.resultPreviewEmpty.textContent = "生成或编辑成功后，这里会显示输出结果。"
  state.resultPreview = {
    src: imageSource,
    mode: payload.mode || null,
  }
  state.lastResultImage = cloneImageAsset(firstCandidate.asset)
  refs.resultTiming.textContent = `请求耗时 ${formatHumanDurationMs(durationMs)}`
  if (firstCandidate.logo_preserved) {
    refs.resultStorage.textContent = firstCandidate.saved_image_path
      ? `已有官方 LOGO 已保留 · 已落盘到 ${firstCandidate.saved_image_path}${actualSize ? ` · 实际尺寸 ${actualSize}` : ""}`
      : `已有官方 LOGO 已保留${actualSize ? ` · 实际尺寸 ${actualSize}` : ""}`
  } else if (firstCandidate.logo_overlay_applied) {
    refs.resultStorage.textContent = firstCandidate.saved_image_path
      ? `LOGO 成品已落盘到 ${firstCandidate.saved_image_path}${actualSize ? ` · 实际尺寸 ${actualSize}` : ""}`
      : `LOGO 已在浏览器本地贴入，分享前需要重新保存${actualSize ? ` · 实际尺寸 ${actualSize}` : ""}`
  } else {
    refs.resultStorage.textContent = firstCandidate.saved_image_path
      ? `已落盘到 ${firstCandidate.saved_image_path}${actualSize ? ` · 实际尺寸 ${actualSize}` : ""}`
      : actualSize
        ? `实际尺寸 ${actualSize}`
        : ""
  }
  setDownloadAvailable(
    firstCandidate.saved_image_url || imageSource,
    firstCandidate.saved_image_name || `picgen-${payload.mode}-${Date.now()}.png`,
    {
      candidate: firstCandidate,
      logoReady: Boolean(firstCandidate.logo_overlay_applied || firstCandidate.logo_final_persisted),
    },
  )
}

function resolvePayloadProductId(payload) {
  if (!payload || typeof payload !== "object") {
    return ""
  }
  const recipeId = String(payload.recipe_id || payload.metadata?.recipe_id || "").trim()
  if (
    recipeId === "vehicle-guide-poster"
    || (payload.mode === "itinerary" && ["responses-itinerary-artwork", "program-itinerary-map"].includes(payload.transport))
  ) {
    return ""
  }
  const firstCandidate = Array.isArray(payload.images) ? payload.images[0] : null
  const candidateMeta = firstCandidate?.metadata && typeof firstCandidate.metadata === "object"
    ? firstCandidate.metadata
    : {}
  return String(
    payload.itinerary_id
    || payload.metadata?.itinerary_id
    || firstCandidate?.itinerary_id
    || candidateMeta.itinerary_id
    || ""
  ).trim()
}

async function composeLogoOverlayAfterDisplay(payload, durationMs, resultGenerationSeq, sourceCanvasSize = null) {
  try {
    const productId = resolvePayloadProductId(payload)
    const composedCandidates = await composeLogoOverlayForCandidates(
      state.resultCandidates,
      true,
      sourceCanvasSize,
      {
        renderProductIdOverlay: Boolean(productId),
        productId,
      },
    )
    if (!composedCandidates.length || state.activeRequestController || resultGenerationSeq !== state.resultGenerationSeq) {
      return
    }
    state.resultCandidates = composedCandidates
    const selectedIndex = Math.min(state.selectedCandidateIndex, composedCandidates.length - 1)
    const selectedCandidate = composedCandidates[selectedIndex] || composedCandidates[0]
    const imageSource = candidateImageSource(selectedCandidate)
    if (!imageSource) {
      return
    }
    applyPrimaryResultCandidate(selectedCandidate, payload, imageSource, durationMs)
    renderResultCandidates()
    updatePreviewAvailability()
    updateResultActionSurface()
    refs.logoComposeStatus.textContent = selectedCandidate.logo_preserved
      ? "已有 LOGO 已保留"
      : selectedCandidate.logo_final_persisted
        ? "成品已保存"
        : "本地已贴图"
    if (selectedCandidate.logo_final_persisted && state.currentUser) {
      void refreshGallery()
    }
    scheduleWorkspacePersist()
  } catch (error) {
    if (resultGenerationSeq !== state.resultGenerationSeq) {
      return
    }
    appendDebugLine("本地 LOGO 合成失败", { error: error.message })
    refs.logoComposeStatus.textContent = "贴图失败，可先下载原图"
    const fallbackCandidate = state.resultCandidates[state.selectedCandidateIndex] || state.resultCandidates[0]
    const fallbackSource = candidateImageSource(fallbackCandidate)
    if (fallbackCandidate && fallbackSource) {
      setDownloadAvailable(
        fallbackCandidate.saved_image_url || fallbackSource,
        fallbackCandidate.saved_image_name || `picgen-${payload.mode || "result"}-${Date.now()}.png`,
      )
    }
  }
}

async function setResult(payload, durationMs, requestSource = null) {
  state.pendingResultSnapshot = null
  const candidates = Array.isArray(payload.images) && payload.images.length
    ? payload.images
    : [payload]
  const enrichedCandidates = candidates
    .map((candidate, index) => ({
      ...candidate,
      asset: candidateAsset(candidate, payload, index),
    }))
    .filter((candidate) => candidateImageSource(candidate))
  const firstCandidate = enrichedCandidates[0] || {}
  const imageSource = candidateImageSource(firstCandidate)
  if (!imageSource) {
    throw new Error("上游接口没有返回可展示的图片。")
  }

  const resultGenerationSeq = state.resultGenerationSeq + 1
  state.resultGenerationSeq = resultGenerationSeq
  state.resultCandidates = enrichedCandidates
  state.selectedCandidateIndex = 0
  state.checkedCandidateIndex = 0
  state.candidateReviewStates = {}
  setRiskPanel("等待检查", "正在准备当前结果的版权风险检查。", { candidateIndex: 0 })
  setTextFidelityPanel("等待检查", "正在准备当前结果的文字一致性检查。", { candidateIndex: 0 })
  setError("")
  const isTransformMode = ["edit", "variant", "reference"].includes(payload.mode)
  const logoDetectionSourceSize = isTransformMode ? imageAssetDimensions(requestSource) : null
  refs.resultPreviewLabel.textContent = payload.mode === "variant"
    ? "延展后"
    : payload.mode === "edit"
      ? "编辑后"
      : payload.mode === "reference"
        ? "参考生成"
        : payload.mode === "itinerary"
          ? "行程路线"
          : "输出"
  const displayedPrompt = payload.prompt || "结果已生成"
  state.lastResultPrompt = displayedPrompt
  refs.resultPrompt.textContent = displayedPrompt
  state.lastResultModel = payload.model || ""
  state.lastResultMode = payload.mode || null
  state.lastReviewPayload = {
    prompt: displayedPrompt,
    mode: state.lastResultMode,
    model: state.lastResultModel,
    size: payload.size || "",
    text_contract: structuredClone(payload.text_contract || payload.textContract || {}),
  }
  applyPrimaryResultCandidate(firstCandidate, payload, imageSource, durationMs)
  rememberAnonymousGalleryResult(firstCandidate, payload, imageSource)

  if (state.lastResultImage && (isTransformMode || payload.mode === "generate")) {
    invalidateLatestFileReadChannel(FILE_READ_CHANNELS.editImage)
  }
  if ((isTransformMode || payload.mode === "itinerary") && getAssetDisplaySrc(requestSource)) {
    state.currentComparisonSource = cloneImageAsset(requestSource)
    const sourceLabel = payload.mode === "variant"
      ? "延展前"
      : payload.mode === "itinerary"
        ? "真实 GIS 蓝图"
        : "编辑前"
    applySourcePreview(requestSource, sourceLabel)

    if (state.lastResultImage) {
      const followupSource = modelInputAssetForLogoWorkflow(state.lastResultImage)
      state.editImage = cloneImageAsset(followupSource, {
        origin: "result",
        generatedImageId: state.lastResultImage.generatedImageId,
        sourceGeneratedImageId: state.lastResultImage.sourceGeneratedImageId || null,
        description: `下一次编辑将默认使用最新输出 · ${state.lastResultImage.name}`,
      })
    }
  } else {
    state.currentComparisonSource = null
    if (state.activeMode !== "edit") {
      clearSourcePreview("原图")
    }

    if (payload.mode === "generate" && state.lastResultImage) {
      const followupSource = modelInputAssetForLogoWorkflow(state.lastResultImage)
      state.editImage = cloneImageAsset(followupSource, {
        origin: "result",
        generatedImageId: state.lastResultImage.generatedImageId,
        sourceGeneratedImageId: state.lastResultImage.sourceGeneratedImageId || null,
        description: `自动使用最新结果 · ${state.lastResultImage.name}`,
      })
    }
  }

  const metaLabel = payload.mode === "variant"
    ? "延展"
    : payload.mode === "edit"
      ? "编辑"
      : payload.mode === "reference"
        ? "参考生成"
        : payload.mode === "itinerary"
          ? "行程路线"
          : "生成"
  const metaParts = [metaLabel]
  if (canViewExecutionDetails()) {
    metaParts.push(payload.model)
    if (payload.transport === "responses-image") {
      metaParts.push("Responses")
    } else if (payload.transport === "images-edit") {
      metaParts.push("Images Edit")
    } else if (payload.transport === "images-generate") {
      metaParts.push("Images Gen")
    }
    if (payload.reasoning_effort) {
      metaParts.push(`reasoning=${payload.reasoning_effort}`)
    }
  }
  if (payload.logo_requested) {
    metaParts.push("6 人游 LOGO")
  }
  if (payload.size && payload.size !== "auto") {
    metaParts.push(payload.size)
  }
  if (payload.quality && payload.quality !== "auto") {
    metaParts.push(`质量 ${payload.quality}`)
  }
  if (payload.output_format) {
    metaParts.push(payload.output_format.toUpperCase())
  }
  if (payload.background && payload.background !== "auto") {
    metaParts.push(`背景 ${payload.background}`)
  }
  const actualSize = formatActualSize(payload)
  if (actualSize) {
    metaParts.push(`实际 ${actualSize}`)
  }
  if (payload.image_size_normalized && payload.upstream_actual_size) {
    // 上游没按目标尺寸返回、但比例接近时服务端会等比放大到目标画布；
    // 放大补不回细节，用户需要知道这张图的"原生"分辨率。
    metaParts.push(`上游原始 ${payload.upstream_actual_size} 已放大`)
  }
  refs.resultMeta.textContent = metaParts.filter(Boolean).join(" · ")
  const compositionMessage = payload.composition?.message || ""
  if (payload.mode === "itinerary" && compositionMessage) {
    setStatusMessage(compositionMessage)
  }
  const sizeMismatchMessage = resolveSizeMismatchWarning(payload, actualSize)
  setResultCountNotice(resolveResultCountNotice(payload, enrichedCandidates.length))
  setResultSizeWarning(sizeMismatchMessage)
  state.rawResponsePreview = sanitizeRawResponse(payload.raw_response || {})
  renderRawResponsePreview()

  refs.feedbackReasonPanel?.classList.add("hidden")
  if (refs.feedbackReasonInput) {
    refs.feedbackReasonInput.value = ""
  }
  updateFeedbackSelection(null)
  setFeedbackStatus("等待评价")
  refs.shareResultPanel?.classList.add("hidden")
  renderResultCandidates()
  updateFeedbackPanelVisibility()
  refs.logoComposeStatus.textContent = payload.logo_requested ? "原图已显示，正在贴 LOGO" : "未启用"
  if (payload.logo_requested) {
    setDownloadPendingLogo()
    void composeLogoOverlayAfterDisplay(payload, durationMs, resultGenerationSeq, logoDetectionSourceSize)
  }
  const checks = [
    checkCopyrightRisk(payload),
    checkTextFidelity({ ...payload, text_contract: payload.text_contract || payload.textContract || {} }),
  ]
  void Promise.allSettled(checks)
  void refreshUsageSummary()
  void refreshImageStats()
  void refreshGallery()
  void refreshGenerationJobs()

  updateEditSourceUI()
  updateGenerateIntentUI()
  updatePreviewAvailability()
  updateWorkflowStatus()
  scheduleWorkspacePersist()
}

function historySummary(item) {
  const parts = []
  if (canViewExecutionDetails()) {
    if (item.model) {
      parts.push(item.model)
    }
    if (item.transport === "responses-image") {
      parts.push("Responses")
    }
    if (item.reasoningEffort) {
      parts.push(`reasoning=${item.reasoningEffort}`)
    }
  }
  if (item.logoRequested) {
    parts.push("6 人游 LOGO")
  }
  if (item.size && item.size !== "auto") {
    parts.push(item.size)
  }
  if (item.quality && item.quality !== "auto") {
    parts.push(item.quality)
  }
  if (item.output_format) {
    parts.push(item.output_format.toUpperCase())
  }
  if (item.mode === "generate" || item.mode === "variant" || item.mode === "reference") {
    return parts.filter(Boolean).join(" · ")
  }
  return parts.filter(Boolean).join(" · ")
}

function renderHistory() {
  refs.historyList.replaceChildren()
  refs.historyEmpty.classList.toggle("hidden", state.history.length > 0)

  state.history.forEach((item) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "history-item"

    const top = document.createElement("span")
    top.className = "history-item-top"

    const mode = document.createElement("strong")
    mode.textContent = item.mode === "variant"
      ? "延展"
      : item.mode === "edit"
        ? "编辑"
        : item.mode === "reference"
          ? "参考生成"
          : item.mode === "itinerary"
            ? "行程路线"
            : "生成"

    const time = document.createElement("time")
    time.textContent = formatTimestamp(item.createdAt)

    const prompt = document.createElement("span")
    prompt.className = "history-item-prompt"
    prompt.textContent = item.prompt

    const meta = document.createElement("span")
    meta.className = "history-item-meta"
    meta.textContent = historySummary(item)

    top.append(mode, time)
    button.append(top, prompt, meta)
    button.addEventListener("click", () => {
      if (item.mode === "itinerary") {
        setMode("itinerary")
        refs.itineraryTitleInput.value = item.itineraryTitle || item.prompt || refs.itineraryTitleInput.value
        refs.itinerarySubtitleInput.value = item.itinerarySubtitle || refs.itinerarySubtitleInput.value
        refs.itinerarySizeSelect.value = item.size || refs.itinerarySizeSelect.value
        refs.itineraryThemeSelect.value = item.itineraryTheme || refs.itineraryThemeSelect.value
        refs.itineraryDescriptionInput.value = item.itineraryDescription || item.prompt
        refs.itineraryLogoEnabled.checked = item.logoRequested !== false
        refs.itineraryDescriptionInput.focus()
      } else if (item.mode === "generate" || item.mode === "variant" || item.mode === "reference") {
        setMode("generate")
        setGenerateIntent(item.mode === "variant" ? "variant" : "fresh")
        detachProGlobalTemplate({ keepPrompt: false })
        refs.generatePromptInput.value = item.prompt
        setGenerateSize(item.size || state.serverConfig.default_size || "1024x1024")
        updatePromptCounters()
        updateWishfulPromptGuardUI()
        refs.generatePromptInput.focus()
      } else {
        setMode("edit")
        refs.editPromptInput.value = item.prompt
        updatePromptCounters()
        refs.editPromptInput.focus()
      }
    })
    refs.historyList.appendChild(button)
  })
}

function pushHistory(item) {
  const nextHistory = [item, ...state.history].slice(0, MAX_HISTORY_ITEMS)
  if (!saveJSON(historyStorageKey(), nextHistory)) {
    setStatusMessage("图片已生成，但浏览器本地存储空间不足，参数历史未保存。")
    return false
  }
  state.history = nextHistory
  renderHistory()
  return true
}

async function postJSON(url, payload, options = {}) {
  const requestUserContextEpoch = Number.isInteger(options.userContextEpoch)
    ? options.userContextEpoch
    : state.userContextEpoch
  ensureUserContextCurrent(requestUserContextEpoch)
  const requestId = `${Date.now().toString(36)}-${Math.random().toString(16).slice(2, 8)}`
  const startedAt = performance.now()
  const timeoutMs = options.timeoutMs || REQUEST_TIMEOUT_MS
  appendDebugLine("准备发送本地代理请求", {
    requestId,
    url,
    mode: options.mode,
    ...summarizePayloadForDebug(payload),
  })
  setProgressPhase("uploading", options.progressLabel || "正在提交请求")

  const controller = new AbortController()
  state.activeRequestController = controller
  state.activeRequestCancelled = false
  const timeoutId = window.setTimeout(() => {
    appendDebugLine("请求超过等待时间，主动中断", { requestId, timeoutMs })
    controller.abort()
  }, timeoutMs)

  const waitingNoticeId = window.setTimeout(() => {
    appendDebugLine("请求仍在等待响应", {
      requestId,
      elapsedMs: Math.round(performance.now() - startedAt),
    })
  }, 5000)

  // 把中断控制权保持到响应体读完为止：以前一收到响应头就清掉
  // activeRequestController，之后如果代理在传输大体积 Base64 响应途中
  // 卡死，超时不再生效、"中断生成"也点不动，页面会永远停在忙碌状态。
  const translateAbort = (error) => {
    if (error.name !== "AbortError") {
      return error
    }
    const requestError = new Error(state.activeRequestCancelled
      ? "用户已中断当前生成。"
      : "请求等待超时。请查看本地服务终端日志，确认后端是否卡在上游接口。")
    requestError.cancelled = state.activeRequestCancelled
    return requestError
  }
  const markFailureUnlessCancelled = (error) => {
    // 用户主动取消走快照恢复；超时/网络失败必须把"等待上游返回"的
    // 占位面板标记为失败，否则面板会永远显示进行中。
    if (!error.cancelled) {
      setPendingResultFailure(error.message, error.details || "")
    }
    return error
  }

  let response
  let data
  try {
    try {
      appendDebugLine("fetch 已发出，等待本地服务响应", { requestId })
      setProgressPhase("waiting", options.waitingLabel || "等待上游生成")
      response = await fetch(url, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...proxyTokenHeaders(),
        },
        body: JSON.stringify(payload),
        signal: options.signal || controller.signal,
      })
    } catch (error) {
      ensureUserContextCurrent(requestUserContextEpoch)
      appendDebugLine("fetch 失败", {
        requestId,
        elapsedMs: Math.round(performance.now() - startedAt),
        error: error.name === "AbortError"
          ? state.activeRequestCancelled ? "用户已中断当前生成" : "请求超时或被中断"
          : error.message,
      })
      throw markFailureUnlessCancelled(translateAbort(error))
    }

    ensureUserContextCurrent(requestUserContextEpoch)
    appendDebugLine("本地服务已返回响应头", {
      requestId,
      status: response.status,
      ok: response.ok,
      elapsedMs: Math.round(performance.now() - startedAt),
    })
    setProgressPhase("receiving", "处理上游响应")

    try {
      data = await response.json()
    } catch (error) {
      ensureUserContextCurrent(requestUserContextEpoch)
      if (error.name === "AbortError") {
        throw markFailureUnlessCancelled(translateAbort(error))
      }
      appendDebugLine("响应体不是有效 JSON", { requestId })
      throw markFailureUnlessCancelled(new Error("本地服务返回了无法解析的响应。"))
    }
    ensureUserContextCurrent(requestUserContextEpoch)
  } finally {
    window.clearTimeout(timeoutId)
    window.clearTimeout(waitingNoticeId)
    if (state.activeRequestController === controller) {
      state.activeRequestController = null
    }
  }

  ensureUserContextCurrent(requestUserContextEpoch)
  appendDebugLine("响应 JSON 解析完成", {
    requestId,
    keys: Object.keys(data || {}).join(","),
    elapsedMs: Math.round(performance.now() - startedAt),
  })
  setProgressPhase("receiving", response.ok ? "保存和展示结果" : "整理错误信息")

  if (!response.ok) {
    appendDebugLine("本地代理返回错误", {
      requestId,
      error: data.error || "请求失败",
      details: data.details || "",
    })
    if (isLocalAuthUnauthorized(response, data)) {
      handleSessionExpired()
      ensureUserContextCurrent(requestUserContextEpoch)
    }
    const requestError = new Error(data.error || "请求失败")
    requestError.code = data.code || ""
    requestError.details = errorDetailsWithRequestId(data)
    setPendingResultFailure(requestError.message, requestError.details)
    throw requestError
  }

  appendDebugLine("请求完成", {
    requestId,
    elapsedMs: Math.round(performance.now() - startedAt),
  })

  return data
}

async function postJSONSilent(url, payload, timeoutMs = 3 * 60 * 1000) {
  const requestUserContextEpoch = state.userContextEpoch
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...proxyTokenHeaders(),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    ensureUserContextCurrent(requestUserContextEpoch)
    // 代理/重启期间可能返回 HTML 错误页；裸 response.json() 会把
    // SyntaxError 原文透传到面板上，也会绕过 401 的会话过期处理。
    let data = {}
    try {
      data = await response.json()
    } catch {
      data = {}
    }
    ensureUserContextCurrent(requestUserContextEpoch)
    if (!response.ok) {
      if (isLocalAuthUnauthorized(response, data)) {
        handleSessionExpired()
        ensureUserContextCurrent(requestUserContextEpoch)
      }
      const requestError = new Error(data.error || "请求失败")
      requestError.details = errorDetailsWithRequestId(data)
      throw requestError
    }
    return data
  } catch (error) {
    ensureUserContextCurrent(requestUserContextEpoch)
    if (error?.name === "AbortError") {
      // 面板会原样展示 error.message；英文的 abort 原文对使用者没有意义。
      throw new Error("检查超时，网络或上游响应过慢，可稍后重试。")
    }
    throw error
  } finally {
    window.clearTimeout(timeoutId)
  }
}

async function checkCopyrightRisk(payload) {
  const riskRequestSeq = state.copyrightRiskRequestSeq += 1
  const resultGenerationSeq = state.resultGenerationSeq
  const candidateIndex = state.selectedCandidateIndex ?? 0
  state.checkedCandidateIndex = candidateIndex
  const settings = getSettings()
  if (!settings.apiKey && !state.serverConfig?.has_default_api_key) {
    setRiskPanel("未检查", `未填写 API Key，无法调用${executionReviewServiceLabel()}做版权风险提醒。`, { candidateIndex })
    return
  }

  const selectedCandidate = state.resultCandidates[candidateIndex] || state.resultCandidates[0]
  const selectedAsset = selectedCandidate?.asset || candidateAsset(selectedCandidate || {}, payload, candidateIndex)
  let sourceDataUrl = selectedAsset?.dataUrl || selectedCandidate?.image_data_url || ""
  // Results are now served from the saved file URL instead of an inline data
  // URL, so fetch the pixels on demand when we only have a URL.
  if (!sourceDataUrl && selectedAsset) {
    try {
      sourceDataUrl = await ensureAssetDataUrl(selectedAsset)
      if (riskRequestSeq !== state.copyrightRiskRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
        return
      }
    } catch (error) {
      if (riskRequestSeq !== state.copyrightRiskRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
        return
      }
      appendDebugLine("版权检查取图失败", { error: error.message })
    }
  }
  let reviewDataUrl = ""
  try {
    reviewDataUrl = await downscaleDataUrlForRisk(sourceDataUrl)
  } catch (error) {
    if (riskRequestSeq !== state.copyrightRiskRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
      return
    }
    // 图片解码失败时必须复位面板：否则上一张图的“已检查”结论会一直
    // 挂在新图上，看起来像新图已通过检查。
    appendDebugLine("版权检查图片预处理失败", { error: error.message })
    setRiskPanel("未检查", "当前图片无法解码用于版权检查。", { candidateIndex })
    return
  }
  if (riskRequestSeq !== state.copyrightRiskRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
    return
  }
  const images = reviewDataUrl
    ? [{
        name: selectedAsset?.name || "selected-result.jpg",
        type: inferMimeFromDataUrl(reviewDataUrl),
        data_url: reviewDataUrl,
      }]
    : []

  if (!images.length) {
    setRiskPanel("未检查", `当前结果没有可直接发送给${executionReviewServiceLabel()}的图片数据。`, { candidateIndex })
    return
  }

  setRiskPanel("检查中", `正在调用${executionReviewServiceLabel()}查看当前选中结果里的商标、活动标识、Logo、IP 和版权元素风险。`, { candidateIndex })
  try {
    const result = await postJSONSilent("api/copyright-risk", {
      api_key: canManageExecutionSettings() ? settings.apiKey || undefined : undefined,
      endpoint_url: canManageExecutionSettings() ? settings.responsesUrl || undefined : undefined,
      model: canManageExecutionSettings()
        ? settings.responsesModel || state.serverConfig?.default_responses_model || DEFAULT_RESPONSES_MODEL
        : undefined,
      prompt: payload.prompt || state.lastResultPrompt || "",
      context: [
        `模式：${payload.mode || ""}`,
        `模型：${payload.model || ""}`,
        `尺寸：${payload.size || ""}`,
        `素材来源：用户上传/用户授权`,
      ].filter(Boolean).join("\n"),
      images,
    })
    if (riskRequestSeq !== state.copyrightRiskRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
      return
    }
    setRiskPanel("已检查", result.risk_text || "未见明显风险，但商用前仍建议确认素材授权链。", { candidateIndex })
  } catch (error) {
    if (riskRequestSeq !== state.copyrightRiskRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
      return
    }
    appendDebugLine("版权风险检查失败", { error: error.message })
    setRiskPanel("检查失败", error.message || "版权风险检查失败，不影响图片生成结果。", { candidateIndex })
  }
}

async function checkTextFidelity(payload) {
  const candidateIndex = state.selectedCandidateIndex ?? 0
  state.checkedCandidateIndex = candidateIndex
  const contract = payload.text_contract || payload.textContract || {}
  const required = Array.isArray(contract.required) ? contract.required.filter(Boolean) : []
  const forbidden = Array.isArray(contract.forbidden) ? contract.forbidden.filter(Boolean) : []
  // 编辑模式即使没有契约也要检查：用"编辑前 vs 编辑后"对比防止正文被
  // 偷偷换字。其它模式在契约为空时退回"以完整提示词为文字来源"（后端
  // 支持），只有连提示词都没有时才跳过——以前契约抽取不到标签（表格、
  // 自由排版提示词很常见）就直接放行，生产上的错字正是这样漏掉的。
  const editCompare = payload.mode === "edit" && Boolean(state.currentComparisonSource)
  const fidelityPrompt = payload.prompt || state.lastResultPrompt || ""
  if (!required.length && !forbidden.length && !editCompare && !fidelityPrompt.trim()) {
    setTextFidelityPanel("未检查", "当前提示词没有可核对的上屏文案。", { hidden: true, candidateIndex })
    return
  }

  const fidelityRequestSeq = state.textFidelityRequestSeq += 1
  const resultGenerationSeq = state.resultGenerationSeq
  const settings = getSettings()
  if (!settings.apiKey && !state.serverConfig?.has_default_api_key) {
    setTextFidelityPanel("未检查", `未填写 API Key，无法调用${executionReviewServiceLabel()}做文字一致性检查。`, { candidateIndex })
    return
  }

  const selectedCandidate = state.resultCandidates[candidateIndex] || state.resultCandidates[0]
  const selectedAsset = selectedCandidate?.asset || candidateAsset(selectedCandidate || {}, payload, candidateIndex)
  let sourceDataUrl = selectedAsset?.dataUrl || selectedCandidate?.image_data_url || ""
  if (!sourceDataUrl && selectedAsset) {
    try {
      sourceDataUrl = await ensureAssetDataUrl(selectedAsset)
      if (fidelityRequestSeq !== state.textFidelityRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
        return
      }
    } catch (error) {
      if (fidelityRequestSeq !== state.textFidelityRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
        return
      }
      appendDebugLine("文字一致性检查取图失败", { error: error.message })
    }
  }
  // 前后对比模式要辨认单个汉字的差异，分辨率降得太低会把形近字抹平。
  const fidelityMaxEdge = editCompare ? 2048 : 1600
  let reviewDataUrl = ""
  try {
    reviewDataUrl = await downscaleDataUrlForRisk(sourceDataUrl, fidelityMaxEdge, 0.95)
  } catch (error) {
    if (fidelityRequestSeq !== state.textFidelityRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
      return
    }
    appendDebugLine("文字一致性检查缩略图失败", { error: error.message })
    setTextFidelityPanel("检查失败", error.message || "文字一致性检查无法读取结果图。", { candidateIndex })
    return
  }
  if (fidelityRequestSeq !== state.textFidelityRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
    return
  }
  const images = reviewDataUrl
    ? [{
        name: selectedAsset?.name || "selected-result.jpg",
        type: inferMimeFromDataUrl(reviewDataUrl),
        data_url: reviewDataUrl,
      }]
    : []

  if (!images.length) {
    setTextFidelityPanel("未检查", `当前结果没有可直接发送给${executionReviewServiceLabel()}的图片数据。`, { candidateIndex })
    return
  }

  if (editCompare) {
    // 前后对比模式：第 1 张 = 编辑前，第 2 张 = 编辑后。后端会核对
    // 未被要求修改的文字是否逐字保留。
    try {
      const beforeRaw = await ensureAssetDataUrl(state.currentComparisonSource)
      const beforeReview = await downscaleDataUrlForRisk(beforeRaw, fidelityMaxEdge, 0.95)
      if (fidelityRequestSeq !== state.textFidelityRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
        return
      }
      if (beforeReview) {
        images.unshift({
          name: "edit-source.jpg",
          type: inferMimeFromDataUrl(beforeReview),
          data_url: beforeReview,
        })
      }
    } catch (error) {
      if (fidelityRequestSeq !== state.textFidelityRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
        return
      }
      appendDebugLine("文字一致性检查读取编辑前图失败，退回单图检查", { error: error.message })
    }
  }

  setTextFidelityPanel("检查中", images.length >= 2
    ? "正在对比编辑前后的画面文字，未要求修改的部分必须逐字保留。"
    : "正在核对成图中文字是否逐字匹配用户输入。", { candidateIndex })
  try {
    const result = await postJSONSilent("api/text-fidelity", {
      api_key: canManageExecutionSettings() ? settings.apiKey || undefined : undefined,
      endpoint_url: canManageExecutionSettings() ? settings.responsesUrl || undefined : undefined,
      model: canManageExecutionSettings()
        ? settings.responsesModel || state.serverConfig?.default_responses_model || DEFAULT_RESPONSES_MODEL
        : undefined,
      prompt: fidelityPrompt,
      context: [
        `模式：${payload.mode || ""}`,
        `模型：${payload.model || ""}`,
        `尺寸：${payload.size || ""}`,
      ].filter(Boolean).join("\n"),
      text_contract: { required, forbidden },
      images,
    })
    if (fidelityRequestSeq !== state.textFidelityRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
      return
    }
    if (result.passed) {
      setTextFidelityPanel("文字通过", result.fidelity_text || "文字一致性检查通过。", { candidateIndex })
    } else {
      setTextFidelityPanel("文字需复核", result.fidelity_text || "文字一致性检查未通过。", { candidateIndex })
      setError("文字一致性检查未通过：请复核成图文字，必要时再次编辑或重生成。")
    }
  } catch (error) {
    if (fidelityRequestSeq !== state.textFidelityRequestSeq || resultGenerationSeq !== state.resultGenerationSeq) {
      return
    }
    appendDebugLine("文字一致性检查失败", { error: error.message })
    setTextFidelityPanel("检查失败", error.message || "文字一致性检查失败，不影响图片生成结果。", { candidateIndex })
  }
}

async function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error("读取图片失败。"))
    reader.readAsDataURL(file)
  })
}

async function blobToDataURL(blob) {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error("读取图片失败。"))
    reader.readAsDataURL(blob)
  })
}

async function loadImageElement(src, errorMessage = "无法读取图片。") {
  return await new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(errorMessage))
    image.src = src
  })
}

function imageDataUrlName(baseName, suffix) {
  const safeBase = String(baseName || "picgen-result.png")
  const dotIndex = safeBase.lastIndexOf(".")
  if (dotIndex <= 0) {
    return `${safeBase}-${suffix}.png`
  }
  return `${safeBase.slice(0, dotIndex)}-${suffix}.png`
}

function findOpaqueContentBounds(imageData, alphaThreshold = 0) {
  const { data, width, height } = imageData
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = data[(y * width + x) * 4 + 3]
      if (alpha <= alphaThreshold) {
        continue
      }
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }
  }

  if (maxX < minX || maxY < minY) {
    return { x: 0, y: 0, width, height }
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  }
}

function hasTransparentLogoBackground(imageData) {
  let hasVisiblePixel = false
  let hasFullyTransparentPixel = false
  for (let index = 3; index < imageData.data.length; index += 4) {
    const alpha = imageData.data[index]
    if (alpha === 0) {
      hasFullyTransparentPixel = true
    } else {
      hasVisiblePixel = true
    }
    if (hasVisiblePixel && hasFullyTransparentPixel) {
      return true
    }
  }
  return false
}

function createOfficialLogoCanvas(image) {
  const sourceCanvas = document.createElement("canvas")
  sourceCanvas.width = image.naturalWidth || image.width
  sourceCanvas.height = image.naturalHeight || image.height
  const sourceCtx = sourceCanvas.getContext("2d", { willReadFrequently: true })
  if (!sourceCtx) {
    throw new Error("当前浏览器无法处理 LOGO 图片。")
  }

  sourceCtx.drawImage(image, 0, 0)
  const imageData = sourceCtx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height)
  if (!hasTransparentLogoBackground(imageData)) {
    throw new Error("官方 LOGO 缺少透明背景，请上传带透明通道的 6renyou.png。")
  }
  const bounds = findOpaqueContentBounds(imageData, 0)

  const logoCanvas = document.createElement("canvas")
  logoCanvas.width = bounds.width
  logoCanvas.height = bounds.height
  const logoCtx = logoCanvas.getContext("2d")
  if (!logoCtx) {
    throw new Error("当前浏览器无法处理 LOGO 图片。")
  }
  logoCtx.putImageData(imageData, -bounds.x, -bounds.y)
  return logoCanvas
}

async function loadCompanyLogoCanvas() {
  if (state.companyLogoCanvas) {
    return state.companyLogoCanvas
  }
  const logoImage = await loadImageElement(COMPANY_LOGO_URL, "无法读取 6 人游 LOGO 图片。")
  state.companyLogoCanvas = createOfficialLogoCanvas(logoImage)
  return state.companyLogoCanvas
}

async function loadOfficialLogoCanvases() {
  if (state.officialLogoCanvases) {
    return state.officialLogoCanvases
  }
  const entries = await Promise.all(
    Object.values(OFFICIAL_LOGO_VARIANTS).map(async (variant) => {
      try {
        const image = await loadImageElement(variant.url, `无法读取官方 LOGO（${variant.key}）。`)
        return [variant.key, createOfficialLogoCanvas(image)]
      } catch (_error) {
        return null
      }
    }),
  )
  const loaded = Object.fromEntries(entries.filter(Boolean))
  const fallbackCanvas = await loadCompanyLogoCanvas()
  loaded.legacy = fallbackCanvas
  if (!loaded["standard-black"]) {
    loaded["standard-black"] = fallbackCanvas
  }
  state.officialLogoCanvases = loaded
  return loaded
}

function companyLogoCandidatePlacements(canvas, logoCanvas) {
  const targetWidth = Math.round(
    Math.min(
      COMPANY_LOGO_MAX_WIDTH,
      Math.max(COMPANY_LOGO_MIN_WIDTH, canvas.width * COMPANY_LOGO_WIDTH_RATIO),
    ),
  )
  const targetHeight = Math.max(1, Math.round(targetWidth * (logoCanvas.height / logoCanvas.width)))
  const minHalfHeightMargin = Math.ceil(targetHeight * 0.5)
  const margin = Math.round(
    Math.max(
      minHalfHeightMargin,
      Math.min(
        COMPANY_LOGO_MAX_MARGIN,
        Math.max(COMPANY_LOGO_MIN_MARGIN, Math.min(canvas.width, canvas.height) * COMPANY_LOGO_MARGIN_RATIO),
      ),
    ),
  )
  const candidates = [
    { x: margin, y: margin, width: targetWidth, height: targetHeight },
    { x: margin, y: Math.min(canvas.height - targetHeight - margin, margin + Math.round(targetHeight * 0.72)), width: targetWidth, height: targetHeight },
    { x: Math.min(canvas.width - targetWidth - margin, margin + Math.round(targetWidth * 0.42)), y: margin, width: targetWidth, height: targetHeight },
  ].filter((placement) => placement.x >= 0 && placement.y >= 0)
  return candidates
}

function companyLogoDetectionPlacements(canvas, logoCanvas, sourceCanvasSize = null) {
  if (!sourceCanvasSize) {
    return companyLogoCandidatePlacements(canvas, logoCanvas)
  }
  const sourcePlacements = companyLogoCandidatePlacements(sourceCanvasSize, logoCanvas)
  return scaleLogoDetectionPlacements(sourcePlacements, sourceCanvasSize, canvas)
}

function calculateLogoPlacement(canvas, logoCanvas, options = {}) {
  const candidates = companyLogoCandidatePlacements(canvas, logoCanvas)

  const ctx = canvas.getContext("2d")
  if (!ctx) {
    return candidates[0]
  }
  const scoredCandidates = candidates.map((placement) => ({
    placement,
    score: calculateLogoPlacementScore(ctx, canvas, placement, options),
  }))
  return chooseLogoPlacement(scoredCandidates) || candidates[0]
}

function drawCanvasWithHighQuality(ctx, canvas, width, height) {
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(canvas, 0, 0, width, height)
}

function resizeCanvasHighQuality(sourceCanvas, targetWidth, targetHeight) {
  const finalWidth = Math.max(1, Math.round(targetWidth))
  const finalHeight = Math.max(1, Math.round(targetHeight))
  let currentCanvas = sourceCanvas

  while (currentCanvas.width > finalWidth * 2 && currentCanvas.height > finalHeight * 2) {
    const nextCanvas = document.createElement("canvas")
    nextCanvas.width = Math.max(finalWidth, Math.round(currentCanvas.width / 2))
    nextCanvas.height = Math.max(finalHeight, Math.round(currentCanvas.height / 2))
    const nextCtx = nextCanvas.getContext("2d")
    if (!nextCtx) {
      throw new Error("当前浏览器无法缩放 LOGO。")
    }
    drawCanvasWithHighQuality(nextCtx, currentCanvas, nextCanvas.width, nextCanvas.height)
    currentCanvas = nextCanvas
  }

  if (currentCanvas.width === finalWidth && currentCanvas.height === finalHeight) {
    return currentCanvas
  }

  const finalCanvas = document.createElement("canvas")
  finalCanvas.width = finalWidth
  finalCanvas.height = finalHeight
  const finalCtx = finalCanvas.getContext("2d")
  if (!finalCtx) {
    throw new Error("当前浏览器无法缩放 LOGO。")
  }
  drawCanvasWithHighQuality(finalCtx, currentCanvas, finalWidth, finalHeight)
  return finalCanvas
}

function findExistingOfficialLogo(canvas, logoCanvasOrMap, sourceCanvasSize = null) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) {
    return null
  }
  const candidateLogoCanvases = logoCanvasOrMap && typeof logoCanvasOrMap.width === "number"
    ? [["legacy", logoCanvasOrMap]]
    : Object.entries(logoCanvasOrMap || {}).filter(([, item]) => item && typeof item.width === "number")
  let bestMatch = null
  for (const [variantKey, logoCanvas] of candidateLogoCanvases) {
    for (const placement of companyLogoDetectionPlacements(canvas, logoCanvas, sourceCanvasSize)) {
      const scaledLogoCanvas = resizeCanvasHighQuality(logoCanvas, placement.width, placement.height)
      const scaledLogoCtx = scaledLogoCanvas.getContext("2d", { willReadFrequently: true })
      if (!scaledLogoCtx) {
        continue
      }
      const match = calculateOfficialLogoPixelMatch(
        ctx.getImageData(placement.x, placement.y, placement.width, placement.height),
        scaledLogoCtx.getImageData(0, 0, placement.width, placement.height),
      )
      if (!bestMatch || match.score > bestMatch.score) {
        bestMatch = { ...match, placement, variantKey }
      }
    }
  }
  if (
    !bestMatch
    || bestMatch.comparedPixels < COMPANY_LOGO_EXISTING_MATCH_MIN_PIXELS
    || bestMatch.score < COMPANY_LOGO_EXISTING_MATCH_THRESHOLD
  ) {
    return null
  }
  return bestMatch
}

async function applyLogoOverlayToDataUrl(dataUrl, sourceCanvasSize = null, options = {}) {
  if (!dataUrl) {
    return null
  }

  const [baseImage, officialLogoCanvases] = await Promise.all([
    loadImageElement(dataUrl, "无法读取上游返回图片。"),
    loadOfficialLogoCanvases(),
  ])
  const baseLogoCanvas = officialLogoCanvases["standard-black"] || officialLogoCanvases.legacy
  const hasDarkVariant = Boolean(officialLogoCanvases["standard-white"] || officialLogoCanvases["compact-white"])
  const width = baseImage.naturalWidth || baseImage.width
  const height = baseImage.naturalHeight || baseImage.height
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) {
    throw new Error("当前浏览器无法合成 LOGO。")
  }

  ctx.drawImage(baseImage, 0, 0, width, height)
  const existingLogo = findExistingOfficialLogo(canvas, officialLogoCanvases, sourceCanvasSize)
  if (existingLogo) {
    return {
      dataUrl,
      width,
      height,
      logoSource: OFFICIAL_LOGO_VARIANTS[existingLogo.variantKey]?.url || COMPANY_LOGO_NAME,
      placement: {
        ...existingLogo.placement,
        variantKey: existingLogo.variantKey || "standard-black",
        textColor: "original",
      },
      preserved: true,
      matchScore: existingLogo.score,
      matchedPixels: existingLogo.matchedPixels,
      comparedPixels: existingLogo.comparedPixels,
    }
  }
  const initialPlacement = calculateLogoPlacement(canvas, baseLogoCanvas, {
    allowDarkVariant: hasDarkVariant,
  })
  const averageLuminance = analyzePlacementLuminance(ctx, initialPlacement)
  const selectedVariant = selectOfficialLogoVariant({
    averageLuminance,
    canvasWidth: width,
    canvasHeight: height,
    compactPreferred: Boolean(options?.compactPreferred),
  })
  const selectedLogoCanvas = officialLogoCanvases[selectedVariant.key] || baseLogoCanvas
  const placement = calculateLogoPlacement(canvas, selectedLogoCanvas, {
    allowDarkVariant: hasDarkVariant,
  })
  const clearance = validateLogoHalfHeightClearance(width, height, placement)
  const scaledLogoCanvas = resizeCanvasHighQuality(selectedLogoCanvas, placement.width, placement.height)
  ctx.drawImage(scaledLogoCanvas, placement.x, placement.y)

  if (options?.renderProductIdOverlay && options?.productId) {
    const idSpec = resolveProductIdOverlaySpec(ctx, width, height, placement, options.productId)
    if (idSpec) {
      ctx.save()
      ctx.font = `${idSpec.fontWeight} ${idSpec.fontSize}px ${idSpec.fontFamily}`
      ctx.fillStyle = idSpec.fillStyle
      ctx.textAlign = "right"
      ctx.textBaseline = "middle"
      ctx.fillText(idSpec.text, idSpec.x, idSpec.y)
      ctx.restore()
    }
  }

  return {
    dataUrl: canvas.toDataURL(COMPANY_LOGO_MIME),
    width,
    height,
    logoSource: selectedVariant.url || COMPANY_LOGO_NAME,
    placement: {
      ...placement,
      variantKey: selectedVariant.key,
      averageLuminance: Math.round(averageLuminance),
      halfHeightClearanceOk: clearance.compliant,
      textColor: selectedVariant.tone === "white" ? "official-white" : "original",
    },
  }
}

async function persistFinalLogoImage(candidate, asset, composed, composedName) {
  const generatedImageId = candidate.generated_image_id || asset.generatedImageId || null
  if (!generatedImageId || !composed?.dataUrl) {
    return null
  }
  const response = await postJSONSilent("api/final-images", {
    generated_image_id: generatedImageId,
    source_saved_image_path: candidate.saved_image_path || asset.savedPath || asset.originalSavedPath || "",
    source_saved_image_url: candidate.saved_image_url || asset.savedUrl || asset.originalSavedUrl || "",
    logo_overlay_applied: true,
    logo_overlay_source: composed.logoSource || COMPANY_LOGO_NAME,
    logo_text_color: composed.placement?.textColor || "original",
    image: {
      name: composedName,
      type: COMPANY_LOGO_MIME,
      data_url: composed.dataUrl,
    },
  }, REQUEST_TIMEOUT_MS)
  return response.image || null
}

async function composeLogoOverlayForCandidates(
  candidates,
  logoRequested,
  sourceCanvasSize = null,
  overlayOptions = {},
) {
  if (!logoRequested) {
    refs.logoComposeStatus.textContent = "未启用"
    return candidates
  }

  refs.logoComposeStatus.textContent = "本地合成中"
  setProgressPhase("receiving", "本地合成 LOGO")
  appendDebugLine("本地贴入 6 人游 LOGO", {
    source: COMPANY_LOGO_NAME,
    placement: "top-left",
    alphaMode: "official-transparent-png",
    productId: overlayOptions?.productId || "",
  })

  const composedCandidates = []
  for (const [candidateIndex, candidate] of candidates.entries()) {
    const asset = candidate.asset
    if (!asset) {
      composedCandidates.push(candidate)
      continue
    }
    const sourceDataUrl = asset.dataUrl || await ensureAssetDataUrl(asset)
    const composed = await applyLogoOverlayToDataUrl(sourceDataUrl, sourceCanvasSize, overlayOptions)
    if (!composed) {
      composedCandidates.push(candidate)
      continue
    }
    if (composed.preserved) {
      const logoPreservation = createLogoPreservationDiagnostic(
        {
          score: composed.matchScore,
          matchedPixels: composed.matchedPixels,
          comparedPixels: composed.comparedPixels,
        },
        COMPANY_LOGO_EXISTING_MATCH_THRESHOLD,
        {
          generatedImageId: candidate.generated_image_id || asset.generatedImageId,
          candidateIndex,
          savedImagePath: candidate.saved_image_path || asset.savedPath,
        },
      )
      appendDebugLine("已有官方 LOGO，保留原位置且不重复贴入", {
        generatedImageId: logoPreservation.generated_image_id || null,
        candidateIndex: logoPreservation.candidate_index,
        savedImagePath: logoPreservation.saved_image_path || "",
        placement: `${composed.placement.x},${composed.placement.y},${composed.placement.width}x${composed.placement.height}`,
        matchRate: logoPreservation.match_rate,
        matchedPixels: logoPreservation.matched_pixels,
        comparedPixels: logoPreservation.compared_pixels,
        basis: logoPreservation.basis,
      })
      const preservedAsset = {
        ...asset,
        logoOverlayApplied: true,
        logoPreserved: true,
        logoPlacement: composed.placement,
        description: `${asset.description || asset.name || "结果图"} · 已保留 6 人游 LOGO`,
      }
      composedCandidates.push({
        ...candidate,
        logo_overlay_applied: true,
        logo_preserved: true,
        logo_overlay_source: COMPANY_LOGO_NAME,
        logo_text_color: composed.placement.textColor || "original",
        logo_final_persisted: Boolean(candidate.saved_image_url || asset.savedUrl),
        metadata: {
          ...(candidate.metadata && typeof candidate.metadata === "object" ? candidate.metadata : {}),
          logo_preservation: logoPreservation,
        },
        asset: preservedAsset,
      })
      continue
    }
    const composedName = imageDataUrlName(asset.name || candidate.saved_image_name, "6renyou-logo")
    let persisted = null
    try {
      persisted = await persistFinalLogoImage(candidate, asset, composed, composedName)
    } catch (error) {
      appendDebugLine("LOGO 成品回传落盘失败", { error: error.message })
    }
    const serverUrl = persisted?.saved_image_url || ""
    const displaySrc = serverUrl || composed.dataUrl
    const composedAsset = {
      ...asset,
      name: persisted?.saved_image_name || composedName,
      type: COMPANY_LOGO_MIME,
      dataUrl: serverUrl ? "" : composed.dataUrl,
      savedUrl: serverUrl,
      fileUrl: serverUrl,
      src: displaySrc,
      originalDataUrl: sourceDataUrl,
      originalSavedUrl: asset.savedUrl,
      originalFileUrl: asset.fileUrl,
      originalSavedPath: asset.savedPath,
      savedPath: persisted?.saved_image_path || "",
      metadataPath: persisted?.saved_metadata_path || "",
      generatedImageId: persisted?.generated_image_id || candidate.generated_image_id || asset.generatedImageId || null,
      logoOverlayApplied: true,
      logoPreserved: Boolean(composed.preserved),
      logoPlacement: composed.placement,
      description: serverUrl
        ? `${asset.description || asset.name || "结果图"} · ${composed.preserved ? "已保留" : "已保存"} 6 人游 LOGO 成品`
        : `${asset.description || asset.name || "结果图"} · ${composed.preserved ? "已保留" : "已本地贴入"} 6 人游 LOGO`,
    }
    composedCandidates.push({
      ...candidate,
      image_data_url: serverUrl ? null : composed.dataUrl,
      saved_image_url: serverUrl,
      saved_image_path: persisted?.saved_image_path || "",
      saved_metadata_path: persisted?.saved_metadata_path || "",
      saved_metadata_url: persisted?.saved_metadata_url || "",
      saved_image_name: persisted?.saved_image_name || composedName,
      saved_image_mime: COMPANY_LOGO_MIME,
      saved_image_width: persisted?.saved_image_width || composed.width,
      saved_image_height: persisted?.saved_image_height || composed.height,
      saved_image_bytes: persisted?.saved_image_bytes || candidate.saved_image_bytes || 0,
      generated_image_id: persisted?.generated_image_id || candidate.generated_image_id || null,
      logo_overlay_applied: true,
      logo_preserved: Boolean(composed.preserved),
      logo_overlay_source: COMPANY_LOGO_NAME,
      logo_text_color: composed.placement.textColor || "original",
      logo_final_persisted: Boolean(serverUrl),
      asset: composedAsset,
    })
  }
  const allPreserved = composedCandidates.length > 0
    && composedCandidates.every((candidate) => candidate.logo_preserved)
  refs.logoComposeStatus.textContent = allPreserved
    ? "已有 LOGO 已保留"
    : composedCandidates.some((candidate) => candidate.logo_final_persisted)
      ? "成品已保存"
      : "本地已贴图"
  return composedCandidates
}

async function downscaleDataUrlForRisk(dataUrl, maxSide = 768, quality = 0.82) {
  if (!dataUrl) {
    return ""
  }
  const image = await loadImageElement(dataUrl, "无法读取版权风险检查图片。")
  const naturalWidth = image.naturalWidth || image.width
  const naturalHeight = image.naturalHeight || image.height
  const scale = Math.min(1, maxSide / Math.max(naturalWidth, naturalHeight))
  const width = Math.max(1, Math.round(naturalWidth * scale))
  const height = Math.max(1, Math.round(naturalHeight * scale))
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    return dataUrl
  }
  ctx.drawImage(image, 0, 0, width, height)
  return canvas.toDataURL("image/jpeg", quality)
}

async function ensureAssetDimensions(asset, dataUrl) {
  if (!asset || imageAssetDimensions(asset) || !dataUrl) {
    return
  }
  const image = await loadImageElement(dataUrl, "无法读取输入图片尺寸。")
  asset.width = image.naturalWidth || image.width
  asset.height = image.naturalHeight || image.height
}

async function ensureAssetDataUrl(asset) {
  if (asset?.dataUrl) {
    await ensureAssetDimensions(asset, asset.dataUrl)
    return asset.dataUrl
  }

  const assetSource = getAssetDisplaySrc(asset)
  if (!assetSource) {
    throw new Error("当前没有可编辑图片。先生成一张图，或手动上传一张图片。")
  }

  const response = await fetch(assetSource, {
    credentials: "same-origin",
    headers: typeof proxyTokenHeaders === "function" ? proxyTokenHeaders() : {},
  })
  if (!response.ok) {
    throw new Error("无法读取已保存的图片文件。")
  }

  const blob = await response.blob()
  const dataUrl = await blobToDataURL(blob)
  asset.dataUrl = dataUrl
  asset.type = asset.type || blob.type || inferMimeFromDataUrl(dataUrl)
  await ensureAssetDimensions(asset, dataUrl)
  return dataUrl
}

function validateClientImageFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("请选择图片文件。")
  }
  if (file.size > CLIENT_IMAGE_UPLOAD_MAX_BYTES) {
    throw new Error(`图片文件过大，请选择 ${formatFileSize(CLIENT_IMAGE_UPLOAD_MAX_BYTES)} 以内的图片。`)
  }
}

async function useImageFile(file, { commitGuard = null } = {}) {
  validateClientImageFile(file)

  const dataUrl = await fileToDataURL(file)
  const image = await loadImageElement(dataUrl, "无法读取待编辑图片。")
  commitGuard?.()
  setEditImage(
    {
      name: file.name,
      type: file.type,
      dataUrl,
      width: image.naturalWidth || image.width,
      height: image.naturalHeight || image.height,
      origin: "upload",
      description: `${file.name} · ${formatFileSize(file.size)}`,
    },
    { showPreview: true, previewLabel: "输入图", preserveLatestFileRead: true },
  )
}

async function useMaskFile(file, { commitGuard = null } = {}) {
  validateClientImageFile(file)

  const dataUrl = await fileToDataURL(file)
  const maskImg = await loadImageElement(dataUrl, "无法解码这张 mask 图片。")
  const width = maskImg.naturalWidth || maskImg.width
  const height = maskImg.naturalHeight || maskImg.height
  const checkCanvas = document.createElement("canvas")
  checkCanvas.width = width
  checkCanvas.height = height
  const checkCtx = checkCanvas.getContext("2d", { willReadFrequently: true })
  if (checkCtx) {
    checkCtx.drawImage(maskImg, 0, 0, width, height)
    const imgData = checkCtx.getImageData(0, 0, width, height)
    let hasTransparent = false
    for (let i = 3; i < imgData.data.length; i += 4) {
      if (imgData.data[i] < 250) {
        hasTransparent = true
        break
      }
    }
    if (!hasTransparent) {
      throw new Error("Mask 图片必须包含透明区域（Alpha 通道），透明部分才会被重新生成。")
    }
  }
  if (state.editImage?.width && state.editImage?.height) {
    if (width !== state.editImage.width || height !== state.editImage.height) {
      throw new Error(`Mask 尺寸（${width}×${height}）必须与待编辑原图（${state.editImage.width}×${state.editImage.height}）一致。`)
    }
  }
  commitGuard?.()
  setEditMaskImage(
    {
      name: file.name,
      type: file.type,
      dataUrl,
      width,
      height,
      origin: "mask",
      description: `${file.name} · ${width}×${height} · ${formatFileSize(file.size)}`,
    },
    { preserveLatestFileRead: true },
  )
}

async function useGenerateReferenceFile(file, { commitGuard = null } = {}) {
  validateClientImageFile(file)

  const dataUrl = await fileToDataURL(file)
  commitGuard?.()
  setGenerateReferenceImage(
    {
      name: file.name,
      type: file.type,
      dataUrl,
      origin: "reference",
      description: `${file.name} · ${formatFileSize(file.size)}`,
    },
    { showPreview: true, preserveLatestFileRead: true },
  )
}

async function useStyleReferenceFile(file, { commitGuard = null } = {}) {
  validateClientImageFile(file)

  const dataUrl = await fileToDataURL(file)
  commitGuard?.()
  setStyleReferenceImage(
    {
      name: file.name,
      type: file.type,
      dataUrl,
      origin: "style_template",
      role: "style_template",
      description: `${file.name} · ${formatFileSize(file.size)}`,
    },
    { showPreview: true, preserveLatestFileRead: true },
  )
}

async function useMaterialReferenceFile(file, { commitGuard = null } = {}) {
  validateClientImageFile(file)

  const dataUrl = await fileToDataURL(file)
  commitGuard?.()
  setMaterialReferenceImage(
    {
      name: file.name,
      type: file.type,
      dataUrl,
      origin: "material",
      role: "material",
      description: `${file.name} · ${formatFileSize(file.size)}`,
    },
    { showPreview: true, preserveLatestFileRead: true },
  )
}

async function submitVariantGenerate({ resetLog = true } = {}) {
  const userContextEpoch = state.userContextEpoch
  if (resetLog) {
    resetDebugLog("点击生成按钮：基于当前结果延展")
  }
  const promptPlan = buildEffectiveGeneratePrompt()
  let prompt = promptPlan.originalPrompt
  let effectivePrompt = promptPlan.effectivePrompt
  const settings = getSettings()
  const logoRequested = shouldUseCompanyLogo()
  const itineraryId = getExplicitItineraryId()
  let confirmedPrompt = ""
  let imageOptions
  let size

  if (!state.lastResultImage) {
    appendDebugLine("参数校验失败：没有可延展的结果图")
    setError("还没有可延展的结果图。先生成第一张图，再基于它换风格或换方向。")
    return
  }

  if (!prompt.trim()) {
    appendDebugLine("参数校验失败：延展提示词为空")
    setError("延展提示词不能为空。")
    refs.generatePromptInput.focus()
    return
  }

  try {
    imageOptions = getOpenAIImageOptions()
    size = getGenerateSize()
  } catch (error) {
    appendDebugLine("参数校验失败：OpenAI 图片参数无效", { error: error.message })
    setError(error.message, error.details)
    return
  }

  const confirmedText = await confirmPromptBeforeRun("generate", effectivePrompt)
  if (confirmedText === null) {
    appendDebugLine("用户取消延展提示词确认")
    return
  }
  if (!userContextIsCurrent(userContextEpoch)) {
    return
  }
  prompt = confirmedText
  effectivePrompt = confirmedText
  if (promptPlan.promptMode === "free") {
    refs.generatePromptInput.value = confirmedText
    updatePromptCounters()
    updateEffectivePromptPreview()
  }
  const textContract = buildVisibleTextContract(effectivePrompt)
  confirmedPrompt = withLogoLayoutPrompt(effectivePrompt, logoRequested)

  const requestSnapshot = currentFormSnapshot()
  saveSettings()
  setError("")
  closePreview()
  setBusy(true, "延展中", { progressLabel: "准备延展图像" })

  const requestSource = cloneImageAsset(modelInputAssetForLogoWorkflow(state.lastResultImage))
  previewPendingResult({
    mode: "variant",
    prompt,
    size,
    sourceName: requestSource.name || "最新结果",
  })
  const startedAt = performance.now()

  try {
    appendDebugLine("读取延展输入图片")
    setProgressPhase("preparing", "读取参考图")
    const requestSourceDataUrl = await ensureAssetDataUrl(requestSource)
    ensureRequestNotCancelled()
    ensureUserContextCurrent(userContextEpoch)
    const sourceGeneratedImageId = requestSource.generatedImageId || state.lastResultImage?.generatedImageId || null
    const imagePart = {
      name: requestSource.name,
      type: requestSource.type || inferMimeFromDataUrl(requestSourceDataUrl),
      data_url: requestSourceDataUrl,
      role: "source_image",
    }
    const result = await postJSON("api/image-jobs", {
      prompt: confirmedPrompt,
      original_prompt: prompt,
      prompt_mode: promptPlan.promptMode,
      recipe_id: promptPlan.recipe?.id || "",
      recipe_version: promptPlan.recipe?.version || "",
      mode: "variant",
      allow_inline_fallback: true,
      logo_requested: logoRequested,
      itinerary_id: itineraryId,
      source_generated_image_id: sourceGeneratedImageId,
      text_contract: textContract,
      ...sourceImageIdentityFields(requestSource),
      size,
      ...imageOptions,
      image: imagePart,
      images: [imagePart],
      advanced: imageJobAdvancedOptions(settings, "variant"),
    }, {
      mode: "variant",
      progressLabel: "提交延展请求",
      waitingLabel: "等待上游延展",
      userContextEpoch,
    })
    ensureUserContextCurrent(userContextEpoch)
    await setResult({ ...result, mode: "variant", prompt, logo_requested: logoRequested, text_contract: textContract }, performance.now() - startedAt, requestSource)
    rememberRegenerationRequest("generate", requestSnapshot)
    pushHistory({
      mode: "variant",
      prompt,
      model: result.model,
      transport: result.transport,
      reasoningEffort: result.reasoning_effort,
      logoRequested,
      itineraryId,
      textContract,
      size,
      ...imageOptions,
      createdAt: new Date().toISOString(),
    })
  } catch (error) {
    if (!userContextIsCurrent(userContextEpoch)) {
      return
    }
    appendDebugLine("延展请求失败", { error: error.message })
    void refreshGenerationJobs()
    if (error.cancelled && restorePendingResultAfterCancellation()) {
      setStatusMessage("已中断生成，上一张结果已保留。")
    } else {
      setError(error.cancelled ? "已中断生成，可以修改提示词后重新提交。" : error.message, error.details)
    }
  } finally {
    if (userContextIsCurrent(userContextEpoch)) {
      setBusy(false, "空闲", { cancelled: state.activeRequestCancelled })
      state.activeRequestCancelled = false
    }
  }
}

async function submitGenerate() {
  if (state.isBusy) {
    return
  }
  if (state.generateIntent === "variant") {
    resetDebugLog("点击生成按钮：基于当前结果延展")
    appendDebugLine("当前生成方式为延展，转入编辑接口")
    await submitVariantGenerate({ resetLog: false })
    return
  }
  const userContextEpoch = state.userContextEpoch

  resetDebugLog("点击生成按钮：生成图片")

  const promptPlan = buildEffectiveGeneratePrompt()
  let prompt = promptPlan.originalPrompt
  let effectivePrompt = promptPlan.effectivePrompt
  const settings = getSettings()
  const referenceImages = generateReferenceImages()
  const dualReference = hasStyleTransferReferences()
  const logoRequested = shouldUseCompanyLogo()
  const itineraryId = getExplicitItineraryId()
  let baseRequestPrompt = dualReference ? styleTransferPrompt(effectivePrompt) : effectivePrompt
  let confirmedPrompt = ""
  const requiresReferenceTransport = referenceImages.length > 0

  if (!prompt.trim()) {
    appendDebugLine("参数校验失败：生成提示词为空")
    setError("生成提示词不能为空。")
    refs.generatePromptInput.focus()
    return
  }
  if (state.uiMode !== "simple" && refs.itineraryIdEnabled?.checked && !itineraryId) {
    appendDebugLine("参数校验失败：行程 ID 为空")
    setError("已勾选行程 ID，请填写 ID，或取消勾选。")
    refs.itineraryIdInput?.focus()
    return
  }
  if (rejectLegacyProgramLayoutBackgroundPrompt(prompt) || rejectLegacyProgramLayoutBackgroundPrompt(effectivePrompt)) {
    return
  }

  let size
  let imageOptions
  let sampleCount
  try {
    size = getGenerateSize()
    imageOptions = getOpenAIImageOptions()
    sampleCount = referenceImages.length ? 1 : getGenerateSampleCount()
  } catch (error) {
    appendDebugLine("参数校验失败：OpenAI 图片参数无效", { error: error.message })
    setError(error.message, error.details)
    return
  }

  const confirmedText = await confirmPromptBeforeRun("generate", effectivePrompt)
  if (confirmedText === null) {
    appendDebugLine("用户取消生成提示词确认")
    return
  }
  if (!userContextIsCurrent(userContextEpoch)) {
    return
  }
  prompt = confirmedText
  effectivePrompt = confirmedText
  if (promptPlan.promptMode === "free") {
    refs.generatePromptInput.value = confirmedText
    updatePromptCounters()
    updateEffectivePromptPreview()
  }
  baseRequestPrompt = dualReference ? styleTransferPrompt(effectivePrompt) : effectivePrompt
  const textContract = buildVisibleTextContract(baseRequestPrompt)
  confirmedPrompt = withLogoLayoutPrompt(baseRequestPrompt, logoRequested)

  const requestSnapshot = currentFormSnapshot()
  saveSettings()
  setError("")
  closePreview()
  setBusy(true, "生成中", {
    progressLabel: "准备生成图像",
    expectedCount: dualReference ? STYLE_TRANSFER_SAMPLE_COUNT : sampleCount,
    estimatedSecondsPerImage: 210,
  })
  previewPendingResult({
    mode: requiresReferenceTransport ? "reference" : "generate",
    prompt,
    size,
    sourceName: dualReference ? "风格模板 + 素材图" : referenceImages[0]?.name || "",
  })

  const startedAt = performance.now()

  try {
    if (requiresReferenceTransport) {
      appendDebugLine("读取生成参考图")
      setProgressPhase("preparing", "读取参考图")
      const requestSources = referenceImages.map((asset) => cloneImageAsset(asset))
      const referenceParts = []
      for (const referenceSource of requestSources) {
        const referenceDataUrl = await ensureAssetDataUrl(referenceSource)
        ensureRequestNotCancelled()
        ensureUserContextCurrent(userContextEpoch)
        referenceParts.push({
          name: referenceSource.name,
          type: referenceSource.type || inferMimeFromDataUrl(referenceDataUrl),
          data_url: referenceDataUrl,
          role: referenceSource.role || referenceSource.origin || "reference",
        })
      }
      const requestParts = referenceParts
      const referencePart = requestParts.at(-1)
      const referenceLineageSource = requestSources.at(-1)
      const sourceGeneratedImageId = referenceLineageSource?.generatedImageId || null
      const referenceSampleCount = dualReference ? STYLE_TRANSFER_SAMPLE_COUNT : sampleCount
      const result = await postJSON("api/image-jobs", {
        prompt: confirmedPrompt,
        original_prompt: prompt,
        prompt_mode: promptPlan.promptMode,
        recipe_id: promptPlan.recipe?.id || "",
        recipe_version: promptPlan.recipe?.version || "",
        mode: "reference",
        allow_inline_fallback: true,
        logo_requested: logoRequested,
        itinerary_id: itineraryId,
        source_generated_image_id: sourceGeneratedImageId,
        text_contract: textContract,
        ...sourceImageIdentityFields(referenceLineageSource),
        sample_count: referenceSampleCount,
        size,
        ...imageOptions,
        image: referencePart,
        images: requestParts,
        advanced: imageJobAdvancedOptions(settings, "reference"),
      }, {
        mode: "reference",
        progressLabel: "提交参考图生成",
        waitingLabel: "等待上游参考生成",
        userContextEpoch,
      })
      ensureUserContextCurrent(userContextEpoch)
      await setResult({
        ...result,
        mode: "reference",
        prompt,
        size,
        logo_requested: logoRequested,
        requested_sample_count: referenceSampleCount,
        text_contract: textContract,
      }, performance.now() - startedAt, requestSources.at(-1))
      rememberRegenerationRequest("generate", requestSnapshot)
      pushHistory({
        mode: "reference",
        prompt,
        model: result.model,
        transport: result.transport,
        reasoningEffort: result.reasoning_effort,
        logoRequested,
        itineraryId,
        sourceGeneratedImageId,
        textContract,
        size,
        sampleCount: referenceSampleCount,
        ...imageOptions,
        createdAt: new Date().toISOString(),
      })
      return
    }

    const result = await postJSON("api/image-jobs", {
      prompt: confirmedPrompt,
      original_prompt: prompt,
      prompt_mode: promptPlan.promptMode,
      recipe_id: promptPlan.recipe?.id || "",
      recipe_version: promptPlan.recipe?.version || "",
      mode: "generate",
      allow_inline_fallback: true,
      logo_requested: logoRequested,
      itinerary_id: itineraryId,
      text_contract: textContract,
      sample_count: sampleCount,
      size,
      ...imageOptions,
      advanced: imageJobAdvancedOptions(settings, "generate"),
    }, {
      mode: "generate",
      progressLabel: "提交生成请求",
      waitingLabel: "等待图像生成",
      userContextEpoch,
    })
    ensureUserContextCurrent(userContextEpoch)
    await setResult({
      ...result,
      logo_requested: logoRequested,
      requested_sample_count: sampleCount,
      text_contract: textContract,
    }, performance.now() - startedAt)
    rememberRegenerationRequest("generate", requestSnapshot)
    pushHistory({
      mode: "generate",
      prompt,
      model: result.model,
      transport: result.transport,
      reasoningEffort: result.reasoning_effort,
      logoRequested,
      itineraryId,
      textContract,
      sampleCount,
      size,
      ...imageOptions,
      createdAt: new Date().toISOString(),
    })
  } catch (error) {
    if (!userContextIsCurrent(userContextEpoch)) {
      return
    }
    appendDebugLine("生成请求失败", { error: error.message })
    void refreshGenerationJobs()
    if (error.cancelled && restorePendingResultAfterCancellation()) {
      setStatusMessage("已中断生成，上一张结果已保留。")
    } else {
      setError(error.cancelled ? "已中断生成，可以修改提示词后重新提交。" : error.message, error.details)
    }
  } finally {
    if (userContextIsCurrent(userContextEpoch)) {
      setBusy(false, "空闲", { cancelled: state.activeRequestCancelled })
      state.activeRequestCancelled = false
    }
  }
}

async function submitEdit() {
  if (state.isBusy) {
    return
  }
  const userContextEpoch = state.userContextEpoch
  resetDebugLog("点击编辑按钮：编辑图片")
  let prompt = refs.editPromptInput.value
  const settings = getSettings()
  const logoRequested = shouldUseCompanyLogo()
  const isCleanPlateEdit = state.uiMode === "simple"
    && state.simpleSceneId === "image-edit"
    && state.simpleDraft?.values?.edit_intent === "clean-plate"
  const itineraryId = isCleanPlateEdit ? "" : String(state.editImage?.itineraryId || "").trim()
  let confirmedPrompt = ""
  let size
  let imageOptions

  if (!state.editImage) {
    appendDebugLine("参数校验失败：没有可编辑图片")
    setError("当前没有可编辑图片。先生成一张图，或手动上传一张图片。")
    return
  }

  if (!prompt.trim()) {
    appendDebugLine("参数校验失败：编辑指令为空")
    setError("编辑指令不能为空。")
    refs.editPromptInput.focus()
    return
  }

  try {
    size = getGenerateSize()
    imageOptions = getOpenAIImageOptions()
  } catch (error) {
    appendDebugLine("参数校验失败：编辑图片参数无效", { error: error.message })
    setError(error.message, error.details)
    return
  }

  const confirmedText = await confirmPromptBeforeRun("edit", prompt)
  if (confirmedText === null) {
    appendDebugLine("用户取消编辑提示词确认")
    return
  }
  if (!userContextIsCurrent(userContextEpoch)) {
    return
  }
  prompt = confirmedText
  refs.editPromptInput.value = confirmedText
  updatePromptCounters()
  const textContract = buildVisibleTextContract(prompt)
  confirmedPrompt = withEditPreservePrompt(prompt, logoRequested)

  const requestSnapshot = currentFormSnapshot()
  saveSettings()
  setError("")
  closePreview()
  setBusy(true, "编辑中", { progressLabel: "准备编辑图像" })

  const requestSource = cloneImageAsset(modelInputAssetForLogoWorkflow(state.editImage))
  previewPendingResult({
    mode: "edit",
    prompt,
    size,
    sourceName: requestSource.name || "输入图",
  })
  const startedAt = performance.now()

  try {
    appendDebugLine("读取编辑输入图片")
    setProgressPhase("preparing", "读取输入图")
    const requestSourceDataUrl = await ensureAssetDataUrl(requestSource)
    ensureRequestNotCancelled()
    ensureUserContextCurrent(userContextEpoch)
    const sourceGeneratedImageId = requestSource.generatedImageId || state.editImage?.generatedImageId || null
    const imagePart = {
      name: requestSource.name,
      type: requestSource.type || inferMimeFromDataUrl(requestSourceDataUrl),
      data_url: requestSourceDataUrl,
      role: "source_image",
    }

    let maskPart = null
    if (state.editMaskImage) {
      appendDebugLine("读取编辑 mask")
      const maskDataUrl = await ensureAssetDataUrl(state.editMaskImage)
      ensureRequestNotCancelled()
      ensureUserContextCurrent(userContextEpoch)
      maskPart = {
        name: state.editMaskImage.name,
        type: state.editMaskImage.type || inferMimeFromDataUrl(maskDataUrl),
        data_url: maskDataUrl,
      }
    }

    const requestPayload = {
      prompt: confirmedPrompt,
      original_prompt: prompt,
      mode: "edit",
      allow_inline_fallback: true,
      logo_requested: logoRequested,
      itinerary_id: itineraryId,
      source_generated_image_id: sourceGeneratedImageId,
      text_contract: textContract,
      size,
      ...imageOptions,
      ...sourceImageIdentityFields(requestSource),
      image: imagePart,
      images: [imagePart],
      advanced: imageJobAdvancedOptions(settings, "edit"),
    }
    if (maskPart) {
      requestPayload.mask = maskPart
    }
    const result = await postJSON("api/image-jobs", requestPayload, {
      mode: "edit",
      progressLabel: "提交编辑请求",
      waitingLabel: "等待图像编辑",
      userContextEpoch,
    })
    ensureUserContextCurrent(userContextEpoch)
    await setResult({ ...result, mode: "edit", prompt, logo_requested: logoRequested, size, text_contract: textContract }, performance.now() - startedAt, requestSource)
    rememberRegenerationRequest("edit", requestSnapshot)
    pushHistory({
      mode: "edit",
      prompt,
      model: result.model,
      transport: result.transport,
      reasoningEffort: result.reasoning_effort,
      logoRequested,
      itineraryId,
      textContract,
      size,
      ...imageOptions,
      createdAt: new Date().toISOString(),
    })
  } catch (error) {
    if (!userContextIsCurrent(userContextEpoch)) {
      return
    }
    appendDebugLine("编辑请求失败", { error: error.message })
    void refreshGenerationJobs()
    if (error.cancelled && restorePendingResultAfterCancellation()) {
      setStatusMessage("已中断生成，上一张结果已保留。")
    } else {
      setError(error.cancelled ? "已中断生成，可以修改提示词后重新提交。" : error.message, error.details)
    }
  } finally {
    if (userContextIsCurrent(userContextEpoch)) {
      setBusy(false, "空闲", { cancelled: state.activeRequestCancelled })
      state.activeRequestCancelled = false
    }
  }
}

function workspaceHasDraftContent() {
  const itineraryTitle = refs.itineraryTitleInput?.value.trim() || ""
  const itinerarySubtitle = refs.itinerarySubtitleInput?.value.trim() || ""
  return Boolean(
    refs.generatePromptInput?.value.trim()
    || refs.editPromptInput?.value.trim()
    || simpleDraftHasContent()
    || state.lastResultImage
    || state.resultPreview?.src
    || state.editImage
    || state.editMaskImage
    || state.generateReferenceImage
    || state.styleReferenceImage
    || state.materialReferenceImage
    || state.simpleTplReferenceImage
    || state.proGlobalTpl.activeId
    || state.simpleGlobalTpl.activeId
    || (itineraryTitle
      && ![DEFAULT_ITINERARY_TITLE, SANITIZED_ITINERARY_EXAMPLE_TITLE].includes(itineraryTitle))
    || (itinerarySubtitle
      && ![DEFAULT_ITINERARY_SUBTITLE, SANITIZED_ITINERARY_EXAMPLE_SUBTITLE].includes(itinerarySubtitle))
    || (refs.itineraryDescriptionInput
      && refs.itineraryDescriptionInput.value.trim()
      && refs.itineraryDescriptionInput.value.trim() !== AI_ITINERARY_EXAMPLE.trim()),
  )
}

function confirmClearGenerateForm() {
  if (
    (refs.generatePromptInput?.value.trim()
      || state.generateReferenceImage
      || state.styleReferenceImage
      || state.materialReferenceImage)
    && !window.confirm("确定清空提示词和参考图吗？")
  ) {
    return
  }
  clearGenerateForm()
}

function confirmClearEditForm() {
  if (
    (refs.editPromptInput?.value.trim() || state.editImage || state.editMaskImage)
    && !window.confirm("确定清空编辑提示词和输入图吗？")
  ) {
    return
  }
  clearEditForm()
}

function clearGenerateForm() {
  detachProGlobalTemplate({ keepPrompt: false })
  refs.generatePromptInput.value = ""
  refs.generateModelInput.value = state.serverConfig.default_model || "gpt-image-2.6-sunburst"
  clearGenerateReferenceImage()
  setGenerateSize(state.serverConfig.default_size || "auto")
  refs.generateSampleCountInput.value = "1"
  syncSampleSegmentedButtons()
  updateWishfulPromptGuardUI()
  refs.logoOverlayEnabled.checked = true
  if (refs.itineraryIdEnabled) {
    refs.itineraryIdEnabled.checked = false
  }
  if (refs.itineraryIdInput) {
    refs.itineraryIdInput.value = ""
  }
  if (!state.lastResultImage) {
    state.generateIntent = "fresh"
  }
  updateLogoControlUI()
  updateItineraryIdControlUI()
  updateOpenAIOptionUI()
  updatePromptCounters()
  updateGenerateIntentUI()
  scheduleWorkspacePersist()
}

function clearEditForm() {
  refs.editPromptInput.value = ""
  refs.editModelInput.value = state.serverConfig.default_model || "gpt-image-2.5-sunburst"
  refs.editImageInput.value = ""
  clearEditMaskImage()
  updatePromptCounters()

  if (!useLastResultAsEditSource({ showPreview: true })) {
    state.editImage = null
    updateEditSourceUI()
    clearSourcePreview("输入图")
    scheduleWorkspacePersist()
  }
}

function continueEditingFromResult() {
  if (!state.lastResultImage) {
    setError("当前结果不能直接续改。请先完成一次返回 base64 图片结果的生成或编辑。")
    return
  }

  if (state.uiMode === "simple") {
    const editRecipe = simpleSceneRecipes().find((recipe) => recipe.scene_card?.submit?.kind === "edit")
    setMode("edit", { autoLoadLatest: false })
    if (!useLastResultAsEditSource({ showPreview: true })) {
      return
    }
    if (editRecipe) {
      openSimpleScenario(editRecipe.id)
      updateSimpleFieldValue("image", state.editImage?.name || "当前成品")
      renderSimpleScenarioForm()
      refs.simpleScenarioForm?.scrollIntoView({ block: "start" })
    }
    return
  }

  setMode("edit")
  useLastResultAsEditSource({ showPreview: true, focus: true })
}

function startVariantFromResult() {
  if (!state.lastResultImage) {
    setError("当前没有可延展的结果图。先生成第一张图，再基于它换风格。")
    return
  }

  if (state.uiMode === "simple") {
    void rerunLastGeneration()
    return
  }

  setMode("generate")
  setGenerateIntent("variant")
  refs.generatePromptInput.focus()
  setError("")
}

async function handleClipboardPaste(event) {
  // 聊天/反馈等弹窗打开时，用户是想往弹窗里贴图，不能被这里截走
  if (document.body.classList.contains("modal-open") || document.body.classList.contains("auth-gate")) {
    return
  }
  if (state.isBusy) {
    return
  }
  // 焦点在文本输入框且剪贴板带有纯文本（例如从飞书/Excel复制单元格含截图），优先放行原生文本粘贴
  const plainText = event.clipboardData?.getData?.("text/plain") || ""
  if (isTypingElement(event.target) && plainText.trim()) {
    return
  }

  const simplePaste = state.uiMode === "simple"
  if (!simplePaste && !["edit", "generate", "promo", "cover"].includes(state.activeMode)) {
    return
  }

  const items = Array.from(event.clipboardData?.items || [])
  const imageItem = items.find((item) => item.type.startsWith("image/"))
  if (!imageItem) {
    return
  }

  const file = imageItem.getAsFile()
  if (!file) {
    return
  }

  if (simplePaste) {
    if (state.simpleDraft.view === "global-template") {
      event.preventDefault()
      await handleSimpleTplRefFile(file)
      return
    }
    const recipe = simpleSceneRecipe()
    const imageField = recipe?.scene_card?.fields?.find((field) => field.kind === "image")
    if (state.simpleDraft.view === "form") {
      if (!recipe || !imageField) {
        return
      }
      event.preventDefault()
      await useSimpleImageFieldFile(recipe, imageField, file)
      return
    }
    event.preventDefault()
    await handleSimpleEditImageFile(file)
    return
  }

  event.preventDefault()
  if (state.activeMode === "promo") {
    await usePromoUploadedFile(file)
    return
  }
  if (state.activeMode === "cover") {
    await useCoverUploadedFile(file)
    return
  }
  if (state.activeMode === "generate") {
    const isStyleFocus = refs.styleReferenceDropzone?.contains(document.activeElement)
    const channel = isStyleFocus ? FILE_READ_CHANNELS.styleReference : FILE_READ_CHANNELS.materialReference
    const handler = isStyleFocus ? useStyleReferenceFile : useMaterialReferenceFile
    try {
      const applied = await runLatestFileRead(channel, file, handler)
      if (applied) {
        setError("")
      }
    } catch (error) {
      setError(error.message, error.details)
    }
    return
  }
  try {
    const applied = await runLatestFileRead(FILE_READ_CHANNELS.editImage, file, useImageFile)
    if (applied) {
      setError("")
    }
  } catch (error) {
    setError(error.message, error.details)
  }
}

function bindPreviewTrigger(element, target) {
  const isNestedInteractive = (event) => (
    event.target instanceof Element
    && event.target !== element
    && Boolean(event.target.closest("button, a, #resultHoverActions, #generationOverlay"))
  )
  element.addEventListener("click", (event) => {
    if (isNestedInteractive(event)) {
      return
    }
    openPreview(target, "single")
  })
  element.addEventListener("keydown", (event) => {
    if (isNestedInteractive(event)) {
      return
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      openPreview(target, "single")
    }
  })
}

function bindReferenceDropzone(dropzone, input, handler, channel) {
  bindLatestFileReadControls(dropzone, input, channel)
  dropzone.addEventListener("click", () => {
    if (latestFileReadInteractionBlocked(channel)) {
      return
    }
    input.click()
  })
  dropzone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      if (latestFileReadInteractionBlocked(channel)) {
        return
      }
      input.click()
    }
  })
  input.addEventListener("change", async (event) => {
    const file = event.target.files?.[0]
    // 清空 value：不清的话通过“继续编辑”或拖拽换图后，再点选同一个文件
    // 不会触发 change 事件，看起来像选择没生效。
    event.target.value = ""
    if (!file) {
      return
    }
    try {
      const applied = await runLatestFileRead(channel, file, handler)
      if (applied) {
        setError("")
      }
    } catch (error) {
      setError(error.message, error.details)
    }
  })

  ;["dragenter", "dragover"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault()
      dropzone.classList.add("dragging")
    })
  })

  ;["dragleave", "dragend", "drop"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault()
      if (eventName !== "drop") {
        dropzone.classList.remove("dragging")
      }
    })
  })

  dropzone.addEventListener("drop", async (event) => {
    dropzone.classList.remove("dragging")
    if (latestFileReadInteractionBlocked(channel)) {
      return
    }
    const file = event.dataTransfer?.files?.[0]
    if (!file) {
      return
    }
    try {
      const applied = await runLatestFileRead(channel, file, handler)
      if (applied) {
        setError("")
      }
    } catch (error) {
      setError(error.message, error.details)
    }
  })
}

function bindEvents() {
  refs.authForm?.addEventListener("submit", submitAuthForm)
  refs.loginAuthButton?.addEventListener("click", validateAuthFormInputs)
  refs.registerAuthButton?.addEventListener("click", () => {
    enterAuthGate(state.authMode === "register" ? "login" : "register")
  })
  refs.authCompanyInput?.addEventListener("change", () => {
    renderDepartmentSelect(refs.authDepartmentInput, state.orgUnits, refs.authCompanyInput?.value || "6renyou")
  })
  refs.forgotPasswordButton?.addEventListener("click", enterPasswordResetRequest)
  refs.passwordResetRequestForm?.addEventListener("submit", submitPasswordResetRequest)
  refs.cancelPasswordResetRequestButton?.addEventListener("click", leavePasswordResetRequest)
  refs.passwordResetConfirmForm?.addEventListener("submit", submitPasswordResetConfirm)
  refs.cancelPasswordResetConfirmButton?.addEventListener("click", () => {
    state.passwordResetToken = ""
    try {
      const cleanUrl = new URL(window.location.href)
      if (cleanUrl.searchParams.has("reset_token")) {
        cleanUrl.searchParams.delete("reset_token")
        window.history.replaceState(null, "", `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`)
      }
    } catch {
      // Ignore malformed location URLs in non-standard environments.
    }
    enterAuthGate("login")
  })
  refs.logoutButton?.addEventListener("click", () => {
    closeAccountDropdownMenu()
    void logout()
  })
  refs.accountMenuTrigger?.addEventListener("click", (event) => {
    event.stopPropagation()
    toggleAccountDropdownMenu()
  })
  refs.openAdminConsoleButton?.addEventListener("click", () => {
    void openAdminConsoleModal("users")
  })
  refs.openAdminQuickButton?.addEventListener("click", () => {
    void openAdminConsoleModal("users")
  })
  refs.connectionSettingsLink?.addEventListener("click", (event) => {
    event.preventDefault()
    void openAdminConsoleModal("models")
  })
  refs.closeAdminConsoleButton?.addEventListener("click", closeAdminConsoleModal)
  refs.adminConsoleBackdrop?.addEventListener("click", closeAdminConsoleModal)
  refs.adminConsoleTabButtons?.forEach((button) => {
    button.addEventListener("click", () => {
      switchAdminConsoleTab(button.dataset.adminTab || "users")
    })
  })
  refs.adminUserSearchInput?.addEventListener("input", () => {
    renderAdminUsers(state.adminUsersCache)
  })
  refs.adminOrgUserSelect?.addEventListener("change", () => {
    if (refs.adminOrgUserIdInput) {
      refs.adminOrgUserIdInput.value = refs.adminOrgUserSelect.value || ""
    }
  })
  refs.railTabButtons?.forEach((button) => {
    button.addEventListener("click", () => {
      setActiveRailTab(button.dataset.railTab || "gallery")
    })
  })
  refs.editSizeStrategyInputs?.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) {
        syncEditSizeFromStrategy()
      }
    })
  })
  refs.adminCreateUserForm?.addEventListener("submit", submitAdminCreateUser)
  refs.refreshAdminUsersButton?.addEventListener("click", refreshAdminUsers)
  refs.adminOrgCreateForm?.addEventListener("submit", submitAdminOrgUnit)
  refs.adminUserOrgForm?.addEventListener("submit", submitAdminUserOrg)
  refs.adminGroupAnnouncementForm?.addEventListener("submit", submitAdminGroupAnnouncement)
  refs.refreshAdminOrgButton?.addEventListener("click", () => {
    void refreshAdminOrgContext()
  })
  refs.refreshFeedbackSummaryButton?.addEventListener("click", refreshFeedbackSummary)
  refs.refreshPasswordResetRequestsButton?.addEventListener("click", refreshPasswordResetRequests)
  refs.adminUsersList?.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null
    const selectButton = target?.closest(".admin-select-user-button")
    if (selectButton) {
      selectAdminUserForOrg(selectButton.dataset.selectUserId)
      return
    }
    const button = target?.closest(".admin-delete-user-button")
    if (!button) {
      return
    }
    const username = button.dataset.username || "该用户"
    // 硬删除会级联清掉该用户的生成记录，误点一次就无法恢复。
    if (!window.confirm(`确定删除用户"${username}"吗？删除后该用户的账号和生成记录无法恢复。`)) {
      return
    }
    void deleteAdminUser(button.dataset.userId)
  })
  refs.passwordResetRequestsList?.addEventListener("submit", (event) => {
    event.preventDefault()
    const form = event.target instanceof HTMLFormElement ? event.target : null
    if (!form?.classList.contains("password-reset-admin-form")) {
      return
    }
    void submitPasswordResetAdminForm(form)
  })

  refs.newTaskButton.addEventListener("click", () => {
    if (state.isBusy) {
      // 生成中清空工作台会和迟到的结果互相覆盖，直接忽略。
      return
    }
    if (
      workspaceHasDraftContent()
      && !window.confirm("新建任务会清空当前提示词、参考图和结果。确定继续吗？")
    ) {
      return
    }
    cancelPendingPromptConfirmation()
    clearResult()
    clearGenerateForm()
    clearEditForm()
    resetItineraryMapExample()
    setMode("generate", { autoLoadLatest: false })
    if (state.uiMode === "simple") {
      state.simpleDraft = { scenarioId: "", view: "picker", values: {} }
      showSimpleScenarioPicker()
      renderSimpleScenarioCards()
    } else {
      refs.generatePromptInput.focus()
    }
    setError("")
  })
  refs.saveSettingsButton.addEventListener("click", saveSettings)
  refs.imageTransportInputs.forEach((input) => {
    input.addEventListener("change", () => {
      updateImageTransportUI()
      scheduleWorkspacePersist()
    })
  })
  refs.responsesReasoningEffortSelect?.addEventListener("change", scheduleWorkspacePersist)
  refs.clearHistoryButton.addEventListener("click", () => {
    if (!state.history.length) {
      return
    }
    if (!window.confirm(`确定清空全部 ${state.history.length} 条参数历史吗？清空后无法恢复。`)) {
      return
    }
    const nextHistory = []
    if (!saveJSON(historyStorageKey(), nextHistory)) {
      setError("浏览器本地存储写入失败，参数历史未清空。")
      return
    }
    state.history = nextHistory
    renderHistory()
  })

  refs.generateTab.addEventListener("click", () => setMode("generate"))
  refs.coverTab?.addEventListener("click", () => setMode("cover"))
  refs.promoTab?.addEventListener("click", () => setMode("promo"))
  refs.editTab.addEventListener("click", () => setMode("edit"))
  refs.itineraryTab?.addEventListener("click", () => setMode("itinerary"))
  refs.uiModeToggleButton?.addEventListener("click", () => {
    applyUiMode(state.uiMode === "simple" ? "professional" : "simple", { persist: true, sync: true })
  })
  refs.simpleBackButton?.addEventListener("click", showSimpleScenarioPicker)
  refs.simpleScenarioForm?.addEventListener("submit", submitSimpleScenario)
  refs.simpleEditImageInput?.addEventListener("change", () => {
    const file = refs.simpleEditImageInput.files?.[0]
    refs.simpleEditImageInput.value = ""
    if (file) {
      void handleSimpleEditImageFile(file)
    }
  })
  refs.simpleChecklistCloseButton?.addEventListener("click", dismissSimpleChecklist)
  refs.simpleRefreshSharedResultsButton?.addEventListener("click", refreshSharedResults)
  refs.simpleGalleryRefreshButton?.addEventListener("click", refreshGallery)
  refs.simpleOpenCoverCard?.addEventListener("click", () => openComposerFromSimpleMode("cover"))
  refs.simpleOpenPromoCard?.addEventListener("click", () => openComposerFromSimpleMode("promo"))
  refs.navModeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setMode(button.dataset.mode || "generate")
      if (button.dataset.mode === "edit") {
        refs.editPromptInput.focus()
      } else if (button.dataset.mode === "itinerary") {
        refs.itineraryDescriptionInput?.focus()
      } else if (button.dataset.mode === "cover") {
        refs.coverBgPromptInput?.focus()
      } else if (button.dataset.mode === "promo") {
        refs.promoBgPromptInput?.focus()
      } else {
        refs.generatePromptInput.focus()
      }
    })
  })
  refs.freshGenerateMode.addEventListener("click", () => setGenerateIntent("fresh"))
  refs.variantGenerateMode.addEventListener("click", () => {
    if (!state.lastResultImage) {
      return
    }
    setGenerateIntent("variant")
  })
  refs.generateButton.addEventListener("click", submitGenerate)
  refs.editButton.addEventListener("click", submitEdit)
  refs.cancelRequestButton?.addEventListener("click", cancelActiveRequest)
  refs.overlayCancelButton?.addEventListener("click", cancelActiveRequest)
  refs.clearGenerateButton.addEventListener("click", confirmClearGenerateForm)
  refs.clearEditButton.addEventListener("click", confirmClearEditForm)
  refs.continueEditButton.addEventListener("click", continueEditingFromResult)
  refs.startVariantButton.addEventListener("click", startVariantFromResult)
  refs.previewCompareButton.addEventListener("click", () => openPreview("result", "compare"))
  refs.showVersionsButton?.addEventListener("click", showImageVersions)
  refs.saveGroupAssetButton?.addEventListener("click", saveCurrentResultToGroupAssets)
  refs.hoverContinueEditButton?.addEventListener("click", (event) => {
    event.stopPropagation()
    continueEditingFromResult()
  })
  refs.hoverVariantButton?.addEventListener("click", (event) => {
    event.stopPropagation()
    startVariantFromResult()
  })
  refs.inspectLongImageButton?.addEventListener("click", (event) => {
    event.stopPropagation()
    openPreview("result", "cinema")
  })
  refs.hoverShareButton?.addEventListener("click", (event) => {
    event.stopPropagation()
    if (selectedGeneratedImageId() && !currentResultIsShared()) {
      showSharePanel()
      refs.shareRecipientSearchInput?.focus()
    }
  })
  ;[refs.simpleCancelButton, refs.simpleTplCancelButton, refs.editCancelButton, refs.itineraryCancelButton, refs.promoCancelBgButton, refs.coverCancelBgButton].forEach((btn) => {
    btn?.addEventListener("click", cancelActiveRequest)
  })

  // Promo 1280x720 Interactive Composer Bindings
  refs.promoSourceAiTab?.addEventListener("click", () => switchPromoSourceTab("ai"))
  refs.promoSourceUploadTab?.addEventListener("click", () => switchPromoSourceTab("upload"))
  refs.promoChipButtons?.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (refs.promoBgPromptInput) {
        refs.promoBgPromptInput.value = btn.dataset.promoChip || ""
      }
      syncPromoStateFromControls()
    })
  })
  refs.promoGenerateBgButton?.addEventListener("click", () => {
    void submitPromoGenerateBackground()
  })
  refs.promoUploadDropzone?.addEventListener("click", () => refs.promoUploadInput?.click())
  refs.promoUploadDropzone?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      refs.promoUploadInput?.click()
    }
  })
  ;["dragenter", "dragover"].forEach((evName) => {
    refs.promoUploadDropzone?.addEventListener(evName, (event) => {
      event.preventDefault()
      refs.promoUploadDropzone.classList.add("dragging")
    })
  })
  ;["dragleave", "dragend", "drop"].forEach((evName) => {
    refs.promoUploadDropzone?.addEventListener(evName, (event) => {
      event.preventDefault()
      refs.promoUploadDropzone.classList.remove("dragging")
      if (evName === "drop") {
        const f = event.dataTransfer?.files?.[0]
        if (f) void usePromoUploadedFile(f)
      }
    })
  })
  refs.promoUploadInput?.addEventListener("change", () => {
    const f = refs.promoUploadInput.files?.[0]
    refs.promoUploadInput.value = ""
    if (f) void usePromoUploadedFile(f)
  })
  refs.promoTitleSizeRange?.addEventListener("input", () => {
    if (refs.promoTitleSizeNumber) refs.promoTitleSizeNumber.value = refs.promoTitleSizeRange.value
    syncPromoStateFromControls()
  })
  refs.promoSubtitleSizeRange?.addEventListener("input", () => {
    if (refs.promoSubtitleSizeNumber) refs.promoSubtitleSizeNumber.value = refs.promoSubtitleSizeRange.value
    syncPromoStateFromControls()
  })
  refs.promoMarketingBadgeSizeRange?.addEventListener("input", () => {
    if (refs.promoMarketingBadgeSizeNumber) {
      refs.promoMarketingBadgeSizeNumber.value = refs.promoMarketingBadgeSizeRange.value
    }
    syncPromoStateFromControls({ target: refs.promoMarketingBadgeSizeRange })
  })
  refs.promoToneResetBtn?.addEventListener("click", () => {
    applyFoolproofTonePreset(state.promo.adjustments, "original", { defaultMaskMode: "left" })
    state.promo.title.effect = "soft-shadow"
    state.promo.subtitle.effect = "soft-shadow"
    syncPromoControlsFromState()
    redrawPromoStage()
    flashPromoCanvasHud("已恢复原片明暗与默认柔光")
    scheduleWorkspacePersist()
  })
  refs.promoTonePresetBtns?.forEach((btn) => {
    btn.addEventListener("click", () => {
      const presetKey = btn.dataset.promoTonePreset || "original"
      const res = applyFoolproofTonePreset(state.promo.adjustments, presetKey, { defaultMaskMode: "left" })
      if (res.suggestedTextColor) {
        state.promo.title.color = res.suggestedTextColor
        state.promo.title.charColors = normalizeCharColors(
          state.promo.title.text,
          state.promo.title.charColors,
          res.suggestedTextColor,
        )
        if (state.promo.subtitle.followTitleColor !== false) {
          state.promo.subtitle.color = res.suggestedTextColor
        }
      }
      if (res.suggestedEffect) {
        state.promo.title.effect = res.suggestedEffect
        state.promo.subtitle.effect = res.suggestedEffect
      }
      syncPromoControlsFromState()
      redrawPromoStage()
      flashPromoCanvasHud(`已套用「${btn.textContent.trim()}」`)
      scheduleWorkspacePersist()
    })
  })
  refs.promoSmartColorBtn?.addEventListener("click", () => runSmartTextColorRescue("promo"))
  ;[refs.promoBrightnessRange, refs.promoContrastRange, refs.promoSaturationRange, refs.promoVignetteRange].forEach(
    (slider) => {
      slider?.addEventListener("dblclick", () => {
        slider.value = "0"
        syncPromoStateFromControls({ target: slider })
      })
    },
  )
  ;[
    refs.promoBgPromptInput,
    refs.promoCompositionSelect,
    refs.promoBgZoomInput,
    refs.promoStageZoomRange,
    refs.promoBrightnessRange,
    refs.promoContrastRange,
    refs.promoSaturationRange,
    refs.promoScrimSelect,
    refs.promoMaskToneSelect,
    refs.promoMaskCustomColorInput,
    refs.promoMaskStrengthRange,
    refs.promoMaskSecondaryRange,
    refs.promoMaskReachRange,
    refs.promoVignetteRange,
    refs.promoTitleInput,
    refs.promoTitleColorPicker,
    refs.promoTitleSizeNumber,
    refs.promoTitleFontSelect,
    refs.promoTitleAlignSelect,
    refs.promoTitleEffectSelect,
    refs.promoTitleSpacingSelect,
    refs.promoSubtitleInput,
    refs.promoSubtitleColorPicker,
    refs.promoSubtitleSizeNumber,
    refs.promoSubtitleFontSelect,
    refs.promoCtaEnabled,
    refs.promoCtaBgColorPicker,
    refs.promoCtaTextInput,
    refs.promoCtaStyleSelect,
    refs.promoCtaSizeNumber,
    refs.promoCtaFontSelect,
    refs.promoLogoPosSelect,
    refs.promoLogoVariantSelect,
    refs.promoLicensePosSelect,
    refs.promoLicenseToneSelect,
    refs.promoMarketingBadgeSelect,
    refs.promoMarketingBadgePosSelect,
    refs.promoMarketingBadgeTextInput,
    refs.promoMarketingBadgeSizeNumber,
    refs.promoStickerEnabled,
    refs.promoStickerSizeRange,
    refs.promoStickerQrFrameCheck,
    refs.promoStickerCaptionInput,
    refs.promoShowGuidesCheckbox,
    refs.promoLinkGroupCheckbox,
  ].forEach((el) => {
    el?.addEventListener("input", syncPromoStateFromControls)
    el?.addEventListener("change", syncPromoStateFromControls)
  })
  refs.promoZoomOutButton?.addEventListener("click", () => {
    applyPromoFocalZoom(state.promo.bgZoom - PROMO_BG_ZOOM.buttonStep, { snapToUnit: true })
  })
  refs.promoZoomInButton?.addEventListener("click", () => {
    applyPromoFocalZoom(state.promo.bgZoom + PROMO_BG_ZOOM.buttonStep, { snapToUnit: true })
  })
  refs.promoZoomResetButton?.addEventListener("click", () => {
    resetPromoBgFraming({ showHud: true })
  })
  // Enforce hard clamp on change/blur so manual out-of-range values snap back immediately
  ;[
    [refs.promoTitleSizeNumber, clampTitleFontSize],
    [refs.promoSubtitleSizeNumber, clampSubtitleFontSize],
    [refs.promoCtaSizeNumber, clampCtaFontSize],
    [refs.promoMarketingBadgeSizeNumber, (v) => clampMarketingBadgeFontSize(v, 26)],
  ].forEach(([el, clampFn]) => {
    ;["change", "blur"].forEach((evName) => {
      el?.addEventListener(evName, () => {
        el.value = String(clampFn(el.value))
        syncPromoStateFromControls({ target: el })
      })
    })
  })
  refs.promoPresetLeftButton?.addEventListener("click", () => applyPromoLayoutPreset("left"))
  refs.promoPresetCenterButton?.addEventListener("click", () => applyPromoLayoutPreset("center"))
  refs.promoPresetRightButton?.addEventListener("click", () => applyPromoLayoutPreset("right"))
  refs.promoDownloadJpgButton?.addEventListener("click", () => {
    void downloadPromoJpgUnder500KB()
  })
  refs.promoSaveGalleryButton?.addEventListener("click", () => {
    void savePromoToGallery()
  })
  refs.promoResetDefaultButton?.addEventListener("click", () => {
    const prevBg = state.promoBackgroundAsset
    state.promo = createDefaultPromoState()
    state.promoBackgroundAsset = prevBg
    state.promoCharSel.indices.clear()
    state.promoCharSel.painted = false
    syncPromoControlsFromState()
    redrawPromoStage()
    scheduleWorkspacePersist()
  })
  refs.promoQuickSyncToCoverBtn?.addEventListener("click", syncPromoToCoverWorkbench)
  refs.promoSmartPasteApplyBtn?.addEventListener("click", () => applySmartTravelCopyToComposer("promo"))
  refs.promoUndoBtn?.addEventListener("click", () => undoComposerHistory("promo"))
  refs.promoRedoBtn?.addEventListener("click", () => redoComposerHistory("promo"))
  refs.promoPickGalleryBgBtn?.addEventListener("click", () => void openComposerGalleryPickerModal("promo", 0))
  refs.promoOpenBrushCleanBtn?.addEventListener("click", () => void openInpaintBrushModal("promo"))
  refs.promoCollageLayoutBtns?.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!state.promo.collage) state.promo.collage = { layoutKey: "single" }
      state.promo.collage.layoutKey = btn.dataset.promoCollage || "single"
      syncPromoControlsFromState()
      redrawPromoStage()
      scheduleWorkspacePersist()
    })
  })
  refs.promoCollageSlot2UploadBtn?.addEventListener("click", () => refs.promoCollageSlot2Input?.click())
  refs.promoCollageSlot2Input?.addEventListener("change", async () => {
    const f = refs.promoCollageSlot2Input.files?.[0]
    refs.promoCollageSlot2Input.value = ""
    if (!f) return
    try {
      const dataUrl = await fileToDataURL(f)
      await loadExtraCollageSlotFromSrc("promo", 2, dataUrl, f.name)
    } catch (err) {
      setError(err.message || "无法读取副图 2。")
    }
  })
  refs.promoCollageSlot2GalleryBtn?.addEventListener("click", () => void openComposerGalleryPickerModal("promo", 2))
  refs.promoCollageSlot2ClearBtn?.addEventListener("click", () => {
    state.promoExtraBgAssets[0] = null
    redrawPromoStage()
    scheduleWorkspacePersist()
  })
  refs.promoCollageSlot3UploadBtn?.addEventListener("click", () => refs.promoCollageSlot3Input?.click())
  refs.promoCollageSlot3Input?.addEventListener("change", async () => {
    const f = refs.promoCollageSlot3Input.files?.[0]
    refs.promoCollageSlot3Input.value = ""
    if (!f) return
    try {
      const dataUrl = await fileToDataURL(f)
      await loadExtraCollageSlotFromSrc("promo", 3, dataUrl, f.name)
    } catch (err) {
      setError(err.message || "无法读取副图 3。")
    }
  })
  refs.promoCollageSlot3GalleryBtn?.addEventListener("click", () => void openComposerGalleryPickerModal("promo", 3))
  refs.promoCollageSlot3ClearBtn?.addEventListener("click", () => {
    state.promoExtraBgAssets[1] = null
    redrawPromoStage()
    scheduleWorkspacePersist()
  })
  refs.promoStickerUploadBtn?.addEventListener("click", () => refs.promoStickerInput?.click())
  refs.promoStickerInput?.addEventListener("change", () => {
    const f = refs.promoStickerInput.files?.[0]
    refs.promoStickerInput.value = ""
    if (f) void loadComposerStickerFromFile("promo", f)
  })
  bindPromoCanvasInteractions()
  bindTitleCharColorStudioEvents("promo")

  // Cover Hero 1200x1600 Interactive Composer Bindings
  ;[refs.coverPresetEditorialBtn, refs.coverPresetShowcaseBtn].forEach((btn) => {
    btn?.addEventListener("click", () => {
      const prevTitle = state.cover.title?.text || ""
      applyCoverTemplatePreset(state.cover, btn.dataset.coverPreset || "editorial")
      if ((state.cover.title?.text || "") !== prevTitle) {
        state.coverCharSel.indices.clear()
        state.coverCharSel.painted = false
      }
      syncCoverControlsFromState({ rebuildLists: true })
      redrawCoverStage()
      scheduleWorkspacePersist()
    })
  })
  refs.coverSourceAiTab?.addEventListener("click", () => switchCoverSourceTab("ai"))
  refs.coverSourceUploadTab?.addEventListener("click", () => switchCoverSourceTab("upload"))
  refs.coverChipButtons?.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (refs.coverBgPromptInput) {
        refs.coverBgPromptInput.value = btn.dataset.coverChip || ""
      }
      syncCoverStateFromControls()
    })
  })
  refs.coverGenerateBgButton?.addEventListener("click", () => {
    void submitCoverGenerateBackground()
  })
  refs.coverUploadDropzone?.addEventListener("click", () => refs.coverUploadInput?.click())
  refs.coverUploadDropzone?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      refs.coverUploadInput?.click()
    }
  })
  ;["dragenter", "dragover"].forEach((evName) => {
    refs.coverUploadDropzone?.addEventListener(evName, (event) => {
      event.preventDefault()
      refs.coverUploadDropzone.classList.add("dragging")
    })
  })
  ;["dragleave", "dragend", "drop"].forEach((evName) => {
    refs.coverUploadDropzone?.addEventListener(evName, (event) => {
      event.preventDefault()
      refs.coverUploadDropzone.classList.remove("dragging")
      if (evName === "drop") {
        const f = event.dataTransfer?.files?.[0]
        if (f) void useCoverUploadedFile(f)
      }
    })
  })
  refs.coverUploadInput?.addEventListener("change", () => {
    const f = refs.coverUploadInput.files?.[0]
    refs.coverUploadInput.value = ""
    if (f) void useCoverUploadedFile(f)
  })
  refs.coverTitleSizeRange?.addEventListener("input", () => {
    if (refs.coverTitleSizeNumber) refs.coverTitleSizeNumber.value = refs.coverTitleSizeRange.value
    syncCoverStateFromControls()
  })
  refs.coverMarketingBadgeSizeRange?.addEventListener("input", () => {
    if (refs.coverMarketingBadgeSizeNumber) {
      refs.coverMarketingBadgeSizeNumber.value = refs.coverMarketingBadgeSizeRange.value
    }
    syncCoverStateFromControls({ target: refs.coverMarketingBadgeSizeRange })
  })
  refs.coverAddSubtitleButton?.addEventListener("click", () => {
    if (state.cover.subtitles.rows.length < 4) {
      state.cover.subtitles.rows.push({ text: "", fontSize: 38 })
      renderCoverDynamicLists()
      const inputs = refs.coverSubtitlesList?.querySelectorAll("input[type='text']")
      inputs?.[inputs.length - 1]?.focus()
    }
  })
  refs.coverAddHighlightItemBtn?.addEventListener("click", () => {
    if (state.cover.highlights.items.length < 6) {
      state.cover.highlights.items.push("")
      renderCoverDynamicLists()
      const inputs = refs.coverHighlightItemsList?.querySelectorAll("input[type='text']")
      inputs?.[inputs.length - 1]?.focus()
    }
  })
  refs.coverAddHighlightCardBtn?.addEventListener("click", () => {
    if (state.cover.highlights.cards.length < 4) {
      state.cover.highlights.cards.push({ title: "", desc: "" })
      renderCoverDynamicLists()
      const inputs = refs.coverHighlightCardsList?.querySelectorAll("input[data-cover-card-title-index]")
      inputs?.[inputs.length - 1]?.focus()
    }
  })
  refs.coverToneResetBtn?.addEventListener("click", () => {
    applyFoolproofTonePreset(state.cover.adjustments, "original", { defaultMaskMode: "dual-vertical" })
    state.cover.adjustments.maskStrength = 38
    state.cover.adjustments.maskSecondaryStrength = 48
    state.cover.adjustments.maskReach = 50
    state.cover.title.effect = "soft-shadow"
    state.cover.subtitles.effect = "soft-shadow"
    syncCoverControlsFromState()
    redrawCoverStage()
    flashCoverCanvasHud("已恢复原片明暗与默认柔光")
    scheduleWorkspacePersist()
  })
  refs.coverTonePresetBtns?.forEach((btn) => {
    btn.addEventListener("click", () => {
      const presetKey = btn.dataset.coverTonePreset || "original"
      const res = applyFoolproofTonePreset(state.cover.adjustments, presetKey, {
        defaultMaskMode: "dual-vertical",
      })
      if (res.suggestedTextColor) {
        state.cover.title.color = res.suggestedTextColor
        state.cover.title.charColors = normalizeCharColors(
          state.cover.title.text,
          state.cover.title.charColors,
          res.suggestedTextColor,
        )
        if (state.cover.subtitles.followTitleColor !== false) {
          state.cover.subtitles.color = res.suggestedTextColor
        }
        state.cover.highlights.color = res.suggestedTextColor
      }
      if (res.suggestedEffect) {
        state.cover.title.effect = res.suggestedEffect
        state.cover.subtitles.effect = res.suggestedEffect
      }
      syncCoverControlsFromState()
      redrawCoverStage()
      flashCoverCanvasHud(`已套用「${btn.textContent.trim()}」`)
      scheduleWorkspacePersist()
    })
  })
  refs.coverSmartColorBtn?.addEventListener("click", () => runSmartTextColorRescue("cover"))
  ;[refs.coverBrightnessRange, refs.coverContrastRange, refs.coverSaturationRange, refs.coverVignetteRange].forEach(
    (slider) => {
      slider?.addEventListener("dblclick", () => {
        slider.value = "0"
        syncCoverStateFromControls({ target: slider })
      })
    },
  )
  ;[
    refs.coverBgPromptInput,
    refs.coverCompositionSelect,
    refs.coverBgZoomInput,
    refs.coverStageZoomRange,
    refs.coverBrightnessRange,
    refs.coverContrastRange,
    refs.coverSaturationRange,
    refs.coverScrimSelect,
    refs.coverMaskToneSelect,
    refs.coverMaskCustomColorInput,
    refs.coverMaskStrengthRange,
    refs.coverMaskSecondaryRange,
    refs.coverMaskReachRange,
    refs.coverVignetteRange,
    refs.coverProductIdInput,
    refs.coverLogoVariantSelect,
    refs.coverLogoPosSelect,
    refs.coverEyebrowEnabled,
    refs.coverEyebrowInput,
    refs.coverTitleInput,
    refs.coverTitleColorPicker,
    refs.coverTitleSizeNumber,
    refs.coverTitleFontSelect,
    refs.coverTitleAlignSelect,
    refs.coverTitleEffectSelect,
    refs.coverTitleSpacingSelect,
    refs.coverDualPillEnabled,
    refs.coverDualPillLeftInput,
    refs.coverDualPillRightInput,
    refs.coverDualPillThemeSelect,
    refs.coverDualPillSizeNumber,
    refs.coverSubtitleColorPicker,
    refs.coverSubtitleFontSelect,
    refs.coverSubtitleGapNumber,
    refs.coverPriceEnabled,
    refs.coverPriceAmountInput,
    refs.coverPriceUnitInput,
    refs.coverPriceSuffixInput,
    refs.coverPriceSizeNumber,
    refs.coverPriceTopTagInput,
    refs.coverPriceBottomTagInput,
    refs.coverPriceColorPicker,
    refs.coverHighlightStyleSelect,
    refs.coverBadgeEnabled,
    refs.coverBadgeTextInput,
    refs.coverHighlightSizeNumber,
    refs.coverHighlightColorPicker,
    refs.coverMarketingBadgeSelect,
    refs.coverMarketingBadgePosSelect,
    refs.coverMarketingBadgeTextInput,
    refs.coverMarketingBadgeSizeNumber,
    refs.coverStickerEnabled,
    refs.coverStickerSizeRange,
    refs.coverStickerQrFrameCheck,
    refs.coverStickerCaptionInput,
    refs.coverShowGuidesCheckbox,
    refs.coverLinkGroupCheckbox,
  ].forEach((el) => {
    el?.addEventListener("input", syncCoverStateFromControls)
    el?.addEventListener("change", syncCoverStateFromControls)
  })
  ;["change", "blur"].forEach((evName) => {
    refs.coverMarketingBadgeSizeNumber?.addEventListener(evName, () => {
      refs.coverMarketingBadgeSizeNumber.value = String(
        clampMarketingBadgeFontSize(refs.coverMarketingBadgeSizeNumber.value, 28),
      )
      syncCoverStateFromControls({ target: refs.coverMarketingBadgeSizeNumber })
    })
  })
  syncPromoControlsFromState()
  syncCoverControlsFromState({ rebuildLists: true })
  refs.coverZoomOutButton?.addEventListener("click", () => {
    applyCoverFocalZoom(state.cover.bgZoom - COVER_BG_ZOOM.buttonStep, { snapToUnit: true })
  })
  refs.coverZoomInButton?.addEventListener("click", () => {
    applyCoverFocalZoom(state.cover.bgZoom + COVER_BG_ZOOM.buttonStep, { snapToUnit: true })
  })
  refs.coverZoomResetButton?.addEventListener("click", () => {
    resetCoverBgFraming({ showHud: true })
  })
  refs.coverCenterAlignButton?.addEventListener("click", centerAlignAllCoverLayers)
  refs.coverDownloadJpgButton?.addEventListener("click", () => {
    void downloadCoverImage("jpeg")
  })
  refs.coverDownloadPngButton?.addEventListener("click", () => {
    void downloadCoverImage("png")
  })
  refs.coverSaveGalleryButton?.addEventListener("click", () => {
    void saveCoverToGallery()
  })
  refs.coverResetDefaultButton?.addEventListener("click", () => {
    const prevBg = state.coverBackgroundAsset
    const currentPreset = state.cover.templateStyle
    state.cover = createDefaultCoverState(currentPreset)
    state.coverBackgroundAsset = prevBg
    state.coverCharSel.indices.clear()
    state.coverCharSel.painted = false
    syncCoverControlsFromState({ rebuildLists: true })
    redrawCoverStage()
    scheduleWorkspacePersist()
  })
  refs.coverQuickSyncToPromoBtn?.addEventListener("click", syncCoverToPromoWorkbench)
  refs.coverSmartPasteApplyBtn?.addEventListener("click", () => applySmartTravelCopyToComposer("cover"))
  refs.coverSmartPasteSampleBtn?.addEventListener("click", () => {
    if (refs.coverSmartPasteInput) {
      refs.coverSmartPasteInput.value =
        "【初见意大利10日】ID:232945 4人私家团不含机票31800元起/人 1v1定制｜0鸡肋经典全含 比萨斜塔+托斯卡纳庄园+五渔村+罗马深度"
    }
    applySmartTravelCopyToComposer("cover")
  })
  refs.coverUndoBtn?.addEventListener("click", () => undoComposerHistory("cover"))
  refs.coverRedoBtn?.addEventListener("click", () => redoComposerHistory("cover"))
  refs.coverPickGalleryBgBtn?.addEventListener("click", () => void openComposerGalleryPickerModal("cover", 0))
  refs.coverOpenBrushCleanBtn?.addEventListener("click", () => void openInpaintBrushModal("cover"))
  refs.coverExportSquareBtn?.addEventListener("click", () => void downloadCoverImage("jpeg", "square-1x1"))
  refs.coverExportStoryBtn?.addEventListener("click", () => void downloadCoverImage("jpeg", "story-9x16"))
  refs.coverCollageLayoutBtns?.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!state.cover.collage) state.cover.collage = { layoutKey: "single" }
      state.cover.collage.layoutKey = btn.dataset.coverCollage || "single"
      syncCoverControlsFromState()
      redrawCoverStage()
      scheduleWorkspacePersist()
    })
  })
  refs.coverCollageSlot2UploadBtn?.addEventListener("click", () => refs.coverCollageSlot2Input?.click())
  refs.coverCollageSlot2Input?.addEventListener("change", async () => {
    const f = refs.coverCollageSlot2Input.files?.[0]
    refs.coverCollageSlot2Input.value = ""
    if (!f) return
    try {
      const dataUrl = await fileToDataURL(f)
      await loadExtraCollageSlotFromSrc("cover", 2, dataUrl, f.name)
    } catch (err) {
      setError(err.message || "无法读取副图 2。")
    }
  })
  refs.coverCollageSlot2GalleryBtn?.addEventListener("click", () => void openComposerGalleryPickerModal("cover", 2))
  refs.coverCollageSlot2ClearBtn?.addEventListener("click", () => {
    state.coverExtraBgAssets[0] = null
    redrawCoverStage()
    scheduleWorkspacePersist()
  })
  refs.coverCollageSlot3UploadBtn?.addEventListener("click", () => refs.coverCollageSlot3Input?.click())
  refs.coverCollageSlot3Input?.addEventListener("change", async () => {
    const f = refs.coverCollageSlot3Input.files?.[0]
    refs.coverCollageSlot3Input.value = ""
    if (!f) return
    try {
      const dataUrl = await fileToDataURL(f)
      await loadExtraCollageSlotFromSrc("cover", 3, dataUrl, f.name)
    } catch (err) {
      setError(err.message || "无法读取副图 3。")
    }
  })
  refs.coverCollageSlot3GalleryBtn?.addEventListener("click", () => void openComposerGalleryPickerModal("cover", 3))
  refs.coverCollageSlot3ClearBtn?.addEventListener("click", () => {
    state.coverExtraBgAssets[1] = null
    redrawCoverStage()
    scheduleWorkspacePersist()
  })
  refs.coverStickerUploadBtn?.addEventListener("click", () => refs.coverStickerInput?.click())
  refs.coverStickerInput?.addEventListener("change", () => {
    const f = refs.coverStickerInput.files?.[0]
    refs.coverStickerInput.value = ""
    if (f) void loadComposerStickerFromFile("cover", f)
  })
  refs.useAsCoverBgButton?.addEventListener("click", () => void sendCurrentResultToComposerBg("cover"))
  refs.useAsPromoBgButton?.addEventListener("click", () => void sendCurrentResultToComposerBg("promo"))
  refs.reeditComposerButton?.addEventListener("click", () => void reeditSavedComposerFromGalleryItem())
  refs.closeComposerGalleryPickerBtn?.addEventListener("click", closeComposerGalleryPickerModal)
  refs.composerGalleryPickerBackdrop?.addEventListener("click", closeComposerGalleryPickerModal)
  bindInpaintBrushCanvasEvents()
  refs.openEditBrushModalBtn?.addEventListener("click", (event) => {
    event.stopPropagation()
    void openInpaintBrushModal("edit")
  })
  refs.closeInpaintBrushModalBtn?.addEventListener("click", closeInpaintBrushModal)
  refs.inpaintBrushBackdrop?.addEventListener("click", closeInpaintBrushModal)
  refs.inpaintBrushSizeRange?.addEventListener("input", () => {
    const sz = Math.round(clampNumber(refs.inpaintBrushSizeRange.value, 12, 140, 42))
    state.inpaintBrush.brushSize = sz
    if (refs.inpaintBrushSizeVal) {
      refs.inpaintBrushSizeVal.textContent = `${sz}px`
    }
  })
  refs.inpaintBrushUndoBtn?.addEventListener("click", () => {
    state.inpaintBrush.strokes.pop()
    redrawInpaintBrushCanvas()
  })
  refs.inpaintBrushClearBtn?.addEventListener("click", () => {
    state.inpaintBrush.strokes = []
    redrawInpaintBrushCanvas()
  })
  refs.inpaintBrushApplyToEditBtn?.addEventListener("click", () => {
    void applyInpaintBrushToEditPanel({ runImmediately: false })
  })
  refs.inpaintBrushRunNowBtn?.addEventListener("click", () => {
    void applyInpaintBrushToEditPanel({ runImmediately: true })
  })
  renderCoverDynamicLists()
  bindCoverCanvasInteractions()
  bindTitleCharColorStudioEvents("cover")
  window.addEventListener("pointerup", () => {
    state.activeCharTileSweep = null
  })
  window.addEventListener("pointercancel", () => {
    state.activeCharTileSweep = null
  })
  refs.closeVersionHistoryButton?.addEventListener("click", () => {
    refs.versionHistoryPanel?.classList.add("hidden")
  })
  refs.closeGalleryEditorButton?.addEventListener("click", () => {
    refs.galleryEditorPanel?.classList.add("hidden")
  })
  refs.closeShareResultButton?.addEventListener("click", () => {
    refs.shareResultPanel?.classList.add("hidden")
  })
  refs.simpleShareResultButton?.addEventListener("click", () => {
    if (!selectedGeneratedImageId() || currentResultIsShared()) {
      return
    }
    showSharePanel()
    refs.shareRecipientSearchInput?.focus()
    markSimpleChecklistStep(3)
  })
  refs.simpleMoreActionsButton?.addEventListener("click", () => {
    const open = refs.simpleMoreActionsMenu?.classList.contains("hidden") !== false
    refs.simpleMoreActionsMenu?.classList.toggle("hidden", !open)
    refs.simpleMoreActionsButton?.setAttribute("aria-expanded", String(open))
    if (open) {
      updateSimpleMoreActionStates()
      refs.simpleMoreActionsMenu?.querySelector("button:not(:disabled)")?.focus()
    }
  })
  refs.simpleMoreActionsMenu?.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("[data-simple-result-action]") : null
    if (!target || target.disabled) {
      return
    }
    const commands = {
      original: refs.downloadOriginalButton,
      versions: refs.showVersionsButton,
      group: refs.saveGroupAssetButton,
      copy: refs.copyPromptButton,
    }
    if (target.dataset.simpleResultAction === "zoom") {
      openPreview("result", isLikelyLongImageAsset() ? "cinema" : "single")
    } else if (target.dataset.simpleResultAction === "organize") {
      refs.galleryEditorPanel?.classList.toggle("hidden")
      if (!refs.galleryEditorPanel?.classList.contains("hidden")) {
        refs.galleryEditorPanel?.scrollIntoView({ block: "nearest" })
      }
    } else {
      commands[target.dataset.simpleResultAction]?.click()
    }
    closeSimpleMoreActions()
  })
  refs.downloadButton?.addEventListener("click", () => {
    if (
      state.uiMode === "simple"
      && !currentResultIsShared()
      && !refs.downloadButton.classList.contains("disabled-link")
    ) {
      markSimpleChecklistStep(3)
    }
  })
  document.addEventListener("click", (event) => {
    if (!event.target.closest?.(".simple-more-actions")) {
      closeSimpleMoreActions()
    }
    if (!event.target.closest?.(".account-menu-wrap")) {
      closeAccountDropdownMenu()
    }
  })
  refs.downloadOriginalButton?.addEventListener("click", () => {
    const href = sanitizeDownloadHref(refs.downloadOriginalButton.dataset.href || "")
    if (!href) {
      setStatusMessage("当前没有可下载的原始底图。")
      return
    }
    const link = document.createElement("a")
    link.href = href
    link.download = refs.downloadOriginalButton.dataset.filename || "picgen-original.png"
    document.body.append(link)
    link.click()
    link.remove()
  })
  refs.teamInspirationFeedButton?.addEventListener("click", openTeamInspirationFeed)
  refs.railToggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      toggleRailSection(button.dataset.railToggle || "")
    })
  })
  refs.feedbackRatingButtons.forEach((button) => {
    button.addEventListener("click", () => {
      void submitResultFeedback(button.dataset.rating)
    })
  })
  refs.retryResultReviewButton?.addEventListener("click", retrySelectedCandidateReview)
  refs.submitBadFeedbackButton?.addEventListener("click", submitBadFeedbackReason)
  refs.regenerateFromBadFeedbackButton?.addEventListener("click", regenerateFromBadFeedback)
  refs.submitShareResultButton?.addEventListener("click", submitShareResult)
  refs.shareRecipientSearchInput?.addEventListener("input", renderShareRecipientOptions)
  refs.refreshSharedResultsButton?.addEventListener("click", refreshSharedResults)
  bindSharedResultsList(refs.sharedResultsList)
  bindSharedResultsList(refs.simpleSharedResultsList)
  refs.refreshGalleryButton?.addEventListener("click", refreshGallery)
  refs.refreshJobsButton?.addEventListener("click", () => void refreshGenerationJobs())
  refs.loadMoreJobsButton?.addEventListener("click", () => void refreshGenerationJobs({ append: true }))
  refs.gallerySearchInput?.addEventListener("input", () => {
    window.clearTimeout(state.gallerySearchTimer)
    state.gallerySearchTimer = window.setTimeout(refreshGallery, 250)
  })
  refs.galleryFavoriteOnlyInput?.addEventListener("change", () => {
    syncMyFavoritesSummary()
    void refreshGallery()
  })
  refs.clearGalleryFiltersButton?.addEventListener("click", () => {
    if (refs.gallerySearchInput) {
      refs.gallerySearchInput.value = ""
    }
    if (refs.galleryFavoriteOnlyInput) {
      refs.galleryFavoriteOnlyInput.checked = false
    }
    state.gallerySearch = ""
    state.galleryFavoriteOnly = false
    syncMyFavoritesSummary()
    void refreshGallery()
  })
  refs.saveGalleryMetaButton?.addEventListener("click", saveGalleryMeta)
  refs.changePasswordButton?.addEventListener("click", () => {
    closeAccountDropdownMenu()
    openChangePasswordModal()
  })
  refs.closeChangePasswordButton?.addEventListener("click", closeChangePasswordModal)
  refs.changePasswordBackdrop?.addEventListener("click", closeChangePasswordModal)
  refs.changePasswordForm?.addEventListener("submit", submitChangePassword)
  refs.openProfileButton?.addEventListener("click", () => {
    closeAccountDropdownMenu()
    openProfileModal()
  })
  refs.closeProfileButton?.addEventListener("click", closeProfileModal)
  refs.profileBackdrop?.addEventListener("click", closeProfileModal)
  refs.profileForm?.addEventListener("submit", submitProfile)
  refs.profileUsernameInput?.addEventListener("input", updateProfileUsernamePasswordHint)
  refs.profileCompanyInput?.addEventListener("change", () => {
    renderDepartmentSelect(refs.profileDepartmentInput, state.orgUnits, refs.profileCompanyInput?.value || "6renyou")
  })
  refs.profileAvatarInput?.addEventListener("change", uploadProfileAvatar)
  refs.teamChatButton?.addEventListener("click", openTeamChatModal)
  refs.closeTeamChatButton?.addEventListener("click", closeTeamChatModal)
  refs.teamChatBackdrop?.addEventListener("click", closeTeamChatModal)
  refs.teamChatTeamRoomButton?.addEventListener("click", () => {
    void switchTeamChatRoom({
      type: "team",
      recipientUserId: null,
      title: teamChatGroupDisplayTitle(),
      meta: teamChatGroupDisplayMeta(),
    })
  })
  refs.refreshTeamChatButton?.addEventListener("click", () => {
    void refreshTeamChatGroupContext()
    void refreshTeamChatMessages()
  })
  refs.teamChatGroupContextToggle?.addEventListener("click", () => {
    state.teamChatGroupContextExpanded = !state.teamChatGroupContextExpanded
    renderTeamChatGroupContextDisclosure()
  })
  refs.teamChatForm?.addEventListener("submit", submitTeamChatMessage)
  refs.clearTeamChatQuoteButton?.addEventListener("click", clearTeamChatQuote)
  refs.teamChatMessageInput?.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault()
      refs.teamChatForm?.requestSubmit()
    }
  })
  refs.teamChatMessages?.addEventListener("click", (event) => {
    if (!event.target.closest(".team-chat-message-actions")) {
      closeTeamChatMessageMenu()
    }
  })
  refs.openReleaseNotesButton?.addEventListener("click", () => {
    closeAccountDropdownMenu()
    openReleaseNotesModal({ mode: "history" })
  })
  refs.closeReleaseNotesButton?.addEventListener("click", () => closeReleaseNotesModal({ markSeen: true }))
  refs.dismissReleaseNotesButton?.addEventListener("click", () => closeReleaseNotesModal({ markSeen: true }))
  refs.releaseNotesBackdrop?.addEventListener("click", () => closeReleaseNotesModal({ markSeen: true }))
  refs.toggleAllReleaseNotesButton?.addEventListener("click", () => {
    if (!state.releaseNotesModalState) {
      return
    }
    state.releaseNotesModalState.showingAll = !state.releaseNotesModalState.showingAll
    syncReleaseNotesDialogChrome()
  })
  refs.tryReleaseFeatureButton?.addEventListener("click", () => {
    applyReleaseNoteCta(state.releaseNotesModalState?.primaryCta || null)
  })
  refs.reloadNewVersionButton?.addEventListener("click", () => {
    window.location.reload()
  })
  refs.dismissNewVersionBannerButton?.addEventListener("click", () => {
    hideNewVersionRefreshBanner({ dismissCurrent: true })
  })
  refs.bugReportButton?.addEventListener("click", () => {
    closeAccountDropdownMenu()
    openBugReportModal()
  })
  refs.closeBugReportButton?.addEventListener("click", closeBugReportModal)
  refs.bugReportBackdrop?.addEventListener("click", closeBugReportModal)
  refs.bugReportForm?.addEventListener("submit", submitBugReport)
  refs.refreshBugReportsButton?.addEventListener("click", refreshBugReports)
  refs.promptConfirmTextInput?.addEventListener("input", updatePromptConfirmButtonState)
  refs.promptConfirmCheckbox?.addEventListener("change", updatePromptConfirmButtonState)

  refs.copyPromptButton.addEventListener("click", async () => {
    if (!state.lastResultPrompt) {
      setError("当前没有可复制的提示词。")
      return
    }
    try {
      await navigator.clipboard.writeText(state.lastResultPrompt)
      setStatusMessage("已复制本次提示词。")
    } catch {
      setError("浏览器不允许复制到剪贴板。")
    }
  })

  refs.generateSizePreset.addEventListener("change", () => {
    if (refs.generateSizePreset.value !== "custom") {
      setGenerateSize(refs.generateSizePreset.value)
    } else {
      updateVisualSizePicker("custom")
    }
    scheduleWorkspacePersist()
  })

  refs.visualSizeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (!input.checked) {
        return
      }
      if (input.value === "custom") {
        refs.generateSizePreset.value = "custom"
        updateVisualSizePicker("custom")
      } else {
        setGenerateSize(input.value)
      }
      scheduleWorkspacePersist()
    })
  })

  ;[refs.generateWidthInput, refs.generateHeightInput].forEach((input) => {
    input.addEventListener("input", () => {
      syncSizePresetFromInputs()
      scheduleWorkspacePersist()
    })
  })

  ;[
    refs.generatePromptInput,
    refs.generateModelInput,
    refs.editPromptInput,
    refs.editModelInput,
    refs.responsesModelInput,
  ].filter(Boolean).forEach((input) => {
    input.addEventListener("input", () => {
      if (input === refs.generatePromptInput) {
        handleManualPromptEditForTemplate()
      }
      updatePromptCounters()
      updateEffectivePromptPreview()
      updateWorkflowStatus()
      updateGenerateIntentUI()
      updateOpenAIOptionUI()
      scheduleWorkspacePersist()
    })
  })

  refs.sampleSegButtons?.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled || !refs.generateSampleCountInput) {
        return
      }
      refs.generateSampleCountInput.value = btn.dataset.sampleCount || "1"
      syncSampleSegmentedButtons()
      scheduleWorkspacePersist()
    })
  })

  refs.generateSampleCountInput?.addEventListener("input", () => {
    updateOpenAIOptionUI()
    scheduleWorkspacePersist()
  })
  refs.generateSampleCountInput?.addEventListener("change", () => {
    updateOpenAIOptionUI()
    scheduleWorkspacePersist()
  })

  ;[refs.generateUrlInput, refs.editUrlInput, refs.responsesUrlInput, refs.responsesModelInput, refs.apiKeyInput].forEach((input) => {
    input.addEventListener("input", updateWorkflowStatus)
  })

  ;[refs.logoOverlayEnabled].forEach((input) => {
    input.addEventListener("input", () => {
      updateLogoControlUI()
      scheduleWorkspacePersist()
    })
    input.addEventListener("change", () => {
      updateLogoControlUI()
      scheduleWorkspacePersist()
    })
  })

  ;[refs.itineraryIdEnabled, refs.itineraryIdInput].filter(Boolean).forEach((input) => {
    input.addEventListener("input", () => {
      updateItineraryIdControlUI()
      scheduleWorkspacePersist()
    })
    input.addEventListener("change", () => {
      updateItineraryIdControlUI()
      scheduleWorkspacePersist()
    })
  })

  refs.promptChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      appendPromptSnippet(chip.dataset.target || state.activeMode, chip.dataset.snippet || "")
    })
  })

  // Global 20-Template Engine & Anti-Wishful Guard Listeners (Simple + Pro)
  refs.simpleTemplateSearchInput?.addEventListener("input", () => {
    state.simpleGlobalTpl.search = refs.simpleTemplateSearchInput.value
    renderSimpleGlobalTemplateLibrary()
  })
  refs.simpleTplBackButton?.addEventListener("click", showSimpleScenarioPicker)
  refs.simpleGlobalTemplateForm?.addEventListener("submit", submitSimpleGlobalTemplate)
  refs.simpleTplRandomizeButton?.addEventListener("click", () => {
    const combo = pickRandomVisualCombination(state.simpleGlobalTpl)
    state.simpleGlobalTpl.lowerLayout = combo.lowerLayout
    state.simpleGlobalTpl.lightingMood = combo.lightingMood
    state.simpleGlobalTpl.fontStyle = combo.fontStyle
    renderSimpleGlobalTemplateForm()
    setStatusMessage("已随机切换一套不重样的大片光影、版式与美术字组合。")
  })
  refs.simpleTplClearSlotsButton?.addEventListener("click", () => {
    const tpl = getGlobalTemplateById(state.simpleGlobalTpl.activeId)
    if (!tpl) return
    state.simpleGlobalTpl.slotsCleared = true
    state.simpleGlobalTpl.values = initTemplateSlotValues(tpl, true)
    renderSimpleGlobalTemplateForm()
    refs.simpleTplSlotsGrid?.querySelector("input, textarea")?.focus()
  })
  refs.simpleTplResetButton?.addEventListener("click", () => {
    const tpl = getGlobalTemplateById(state.simpleGlobalTpl.activeId)
    if (!tpl) return
    state.simpleGlobalTpl.slotsCleared = false
    state.simpleGlobalTpl.values = initTemplateSlotValues(tpl, false)
    state.simpleGlobalTpl.lowerLayout = tpl.defaultLayout
    state.simpleGlobalTpl.lightingMood = "template-default"
    state.simpleGlobalTpl.fontStyle = tpl.defaultFont
    renderSimpleGlobalTemplateForm()
  })
  refs.simpleTplLayoutSelect?.addEventListener("change", () => {
    state.simpleGlobalTpl.lowerLayout = refs.simpleTplLayoutSelect.value
  })
  refs.simpleTplLightingSelect?.addEventListener("change", () => {
    state.simpleGlobalTpl.lightingMood = refs.simpleTplLightingSelect.value
  })
  refs.simpleTplFontSelect?.addEventListener("change", () => {
    state.simpleGlobalTpl.fontStyle = refs.simpleTplFontSelect.value
  })
  refs.simpleTplRefButton?.addEventListener("click", () => {
    refs.simpleTplRefInput?.click()
  })
  refs.simpleTplRefInput?.addEventListener("change", () => {
    const file = refs.simpleTplRefInput.files?.[0]
    refs.simpleTplRefInput.value = ""
    if (file) {
      void handleSimpleTplRefFile(file)
    }
  })
  refs.simpleTplRefClearButton?.addEventListener("click", () => {
    state.simpleTplReferenceImage = null
    updateSimpleTplRefUI()
  })

  refs.toggleProTemplateDrawerButton?.addEventListener("click", () => toggleProTemplateDrawer())
  refs.closeProTemplateDrawerButton?.addEventListener("click", () => toggleProTemplateDrawer(false))
  refs.proTemplateSearchInput?.addEventListener("input", () => {
    state.proGlobalTpl.search = refs.proTemplateSearchInput.value
    renderProGlobalTemplateDrawer()
  })
  refs.proTplRandomizeButton?.addEventListener("click", () => {
    if (state.proGlobalTpl.dirtyManualPrompt && !window.confirm("切换整套视觉组合将重新合成提示词，是否继续？")) {
      return
    }
    const combo = pickRandomVisualCombination(state.proGlobalTpl)
    state.proGlobalTpl.lowerLayout = combo.lowerLayout
    state.proGlobalTpl.lightingMood = combo.lightingMood
    state.proGlobalTpl.fontStyle = combo.fontStyle
    renderProActiveTemplatePanel()
    syncProPromptFromTemplate()
    setStatusMessage("已随机切换大片光影、下半部版式与主标题美术字组合。")
  })
  refs.proTplClearSlotsButton?.addEventListener("click", () => {
    const tpl = getGlobalTemplateById(state.proGlobalTpl.activeId)
    if (!tpl) return
    state.proGlobalTpl.values = initTemplateSlotValues(tpl, true)
    renderProActiveTemplatePanel()
    syncProPromptFromTemplate()
    refs.proTplSlotsGrid?.querySelector("input")?.focus()
  })
  refs.proTplDetachButton?.addEventListener("click", () => detachProGlobalTemplate({ keepPrompt: true }))
  ;[
    [refs.proTplLayoutSelect, "lowerLayout"],
    [refs.proTplLightingSelect, "lightingMood"],
    [refs.proTplFontSelect, "fontStyle"],
  ].forEach(([selectEl, stateKey]) => {
    selectEl?.addEventListener("change", () => {
      if (state.proGlobalTpl.dirtyManualPrompt && !window.confirm("切换该视觉参数将重新合成提示词正文，是否继续？")) {
        renderProActiveTemplatePanel()
        return
      }
      state.proGlobalTpl[stateKey] = selectEl.value
      syncProPromptFromTemplate()
    })
  })

  refs.wishfulLoadMatchedTplButton?.addEventListener("click", () => {
    const tplId = refs.wishfulLoadMatchedTplButton.dataset.matchedTplId
    if (tplId) {
      selectProGlobalTemplate(tplId, { skipConfirm: true })
    }
  })
  refs.wishfulUpgradePromptButton?.addEventListener("click", () => {
    const upgraded = upgradeWishfulPromptText(refs.generatePromptInput?.value || "")
    if (!upgraded) return
    refs.generatePromptInput.value = upgraded
    updatePromptCounters()
    updateWishfulPromptGuardUI()
    scheduleWorkspacePersist()
    setStatusMessage("已为您展开高定摄影构图与商业美术字导演提示词（未编造任何虚假行程事实）。")
  })

  refs.proShareResultButton?.addEventListener("click", () => {
    if (selectedGeneratedImageId() && !currentResultIsShared()) {
      showSharePanel()
      refs.shareRecipientSearchInput?.focus()
    }
  })
  refs.proMoreActionsButton?.addEventListener("click", (event) => {
    event.stopPropagation()
    const willOpen = refs.proMoreActionsMenu?.classList.contains("hidden")
    closeSimpleMoreActions()
    refs.proMoreActionsMenu?.classList.toggle("hidden", !willOpen)
    refs.proMoreActionsButton?.setAttribute("aria-expanded", String(Boolean(willOpen)))
  })
  refs.proMoreActionsMenu?.addEventListener("click", () => {
    closeProMoreActions()
  })
  document.addEventListener("click", (event) => {
    if (
      refs.proMoreActionsMenu
      && !refs.proMoreActionsMenu.classList.contains("hidden")
      && !refs.proMoreActionsMenu.contains(event.target)
      && !refs.proMoreActionsButton?.contains(event.target)
    ) {
      closeProMoreActions()
    }
  })
  ;[
    refs.itineraryTitleInput,
    refs.itinerarySubtitleInput,
    refs.itineraryLayoutSelect,
    refs.itinerarySizeSelect,
    refs.itineraryThemeSelect,
    refs.itineraryRouteProductIdInput,
    refs.itineraryDescriptionInput,
    refs.itineraryLogoEnabled,
    refs.itineraryExcludeGatewayEnabled,
  ].forEach((input) => {
    input?.addEventListener("input", scheduleWorkspacePersist)
    input?.addEventListener("change", scheduleWorkspacePersist)
  })
  refs.itineraryDescriptionInput?.addEventListener("input", () => {
    state.itineraryCustomHubs = null
  })
  refs.previewItineraryGisButton?.addEventListener("click", () => {
    void previewItineraryGisBlueprint()
  })
  refs.resetItineraryHubsButton?.addEventListener("click", () => {
    state.itineraryCustomHubs = null
    void previewItineraryGisBlueprint()
  })
  refs.itineraryAddHubButton?.addEventListener("click", addManualItineraryHub)
  refs.itineraryAddHubInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault()
      addManualItineraryHub()
    }
  })
  refs.itineraryPresetButtons?.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyItineraryQuickPreset(btn.dataset.itineraryPreset || "")
    })
  })
  refs.renderItineraryMapButton?.addEventListener("click", () => {
    void submitAIItineraryMap()
  })
  refs.clearItineraryMapButton?.addEventListener("click", resetItineraryMapExample)
  refs.copyItineraryTemplateButton?.addEventListener("click", () => {
    void copyDetailedItineraryTemplate()
  })
  refs.applyItineraryTemplateButton?.addEventListener("click", applyDetailedItineraryTemplate)

  refs.generatePromptInput.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault()
      submitGenerate()
    }
  })

  bindReferenceDropzone(
    refs.styleReferenceDropzone,
    refs.styleReferenceInput,
    useStyleReferenceFile,
    FILE_READ_CHANNELS.styleReference,
  )
  bindReferenceDropzone(
    refs.materialReferenceDropzone,
    refs.materialReferenceInput,
    useMaterialReferenceFile,
    FILE_READ_CHANNELS.materialReference,
  )
  refs.clearGenerateReferenceButton.addEventListener("click", (event) => {
    event.stopPropagation()
    clearGenerateReferenceImage()
    setError("")
  })

  refs.editPromptInput.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault()
      submitEdit()
    }
  })

  refs.imageDropzone.addEventListener("click", () => {
    if (latestFileReadInteractionBlocked(FILE_READ_CHANNELS.editImage)) {
      return
    }
    refs.editImageInput.click()
  })
  refs.imageDropzone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      if (latestFileReadInteractionBlocked(FILE_READ_CHANNELS.editImage)) {
        return
      }
      refs.editImageInput.click()
    }
  })
  bindLatestFileReadControls(refs.imageDropzone, refs.editImageInput, FILE_READ_CHANNELS.editImage)
  refs.editImageInput.addEventListener("change", async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) {
      return
    }
    try {
      const applied = await runLatestFileRead(FILE_READ_CHANNELS.editImage, file, useImageFile)
      if (applied) {
        setError("")
      }
    } catch (error) {
      setError(error.message, error.details)
    }
  })

  refs.maskDropzone.addEventListener("click", (event) => {
    if (
      event.target === refs.clearEditMaskButton
      || event.target === refs.openEditBrushModalBtn
      || refs.openEditBrushModalBtn?.contains?.(event.target)
    ) {
      return
    }
    if (latestFileReadInteractionBlocked(FILE_READ_CHANNELS.editMask)) {
      return
    }
    refs.editMaskInput.click()
  })
  refs.maskDropzone.addEventListener("keydown", (event) => {
    if (event.target !== refs.maskDropzone) {
      return
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      if (latestFileReadInteractionBlocked(FILE_READ_CHANNELS.editMask)) {
        return
      }
      refs.editMaskInput.click()
    }
  })
  bindLatestFileReadControls(refs.maskDropzone, refs.editMaskInput, FILE_READ_CHANNELS.editMask)
  refs.editMaskInput.addEventListener("change", async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) {
      return
    }
    try {
      const applied = await runLatestFileRead(FILE_READ_CHANNELS.editMask, file, useMaskFile)
      if (applied) {
        setError("")
      }
    } catch (error) {
      setError(error.message, error.details)
    }
  })
  refs.clearEditMaskButton.addEventListener("click", (event) => {
    event.stopPropagation()
    clearEditMaskImage()
    setError("")
  })

  ;["dragenter", "dragover"].forEach((eventName) => {
    refs.maskDropzone.addEventListener(eventName, (event) => {
      event.preventDefault()
      refs.maskDropzone.classList.add("dragging")
    })
  })

  ;["dragleave", "dragend", "drop"].forEach((eventName) => {
    refs.maskDropzone.addEventListener(eventName, (event) => {
      event.preventDefault()
      if (eventName !== "drop") {
        refs.maskDropzone.classList.remove("dragging")
      }
    })
  })

  refs.maskDropzone.addEventListener("drop", async (event) => {
    refs.maskDropzone.classList.remove("dragging")
    if (latestFileReadInteractionBlocked(FILE_READ_CHANNELS.editMask)) {
      return
    }
    const file = event.dataTransfer?.files?.[0]
    if (!file) {
      return
    }
    try {
      const applied = await runLatestFileRead(FILE_READ_CHANNELS.editMask, file, useMaskFile)
      if (applied) {
        setError("")
      }
    } catch (error) {
      setError(error.message, error.details)
    }
  })

  ;["dragenter", "dragover"].forEach((eventName) => {
    refs.imageDropzone.addEventListener(eventName, (event) => {
      event.preventDefault()
      refs.imageDropzone.classList.add("dragging")
    })
  })

  ;["dragleave", "dragend", "drop"].forEach((eventName) => {
    refs.imageDropzone.addEventListener(eventName, (event) => {
      event.preventDefault()
      if (eventName !== "drop") {
        refs.imageDropzone.classList.remove("dragging")
      }
    })
  })

  refs.imageDropzone.addEventListener("drop", async (event) => {
    refs.imageDropzone.classList.remove("dragging")
    if (latestFileReadInteractionBlocked(FILE_READ_CHANNELS.editImage)) {
      return
    }
    const file = event.dataTransfer?.files?.[0]
    if (!file) {
      return
    }
    try {
      const applied = await runLatestFileRead(FILE_READ_CHANNELS.editImage, file, useImageFile)
      if (applied) {
        setError("")
      }
    } catch (error) {
      setError(error.message, error.details)
    }
  })

  bindPreviewTrigger(refs.sourcePreviewTrigger, "source")
  bindPreviewTrigger(refs.resultPreviewTrigger, "result")

  refs.previewSingleModeButton.addEventListener("click", () => {
    state.preview.mode = "single"
    resetPreviewZoom()
    renderPreviewModal()
  })
  refs.previewCompareModeButton.addEventListener("click", () => {
    if (!canComparePreviews()) {
      return
    }
    state.preview.mode = "compare"
    resetPreviewZoom()
    renderPreviewModal()
  })
  refs.previewZoomInButton?.addEventListener("click", () => changePreviewZoom(0.25, { alignTopIfFreshZoom: isLikelyLongImageAsset() }))
  refs.previewZoomOutButton?.addEventListener("click", () => changePreviewZoom(-0.25))
  refs.previewZoomResetButton?.addEventListener("click", resetPreviewZoom)
  ;[refs.previewSinglePane, refs.previewComparePane].filter(Boolean).forEach((pane) => {
    pane.addEventListener("wheel", handlePreviewWheel, { passive: false })
    pane.addEventListener("dblclick", () => {
      if (state.previewZoom.scale > 1.01) {
        resetPreviewZoom()
      } else {
        changePreviewZoom(1, { alignTopIfFreshZoom: isLikelyLongImageAsset() })
      }
    })
    pane.addEventListener("pointerdown", (event) => {
      startPreviewDrag(event)
      if (state.previewZoom.dragging && typeof pane.setPointerCapture === "function") {
        pane.setPointerCapture(event.pointerId)
      }
    })
    pane.addEventListener("pointermove", movePreviewDrag)
    pane.addEventListener("pointerup", stopPreviewDrag)
    pane.addEventListener("pointercancel", stopPreviewDrag)
  })
  ;[refs.previewSingleImage, refs.previewCompareSourceImage, refs.previewCompareResultImage]
    .filter(Boolean)
    .forEach((img) => img.addEventListener("dragstart", (event) => event.preventDefault()))
  refs.previewModalBackdrop?.addEventListener("wheel", (event) => event.preventDefault(), { passive: false })
  refs.closePreviewButton.addEventListener("click", closePreview)
  let previewBackdropPointerDown = false
  refs.previewModalBackdrop.addEventListener("pointerdown", (event) => {
    previewBackdropPointerDown = event.target === refs.previewModalBackdrop
  })
  refs.previewModalBackdrop.addEventListener("click", (event) => {
    if (previewBackdropPointerDown && event.target === refs.previewModalBackdrop) {
      closePreview()
    }
    previewBackdropPointerDown = false
  })
  refs.previewModal.addEventListener("click", (event) => {
    if (event.target === refs.previewModal) {
      closePreview()
    }
  })

  window.addEventListener("dragover", (event) => {
    if (event.dataTransfer?.types?.includes?.("Files")) {
      event.preventDefault()
    }
  })
  window.addEventListener("drop", (event) => {
    if (event.dataTransfer?.types?.includes?.("Files")) {
      event.preventDefault()
      document.querySelectorAll(".dragging").forEach((el) => el.classList.remove("dragging"))
    }
  })

  window.addEventListener("resize", () => {
    if (refs.accountDropdownMenu && !refs.accountDropdownMenu.classList.contains("hidden")) {
      syncAccountDropdownAlignment()
    }
  })

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const activeSearch = document.activeElement instanceof HTMLInputElement
        && document.activeElement.type === "search"
        && document.activeElement.value.length > 0
      if (activeSearch) {
        return
      }
      if (refs.inpaintBrushModal && !refs.inpaintBrushModal.classList.contains("hidden")) {
        event.preventDefault()
        closeInpaintBrushModal()
        return
      }
      if (refs.composerGalleryPickerModal && !refs.composerGalleryPickerModal.classList.contains("hidden")) {
        event.preventDefault()
        closeComposerGalleryPickerModal()
        return
      }
      if (refs.promptConfirmModal && !refs.promptConfirmModal.classList.contains("hidden")) {
        event.preventDefault()
        cancelPendingPromptConfirmation()
        return
      }
      if (refs.adminConsoleModal && !refs.adminConsoleModal.classList.contains("hidden")) {
        event.preventDefault()
        closeAdminConsoleModal()
        return
      }
      if (refs.teamChatModal && !refs.teamChatModal.classList.contains("hidden")) {
        event.preventDefault()
        if (state.teamChatOpenMenuId) {
          closeTeamChatMessageMenu()
          return
        }
        closeTeamChatModal()
        return
      }
      if (refs.profileModal && !refs.profileModal.classList.contains("hidden")) {
        event.preventDefault()
        closeProfileModal()
        return
      }
      if (refs.changePasswordModal && !refs.changePasswordModal.classList.contains("hidden")) {
        event.preventDefault()
        closeChangePasswordModal()
        return
      }
      if (refs.bugReportModal && !refs.bugReportModal.classList.contains("hidden")) {
        event.preventDefault()
        closeBugReportModal()
        return
      }
      if (refs.releaseNotesModal && !refs.releaseNotesModal.classList.contains("hidden")) {
        event.preventDefault()
        closeReleaseNotesModal({ markSeen: true })
        return
      }
      if (!refs.previewModal.classList.contains("hidden")) {
        event.preventDefault()
        closePreview()
        return
      }
      if (refs.accountDropdownMenu && !refs.accountDropdownMenu.classList.contains("hidden")) {
        event.preventDefault()
        closeAccountDropdownMenu()
        refs.accountMenuTrigger?.focus()
        return
      }
      if (refs.simpleMoreActionsMenu && !refs.simpleMoreActionsMenu.classList.contains("hidden")) {
        event.preventDefault()
        closeSimpleMoreActions()
        refs.simpleMoreActionsButton?.focus()
        return
      }
    }

    if (document.body.classList.contains("auth-gate") || document.body.classList.contains("modal-open")) {
      return
    }

    if (
      (event.metaKey || event.ctrlKey)
      && !event.altKey
      && !isTypingElement(document.activeElement)
      && (state.activeMode === "cover" || state.activeMode === "promo")
    ) {
      const k = event.key.toLowerCase()
      if (k === "z") {
        event.preventDefault()
        if (event.shiftKey) {
          redoComposerHistory(state.activeMode)
        } else {
          undoComposerHistory(state.activeMode)
        }
        return
      }
      if (k === "y" && !event.shiftKey) {
        event.preventDefault()
        redoComposerHistory(state.activeMode)
        return
      }
    }

    // macOS 上 Option+数字输出 "¡/™/£"，event.key 永远不等于数字，
    // 用物理键位 event.code 判断两个平台才都能命中。
    if (!isTypingElement(document.activeElement) && state.uiMode !== "simple" && event.altKey && event.code === "Digit1") {
      event.preventDefault()
      setMode("generate")
      refs.generatePromptInput.focus()
      return
    }

    if (!isTypingElement(document.activeElement) && state.uiMode !== "simple" && event.altKey && event.code === "Digit2") {
      event.preventDefault()
      setMode("edit")
      refs.editPromptInput.focus()
      return
    }

    if (!isTypingElement(document.activeElement) && state.uiMode !== "simple" && event.altKey && event.code === "Digit3") {
      event.preventDefault()
      setMode("itinerary")
      refs.itineraryDescriptionInput?.focus()
      return
    }

    if (
      (event.metaKey || event.ctrlKey)
      && event.key.toLowerCase() === "k"
      && !isTypingElement(document.activeElement)
      && refs.promptConfirmModal?.classList.contains("hidden")
    ) {
      event.preventDefault()
      refs.newTaskButton.click()
      return
    }

    if (isTypingElement(document.activeElement)) {
      return
    }

    if (event.key === "/") {
      event.preventDefault()
      if (state.uiMode === "simple") {
        refs.simpleScenarioFields?.querySelector("input:not([type='hidden']):not(.hidden), textarea")?.focus()
      } else {
        focusActivePrompt()
      }
    }
  })

  window.addEventListener("paste", handleClipboardPaste)
  window.addEventListener("pagehide", () => {
    if (!state.persistenceReady || state.suppressSettingsPersist) {
      return
    }
    saveWorkspaceSnapshot(createWorkspaceSnapshot()).catch((error) => {
      console.error("Persist workspace failed", error)
    })
  })
}

async function init() {
  clearResult()
  clearSourcePreview("原图")

  try {
    const response = await fetch("api/config", { cache: "no-store", headers: proxyTokenHeaders() })
    if (!response.ok) {
      // 500 的 JSON 错误体不能被当成配置存下来。
      throw new Error(`config ${response.status}`)
    }
    state.serverConfig = await response.json()
  } catch {
    refs.settingsHint.textContent = "无法读取服务端默认配置，但你仍然可以手动填写全部参数。"
    state.serverConfig = {
      default_model: "gpt-image-2.5-sunburst",
      default_responses_model: DEFAULT_RESPONSES_MODEL,
      default_responses_reasoning_effort: DEFAULT_RESPONSES_REASONING_EFFORT,
      default_size: "1088x2240",
      generate_url: "",
      edit_url: "",
      responses_url: "",
      has_default_api_key: false,
    }
  }

  bindEvents()
  setActiveRailTab("gallery")
  initializeRailDisclosure()
  const resetToken = getPasswordResetTokenFromUrl()
  if (resetToken) {
    enterPasswordResetConfirm(resetToken)
    return
  }
  const authenticated = await checkAuthSession()
  if (!authenticated) {
    return
  }

  if (await startAuthenticatedApp()) {
    enterAppShell()
  }
}

async function startAuthenticatedApp() {
  const userContextEpoch = state.userContextEpoch
  // Every asynchronous startup stage can outlive a logout or account switch.
  // Stop before loading or persisting data under the next user's identity.
  if (state.appReady && state.lastReadyUserId === (state.currentUser?.id ?? null)) {
    await refreshUsageSummary()
    if (!userContextIsCurrent(userContextEpoch)) {
      return false
    }
    await refreshImageStats()
    if (!userContextIsCurrent(userContextEpoch)) {
      return false
    }
    await refreshGenerationJobs()
    if (!userContextIsCurrent(userContextEpoch)) {
      return false
    }
    startTeamChatPolling()
    await refreshTeamChatUnread()
    if (!userContextIsCurrent(userContextEpoch)) {
      return false
    }
    return true
  }

  resetWorkspaceForUserScope()
  state.galleryItems = []
  state.generationJobs = []
  state.lastRegenerationRequest = null
  renderSimpleGalleryItems([])
  state.history = loadJSON(historyStorageKey(), [])
  loadTeamChatRecentDms()
  renderHistory()
  await loadUserPreferences()
  if (!userContextIsCurrent(userContextEpoch)) {
    return false
  }
  await refreshOrgUnits()
  if (!userContextIsCurrent(userContextEpoch)) {
    return false
  }
  loadSettings()
  await loadPromptRecipes()
  if (!userContextIsCurrent(userContextEpoch)) {
    return false
  }
  await refreshImageStats()
  if (!userContextIsCurrent(userContextEpoch)) {
    return false
  }
  updateLogoControlUI()
  updatePromptCounters()
  updatePromptModeUI()
  updateGenerateIntentUI()
  const restored = await restoreWorkspaceState()
  if (!userContextIsCurrent(userContextEpoch)) {
    return false
  }

  if (!restored) {
    updateEditSourceUI()
    updateEditMaskUI()
    updateGenerateIntentUI()
    updateOpenAIOptionUI()
    updatePreviewAvailability()
    setMode("generate", { autoLoadLatest: false })
  }

  initializeUiMode()

  state.persistenceReady = true
  state.appReady = true
  state.lastReadyUserId = state.currentUser?.id ?? null
  updateWorkflowStatus()
  startTeamChatPolling()
  await refreshTeamChatUnread()
  if (!userContextIsCurrent(userContextEpoch)) {
    return false
  }
  await refreshUsageSummary()
  if (!userContextIsCurrent(userContextEpoch)) {
    return false
  }
  await refreshGenerationJobs()
  if (!userContextIsCurrent(userContextEpoch)) {
    return false
  }
  scheduleWorkspacePersist()
  return true
}

init()
