from __future__ import annotations

import base64
import io
import json
import os
import subprocess
from pathlib import Path

from PIL import Image

from picgen.cover import (
    COVER_CANVAS_HEIGHT,
    COVER_CANVAS_SIZE,
    COVER_CANVAS_WIDTH,
    COVER_MAX_JPEG_BYTES,
    build_cover_background_prompt,
    encode_cover_jpeg,
    normalize_cover_background_png,
    normalize_cover_composition_hint,
    normalize_cover_product_id,
)

ROOT_DIR = Path(__file__).resolve().parents[1]


def _make_png_bytes(width: int, height: int, color: tuple[int, int, int] = (24, 62, 48)) -> bytes:
    img = Image.new("RGB", (width, height), color)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_cover_product_id_and_prompt_helpers() -> None:
    assert normalize_cover_product_id("") == ""
    assert normalize_cover_product_id("   ") == ""
    assert normalize_cover_product_id("232945") == "ID: 232945"
    assert normalize_cover_product_id("ID:232945") == "ID: 232945"
    assert normalize_cover_product_id("id： 88019 ") == "ID: 88019"

    assert normalize_cover_composition_hint(None) == "editorial-sandwich"
    assert normalize_cover_composition_hint("top-open") == "top-open"
    assert normalize_cover_composition_hint("center-hero") == "center-hero"
    assert normalize_cover_composition_hint("unknown") == "editorial-sandwich"

    prompt = build_cover_background_prompt("西双版纳原始热带雨林溪谷", composition_hint="editorial-sandwich")
    assert "1200x1600" in prompt
    assert "西双版纳原始热带雨林溪谷" in prompt
    assert "严禁出现任何中文" in prompt


def test_cover_background_normalization_and_jpeg_encoder() -> None:
    # 1. Non-3:4 source image resampled cleanly to exact 1200x1600 PNG
    raw_png = _make_png_bytes(1024, 1536, (30, 70, 52))
    norm_bytes, mime, norm_meta = normalize_cover_background_png(raw_png)
    assert mime == "image/png"
    assert norm_meta["actual_size"] == COVER_CANVAS_SIZE
    with Image.open(io.BytesIO(norm_bytes)) as norm_im:
        assert norm_im.size == (COVER_CANVAS_WIDTH, COVER_CANVAS_HEIGHT)

    # 2. Clean 1200x1600 image encodes at high quality with 4:4:4 chroma (subsampling=0)
    jpg_bytes, jpg_meta = encode_cover_jpeg(norm_bytes)
    assert len(jpg_bytes) <= COVER_MAX_JPEG_BYTES
    assert jpg_meta["under_800kb"] is True
    assert jpg_meta["jpeg_subsampling"] == 0
    with Image.open(io.BytesIO(jpg_bytes)) as out_im:
        assert out_im.format == "JPEG"
        assert out_im.size == (COVER_CANVAS_WIDTH, COVER_CANVAS_HEIGHT)

    # 3. High-entropy white noise 1200x1600 still respects max_bytes cap cleanly
    noise = Image.frombytes(
        "RGB",
        (COVER_CANVAS_WIDTH, COVER_CANVAS_HEIGHT),
        os.urandom(COVER_CANVAS_WIDTH * COVER_CANVAS_HEIGHT * 3),
    )
    nbuf = io.BytesIO()
    noise.save(nbuf, format="PNG")
    noisy_jpg, noisy_meta = encode_cover_jpeg(nbuf.getvalue())
    assert len(noisy_jpg) <= COVER_MAX_JPEG_BYTES
    assert noisy_meta["under_800kb"] is True


