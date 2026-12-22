from __future__ import annotations

import json
import subprocess
from pathlib import Path
from typing import Any

from picgen.restricted_destinations import (
    RESTRICTED_DESTINATION_ERROR,
    RESTRICTED_DESTINATION_GUARD_TEXT,
    contains_restricted_destination_request_text,
)

ROOT_DIR = Path(__file__).resolve().parents[1]
MODULE_PATH = ROOT_DIR / "static" / "composer-enhancements.mjs"


def _run_node_json(script: str) -> Any:
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT_DIR,
        check=True,
        capture_output=True,
        text=True,
    )
    return json.loads(proc.stdout.strip())


def test_module_is_zero_dependency_es_module() -> None:
    source = MODULE_PATH.read_text(encoding="utf-8")
    for line in source.splitlines():
        stripped = line.strip()
        assert not stripped.startswith("import "), f"Unexpected import statement: {stripped}"


def test_smart_travel_copy_parser_single_line_and_multiline_variants() -> None:
    script = """
import { parseTravelCopyToFields, scanTravelCompliance } from './static/composer-enhancements.mjs';

const italyRaw = [
  '【初见意大利10日】ID:232945 4人私家团不含机票 31800元起/人',
  '1v1定制｜0鸡肋经典全含 比萨斜塔+托斯卡纳庄园+五渔村+罗马深度',
].join(' ');
const italy = parseTravelCopyToFields(italyRaw);
const italyPromptScan = scanTravelCompliance(italy.suggestedBgPrompt);

const swissRaw = [
  '瑞士阿尔卑斯雪山火车8日7晚 880612',
  '¥2.98万/人起（含往返机票·2人起订）',
  '私家小团｜全程甄选五星景观酒店',
  '• 冰川快车全景头等舱',
  '• 少女峰齿轨列车登顶',
  '• 采尔马特无车小镇漫步',
  '• 卢塞恩湖游船下午茶',
].join('\\n');
const swiss = parseTravelCopyToFields(swissRaw);

const icelandRaw =
  '【冰岛】ID#ICE-7788 ¥29800/人起 一价全包 6人小团 8日 冰川徒步｜蓝冰洞探秘｜杰古沙龙冰河湖｜黑沙滩极光';
const iceland = parseTravelCopyToFields(icelandRaw);

const wanShort = parseTravelCopyToFields('【南法庄园9日】2.98万起 私家小团｜普罗旺斯+尼斯+埃兹小镇');
const emptyParsed = parseTravelCopyToFields('   ');

console.log(JSON.stringify({
  italy,
  italyPromptBlocked: italyPromptScan.blocked,
  swiss,
  iceland,
  wanShort,
  emptyParsed,
}));
"""
    res = _run_node_json(script)

    italy = res["italy"]
    assert italy["productId"] == "232945"
    assert italy["title"] == "初见意大利10日"
    assert 4 <= len(italy["title"]) <= 16
    assert italy["price"] == {
        "enabled": True,
        "amount": "31800",
        "unit": "元",
        "suffixTop": "起",
        "suffixBottom": "人",
        "topTag": "不含机票",
        "bottomTag": "4人出行",
        "needsReview": False,
        "reviewReason": "",
        "detectedAmounts": ["31800"],
    }
    assert italy["dualPill"] == {
        "enabled": True,
        "leftText": "1v1定制",
        "rightText": "0鸡肋经典全含",
    }
    assert italy["highlights"] == ["比萨斜塔", "托斯卡纳庄园", "五渔村", "罗马深度"]
    assert 1 <= len(italy["subtitles"]) <= 3
    assert italy["promoCtaText"] == "找 6 人游定制  →"
    assert "意大利" in italy["suggestedBgPrompt"] or "托斯卡纳" in italy["suggestedBgPrompt"]
    assert res["italyPromptBlocked"] is False
    assert italy["matchedFieldsCount"] == 6

    swiss = res["swiss"]
    assert swiss["productId"] == "880612"
    assert 4 <= len(swiss["title"]) <= 16
    assert swiss["price"]["enabled"] is True
    assert swiss["price"]["amount"] == "29800"
    assert swiss["price"]["topTag"] == "含机票"
    assert swiss["price"]["bottomTag"] == "2人起订"
    assert swiss["dualPill"]["enabled"] is True
    assert swiss["dualPill"]["leftText"] == "私家小团"
    assert len(swiss["highlights"]) == 4
    assert "冰川快车全景头等舱" in swiss["highlights"]

    iceland = res["iceland"]
    assert iceland["productId"] == "ICE-7788"
    assert iceland["title"] == "冰岛8日"
    assert iceland["price"]["amount"] == "29800"
    assert iceland["price"]["topTag"] == "一价全包"
    assert iceland["price"]["bottomTag"] == "6人出行"
    assert iceland["highlights"] == ["冰川徒步", "蓝冰洞探秘", "杰古沙龙冰河湖", "黑沙滩极光"]

    # "2.98万起" states no billing unit (/人?/团?) -> left blank for the consultant, never guessed as "/人"
    assert res["wanShort"]["price"]["enabled"] is False
    assert res["wanShort"]["price"]["amount"] == ""
    assert res["wanShort"]["price"]["needsReview"] is True
    assert res["wanShort"]["price"]["reviewReason"] == "missing-unit"
    assert res["wanShort"]["price"]["detectedAmounts"] == ["29800"]
    assert res["wanShort"]["title"] == "南法庄园9日"
    assert res["emptyParsed"]["matchedFieldsCount"] == 0
    assert res["emptyParsed"]["price"]["enabled"] is False
    assert res["emptyParsed"]["price"]["needsReview"] is False


