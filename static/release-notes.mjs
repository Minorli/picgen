export const CURRENT_CLIENT_VERSION = "0.1.93"

// Existing active users upgrading from versions before `last_seen_version` was tracked
// receive a single consolidated summary starting after 0.1.85 (i.e. the 0.1.86–0.1.93 upgrades).
export const LEGACY_EXISTING_USER_BASELINE = "0.1.85"

/**
 * Curated user-facing release notes written in plain consultant language.
 * - `notable: true`: triggers a one-time greeting card for existing users who haven't seen it yet.
 * - `notable: false`: silent maintenance/bugfix release — never pops up automatically,
 *   but remains browsable anytime in the Account Menu's "更新日志".
 */
export const RELEASE_NOTES = Object.freeze([
  Object.freeze({
    version: "0.1.93",
    date: "2026-12-22",
    notable: false,
    badge: "角标精调",
    title: "推广图 & 封面图「高定企业角标」支持自定义项展开与字号自由调节",
    highlights: Object.freeze([
      Object.freeze({
        tag: "按需展开与自定义项",
        text: "角标下拉新增「自定义企业角标内容」选项；选择「不显示角标」时自动收起位置、文案与字号设置，界面更清爽。",
      }),
      Object.freeze({
        tag: "字号 18–56px 精调",
        text: "支持滑杆与数字框同步调节角标字号（18px–56px），并结合画布安全区自动缩放防越界，朱砂印章同步联动外框尺寸。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.92",
    date: "2026-12-13",
    notable: false,
    badge: "填表防串",
    title: "「一键填表」不再沿用上一条文案的内容",
    highlights: Object.freeze([
      Object.freeze({
        tag: "一次粘贴一个产品",
        text: "新文案里没有的产品 ID、卖点胶囊、价格、「不含机票 / 4人出行」标签和底部亮点会被清空，不再沿用上一条文案或模板示例；状态栏会列出被清空的项目，可 Ctrl+Z 撤回。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.91",
    date: "2026-12-13",
    notable: false,
    badge: "价格防错",
    title: "封面「一键填表」不再猜价格",
    highlights: Object.freeze([
      Object.freeze({
        tag: "多档价留空",
        text: "文案里同时有成人/儿童价、团费+单房差、原价/现价，或按「/团」等非按人计价、未写明计价单位时，价格会留空并列出识别到的金额，请顾问对照原文手动填写；标题、ID、卖点与亮点仍自动填入。",
      }),
      Object.freeze({
        tag: "不再补「起」",
        text: "原文没写「起」就不显示「起」，计价单位只按原文填写，不再默认补成「/人」。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.90",
    date: "2026-12-09",
    notable: true,
    badge: "全能营销套件",
    title: "封面首图 & 推广图重磅升级：一键拆文案填表、作品二次改价、实拍多图拼版与涂抹去路人",
    cta: Object.freeze({
      label: "去体验全能封面工作台 →",
      uiMode: "professional",
      mode: "cover",
    }),
    highlights: Object.freeze([
      Object.freeze({
        tag: "懒人秒出全套",
        text: "粘贴微信/携程线路文案一键自动拆填 ID、标题、双拼卖点、价格与亮点；草稿防刷丢且支持 Ctrl+Z 30 步撤销，保存入库后随时可「✎ 重新编辑文字/改价」，并支持一键互转推广图或导出 1:1 朋友圈方图 / 9:16 视频号封面。",
      }),
      Object.freeze({
        tag: "富排字+拼图+去杂",
        text: "标题选字支持局部放大与鎏金荧光底条，新增站酷小薇/站酷庆科/东方行楷 3 款商用字体、酒店/专车实拍多图拼版、东方朱砂印章与顾问二维码贴纸、网页画笔涂抹去路人，以及《广告法》极限词柔光提醒一键合规替换。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.89",
    date: "2026-12-09",
    notable: true,
    badge: "精修排版",
    title: "封面首图 & 推广图大标题支持「局部选字单独改色」",
    cta: Object.freeze({
      label: "去试试局部选字上色 →",
      uiMode: "professional",
      mode: "cover",
    }),
    highlights: Object.freeze([
      Object.freeze({
        tag: "点字即换色",
        text: "标题下方新增单字点选条：点选或滑动任意几个字（也可直接在输入框划选文字），再点 12 色卡或自由拾色器，即可给关键词单独上亮色（如白字标题里突出琥珀金核心词），不选字则改整行主色。",
      }),
      Object.freeze({
        tag: "改字不丢色",
        text: "增删修改标题前后文字时，已设好颜色的关键词会自动锚定保留不跑偏，支持一键「恢复主色」或「统一同色」，描边与阴影双通道渲染不串色。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.88",
    date: "2026-12-09",
    notable: true,
    badge: "PS 护字调色包",
    title: "封面首图 & 推广图新增「局部明暗渐变 + 12色板自由取色」",
    cta: Object.freeze({
      label: "去体验一键调色护字 →",
      uiMode: "professional",
      mode: "cover",
    }),
    highlights: Object.freeze([
      Object.freeze({
        tag: "局部渐变防撞色",
        text: "一键套用「✦ 压暗衬白字 / ☀ 柔雾衬黑字 / ◐ 电影暗调」，也可精细调节整体明暗对比，或单独控制顶部天空、底部、左右及跟随文字移动的局部渐变深浅与羽化范围。",
      }),
      Object.freeze({
        tag: "自由取色+描边",
        text: "升级 12 款高定色卡圆点 + 自由拾色器（主副标题、价格与按钮可独立配色），新增「✦ 智能配字色」、反差描边/立体托字重影及字距疏朗调节，任何花背景都能清晰看清字。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.87",
    date: "2026-12-08",
    notable: true,
    badge: "重磅新功能",
    title: "专业模式新增「封面首图」1200×1600 工作台",
    cta: Object.freeze({
      label: "去试试封面首图 →",
      uiMode: "professional",
      mode: "cover",
    }),
    highlights: Object.freeze([
      Object.freeze({
        tag: "双母版内置",
        text: "位于「推广图」左侧：支持 AI 生图或上传本地照片，一键切换「秘境杂志款（宋刻大字+竖线亮点）」与「爆款商城款（双拼卖点胶囊+大字报价+三联背书卡）」。",
      }),
      Object.freeze({
        tag: "灵活可编可拖",
        text: "自动排好左上角 6人游® Logo 与右上角 ID: xxxxxx；大标题、多行可增删小标题、价格块与底部亮点均可自由编辑并拖放磁吸，底图支持 50%–300% 滚轮缩放。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.86",
    date: "2026-12-07",
    notable: true,
    badge: "贴心升级",
    title: "新功能更新提醒与常驻「更新日志」上线",
    cta: Object.freeze({
      label: "去体验推广图新交互 →",
      uiMode: "professional",
      mode: "promo",
    }),
    highlights: Object.freeze([
      Object.freeze({
        tag: "不打扰",
        text: "仅上线实用新功能时提醒一次，点“知道了”后跟账号多端同步已读；日常底层小修静默更新不弹窗。",
      }),
      Object.freeze({
        tag: "随时查",
        text: "右上角账号下拉菜单新增「更新日志」常驻入口，长挂未刷新的旧标签页也会在空闲时温和提示一键刷新。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.85",
    date: "2026-12-07",
    notable: true,
    badge: "交互升级",
    title: "推广图底图默认直拖 + 滚轮优雅放大缩小",
    cta: Object.freeze({
      label: "去试试推广图缩放 →",
      uiMode: "professional",
      mode: "promo",
    }),
    highlights: Object.freeze([
      Object.freeze({
        tag: "更顺手",
        text: "取消了“拖动底图”勾选框：点在文字上拖就是调排版，点在空白背景照片上直接拖即可 1:1 平移取景。",
      }),
      Object.freeze({
        tag: "自由缩放",
        text: "鼠标停在画布上滚轮（或触控板双指捏合）即可在 50%–300% 围绕光标放大缩小；竖图缩小自动配柔和虚化衬底不留黑边，双击空白秒回 100%。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.84",
    date: "2026-12-03",
    notable: true,
    badge: "重磅新功能",
    title: "专业模式新增「推广图」1280×720 图层合成工作台",
    cta: Object.freeze({
      label: "打开推广图工作台 →",
      uiMode: "professional",
      mode: "promo",
    }),
    highlights: Object.freeze([
      Object.freeze({
        tag: "双底图入口",
        text: "位于「海报生成」右侧：既可一句话生成纯净无字 16:9 摄影底图，也可直接上传/粘贴本地照片。",
      }),
      Object.freeze({
        tag: "合规快出",
        text: "内置带 ® 标官方 6人游 Logo、四周安全红框防越界拖放与固定 25px 底部亮证，一键下载或保存均严格小于 500KB JPG。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.83",
    date: "2026-12-02",
    notable: true,
    badge: "地图升级",
    title: "「行程路线 2.0」真实地理定位 + 2 秒免费点位预览",
    cta: Object.freeze({
      label: "去试试行程路线 2.0 →",
      uiMode: "professional",
      mode: "itinerary",
    }),
    highlights: Object.freeze([
      Object.freeze({
        tag: "点位精准",
        text: "接入真实世界海岸线与全球旅游坐标库，自动剥离国内出发门户、归并同城酒店驻点，告别方位错乱。",
      }),
      Object.freeze({
        tag: "先核对再出图",
        text: "支持 2 秒免费生成真实地理点位蓝图并手动增删站点，内置杂志路书版/全景地图版与 4 套高定手绘画风。",
      }),
    ]),
  }),
  Object.freeze({
    version: "0.1.82",
    date: "2026-12-01",
    notable: false,
    badge: "海报大片",
    title: "全球 20 套高定海报样板库与防许愿构图护栏",
    cta: Object.freeze({
      label: "浏览海报全球样板 →",
      uiMode: "professional",
      mode: "generate",
    }),
    highlights: Object.freeze([
      Object.freeze({
        tag: "20套母版",
        text: "覆盖 8 大目的地板块，支持一键切换 5 种下半部版式、6 档摄影光影与 5 种主标题商业美术字。",
      }),
      Object.freeze({
        tag: "防许愿护栏",
        text: "输入简短主题词时自动补齐大片景深与留白构图，同时严禁 AI 编造虚假天数、酒店与价格。",
      }),
    ]),
  }),
])

export function normalizeVersion(value) {
  const raw = String(value || "")
    .trim()
    .replace(/^[vV]/, "")
  return parseSemver(raw) ? raw : ""
}

export function parseSemver(version) {
  const cleaned = String(version || "")
    .trim()
    .replace(/^[vV]/, "")
    .split(/[-+]/)[0]
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(cleaned)
  if (!match) {
    return null
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

export function compareSemver(left, right) {
  const a = parseSemver(left)
  const b = parseSemver(right)
  if (!a || !b) {
    return null
  }
  for (let idx = 0; idx < 3; idx += 1) {
    if (a[idx] > b[idx]) return 1
    if (a[idx] < b[idx]) return -1
  }
  return 0
}

export function maxSemver(first, second) {
  const a = normalizeVersion(first)
  const b = normalizeVersion(second)
  if (!a) return b
  if (!b) return a
  return compareSemver(a, b) >= 0 ? a : b
}

export function detectNewerServerVersion({
  clientVersion = CURRENT_CLIENT_VERSION,
  serverVersion = "",
} = {}) {
  const cmp = compareSemver(serverVersion, clientVersion)
  return cmp !== null && cmp > 0
}

export function resolveUnreadReleasePlan({
  currentVersion = CURRENT_CLIENT_VERSION,
  serverLastSeen = "",
  localLastSeen = "",
  isFirstRunNewUser = false,
  catalog = RELEASE_NOTES,
  maxSections = 3,
} = {}) {
  const targetVersion = normalizeVersion(currentVersion) || CURRENT_CLIENT_VERSION
  const effectiveLastSeen = maxSemver(serverLastSeen, localLastSeen)

  // Brand-new zero-history user on first login: skip popup so we don't collide with onboarding
  if (!effectiveLastSeen && isFirstRunNewUser) {
    return {
      shouldAutoOpen: false,
      markSilentlyAs: targetVersion,
      effectiveLastSeen: "",
      missedNotable: [],
      primaryCta: null,
      targetVersion,
    }
  }

  const baseline = effectiveLastSeen || LEGACY_EXISTING_USER_BASELINE
  if (compareSemver(baseline, targetVersion) >= 0) {
    return {
      shouldAutoOpen: false,
      markSilentlyAs: "",
      effectiveLastSeen,
      missedNotable: [],
      primaryCta: null,
      targetVersion,
    }
  }

  const missedAll = catalog.filter((entry) => {
    const afterBaseline = compareSemver(entry.version, baseline)
    const withinCurrent = compareSemver(entry.version, targetVersion)
    return afterBaseline !== null && afterBaseline > 0 && withinCurrent !== null && withinCurrent <= 0
  })

  const missedNotable = missedAll.filter((entry) => entry.notable === true).slice(0, Math.max(1, maxSections))

  // All missed versions were silent bugfix/maintenance patches -> mark read silently without nagging!
  if (!missedNotable.length) {
    return {
      shouldAutoOpen: false,
      markSilentlyAs: targetVersion,
      effectiveLastSeen,
      missedNotable: [],
      primaryCta: null,
      targetVersion,
    }
  }

  const primaryCta = missedNotable.find((entry) => entry.cta)?.cta || null
  return {
    shouldAutoOpen: true,
    markSilentlyAs: "",
    effectiveLastSeen,
    missedNotable,
    primaryCta,
    targetVersion,
  }
}