def test_cover_generate_background_and_save_endpoints(make_client, settings_factory) -> None:
    settings = settings_factory(auth_enabled=True, self_registration_enabled=True, default_api_key="sk-test-cover")
    client, fake, resolved_settings = make_client(settings=settings)

    reg = client.post("/api/auth/register", json={"username": "cover_designer", "password": "Password123!"})
    assert reg.status_code == 200

    upstream_b64 = base64.b64encode(_make_png_bytes(1152, 1536, (22, 66, 48))).decode("ascii")
    fake.run_json.return_value = {"data": [{"b64_json": upstream_b64}]}

    bg_resp = client.post(
        "/api/cover/generate-background",
        json={"prompt": "西双版纳原始雨林苔藓巨木", "composition_hint": "editorial-sandwich"},
    )
    assert bg_resp.status_code == 200, bg_resp.text
    bg_data = bg_resp.json()
    assert bg_data["mode"] == "cover"
    assert bg_data["cover_stage"] == "background"
    assert bg_data["size"] == "1200x1600"
    assert bg_data["saved_image_width"] == 1200
    assert bg_data["saved_image_height"] == 1600

    sent_payload = fake.run_json.await_args.args[2]
    assert sent_payload["size"] == "1152x1536"
    assert "严禁出现任何中文" in sent_payload["prompt"]

    # Save composed 1200x1600 cover (both editorial & showcase styles)
    composed_png = _make_png_bytes(1200, 1600, (18, 52, 38))
    data_url = "data:image/png;base64," + base64.b64encode(composed_png).decode("ascii")

    save_resp = client.post(
        "/api/cover/save",
        json={
            "image_data_url": data_url,
            "product_id": "232945",
            "title": "傣族风情 边境探秘",
            "subtitle_summary": "西双版纳 + 普洱 5 日 · 深入雨林秘境，读懂版纳的另一面",
            "highlights_summary": "曼掌村傣文化体验 | 植物园百花探秘 | 基诺山雨林徒步 | 夜观虫谷",
            "template_style": "editorial",
            "source_generated_image_id": bg_data["generated_image_id"],
        },
    )
    assert save_resp.status_code == 200, save_resp.text
    saved = save_resp.json()
    assert saved["mode"] == "cover"
    assert saved["cover_stage"] == "final_composed"
    assert saved["cover_product_id"] == "ID: 232945"
    assert saved["saved_image_width"] == 1200
    assert saved["saved_image_height"] == 1600
    assert saved["saved_image_mime"] == "image/jpeg"
    assert (resolved_settings.data_dir / saved["saved_image_path"]).is_file()


def test_cover_composer_mjs_geometry_and_presets_via_node() -> None:
    script = """
import * as m from './static/cover-composer.mjs';

const editorial = m.createDefaultCoverState('editorial');
const showcase = m.createDefaultCoverState('showcase');

const id1 = m.formatCoverProductId('232945');
const id2 = m.formatCoverProductId('ID： 90881');
const idBlank = m.formatCoverProductId('   ');

const clamped = m.clampCoverBoxToSafeArea(-50, 2000, 400, 100);
const snapped = m.computeCoverSnapPosition(396, 500, 400, 100);
const bgContain = m.computeCoverBgDrawRect(1600, 900, 0.75, 0, 0);
const zoomed = m.computeCoverFocalZoomTransform({
  imgWidth: 1200,
  imgHeight: 1600,
  currentZoom: 1,
  currentPanX: 0,
  currentPanY: 0,
  nextZoom: 1.5,
  focalX: 300,
  focalY: 400,
});

console.log(JSON.stringify({
  specW: m.COVER_SPEC.width,
  specH: m.COVER_SPEC.height,
  editorialSubCount: editorial.subtitles.rows.length,
  editorialHighlightStyle: editorial.highlights.style,
  showcaseDualPill: showcase.dualPill.enabled,
  showcasePrice: showcase.price.enabled,
  showcaseHighlightStyle: showcase.highlights.style,
  id1,
  id2,
  idBlank,
  clamped,
  snappedX: snapped.x,
  hasSnapGuide: snapped.guides.length > 0,
  needsBackdrop: bgContain.needsBackdrop,
  zoomedVal: zoomed.zoom,
}));
"""
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT_DIR,
        check=True,
        capture_output=True,
        text=True,
    )
    res = json.loads(proc.stdout.strip())
    assert res["specW"] == 1200
    assert res["specH"] == 1600
    assert res["editorialSubCount"] == 2
    assert res["editorialHighlightStyle"] == "divider"
    assert res["showcaseDualPill"] is True
    assert res["showcasePrice"] is True
    assert res["showcaseHighlightStyle"] == "cards"
    assert res["id1"] == "ID: 232945"
    assert res["id2"] == "ID: 90881"
    assert res["idBlank"] == ""
    assert res["clamped"] == {"x": 48, "y": 1452}
    assert res["snappedX"] == 400  # (1200 - 400) / 2 = 400
    assert res["hasSnapGuide"] is True
    assert res["needsBackdrop"] is True
    assert res["zoomedVal"] == 1.5