def test_smart_copy_price_never_guesses_tier_unit_or_qi() -> None:
    script = """
import { parseTravelCopyToFields } from './static/composer-enhancements.mjs';
const cases = {
  adultChildYen: '【瑞士10日】ID:232945 成人 ¥31,800、儿童 ¥26,800 1v1定制',
  adultChildMixed: '【瑞士10日】ID:232945 成人31,800元，儿童¥26,800 1v1定制',
  adultChildColon: '【瑞士10日】ID:232945 成人价：31800元/人；儿童价：¥26800/人',
  feeSingleSupp: '【冰岛8日】ID:100654 团费 ¥3,980 单房差 ¥1,200 4人成团',
  feeSuppBareNumber: '【冰岛8日】ID:100654 团费3980元，单房差1200',
  perGroup: '【北海道6日】ID:888001 ¥4,980/团 私家小团',
  perGroupWord: '【北海道6日】ID:888001 包团价4980元/团',
  wasNow: '【京都5日】ID:556677 原价¥12,800 现价¥9,800/人起',
  childOnly: '【京都5日】ID:556677 儿童价¥6,800/人',
  noQi: '【初见意大利10日】ID:232945 31800元/人 1v1定制',
  withQi: '【初见意大利10日】ID:232945 31800元起/人 1v1定制',
  perCapita: '【大理4日】ID:778899 人均 ¥5,980 私家小团',
  repeatedSame: '【瑞士10日】31800元/人 ID:232945 早鸟价同为31800元/人起',
  perNight: '【马代5晚】ID:445566 水屋¥6,800/晚',
};
const out = {};
for (const [k, t] of Object.entries(cases)) {
  const r = parseTravelCopyToFields(t);
  out[k] = { price: r.price, productId: r.productId, title: r.title };
}
console.log(JSON.stringify(out));
"""
    res = _run_node_json(script)

    def blank(key: str, reason: str, amounts: list[str]) -> None:
        p = res[key]["price"]
        assert p["enabled"] is False, key
        assert p["amount"] == "", key
        assert p["suffixTop"] == "" and p["suffixBottom"] == "", key
        assert p["needsReview"] is True, key
        assert p["reviewReason"] == reason, key
        assert p["detectedAmounts"] == amounts, key

    # Multi-tier / fee + supplement / was-now -> blank, every detected amount reported
    blank("adultChildYen", "multi-amount", ["31800", "26800"])
    blank("adultChildMixed", "multi-amount", ["31800", "26800"])
    blank("adultChildColon", "multi-amount", ["31800", "26800"])
    blank("feeSingleSupp", "multi-amount", ["3980", "1200"])
    blank("feeSuppBareNumber", "multi-amount", ["3980", "1200"])
    blank("wasNow", "multi-amount", ["12800", "9800"])
    # Lone child / supplement price is not a headline "from" price
    blank("childOnly", "secondary-label", ["6800"])
    # "/团" is a real but non-per-person basis -> never rewritten to "/人"
    blank("perGroup", "unclear-unit", ["4980"])
    blank("perGroupWord", "unclear-unit", ["4980"])

    # Other fields still auto-fill when price is left blank
    assert res["adultChildYen"]["productId"] == "232945"
    assert res["adultChildYen"]["title"] == "瑞士10日"
    assert res["feeSingleSupp"]["productId"] == "100654"
    assert res["perGroup"]["productId"] == "888001"

    # Unambiguous prices fill exactly what the copy says; "起" only when written
    no_qi = res["noQi"]["price"]
    assert (no_qi["enabled"], no_qi["amount"], no_qi["suffixTop"], no_qi["suffixBottom"]) == (True, "31800", "", "人")
    assert no_qi["needsReview"] is False
    with_qi = res["withQi"]["price"]
    assert (with_qi["amount"], with_qi["suffixTop"], with_qi["suffixBottom"]) == ("31800", "起", "人")
    per_capita = res["perCapita"]["price"]
    assert (per_capita["amount"], per_capita["suffixTop"], per_capita["suffixBottom"]) == ("5980", "", "人")
    repeated = res["repeatedSame"]["price"]
    assert (repeated["enabled"], repeated["amount"], repeated["suffixBottom"]) == (True, "31800", "人")
    per_night = res["perNight"]["price"]
    assert (per_night["amount"], per_night["suffixTop"], per_night["suffixBottom"]) == ("6800", "", "晚")


def test_app_never_backfills_price_qi_or_per_person() -> None:
    app_js = (ROOT_DIR / "static" / "app.js").read_text(encoding="utf-8")
    start = app_js.index("function applySmartTravelCopyToComposer")
    body = app_js[start : app_js.index("function syncCoverToPromoWorkbench")]
    assert 'parsed.price.suffixTop || "起"' not in body
    assert 'parsed.price.suffixBottom || "人"' not in body
    # Field mapping lives in pure, unit-tested functions (no inline fallbacks to stale values)
    assert "applySmartCopyToCoverState(state.cover, parsed)" in body
    assert "applySmartCopyToPromoState(state.promo, parsed)" in body
    assert "c.dualPill.rightText = parsed.dualPill.rightText || c.dualPill.rightText" not in body

    script = """
import fs from 'node:fs';
const src = fs.readFileSync('./static/app.js', 'utf8');
const start = src.indexOf('function parsePriceSuffixPair');
const end = src.indexOf('\\n}\\n', start) + 3;
const parsePriceSuffixPair = new Function(src.slice(start, end) + '; return parsePriceSuffixPair;')();
console.log(JSON.stringify({
  qiPerson: parsePriceSuffixPair('起/人'),
  personOnly: parsePriceSuffixPair('/人'),
  qiOnly: parsePriceSuffixPair('起'),
  spaced: parsePriceSuffixPair('起 人'),
  empty: parsePriceSuffixPair(''),
}));
"""
    res = _run_node_json(script)
    assert res["qiPerson"] == {"top": "起", "bottom": "人"}
    assert res["personOnly"] == {"top": "", "bottom": "人"}
    assert res["qiOnly"] == {"top": "起", "bottom": ""}
    assert res["spaced"] == {"top": "起", "bottom": "人"}
    assert res["empty"] == {"top": "", "bottom": ""}