def _run_node_module_json(script: str) -> dict:
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT_DIR,
        check=True,
        capture_output=True,
        text=True,
    )
    return json.loads(proc.stdout.strip())


def test_cover_font_families_and_showcase_preset_subtitle_cleanup() -> None:
    script = """
import * as m from './static/cover-composer.mjs';

const fontKeys = ['sans', 'serif', 'xiaowei', 'huangyou', 'shufa'];
const normalizedKeys = fontKeys.map((k) => m.normalizeCoverFontKey(k));
const fallbackKey = m.normalizeCoverFontKey('unknown-font');

// 1) Direct createDefaultCoverState('showcase') must not leak '西双版纳'
const directShowcase = m.createDefaultCoverState('showcase');

// 2) Switching editorial -> showcase -> editorial cleans untouched default rows both ways
const switched = m.createDefaultCoverState('editorial');
m.applyCoverTemplatePreset(switched, 'showcase');
const afterToShowcase = JSON.parse(JSON.stringify(switched.subtitles));
m.applyCoverTemplatePreset(switched, 'editorial');
const afterBackToEditorial = JSON.parse(JSON.stringify(switched.subtitles));

// 3) Custom user-edited subtitle rows are 100% preserved across preset switches
const custom = m.createDefaultCoverState('editorial');
custom.subtitles.rows = [{ text: '多洛米蒂秋色徒步 8 日', fontSize: 48 }];
m.applyCoverTemplatePreset(custom, 'showcase');
const customInShowcase = JSON.parse(JSON.stringify(custom.subtitles.rows));
m.applyCoverTemplatePreset(custom, 'editorial');
const customBackInEditorial = JSON.parse(JSON.stringify(custom.subtitles.rows));

console.log(JSON.stringify({
  families: m.COVER_FONT_FAMILIES,
  normalizedKeys,
  fallbackKey,
  directShowcaseSubs: directShowcase.subtitles,
  afterToShowcase,
  afterBackToEditorial,
  customInShowcase,
  customBackInEditorial,
}));
"""
    res = _run_node_module_json(script)
    families = res["families"]
    for key in ("sans", "serif", "xiaowei", "huangyou", "shufa"):
        assert families.get(key)
    assert "PicGen ZCOOL XiaoWei" in families["xiaowei"]
    assert "PicGen ZCOOL HuangYou" in families["huangyou"]
    assert "PicGen Ma Shan Zheng" in families["shufa"]
    assert res["normalizedKeys"] == ["sans", "serif", "xiaowei", "huangyou", "shufa"]
    assert res["fallbackKey"] == "serif"

    assert res["directShowcaseSubs"]["y"] == 436
    assert res["directShowcaseSubs"]["rows"] == [{"text": "罗马 · 佛罗伦萨 · 比萨 · 威尼斯", "fontSize": 40}]
    assert all("西双版纳" not in r["text"] for r in res["directShowcaseSubs"]["rows"])

    assert res["afterToShowcase"]["y"] == 436
    assert res["afterToShowcase"]["rows"] == [{"text": "罗马 · 佛罗伦萨 · 比萨 · 威尼斯", "fontSize": 40}]

    assert res["afterBackToEditorial"]["y"] == 454
    assert len(res["afterBackToEditorial"]["rows"]) == 2
    assert res["afterBackToEditorial"]["rows"][0]["text"] == "西双版纳 + 普洱 5 日"

    assert res["customInShowcase"] == [{"text": "多洛米蒂秋色徒步 8 日", "fontSize": 48}]
    assert res["customBackInEditorial"] == [{"text": "多洛米蒂秋色徒步 8 日", "fontSize": 48}]


def test_cover_independent_highlights_color_eyebrow_contrast_and_dual_pill_themes() -> None:
    script = """
import * as m from './static/cover-composer.mjs';

function makeMockCtx(lumByte = 32) {
  const ops = [];
  return {
    ops,
    fillStyle: '',
    strokeStyle: '',
    shadowColor: 'transparent',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    globalAlpha: 1,
    font: '700 40px sans-serif',
    lineWidth: 1,
    lineJoin: 'round',
    miterLimit: 2,
    textAlign: 'left',
    textBaseline: 'top',
    filter: 'none',
    save() {},
    restore() {},
    clearRect() {},
    fillRect(x, y, w, h) { ops.push({ op: 'fillRect', fillStyle: String(this.fillStyle), x, y, w, h }); },
    strokeRect() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arcTo() {},
    arc() {},
    rect() {},
    roundRect() {},
    clip() {},
    setLineDash() {},
    translate() {},
    scale() {},
    fill() { ops.push({ op: 'fill', fillStyle: String(this.fillStyle) }); },
    stroke() { ops.push({ op: 'stroke', strokeStyle: String(this.strokeStyle) }); },
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    measureText(str) {
      const mFont = /(\\d+(?:\\.\\d+)?)px/.exec(String(this.font || ''));
      const px = mFont ? Number(mFont[1]) : 32;
      let units = 0;
      for (const ch of Array.from(String(str || ''))) {
        units += ch.charCodeAt(0) > 255 ? 1.0 : 0.56;
      }
      return { width: units * px };
    },
    fillText(text, x, y) {
      const style = String(this.fillStyle);
      ops.push({ op: 'fillText', text: String(text), fillStyle: style, font: String(this.font), x, y });
    },
    strokeText() {},
    drawImage() {},
    getImageData(_x, _y, w, h) {
      const buf = new Uint8ClampedArray(Math.max(4, w * h * 4));
      for (let i = 0; i < buf.length; i += 4) {
        buf[i] = lumByte;
        buf[i + 1] = lumByte;
        buf[i + 2] = lumByte;
        buf[i + 3] = 255;
      }
      return { data: buf };
    },
  };
}

// Split-photo scenario: upper bright sky dark title (#181C22) + lower dark forest light highlights (#FAF4E4)
const splitState = m.createDefaultCoverState('editorial');
const defaultFollowFlag = splitState.highlights.followTitleColor;
splitState.title.color = '#181C22';
splitState.highlights.followTitleColor = false;
splitState.highlights.color = '#FAF4E4';
splitState.eyebrow = { enabled: true, text: 'Italy' };

const brightSkyCtx = makeMockCtx(235);
const boxesBright = m.renderCoverCanvas(brightSkyCtx, splitState, {}, { includeGuides: false });

const darkSkyCtx = makeMockCtx(28);
const boxesDark = m.renderCoverCanvas(darkSkyCtx, splitState, {}, { includeGuides: false });

// Verify highlights.color stays independent even across preset round-trip when followTitleColor === false
m.applyCoverTemplatePreset(splitState, 'showcase');
const colorInShowcase = splitState.highlights.color;
m.applyCoverTemplatePreset(splitState, 'editorial');
const colorBackInEditorial = splitState.highlights.color;

// Extended dualPill themes: coral, navy, custom
const pillThemes = {};
for (const [theme, customColor] of [['coral', ''], ['navy', ''], ['custom', '#8C2D2D']]) {
  const st = m.createDefaultCoverState('showcase');
  st.dualPill.theme = theme;
  if (customColor) st.dualPill.customColor = customColor;
  const ctx = makeMockCtx(40);
  m.renderCoverCanvas(ctx, st, {}, { includeGuides: false });
  pillThemes[theme] = ctx.ops.filter((o) => o.op === 'fill').map((o) => o.fillStyle);
}

const titleFillOnBright = brightSkyCtx.ops.find((o) => o.op === 'fillText' && o.text.includes('傣族风情'))?.fillStyle;
const highlightFillOnBright = brightSkyCtx.ops.find((o) => o.op === 'fillText' && o.text === '特别体验')?.fillStyle;
const highlightItemFillOnBright = brightSkyCtx.ops.find((o) => o.op === 'fillText' && o.text === '夜观虫谷')?.fillStyle;

console.log(JSON.stringify({
  defaultFollowFlag,
  titleFillOnBright,
  highlightFillOnBright,
  highlightItemFillOnBright,
  colorInShowcase,
  colorBackInEditorial,
  eyebrowBrightColor: boxesBright.eyebrow.color,
  eyebrowDarkColor: boxesDark.eyebrow.color,
  pillThemes,
}));
"""
    res = _run_node_module_json(script)
    assert res["defaultFollowFlag"] is True
    assert res["titleFillOnBright"] == "#181C22"
    assert res["highlightFillOnBright"] == "#FAF4E4"
    assert res["highlightItemFillOnBright"] == "#FAF4E4"
    assert res["colorInShowcase"] == "#FAF4E4"
    assert res["colorBackInEditorial"] == "#FAF4E4"
    assert res["eyebrowBrightColor"] == "rgba(24, 30, 38, 0.58)"
    assert res["eyebrowDarkColor"] == "rgba(255, 255, 255, 0.54)"
    assert "rgba(184, 62, 28, 0.92)" in res["pillThemes"]["coral"]
    assert "rgba(20, 48, 82, 0.92)" in res["pillThemes"]["navy"]
    assert "rgba(140, 45, 45, 0.92)" in res["pillThemes"]["custom"]