def test_travel_compliance_restricted_destinations_parity_and_ad_law_replacements() -> None:
    parity_samples = [
        "梵蒂冈一日深度游",
        "梵 蒂 岡 艺术巡礼",
        "梵\u200b蒂\u200b冈隐形字符测试",
        "Ｖａｔｉｃａｎ Ｃｉｔｙ tour",
        "Visit Vaticano & Holy See",
        "探访圣座与罗马教廷",
        "羅馬教廷历史建筑",
        "西斯廷教堂天顶画 Sistine Chapel",
        "梵蒂冈博物馆 VIP 免排队",
        "Musei Vaticani & Vatican Museums",
        "圣彼得大教堂与圣彼得广场",
        "圣彼得廣場与圣彼得宗座聖殿",
        "St. Peter's Basilica and St Peters Square",
        "Basilica di San Pietro / Piazza San Pietro",
        "Apostolic Palace & Papal Palace",
        "教皇宫与宗座宫探秘",
        "意大利罗马斗兽场与托斯卡纳庄园 10 日",
        f"意大利罗马古迹摄影\n\n{RESTRICTED_DESTINATION_GUARD_TEXT}",
        "罗马城市风光，不得出现梵蒂冈或圣彼得大教堂。",
        "参观梵蒂冈，不得出现任何水印。",
    ]
    expected_python = [contains_restricted_destination_request_text(s) for s in parity_samples]

    payload_json = json.dumps(parity_samples, ensure_ascii=False)
    script = f"""
import {{
  applyComplianceReplacement,
  scanTravelCompliance,
}} from './static/composer-enhancements.mjs';

const samples = {payload_json};
const jsBlocked = samples.map((text) => scanTravelCompliance(text).blocked);
const blockedDetail = scanTravelCompliance([
  {{ field: 'title', label: '主标题', text: '罗马与梵蒂冈10日' }},
]);

const adSamples = [
  '最便宜', '全网最低', '最低价', '最划算', '最顶级', '顶级', '顶奢', '极致',
  '国家级', '世界级', '全网第一', '行业第一', '排名第一', '第一品牌', '第一豪宅酒店',
  '唯一', '首选', '100%出签', '百分百出签', '必出签', '保签', '包过', '保过',
  '零风险', '绝对安全',
];
const eachAdDetected = adSamples.map((phrase) => {{
  const r = scanTravelCompliance([{{ field: 'copy', label: '文案', text: phrase }}]);
  const fixed = r.warnings.reduce(
    (acc, w) => applyComplianceReplacement(acc, w.term, w.replacement),
    phrase,
  );
  const rescan = scanTravelCompliance(fixed);
  return {{
    phrase,
    warnCount: r.warnings.length,
    fixed,
    rescanClean: rescan.clean,
  }};
}});

// Safe ordinals must NOT trigger "第一" warning
const safeOrdinals = scanTravelCompliance(
  '第一天抵达罗马，第一次去意大利必选，第一站托斯卡纳，第一晚庄园酒店，第一视角大片',
);
// Mixed ordinal + prohibited "第一": preserve "第一天" while replacing "第一奢华酒店"
const mixedFirstText = '第一天入住当地第一奢华酒店';
const mixedScan = scanTravelCompliance(mixedFirstText);
const mixedFixed = applyComplianceReplacement(
  mixedFirstText,
  mixedScan.warnings[0].term,
  mixedScan.warnings[0].replacement,
);

console.log(JSON.stringify({{
  jsBlocked,
  blockedDetail,
  eachAdDetected,
  safeOrdinalsClean: safeOrdinals.clean,
  mixedWarnCount: mixedScan.warnings.length,
  mixedFixed,
}}));
"""
    res = _run_node_json(script)

    assert res["jsBlocked"] == expected_python
    assert res["blockedDetail"]["blocked"] is True
    assert res["blockedDetail"]["blockedReason"] == RESTRICTED_DESTINATION_ERROR
    assert res["blockedDetail"]["blockedMatches"][0]["field"] == "title"

    for item in res["eachAdDetected"]:
        assert item["warnCount"] >= 1, f"Missed ad-law term: {item['phrase']}"
        assert item["fixed"] != item["phrase"]
        assert item["rescanClean"] is True, f"Replacement not clean: {item}"

    assert res["safeOrdinalsClean"] is True
    assert res["mixedWarnCount"] == 1
    assert res["mixedFixed"].startswith("第一天入住当地")
    assert "第一奢华" not in res["mixedFixed"]


def test_wcag_21_contrast_ratio_and_multi_zone_readability_audit() -> None:
    script = """
import {
  auditTextLayersContrast,
  computeWcagContrastRatio,
} from './static/composer-enhancements.mjs';

const whiteOnBlack = computeWcagContrastRatio('#FFFFFF', '#000000');
const whiteOnWhite = computeWcagContrastRatio('#FFFFFF', '#FFFFFF');
const whiteOnMidLum = computeWcagContrastRatio('#FFFFFF', 0.36); // ~2.56:1
const whiteOnBrightSky = computeWcagContrastRatio('#FFFFFF', 0.85); // ~1.17:1
const inkOnMist = computeWcagContrastRatio('#181C22', '#FAF8F3');

const audit = auditTextLayersContrast([
  { key: 'title', label: '主标题', fgHex: '#FFFFFF', bgLuminance: 0.36, effect: 'soft-shadow' },
  { key: 'sub_protected', label: '强阴影副标', fgHex: '#FFFFFF', bgLuminance: 0.36, effect: 'strong-shadow' },
  { key: 'price_clash', label: '撞色价格', fgHex: '#FFFFFF', bgLuminance: 0.85, effect: 'strong-shadow' },
  { key: 'pill_outlined', label: '描边护字', fgHex: '#FFFFFF', bgLuminance: 0.85, effect: 'outline' },
  { key: 'dark_ink', label: '浓墨标题', fgHex: '#181C22', bgLuminance: 0.90, effect: 'none' },
]);

const cleanAudit = auditTextLayersContrast([
  { key: 'title', label: '主标题', fgHex: '#FAF4E4', bgLuminance: 0.08, effect: 'soft-shadow' },
]);

console.log(JSON.stringify({
  whiteOnBlack,
  whiteOnWhite,
  whiteOnMidLum,
  whiteOnBrightSky,
  inkOnMist,
  audit,
  cleanAudit,
}));
"""
    res = _run_node_json(script)

    assert res["whiteOnBlack"] == 21.0
    assert res["whiteOnWhite"] == 1.0
    assert 2.5 < res["whiteOnMidLum"] < 2.65
    assert 1.1 < res["whiteOnBrightSky"] < 1.25
    assert res["inkOnMist"] > 14.0

    audit = res["audit"]
    assert audit["hasLowContrast"] is True
    low_keys = [layer["key"] for layer in audit["lowLayers"]]
    assert low_keys == ["title", "price_clash"]
    assert "主标题" in audit["summary"] and "撞色价格" in audit["summary"]

    assert res["cleanAudit"]["hasLowContrast"] is False
    assert res["cleanAudit"]["lowLayers"] == []