def test_cover_title_char_scales_and_char_decos_measurement_and_rendering() -> None:
    script = """
import * as m from './static/cover-composer.mjs';

function makeMockCtx() {
  const ops = [];
  return {
    ops,
    fillStyle: '',
    strokeStyle: '',
    shadowColor: 'transparent',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    globalAlpha: 1,
    font: '700 104px serif',
    lineWidth: 1,
    textAlign: 'left',
    textBaseline: 'top',
    save() {},
    restore() {},
    clearRect() {},
    fillRect(x, y, w, h) { ops.push({ op: 'fillRect', fillStyle: String(this.fillStyle), x, y, w, h }); },
    strokeRect() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arcTo() {},
    arc() {},
    rect() {},
    roundRect(x, y, w, h, r) { ops.push({ op: 'roundRect', x, y, w, h, r, fillStyle: String(this.fillStyle) }); },
    clip() {},
    setLineDash() {},
    translate() {},
    scale() {},
    fill() { ops.push({ op: 'fill', fillStyle: String(this.fillStyle) }); },
    stroke() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    measureText(str) {
      const mFont = /(\\d+(?:\\.\\d+)?)px/.exec(String(this.font || ''));
      const px = mFont ? Number(mFont[1]) : 40;
      let units = 0;
      for (const ch of Array.from(String(str || ''))) {
        units += ch.charCodeAt(0) > 255 ? 1.0 : 0.58;
      }
      return { width: units * px };
    },
    fillText(text, x, y) {
      const style = String(this.fillStyle);
      ops.push({ op: 'fillText', text: String(text), font: String(this.font), fillStyle: style, x, y });
    },
    strokeText() {},
    drawImage() {},
    getImageData() { return { data: new Uint8ClampedArray(16) }; },
  };
}

const baseState = m.createDefaultCoverState('editorial');
baseState.title.text = '初见意大利10日';
baseState.title.fontFamily = 'xiaowei';
baseState.title.fontSize = 96;

const baseCtx = makeMockCtx();
const baseBoxes = m.measureCoverLayers(baseCtx, baseState);

const richState = m.createDefaultCoverState('editorial');
richState.title.text = '初见意大利10日';
richState.title.fontFamily = 'xiaowei';
richState.title.fontSize = 96;
// Boost '10' to 1.42x with pill-orange, and '意大利' with marker-gold
richState.title.charScales = [1, 1, 1, 1, 1, 1.42, 1.42, 1];
richState.title.charDecos = [
  null, null, 'marker-gold', 'marker-gold', 'marker-gold', 'pill-orange', 'pill-orange', null,
];

const richCtx = makeMockCtx();
const renderedBoxes = m.renderCoverCanvas(richCtx, richState, {}, { includeGuides: false });

// Also verify very long boosted title still clamps width cleanly within safeBox.width (1104)
const longState = m.createDefaultCoverState('editorial');
longState.title.text = '初见意大利托斯卡纳五渔村深度漫游12日';
longState.title.fontSize = 128;
longState.title.charScales = Array.from(longState.title.text).map((_, i) => (i >= 16 ? 1.42 : 1));
const longBoxes = m.measureCoverLayers(makeMockCtx(), longState);

console.log(JSON.stringify({
  defaultCharScales: m.createDefaultCoverState().title.charScales,
  defaultCharDecos: m.createDefaultCoverState().title.charDecos,
  baseTitleBox: baseBoxes.title,
  richTitleBox: renderedBoxes.title,
  longTitleWidth: longBoxes.title.width,
  maxSafeWidth: m.COVER_SPEC.safeBox.width,
  decoRoundRects: richCtx.ops.filter((o) => o.op === 'roundRect'),
  titleTextOps: richCtx.ops.filter((o) => o.op === 'fillText' && o.font.includes('PicGen ZCOOL XiaoWei')),
}));
"""
    res = _run_node_module_json(script)
    assert res["defaultCharScales"] == []
    assert res["defaultCharDecos"] == []
    assert res["richTitleBox"]["width"] > res["baseTitleBox"]["width"]
    assert res["richTitleBox"]["lineHeight"] > res["baseTitleBox"]["lineHeight"]
    assert res["richTitleBox"]["maxScale"] == 1.42
    assert len(res["richTitleBox"]["lineCharScales"]) == 1
    assert len(res["richTitleBox"]["lineCharDecos"]) == 1
    assert res["longTitleWidth"] <= res["maxSafeWidth"]

    deco_fills = {r["fillStyle"] for r in res["decoRoundRects"]}
    assert "#F0B94B" in deco_fills  # marker-gold
    assert "#E64106" in deco_fills  # pill-orange
    assert any("136px" in op["font"] for op in res["titleTextOps"])  # round(96 * 1.42) == 136


def test_cover_collage_marketing_badge_non_overlap_and_sticker_hit_test() -> None:
    script = """
import * as m from './static/cover-composer.mjs';

function makeMockCtx() {
  const ops = [];
  return {
    ops,
    fillStyle: '',
    strokeStyle: '',
    shadowColor: 'transparent',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    globalAlpha: 1,
    font: '600 32px sans-serif',
    lineWidth: 1,
    textAlign: 'left',
    textBaseline: 'top',
    filter: 'none',
    save() {},
    restore() {},
    clearRect() {},
    fillRect(x, y, w, h) { ops.push({ op: 'fillRect', x, y, w, h, fillStyle: String(this.fillStyle) }); },
    strokeRect() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arcTo() {},
    arc() {},
    rect() {},
    roundRect() {},
    clip() {},
    setLineDash() {},
    translate() {},
    scale() {},
    fill() {},
    stroke() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    measureText(str) {
      const mFont = /(\\d+(?:\\.\\d+)?)px/.exec(String(this.font || ''));
      const px = mFont ? Number(mFont[1]) : 28;
      return { width: Array.from(String(str || '')).length * px * 0.72 };
    },
    fillText(text, x, y) { ops.push({ op: 'fillText', text: String(text), x, y }); },
    strokeText() {},
    drawImage(img, x, y, w, h) { ops.push({ op: 'drawImage', id: img?.id || '', x, y, w, h }); },
    getImageData() { return { data: new Uint8ClampedArray(16) }; },
  };
}

const state = m.createDefaultCoverState('editorial');
state.productId.text = '232945';
state.collage = {
  layoutKey: 'hero-bottom-2',
  gapPx: 10,
  gapColor: 'rgba(255,255,255,0.9)',
  slots: [],
};
state.badge = {
  key: 'early-bird',
  position: 'top-right',
  customText: '',
  scale: 1,
};
state.sticker = {
  enabled: true,
  position: 'bottom-right',
  size: 152,
  qrFrame: true,
  caption: '扫码咨询定制师',
};

const assets = {
  backgroundImage: { id: 'hero-scenic', width: 1200, height: 1600 },
  extraBgImages: [
    { id: 'luxury-hotel', width: 1200, height: 900 },
    { id: 'private-car', width: 1200, height: 900 },
  ],
  stickerImage: { id: 'wechat-qr', width: 320, height: 320 },
};

const ctx = makeMockCtx();
const boxes = m.renderCoverCanvas(ctx, state, assets, { includeGuides: false });

// Check top-left badge non-overlap with top-left Logo as well
const leftBadgeState = m.createDefaultCoverState('editorial');
leftBadgeState.badge = { key: 'cinnabar-seal', position: 'top-left', scale: 1 };
const leftBadgeBoxes = m.renderCoverCanvas(makeMockCtx(), leftBadgeState, assets, { includeGuides: false });

// Check top-right badge when productId is blank -> sits directly at safeBox.y0 (48)
const noIdState = m.createDefaultCoverState('editorial');
noIdState.productId.text = '';
noIdState.badge = { key: 'early-bird', position: 'top-right', scale: 1 };
const noIdBoxes = m.renderCoverCanvas(makeMockCtx(), noIdState, assets, { includeGuides: false });

const hitSticker = m.hitTestCoverLayer(
  boxes,
  boxes.sticker.x + boxes.sticker.width / 2,
  boxes.sticker.y + boxes.sticker.height / 2,
);
const hitBadge = m.hitTestCoverLayer(
  boxes,
  boxes.badge.x + boxes.badge.width / 2,
  boxes.badge.y + boxes.badge.height / 2,
);

console.log(JSON.stringify({
  collageSlots: boxes.collage.renderedSlots.map((s) => ({ index: s.index, type: s.type })),
  drawnImageIds: ctx.ops.filter((o) => o.op === 'drawImage').map((o) => o.id),
  productIdBox: boxes.productId,
  topRightBadgeBox: boxes.badge,
  logoBox: leftBadgeBoxes.logo,
  topLeftBadgeBox: leftBadgeBoxes.badge,
  noIdBadgeY: noIdBoxes.badge.y,
  stickerBox: boxes.sticker,
  hitSticker,
  hitBadge,
}));
"""
    res = _run_node_module_json(script)
    assert res["collageSlots"] == [
        {"index": 0, "type": "image"},
        {"index": 1, "type": "image"},
        {"index": 2, "type": "image"},
    ]
    assert res["drawnImageIds"] == ["hero-scenic", "luxury-hotel", "private-car", "wechat-qr"]

    # Badge at top-right sits at safeBox.y0 + 76 (124), strictly below ID: 232945 (y=58, h=26 -> bottom=84)
    id_box = res["productIdBox"]
    tr_badge = res["topRightBadgeBox"]
    assert id_box["text"] == "ID: 232945"
    assert tr_badge["y"] == 48 + 76
    assert tr_badge["y"] >= id_box["y"] + id_box["height"]

    # Badge at top-left sits at safeBox.y0 + 76 (124), strictly below Logo (y=48, h=64 -> bottom=112)
    logo_box = res["logoBox"]
    tl_badge = res["topLeftBadgeBox"]
    assert tl_badge["y"] == 48 + 76
    assert tl_badge["y"] >= logo_box["y"] + logo_box["height"]

    # Without ID: xxxxxx at top-right, top-right badge uses safeBox.y0 (48)
    assert res["noIdBadgeY"] == 48

    assert res["stickerBox"]["caption"] == "扫码咨询定制师"
    assert res["hitSticker"] == "sticker"
    assert res["hitBadge"] == "badge"