def test_bounded_undo_redo_history_stack_coalescing_dedup_and_cloning() -> None:
    script = """
import { createComposerHistoryStack } from './static/composer-enhancements.mjs';

const history = createComposerHistoryStack(5);
const live = { title: { text: '初始标题' }, zoom: 1.0 };

// Before-mutation style + deep clone verification
history.record(live, { now: 1000 });
live.title.text = '修改一';
// Duplicate record of previous state should not happen, test consecutive duplicate:
const dupRecorded = history.record({ title: { text: '初始标题' }, zoom: 1.0 }, { now: 1010 });

// Rapid slider drag coalescing within 260ms (50 ticks -> 1 entry updated in-place!)
for (let i = 1; i <= 50; i += 1) {
  history.record(
    { title: { text: '修改一' }, zoom: Number((1 + i * 0.02).toFixed(2)) },
    { coalesceKey: 'bgZoom', now: 2000 + i * 40 },
  );
}
const sizeAfterCoalescedDrag = history.size();

// Drag after > 260ms pause creates a distinct entry
history.record(
  { title: { text: '修改一' }, zoom: 2.5 },
  { coalesceKey: 'bgZoom', now: 2000 + 50 * 40 + 400 },
);
const sizeAfterPausedDrag = history.size();

// Undo & Redo cycle
const currentLive = { title: { text: '终态' }, zoom: 2.8 };
const u1 = history.undo(currentLive);
const u2 = history.undo(u1);
const u3 = history.undo(u2);
const canUndoAtBottom = history.canUndo();
const canRedoAtBottom = history.canRedo();

// Mutating returned undo snapshot must not mutate internal redo/undo state
u3.title.text = '外部污染';
const r1 = history.redo({ title: { text: '初始标题' }, zoom: 1.0 });
const r2 = history.redo(r1);
const r3 = history.redo(r2);

// Bounded maxDepth = 5 eviction check
for (let k = 0; k < 12; k += 1) {
  history.record({ step: k }, { now: 9000 + k * 500 });
}
const boundedSize = history.size();
history.clear();

console.log(JSON.stringify({
  dupRecorded,
  sizeAfterCoalescedDrag,
  sizeAfterPausedDrag,
  u1,
  u2,
  canUndoAtBottom,
  canRedoAtBottom,
  r1,
  r2,
  r3,
  boundedSize,
  sizeAfterClear: history.size(),
  canRedoAfterClear: history.canRedo(),
}));
"""
    res = _run_node_json(script)

    assert res["dupRecorded"] is False
    assert res["sizeAfterCoalescedDrag"] == 2
    assert res["sizeAfterPausedDrag"] == 3
    assert res["u1"]["zoom"] == 2.5
    assert res["u2"]["zoom"] == 2.0
    assert res["canUndoAtBottom"] is False
    assert res["canRedoAtBottom"] is True
    assert res["r1"]["zoom"] == 2.0
    assert res["r2"]["zoom"] == 2.5
    assert res["r3"]["title"]["text"] == "终态"
    assert res["boundedSize"] == 5
    assert res["sizeAfterClear"] == 0
    assert res["canRedoAfterClear"] is False


def test_cross_format_cover_promo_conversion_and_multi_spec_presets() -> None:
    script = """
import {
  MULTI_SPEC_PRESETS,
  convertCoverToPromoState,
  convertPromoToCoverState,
} from './static/composer-enhancements.mjs';
import { createDefaultCoverState } from './static/cover-composer.mjs';
import { createDefaultPromoState } from './static/promo-composer.mjs';

const fakeImg = { width: 1600, height: 1200, id: 'live-img-ref' };
const cover = createDefaultCoverState('editorial');
cover.bgPrompt = '多洛米蒂秋日金松与雪峰晨雾';
cover.adjustments.maskMode = 'dual-vertical';
cover.adjustments.maskTone = 'forest';
cover.title = {
  ...cover.title,
  text: '多洛米蒂秘境8日',
  fontSize: 58, // below Promo min 72 -> should clamp to 72
  fontFamily: 'xiaowei',
  color: '#FAF4E4',
  charColors: [null, null, null, null, '#F0B94B', '#F0B94B', null, null],
  charScales: [1, 1, 1, 1, 1.25, 1.25, 1, 1],
  charDecos: [null, null, null, null, 'marker-gold', 'marker-gold', null, null],
  effect: 'outline',
  letterSpacing: 'wide',
};
cover.subtitles = {
  ...cover.subtitles,
  color: '#F5DFB0',
  followTitleColor: false,
  rows: [
    { text: '休斯山草甸 + 富内斯山谷', fontSize: 52 },
    { text: '全程甄选山景木屋', fontSize: 38 },
  ],
};
cover.collage = {
  layoutKey: 'hero-bottom-2',
  gapPx: 10,
  slots: [{ image: fakeImg, zoom: 1.25, panX: -0.2, panY: 0.1, label: '主景' }],
};
cover.badge = { key: 'cinnabar-seal', position: 'top-right', customText: '秋色私享' };
cover.sticker = { enabled: true, size: 156, qrFrame: true, caption: '扫码咨询定制师', image: fakeImg };

const promo = convertCoverToPromoState(cover, createDefaultPromoState());
const sameImgRefInPromo = promo.collage.slots[0].image === fakeImg && promo.sticker.image === fakeImg;

// Showcase dualPill fallback when rows empty + text-cushion preservation
const showcaseCover = createDefaultCoverState('showcase');
showcaseCover.adjustments.maskMode = 'text-cushion';
showcaseCover.title.fontSize = 168; // above Promo max 150 -> clamp to 150
const promoFromShowcase = convertCoverToPromoState(showcaseCover, createDefaultPromoState());

// Convert back Promo -> Cover
const roundTripCover = convertPromoToCoverState(promo, createDefaultCoverState('editorial'));
const sameImgRefInCover = roundTripCover.collage.slots[0].image === fakeImg;

console.log(JSON.stringify({
  specKeys: Object.keys(MULTI_SPEC_PRESETS),
  specs: MULTI_SPEC_PRESETS,
  promo: { ...promo, collage: { ...promo.collage, slots: [] }, sticker: { ...promo.sticker, image: null } },
  sameImgRefInPromo,
  promoFromShowcaseMask: promoFromShowcase.adjustments.maskMode,
  promoFromShowcaseTitleSize: promoFromShowcase.title.fontSize,
  promoFromShowcaseSub: promoFromShowcase.subtitle.text,
  roundTripCover: {
    bgPrompt: roundTripCover.bgPrompt,
    maskMode: roundTripCover.adjustments.maskMode,
    title: roundTripCover.title,
    subtitles: roundTripCover.subtitles,
    badge: roundTripCover.badge,
  },
  sameImgRefInCover,
}));
"""
    res = _run_node_json(script)

    assert res["specKeys"] == ["cover-3x4", "promo-16x9", "square-1x1", "story-9x16"]
    specs = res["specs"]
    assert (specs["cover-3x4"]["width"], specs["cover-3x4"]["height"]) == (1200, 1600)
    assert (specs["promo-16x9"]["width"], specs["promo-16x9"]["height"]) == (1280, 720)
    assert (specs["square-1x1"]["width"], specs["square-1x1"]["height"]) == (1080, 1080)
    assert (specs["story-9x16"]["width"], specs["story-9x16"]["height"]) == (1080, 1920)
    assert specs["story-9x16"]["platformSafeZone"]["rightActionRail"]["width"] > 0
    assert specs["story-9x16"]["platformSafeZone"]["bottomCaptionBar"]["height"] > 0

    promo = res["promo"]
    assert promo["bgPrompt"] == "多洛米蒂秋日金松与雪峰晨雾"
    assert promo["adjustments"]["maskMode"] == "left"
    assert promo["adjustments"]["maskTone"] == "forest"
    assert promo["title"]["fontSize"] == 72
    assert promo["title"]["fontFamily"] == "xiaowei"
    assert promo["title"]["effect"] == "outline"
    assert promo["title"]["letterSpacing"] == "wide"
    assert promo["title"]["charColors"][4:6] == ["#F0B94B", "#F0B94B"]
    assert promo["title"]["charScales"][4:6] == [1.25, 1.25]
    assert promo["title"]["charDecos"][4:6] == ["marker-gold", "marker-gold"]
    assert promo["subtitle"]["text"] == "休斯山草甸 + 富内斯山谷 · 全程甄选山景木屋"
    assert promo["subtitle"]["color"] == "#F5DFB0"
    assert promo["subtitle"]["followTitleColor"] is False
    assert res["sameImgRefInPromo"] is True

    assert res["promoFromShowcaseMask"] == "text-cushion"
    assert res["promoFromShowcaseTitleSize"] == 150
    assert "0鸡肋" in res["promoFromShowcaseSub"]

    rt = res["roundTripCover"]
    assert rt["bgPrompt"] == "多洛米蒂秋日金松与雪峰晨雾"
    assert rt["maskMode"] == "dual-vertical"
    assert rt["title"]["fontFamily"] == "xiaowei"
    assert rt["title"]["charScales"][4:6] == [1.25, 1.25]
    assert rt["title"]["charDecos"][4:6] == ["marker-gold", "marker-gold"]
    assert rt["subtitles"]["color"] == "#F5DFB0"
    assert rt["subtitles"]["followTitleColor"] is False
    assert [r["text"] for r in rt["subtitles"]["rows"]] == ["休斯山草甸 + 富内斯山谷", "全程甄选山景木屋"]
    assert rt["badge"]["customText"] == "秋色私享"
    assert res["sameImgRefInCover"] is True


def test_multi_photo_collage_grid_geometry_hit_test_and_rendering() -> None:
    script = """
import {
  COLLAGE_LAYOUTS,
  computeCollageSlotRects,
  hitTestCollageSlot,
  renderCollageBackground,
} from './static/composer-enhancements.mjs';

const singleRects = computeCollageSlotRects(1200, 1600, 'single', 8);
const bottom2Rects = computeCollageSlotRects(1200, 1600, 'hero-bottom-2', 8);
const right2Rects = computeCollageSlotRects(1280, 720, 'hero-right-2', 8);
const splitPortrait = computeCollageSlotRects(1200, 1600, 'split-2', 8);
const splitLandscape = computeCollageSlotRects(1280, 720, 'split-2', 8);

const hits = {
  topHero: hitTestCollageSlot(1200, 1600, 'hero-bottom-2', 600, 400, 8),
  botLeft: hitTestCollageSlot(1200, 1600, 'hero-bottom-2', 200, 1400, 8),
  botRight: hitTestCollageSlot(1200, 1600, 'hero-bottom-2', 950, 1400, 8),
  seamGap: hitTestCollageSlot(1200, 1600, 'hero-bottom-2', 600, bottom2Rects[0].height + 4, 8),
  outside: hitTestCollageSlot(1200, 1600, 'hero-bottom-2', -10, 200, 8),
};

const ops = [];
const mockCtx = {
  fillStyle: '',
  strokeStyle: '',
  filter: 'none',
  font: '',
  textAlign: 'left',
  textBaseline: 'alphabetic',
  lineWidth: 1,
  save() {},
  restore() {},
  beginPath() {},
  closePath() {},
  moveTo() {},
  lineTo() {},
  arcTo() {},
  stroke() {},
  rect(x, y, w, h) { ops.push({ op: 'clipRect', x, y, w, h }); },
  clip() { ops.push({ op: 'clip' }); },
  createLinearGradient() {
    return { addColorStop() {} };
  },
  fillRect(x, y, w, h) {
    ops.push({ op: 'fillRect', x, y, w, h, fillStyle: String(this.fillStyle) });
  },
  drawImage(_img, dx, dy, dw, dh) {
    ops.push({ op: 'drawImage', dx, dy, dw, dh, filter: this.filter });
  },
  fillText(text, x, y) {
    ops.push({ op: 'fillText', text, x, y });
  },
};

const renderRes = renderCollageBackground(mockCtx, {
  width: 1200,
  height: 1600,
  layoutKey: 'hero-bottom-2',
  gapPx: 8,
  gapColor: 'rgba(255,255,255,0.88)',
  toneFilter: 'brightness(0.92)',
  slots: [
    { image: { width: 1600, height: 1000 }, zoom: 1.2, panX: 0.5, panY: 0 },
  ],
});

console.log(JSON.stringify({
  layoutKeys: Object.keys(COLLAGE_LAYOUTS),
  singleCount: singleRects.length,
  bottom2Rects,
  right2Rects,
  splitPortrait,
  splitLandscape,
  hits,
  renderedSlots: renderRes.renderedSlots,
  drawImages: ops.filter((o) => o.op === 'drawImage'),
  texts: ops.filter((o) => o.op === 'fillText').map((o) => o.text),
  gapBars: ops.filter((o) => o.op === 'fillRect' && o.fillStyle === 'rgba(255,255,255,0.88)'),
}));
"""
    res = _run_node_json(script)

    assert res["layoutKeys"] == ["single", "hero-bottom-2", "hero-right-2", "split-2"]
    assert res["singleCount"] == 1
    assert len(res["bottom2Rects"]) == 3
    assert len(res["right2Rects"]) == 3
    # Portrait split-2 -> top / bottom
    assert res["splitPortrait"][0]["width"] == 1200 and res["splitPortrait"][1]["y"] > 790
    # Landscape split-2 -> left / right
    assert res["splitLandscape"][0]["height"] == 720 and res["splitLandscape"][1]["x"] > 630

    assert res["hits"] == {
        "topHero": 0,
        "botLeft": 1,
        "botRight": 2,
        "seamGap": -1,
        "outside": -1,
    }

    assert len(res["drawImages"]) == 1
    assert res["drawImages"][0]["filter"] == "brightness(0.92)"
    assert "实拍图 ② 酒店/专车" in res["texts"]
    assert len(res["gapBars"]) == 2