def test_cover_multi_spec_1x1_and_9x16_adaptation_and_export() -> None:
    script = """
import * as m from './static/cover-composer.mjs';
import { MULTI_SPEC_PRESETS } from './static/composer-enhancements.mjs';

function createMockCanvasFactory() {
  return (w, h) => {
    const ops = [];
    const ctx = {
      ops,
      fillStyle: '',
      strokeStyle: '',
      shadowColor: 'transparent',
      shadowBlur: 0,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      globalAlpha: 1,
      font: '600 32px sans-serif',
      lineWidth: 1,
      textAlign: 'left',
      textBaseline: 'top',
      filter: 'none',
      save() {},
      restore() {},
      clearRect() {},
      fillRect(x, y, rw, rh) { ops.push({ op: 'fillRect', x, y, w: rw, h: rh, fillStyle: String(this.fillStyle) }); },
      strokeRect(x, y, rw, rh) { ops.push({ op: 'strokeRect', x, y, w: rw, h: rh }); },
      beginPath() {},
      closePath() {},
      moveTo() {},
      lineTo() {},
      arcTo() {},
      arc() {},
      rect() {},
      roundRect() {},
      clip() {},
      setLineDash() {},
      translate() {},
      scale() {},
      fill() {},
      stroke() {},
      createLinearGradient() { return { addColorStop() {} }; },
      createRadialGradient() { return { addColorStop() {} }; },
      measureText(str) {
        const mFont = /(\\d+(?:\\.\\d+)?)px/.exec(String(this.font || ''));
        const px = mFont ? Number(mFont[1]) : 28;
        let units = 0;
        for (const ch of Array.from(String(str || ''))) {
          units += ch.charCodeAt(0) > 255 ? 1.0 : 0.56;
        }
        return { width: units * px };
      },
      fillText(text, x, y) { ops.push({ op: 'fillText', text: String(text), x, y }); },
      strokeText() {},
      drawImage() {},
      getImageData() { return { data: new Uint8ClampedArray(16) }; },
    };
    return {
      width: w,
      height: h,
      ctx,
      getContext() { return ctx; },
      toBlob(cb, mimeType) {
        cb(new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], { type: mimeType || 'image/jpeg' }));
      },
    };
  };
}

const showcase = m.createDefaultCoverState('showcase');
showcase.badge = { key: 'private-group', position: 'top-right', scale: 1 };
showcase.sticker = {
  enabled: true,
  position: 'bottom-right',
  size: 140,
  qrFrame: true,
  caption: '扫码咨询定制师',
};
const assets = {
  backgroundImage: { width: 1200, height: 1600 },
  stickerImage: { width: 240, height: 240 },
};

const createCanvas = createMockCanvasFactory();
const out3x4 = await m.exportCoverToMultiSpecJpeg(showcase, assets, 'cover-3x4', { createCanvas });
const out1x1 = await m.exportCoverToMultiSpecJpeg(showcase, assets, 'square-1x1', { createCanvas });
const out9x16 = await m.exportCoverToMultiSpecJpeg(showcase, assets, 'story-9x16', { createCanvas });

// Verify 9:16 platform safe zone preview guides draw when includeGuides=true & showPlatformSafeZone=true
const previewCanvas = createCanvas(1080, 1920);
m.renderCoverCanvas(previewCanvas.ctx, showcase, assets, {
  includeGuides: true,
  specKey: 'story-9x16',
  showPlatformSafeZone: true,
  platformSafeZone: MULTI_SPEC_PRESETS['story-9x16'].platformSafeZone,
});
const guideTexts = previewCanvas.ctx.ops.filter((o) => o.op === 'fillText').map((o) => o.text);

console.log(JSON.stringify({
  out3x4: { width: out3x4.width, height: out3x4.height, dataUrlPrefix: out3x4.dataUrl.slice(0, 23) },
  out1x1: {
    width: out1x1.width,
    height: out1x1.height,
    safeBox: MULTI_SPEC_PRESETS['square-1x1'].safeBox,
    boxes: out1x1.boxes,
  },
  out9x16: {
    width: out9x16.width,
    height: out9x16.height,
    safeBox: MULTI_SPEC_PRESETS['story-9x16'].safeBox,
    platformSafeZone: MULTI_SPEC_PRESETS['story-9x16'].platformSafeZone,
    boxes: out9x16.boxes,
  },
  hasRightRailGuide: guideTexts.some((t) => t.includes('点赞') || t.includes('交互栏')),
  hasBottomBarGuide: guideTexts.some((t) => t.includes('文案描述') || t.includes('遮挡区')),
}));
"""
    res = _run_node_module_json(script)
    assert (res["out3x4"]["width"], res["out3x4"]["height"]) == (1200, 1600)
    assert res["out3x4"]["dataUrlPrefix"] == "data:image/jpeg;base64,"

    # 1:1 Square (1080x1080) assertions: all layers fit inside safeBox (54..1026) in vertical order
    assert (res["out1x1"]["width"], res["out1x1"]["height"]) == (1080, 1080)
    sb1 = res["out1x1"]["safeBox"]
    b1 = res["out1x1"]["boxes"]
    for key in ("title", "dualPill", "subtitles", "price", "highlights", "badge", "sticker"):
        box = b1[key]
        assert box is not None, key
        assert box["x"] >= sb1["x0"]
        assert box["x"] + box["width"] <= sb1["x1"]
        assert box["y"] >= sb1["y0"]
        assert box["y"] + box["height"] <= sb1["y1"]
    assert b1["title"]["y"] + b1["title"]["height"] <= b1["dualPill"]["y"]
    assert b1["dualPill"]["y"] + b1["dualPill"]["height"] <= b1["subtitles"]["y"]
    assert b1["price"]["y"] + b1["price"]["height"] <= b1["highlights"]["y"]

    # 9:16 Story (1080x1920) assertions: all layers avoid rightActionRail (x <= 936) & bottomCaptionBar (y <= 1540)
    assert (res["out9x16"]["width"], res["out9x16"]["height"]) == (1080, 1920)
    sb9 = res["out9x16"]["safeBox"]
    pz9 = res["out9x16"]["platformSafeZone"]
    b9 = res["out9x16"]["boxes"]
    for key in ("title", "dualPill", "subtitles", "price", "highlights", "badge", "sticker"):
        box = b9[key]
        assert box is not None, key
        assert box["x"] >= sb9["x0"]
        assert box["x"] + box["width"] <= pz9["rightActionRail"]["x"]
        assert box["y"] >= pz9["topStatusBar"]["height"]
        assert box["y"] + box["height"] <= pz9["bottomCaptionBar"]["y"]

    assert res["hasRightRailGuide"] is True
    assert res["hasBottomBarGuide"] is True