def test_marketing_corner_badges_cinnabar_seal_and_custom_qr_sticker() -> None:
    script = """
import {
  MARKETING_BADGES,
  computeCustomStickerRect,
  computeMarketingBadgeRect,
  renderCustomSticker,
  renderMarketingBadge,
} from './static/composer-enhancements.mjs';

const safeBox = { x0: 48, y0: 48, x1: 1152, y1: 1552, width: 1104, height: 1504 };

const noneRect = computeMarketingBadgeRect(1200, 1600, safeBox, { key: 'none' });
const topRightRect = computeMarketingBadgeRect(1200, 1600, safeBox, {
  key: 'private-group',
  position: 'top-right',
});
const customBadgeRect = computeMarketingBadgeRect(1200, 1600, safeBox, {
  key: 'early-bird',
  position: 'custom',
  x: 5000,
  y: -100,
  customText: '暑期早鸟 · 立减2000',
});
const sealRect = computeMarketingBadgeRect(1200, 1600, safeBox, {
  key: 'cinnabar-seal',
  position: 'top-left',
});

const ops = [];
const mockCtx = {
  fillStyle: '',
  strokeStyle: '',
  shadowColor: 'transparent',
  shadowBlur: 0,
  shadowOffsetX: 0,
  shadowOffsetY: 0,
  font: '',
  lineWidth: 1,
  textAlign: 'left',
  textBaseline: 'alphabetic',
  save() {},
  restore() {},
  beginPath() {},
  closePath() {},
  moveTo() {},
  lineTo() {},
  arcTo() {},
  fill() { ops.push({ op: 'fill', fillStyle: String(this.fillStyle) }); },
  stroke() { ops.push({ op: 'stroke', strokeStyle: String(this.strokeStyle) }); },
  fillText(text, x, y) { ops.push({ op: 'fillText', text, x, y }); },
  drawImage(_img, x, y, w, h) { ops.push({ op: 'drawImage', x, y, w, h }); },
};

renderMarketingBadge(mockCtx, 1200, 1600, safeBox, { key: 'cinnabar-seal', position: 'top-left' });
renderMarketingBadge(mockCtx, 1200, 1600, safeBox, {
  key: 'visa-free',
  position: 'bottom-right',
  customText: '免签直飞 · 拎包即走',
});

const qrClampSmall = computeCustomStickerRect(1200, 1600, safeBox, {
  enabled: true,
  size: 20, // clamp -> 72
  qrFrame: true,
  caption: '扫码咨询定制师',
  x: 9999,
  y: 9999,
});
const qrClampLarge = computeCustomStickerRect(1200, 1600, safeBox, {
  enabled: true,
  size: 600, // clamp -> 280
  qrFrame: false,
  caption: '',
  x: -50,
  y: -50,
});

const renderedQr = renderCustomSticker(
  mockCtx,
  1200,
  1600,
  safeBox,
  { enabled: true, size: 140, qrFrame: true, caption: '扫码咨询定制师', x: 960, y: 1320 },
  { width: 300, height: 300 },
);

console.log(JSON.stringify({
  badgeKeys: Object.keys(MARKETING_BADGES),
  cinnabarBg: MARKETING_BADGES['cinnabar-seal'].bgColor,
  noneRect,
  topRightRect,
  customBadgeRect,
  sealRect,
  qrClampSmall,
  qrClampLarge,
  renderedQr,
  fills: ops.filter((o) => o.op === 'fill').map((o) => o.fillStyle),
  texts: ops.filter((o) => o.op === 'fillText').map((o) => o.text),
  drawnStickers: ops.filter((o) => o.op === 'drawImage'),
}));
"""
    res = _run_node_json(script)

    assert res["badgeKeys"] == [
        "none",
        "private-group",
        "all-inclusive",
        "early-bird",
        "visa-free",
        "cinnabar-seal",
        "custom",
    ]
    assert res["cinnabarBg"] == "#A62B2B"
    assert res["noneRect"] is None
    assert res["topRightRect"]["x"] + res["topRightRect"]["width"] == 1152
    assert res["topRightRect"]["y"] == 48

    assert res["customBadgeRect"]["text"] == "暑期早鸟 · 立减2000"
    assert res["customBadgeRect"]["x"] + res["customBadgeRect"]["width"] <= 1152
    assert res["customBadgeRect"]["y"] == 48

    assert res["sealRect"]["width"] == res["sealRect"]["height"]
    assert res["sealRect"]["x"] == 48 and res["sealRect"]["y"] == 48
    assert "#A62B2B" in res["fills"]
    for ch in ("秘", "境", "私", "享"):
        assert ch in res["texts"]
    assert "免签直飞 · 拎包即走" in res["texts"]

    assert res["qrClampSmall"]["size"] == 72
    assert res["qrClampSmall"]["x"] + res["qrClampSmall"]["width"] <= 1152
    assert res["qrClampSmall"]["y"] + res["qrClampSmall"]["height"] <= 1552

    assert res["qrClampLarge"]["size"] == 280
    assert res["qrClampLarge"]["qrFrame"] is False
    assert res["qrClampLarge"]["x"] == 48 and res["qrClampLarge"]["y"] == 48

    assert res["renderedQr"] is not None
    assert "扫码咨询定制师" in res["texts"]
    assert len(res["drawnStickers"]) == 1


def test_smart_paste_never_inherits_previous_or_demo_fields() -> None:
    script = """
import { parseTravelCopyToFields } from './static/composer-enhancements.mjs';
import { createDefaultCoverState, applySmartCopyToCoverState } from './static/cover-composer.mjs';
import { createDefaultPromoState, applySmartCopyToPromoState } from './static/promo-composer.mjs';

const pick = (c) => ({
  id: c.productId.text,
  title: c.title.text,
  pill: { on: c.dualPill.enabled, l: c.dualPill.leftText, r: c.dualPill.rightText },
  subs: c.subtitles.rows.map((r) => r.text),
  price: {
    on: c.price.enabled, amt: c.price.amount, top: c.price.suffixTop, bot: c.price.suffixBottom,
    tTag: c.price.topTag, bTag: c.price.bottomTag,
  },
  hlStyle: c.highlights.style,
  hl: c.highlights.items,
});

// 1) Full paste A, then sparse paste B (no ID / pill / price / tags / highlights)
const ITALY = '【初见意大利10日】ID:232945 4人私家团不含机票31800元起/人 1v1定制｜0鸡肋经典全含'
  + ' 比萨斜塔+托斯卡纳庄园+五渔村+罗马深度';
const c = createDefaultCoverState('editorial');
const a = applySmartCopyToCoverState(c, parseTravelCopyToFields(ITALY));
const afterA = pick(c);
// switch to divider so highlight items are visible before paste B
c.highlights.style = 'divider';
c.highlights.items = ['比萨斜塔', '托斯卡纳庄园', '五渔村'];
const b = applySmartCopyToCoverState(c, parseTravelCopyToFields('【京都红叶5日】古寺巡礼 岚山小火车'));
const afterB = pick(c);

// 2) Paste A, then tiered price C -> amount blank, tags only as stated in C
const c2 = createDefaultCoverState('editorial');
applySmartCopyToCoverState(c2, parseTravelCopyToFields(ITALY));
const r2 = applySmartCopyToCoverState(c2, parseTravelCopyToFields('【瑞士10日】ID:556600 成人31,800元，儿童¥26,800'));
const afterC = pick(c2);

// 3) Fresh showcase template (demo pill / demo tags / demo price) + minimal copy -> no demo leakage
const c3 = createDefaultCoverState('showcase');
const demoBefore = pick(c3);
const r3 = applySmartCopyToCoverState(c3, parseTravelCopyToFields('【北欧极光8日】ID:778811 29800元/人'));
const afterDemo = pick(c3);

// 4) Consultant-disabled price block stays disabled when copy has no price
const c4 = createDefaultCoverState('editorial');
c4.price.enabled = false;
applySmartCopyToCoverState(c4, parseTravelCopyToFields('【京都红叶5日】古寺巡礼'));

// 5) Promo: previous subtitle not inherited when new copy has none
const p = createDefaultPromoState();
applySmartCopyToPromoState(p, parseTravelCopyToFields('【初见意大利10日】1v1定制｜0鸡肋经典全含 比萨斜塔+五渔村'));
const promoA = { t: p.title.text, s: p.subtitle.text };
const pr = applySmartCopyToPromoState(p, { title: '京都红叶5日', subtitles: [], highlights: [], dualPill: {} });
const promoB = { t: p.title.text, s: p.subtitle.text };

console.log(JSON.stringify({
  afterA, aCleared: a.cleared, afterB, bCleared: b.cleared,
  afterC, cCleared: r2.cleared, cReview: r2.needsReview,
  demoBefore, afterDemo, demoCleared: r3.cleared,
  c4PriceOn: c4.price.enabled, c4Amt: c4.price.amount,
  promoA, promoB, promoCleared: pr.cleared,
}));
"""
    res = _run_node_json(script)

    a = res["afterA"]
    assert a["id"] == "232945" and a["title"] == "初见意大利10日"
    assert a["pill"] == {"on": True, "l": "1v1定制", "r": "0鸡肋经典全含"}
    assert a["price"] == {
        "on": True, "amt": "31800", "top": "起", "bot": "人", "tTag": "不含机票", "bTag": "4人出行",
    }

    b = res["afterB"]
    assert b["title"] == "京都红叶5日"
    assert b["id"] == ""
    assert b["pill"] == {"on": False, "l": "", "r": ""}
    assert b["price"]["amt"] == "" and b["price"]["top"] == "" and b["price"]["bot"] == ""
    assert b["price"]["tTag"] == "" and b["price"]["bTag"] == ""
    assert b["hlStyle"] == "divider" and b["hl"] == []
    assert all("意大利" not in s and "鸡肋" not in s for s in b["subs"])
    for label in ("产品 ID", "卖点胶囊", "价格", "价格旁标签（如 不含机票 / 4人出行）", "底部亮点"):
        assert label in res["bCleared"], label

    c = res["afterC"]
    assert res["cReview"] is True
    assert c["id"] == "556600"
    assert c["price"]["on"] is True and c["price"]["amt"] == ""
    assert c["price"]["tTag"] == "" and c["price"]["bTag"] == ""
    assert c["pill"]["on"] is False
    assert "价格" not in res["cCleared"]  # review path explains itself; not reported as "cleared"

    demo_before, demo = res["demoBefore"], res["afterDemo"]
    assert demo_before["pill"]["on"] is True and demo_before["price"]["tTag"] == "不含机票"
    assert demo["price"] == {"on": True, "amt": "29800", "top": "", "bot": "人", "tTag": "", "bTag": ""}
    assert demo["pill"] == {"on": False, "l": "", "r": ""}
    assert all("意大利" not in s for s in demo["subs"])
    assert demo["id"] == "778811" and demo["title"] == "北欧极光8日"
    assert demo["hlStyle"] == "cards"  # brand endorsement cards are kept on purpose

    assert res["c4PriceOn"] is False and res["c4Amt"] == ""

    assert res["promoA"]["t"] == "初见意大利10日" and "0鸡肋经典全含" in res["promoA"]["s"]
    assert res["promoB"] == {"t": "京都红叶5日", "s": ""}
    assert res["promoCleared"] == ["副标题"]


def test_divider_highlights_badge_never_renders_orphaned() -> None:
    script = """
import { createDefaultCoverState, measureCoverLayers } from './static/cover-composer.mjs';
const ctx = new Proxy({}, {
  get(target, key) {
    if (key === 'measureText') return (t) => ({ width: Array.from(String(t || '')).length * 30 });
    if (key in target) return target[key];
    return () => {};
  },
  set(target, key, value) { target[key] = value; return true; },
});
const s = createDefaultCoverState('editorial');
s.highlights.style = 'divider';
s.highlights.badgeEnabled = true;
s.highlights.badgeText = '特别体验';
s.highlights.items = ['', '  '];
const empty = measureCoverLayers(ctx, s).highlights;
s.highlights.items = ['古寺巡礼', '岚山小火车'];
const filled = measureCoverLayers(ctx, s).highlights;
console.log(JSON.stringify({ empty, filledOk: Boolean(filled && filled.width > 0) }));
"""
    res = _run_node_json(script)
    assert res["empty"] is None
    assert res["filledOk"] is True


def test_marketing_badge_custom_preset_and_adjustable_font_size() -> None:
    script = """
import {
  BADGE_FONT_SIZE,
  MARKETING_BADGES,
  clampBadgeFontSize,
  computeMarketingBadgeRect,
  convertCoverToPromoState,
  convertPromoToCoverState,
  renderMarketingBadge,
} from './static/composer-enhancements.mjs';
import { createDefaultCoverState } from './static/cover-composer.mjs';
import { createDefaultPromoState } from './static/promo-composer.mjs';

const coverSafe = { x0: 48, y0: 48, x1: 1152, y1: 1552, width: 1104, height: 1504 };
const promoSafe = { x0: 48, y0: 40, x1: 1232, y1: 680, width: 1184, height: 640 };

const clampChecks = {
  low: clampBadgeFontSize(10),
  mid: clampBadgeFontSize(34),
  high: clampBadgeFontSize(99),
  nullVal: clampBadgeFontSize(null),
  undefVal: clampBadgeFontSize(undefined),
  emptyStr: clampBadgeFontSize(''),
};

const customDefault = computeMarketingBadgeRect(1200, 1600, coverSafe, {
  key: 'custom',
  position: 'top-right',
});
const customOverride = computeMarketingBadgeRect(1200, 1600, coverSafe, {
  key: 'custom',
  position: 'top-right',
  customText: '周年庆典 · 专属高定',
});

const smallRect = computeMarketingBadgeRect(1200, 1600, coverSafe, {
  key: 'custom',
  position: 'top-right',
  fontSize: 18,
});
const largeRect = computeMarketingBadgeRect(1200, 1600, coverSafe, {
  key: 'custom',
  position: 'top-right',
  fontSize: 42,
});

const recordedFonts = [];
const mockCtx = {
  fillStyle: '',
  strokeStyle: '',
  shadowColor: 'transparent',
  shadowBlur: 0,
  shadowOffsetX: 0,
  shadowOffsetY: 0,
  font: '',
  lineWidth: 1,
  textAlign: 'left',
  textBaseline: 'alphabetic',
  save() {},
  restore() {},
  beginPath() {},
  closePath() {},
  moveTo() {},
  lineTo() {},
  arcTo() {},
  fill() {},
  stroke() {},
  fillText() { recordedFonts.push(this.font); },
};

renderMarketingBadge(mockCtx, 1200, 1600, coverSafe, {
  key: 'custom',
  position: 'top-right',
  fontSize: 18,
});
renderMarketingBadge(mockCtx, 1200, 1600, coverSafe, {
  key: 'custom',
  position: 'top-right',
  fontSize: 42,
});

// 16-char custom text at max fontSize on 1280x720 safeBox must auto-fit cleanly
const autoFitText = '尊享企业周年庆典专属定制线路甄选';
const autoFitRect = computeMarketingBadgeRect(1280, 720, promoSafe, {
  key: 'custom',
  position: 'top-right',
  customText: autoFitText,
  fontSize: 56,
});

const sealSmall = computeMarketingBadgeRect(1200, 1600, coverSafe, {
  key: 'cinnabar-seal',
  position: 'top-left',
  fontSize: 20,
});
const sealLarge = computeMarketingBadgeRect(1200, 1600, coverSafe, {
  key: 'cinnabar-seal',
  position: 'top-left',
  fontSize: 44,
});

const cover = createDefaultCoverState('editorial');
cover.badge = {
  key: 'custom',
  position: 'top-right',
  customText: '周年庆典 · 专属高定',
  fontSize: 36,
};
const promo = convertCoverToPromoState(cover, createDefaultPromoState());
const backToCover = convertPromoToCoverState(promo, createDefaultCoverState('editorial'));

console.log(JSON.stringify({
  bounds: BADGE_FONT_SIZE,
  customPresetText: MARKETING_BADGES.custom.text,
  clampChecks,
  customDefault,
  customOverride,
  smallRect,
  largeRect,
  recordedFonts,
  autoFitRect,
  autoFitSafeW: promoSafe.width,
  sealSmall,
  sealLarge,
  promoBadge: promo.badge,
  roundTripBadge: backToCover.badge,
}));
"""
    res = _run_node_json(script)

    assert res["bounds"] == {"min": 18, "max": 56, "default": 26}
    assert res["customPresetText"] == "6人游高定 · 专属定制"
    assert res["clampChecks"] == {
        "low": 18,
        "mid": 34,
        "high": 56,
        "nullVal": 26,
        "undefVal": 26,
        "emptyStr": 26,
    }

    assert res["customDefault"]["text"] == "6人游高定 · 专属定制"
    assert res["customOverride"]["text"] == "周年庆典 · 专属高定"

    small, large = res["smallRect"], res["largeRect"]
    assert small["fontSize"] == 18
    assert large["fontSize"] == 42
    assert large["width"] > small["width"]
    assert large["height"] > small["height"]
    assert small["x"] >= 48 and small["x"] + small["width"] <= 1152
    assert large["x"] >= 48 and large["x"] + large["width"] <= 1152
    assert res["recordedFonts"][0].startswith("600 18px ")
    assert res["recordedFonts"][1].startswith("600 42px ")

    auto_fit = res["autoFitRect"]
    assert auto_fit["width"] <= res["autoFitSafeW"]
    assert auto_fit["x"] >= 48 and auto_fit["x"] + auto_fit["width"] <= 1232
    assert auto_fit["fontSize"] <= 56

    seal_s, seal_l = res["sealSmall"], res["sealLarge"]
    assert seal_s["width"] == seal_s["height"]
    assert seal_l["width"] == seal_l["height"]
    assert seal_l["width"] > seal_s["width"]
    assert seal_l["fontSize"] > seal_s["fontSize"]
    assert seal_s["fontSize"] == 20
    assert seal_l["fontSize"] == 44

    assert res["promoBadge"]["key"] == "custom"
    assert res["promoBadge"]["fontSize"] == 36
    assert res["roundTripBadge"]["key"] == "custom"
    assert res["roundTripBadge"]["fontSize"] == 36
