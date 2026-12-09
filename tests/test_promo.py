from __future__ import annotations

import base64
import io
import json
import os
import subprocess
from pathlib import Path

from PIL import Image

from picgen.promo import (
    PROMO_CANVAS_HEIGHT,
    PROMO_CANVAS_SIZE,
    PROMO_CANVAS_WIDTH,
    PROMO_LICENSE_TEXT,
    PROMO_MAX_JPEG_BYTES,
    build_promo_background_prompt,
    encode_promo_jpeg_under_500kb,
    normalize_promo_background_png,
)

ROOT_DIR = Path(__file__).resolve().parents[1]


def _make_png_bytes(width: int, height: int, color: tuple[int, int, int] = (24, 68, 120)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (width, height), color).save(buf, format="PNG")
    return buf.getvalue()


def test_extracted_r_logo_assets_exist_and_have_transparent_alpha() -> None:
    logo_dir = ROOT_DIR / "static" / "logos" / "promo"
    variants = (
        "promo-logo-badge-white",
        "promo-logo-badge-dark",
        "promo-logo-plain-white",
        "promo-logo-plain-dark",
    )
    for stem in variants:
        svg_path = logo_dir / f"{stem}.svg"
        png_path = logo_dir / f"{stem}.png"
        assert svg_path.is_file(), f"Missing {svg_path}"
        assert png_path.is_file(), f"Missing {png_path}"
        svg_text = svg_path.read_text(encoding="utf-8")
        assert "<svg" in svg_text and "viewBox=" in svg_text

        with Image.open(png_path) as img:
            assert img.mode == "RGBA"
            assert img.width >= 2000
            assert img.height >= 450
            alpha_min, alpha_max = img.getchannel("A").getextrema()
            assert alpha_min == 0, f"{stem}.png must have transparent background"
            assert alpha_max == 255, f"{stem}.png must have opaque foreground glyphs"


def test_build_promo_background_prompt_enforces_text_free_and_negative_space() -> None:
    left_prompt = build_promo_background_prompt("挪威极光", composition_hint="left-copy")
    assert "挪威极光" in left_prompt
    assert "左文右景" in left_prompt
    assert "严禁出现任何中文、英文、数字" in left_prompt

    right_prompt = build_promo_background_prompt("冰岛黑沙滩", composition_hint="right-copy")
    assert "右文左景" in right_prompt

    center_prompt = build_promo_background_prompt("多洛米蒂秋色", composition_hint="center-open")
    assert "全景通透" in center_prompt

    fallback_prompt = build_promo_background_prompt("瑞士雪山", composition_hint="unknown")
    assert "左文右景" in fallback_prompt


def test_normalize_promo_background_png_fits_1280x720_cleanly() -> None:
    raw_16_9 = _make_png_bytes(1536, 864, (16, 48, 92))
    out_bytes, mime, meta = normalize_promo_background_png(raw_16_9)
    assert mime == "image/png"
    assert meta["actual_size"] == PROMO_CANVAS_SIZE
    assert meta["upstream_actual_size"] == "1536x864"
    assert meta["image_size_normalized"] is True
    with Image.open(io.BytesIO(out_bytes)) as img:
        assert img.size == (PROMO_CANVAS_WIDTH, PROMO_CANVAS_HEIGHT)

    raw_portrait = _make_png_bytes(1024, 1536, (40, 90, 140))
    out_portrait, _, meta_portrait = normalize_promo_background_png(raw_portrait)
    assert meta_portrait["actual_size"] == PROMO_CANVAS_SIZE
    with Image.open(io.BytesIO(out_portrait)) as img2:
        assert img2.size == (PROMO_CANVAS_WIDTH, PROMO_CANVAS_HEIGHT)


def test_encode_promo_jpeg_under_500kb_respects_size_and_byte_budget() -> None:
    # 1. Normal gradient image -> high quality 4:4:4 chroma and < 490 KB
    grad = Image.new("RGB", (1600, 900))
    pixels = [((x * 255) // 1600, (y * 255) // 900, 140) for y in range(900) for x in range(1600)]
    grad.putdata(pixels)
    buf = io.BytesIO()
    grad.save(buf, format="PNG")

    jpg_bytes, meta = encode_promo_jpeg_under_500kb(buf.getvalue())
    assert len(jpg_bytes) <= PROMO_MAX_JPEG_BYTES
    assert len(jpg_bytes) < 500_000
    assert meta["under_500kb"] is True
    assert meta["jpeg_subsampling"] == 0
    with Image.open(io.BytesIO(jpg_bytes)) as out_img:
        assert out_img.format == "JPEG"
        assert out_img.size == (PROMO_CANVAS_WIDTH, PROMO_CANVAS_HEIGHT)

    # 2. Pathological 100% white-noise image -> must still strictly respect < 490 KB
    noise = Image.frombytes(
        "RGB",
        (PROMO_CANVAS_WIDTH, PROMO_CANVAS_HEIGHT),
        os.urandom(PROMO_CANVAS_WIDTH * PROMO_CANVAS_HEIGHT * 3),
    )
    noise_buf = io.BytesIO()
    noise.save(noise_buf, format="PNG")
    noisy_jpg, noisy_meta = encode_promo_jpeg_under_500kb(noise_buf.getvalue())
    assert len(noisy_jpg) <= PROMO_MAX_JPEG_BYTES
    assert noisy_meta["under_500kb"] is True
    with Image.open(io.BytesIO(noisy_jpg)) as noisy_out:
        assert noisy_out.format == "JPEG"
        assert noisy_out.size == (PROMO_CANVAS_WIDTH, PROMO_CANVAS_HEIGHT)


def test_promo_generate_background_endpoint_normalizes_and_guards(make_client, settings_factory) -> None:
    settings = settings_factory(default_api_key="sk-test-promo-key")
    client, fake, resolved_settings = make_client(settings=settings)

    upstream_b64 = base64.b64encode(_make_png_bytes(1536, 864, (22, 84, 118))).decode("ascii")
    fake.run_json.return_value = {"data": [{"b64_json": upstream_b64}]}

    resp = client.post(
        "/api/promo/generate-background",
        json={"prompt": "挪威极光与雪山峡湾", "composition_hint": "left-copy"},
    )
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert data["mode"] == "promo"
    assert data["promo_stage"] == "background"
    assert data["size"] == "1280x720"
    assert data["saved_image_width"] == 1280
    assert data["saved_image_height"] == 720

    # Verify upstream call requested 16:9 1536x864 and text-free guard
    assert fake.run_json.await_count == 1
    sent_payload = fake.run_json.await_args.args[2]
    assert sent_payload["size"] == "1536x864"
    assert "挪威极光与雪山峡湾" in sent_payload["prompt"]
    assert "严禁出现任何中文" in sent_payload["prompt"]

    saved_rel = data["saved_image_path"]
    saved_file = resolved_settings.data_dir / saved_rel
    assert saved_file.is_file()
    with Image.open(saved_file) as disk_img:
        assert disk_img.size == (1280, 720)

    # Whitespace-only prompt rejected without calling upstream
    bad_blank = client.post("/api/promo/generate-background", json={"prompt": "   "})
    assert bad_blank.status_code in (400, 422)
    assert fake.run_json.await_count == 1


def test_promo_save_endpoint_persists_under_500kb_1280x720_jpeg_to_gallery(make_client, settings_factory) -> None:
    settings = settings_factory(auth_enabled=True)
    client, _, resolved_settings = make_client(settings=settings)

    reg = client.post(
        "/api/auth/register",
        json={"username": "promo_designer", "password": "Password123!"},
    )
    assert reg.status_code == 200

    png_bytes = _make_png_bytes(1600, 900, (18, 44, 76))
    data_url = "data:image/png;base64," + base64.b64encode(png_bytes).decode("ascii")

    save_resp = client.post(
        "/api/promo/save",
        json={
            "image_data_url": data_url,
            "title": "定制旅行这件事\n我们做了13年",
            "subtitle": "IATA认证 · Virtuoso全球奢华旅游联盟成员",
            "cta_text": "找 6 人游定制 →",
        },
    )
    assert save_resp.status_code == 200, save_resp.text
    payload = save_resp.json()
    assert payload["mode"] == "promo"
    assert payload["promo_stage"] == "final_composed"
    assert payload["saved_image_mime"] == "image/jpeg"
    assert payload["saved_image_width"] == 1280
    assert payload["saved_image_height"] == 720
    assert payload["saved_image_bytes"] <= PROMO_MAX_JPEG_BYTES
    assert payload["under_500kb"] is True

    disk_path = resolved_settings.data_dir / payload["saved_image_path"]
    assert disk_path.is_file()
    assert disk_path.stat().st_size <= PROMO_MAX_JPEG_BYTES
    with Image.open(disk_path) as saved_img:
        assert saved_img.format == "JPEG"
        assert saved_img.size == (1280, 720)

    gallery_resp = client.get("/api/gallery")
    assert gallery_resp.status_code == 200
    items = gallery_resp.json()["items"]
    assert any(item["saved_image_path"] == payload["saved_image_path"] for item in items)


def test_promo_composer_mjs_enforces_designer_constraints_via_node() -> None:
    script = """
import * as m from './static/promo-composer.mjs';
const out = {
  spec: m.PROMO_SPEC,
  tLow: m.clampTitleFontSize(24),
  tHigh: m.clampTitleFontSize(220),
  tMid: m.clampTitleFontSize(96),
  sLow: m.clampSubtitleFontSize(14),
  cLow: m.clampCtaFontSize(18),
  logoLeft: m.computeLogoPlacementRect('top-left', 'badge-white'),
  logoCenter: m.computeLogoPlacementRect('top-center', 'badge-white'),
  logoRight: m.computeLogoPlacementRect('top-right', 'badge-white'),
  clampNeg: m.clampBoxToSafeArea(-300, -100, 323, 60),
  clampOver: m.clampBoxToSafeArea(1500, 900, 323, 60),
};
console.log(JSON.stringify(out));
"""
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT_DIR,
        check=True,
        capture_output=True,
        text=True,
    )
    res = json.loads(proc.stdout.strip())
    assert res["spec"]["width"] == 1280
    assert res["spec"]["height"] == 720
    assert res["spec"]["safeMargin"] == {"left": 60, "right": 60, "top": 76, "bottom": 67}
    assert res["spec"]["safeBox"] == {"x0": 60, "y0": 76, "x1": 1220, "y1": 653, "width": 1160, "height": 577}
    assert res["spec"]["license"]["text"] == PROMO_LICENSE_TEXT
    assert res["spec"]["license"]["fontSize"] == 25
    assert res["spec"]["license"]["fontFamily"] == "sans"

    assert res["tLow"] == 72
    assert res["tHigh"] == 150
    assert res["tMid"] == 96
    assert res["sLow"] == 30
    assert res["cLow"] == 30

    assert res["logoLeft"]["x"] == 60 and res["logoLeft"]["y"] == 76
    assert abs((res["logoCenter"]["x"] + res["logoCenter"]["width"] / 2) - 640) <= 1
    assert res["logoRight"]["x"] + res["logoRight"]["width"] == 1220

    assert res["clampNeg"] == {"x": 60, "y": 76}
    assert res["clampOver"]["x"] + 323 == 1220
    assert res["clampOver"]["y"] + 60 == 653


def test_promo_composer_focal_zoom_and_pixel_pan_math_via_node() -> None:
    script = """
import * as m from './static/promo-composer.mjs';

// 1. 1:1 pixel-accurate panning at 1.5x zoom
const r0 = m.computeCoverImageDrawRect(1280, 720, 1.5, 0, 0);
const panned = m.computePixelPanTransform({
  imgWidth: 1280,
  imgHeight: 720,
  zoom: 1.5,
  initPanX: 0,
  initPanY: 0,
  deltaX: 84,
  deltaY: -45,
});
const r1 = m.computeCoverImageDrawRect(1280, 720, 1.5, panned.panX, panned.panY);

// 2. Cursor-anchored focal zoom: image point under (960, 240) stays pinned when zooming 1.2x -> 2.0x
const fPrev = m.computeCoverImageDrawRect(1280, 720, 1.2, 0.25, -0.2);
const fx = 960;
const fy = 240;
const uPrev = (fx - fPrev.dx) / fPrev.dw;
const vPrev = (fy - fPrev.dy) / fPrev.dh;
const fZoom = m.computeFocalZoomTransform({
  imgWidth: 1280,
  imgHeight: 720,
  currentZoom: 1.2,
  currentPanX: 0.25,
  currentPanY: -0.2,
  nextZoom: 2.0,
  focalX: fx,
  focalY: fy,
});
const fAfter = m.computeCoverImageDrawRect(1280, 720, fZoom.zoom, fZoom.panX, fZoom.panY);
const uAfter = (fx - fAfter.dx) / fAfter.dw;
const vAfter = (fy - fAfter.dy) / fAfter.dh;

// 3. Zoom-out (< 1.0x) enables blurred backdrop & allows panning within canvas
const zoomOutRect = m.computeCoverImageDrawRect(1200, 1600, 0.72, 0.5, 0);

console.log(JSON.stringify({
  dxDelta: r1.dx - r0.dx,
  dyDelta: r1.dy - r0.dy,
  needsBackdropCover: r1.needsBackdrop,
  uDiff: Math.abs(uAfter - uPrev),
  vDiff: Math.abs(vAfter - vPrev),
  zoomOutNeedsBackdrop: zoomOutRect.needsBackdrop,
  zoomOutZoom: zoomOutRect.zoom,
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
    assert abs(res["dxDelta"] - 84.0) < 0.05
    assert abs(res["dyDelta"] - (-45.0)) < 0.05
    assert res["needsBackdropCover"] is False
    assert res["uDiff"] < 1e-4
    assert res["vDiff"] < 1e-4
    assert res["zoomOutNeedsBackdrop"] is True
    assert res["zoomOutZoom"] == 0.72


def test_promo_composer_fonts_auto_license_rich_title_collage_badge_and_sticker_via_node() -> None:
    script = """
import * as m from './static/promo-composer.mjs';

function makeMockCtx(bgRgb = [14, 28, 46]) {
  const ops = [];
  const stack = [];
  const state = {
    font: '400 25px sans-serif',
    fillStyle: '#000000',
    strokeStyle: '#000000',
    globalAlpha: 1,
    shadowColor: 'transparent',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    filter: 'none',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    lineWidth: 1,
  };
  const parseFontPx = () => {
    const match = /(\\d+(?:\\.\\d+)?)px/.exec(String(state.font || ''));
    return match ? Number(match[1]) : 25;
  };
  return {
    ops,
    get font() { return state.font; },
    set font(v) { state.font = v; },
    get fillStyle() { return state.fillStyle; },
    set fillStyle(v) { state.fillStyle = v; },
    get strokeStyle() { return state.strokeStyle; },
    set strokeStyle(v) { state.strokeStyle = v; },
    get globalAlpha() { return state.globalAlpha; },
    set globalAlpha(v) { state.globalAlpha = v; },
    get shadowColor() { return state.shadowColor; },
    set shadowColor(v) { state.shadowColor = v; },
    get shadowBlur() { return state.shadowBlur; },
    set shadowBlur(v) { state.shadowBlur = v; },
    get shadowOffsetX() { return state.shadowOffsetX; },
    set shadowOffsetX(v) { state.shadowOffsetX = v; },
    get shadowOffsetY() { return state.shadowOffsetY; },
    set shadowOffsetY(v) { state.shadowOffsetY = v; },
    get filter() { return state.filter; },
    set filter(v) { state.filter = v; },
    get textAlign() { return state.textAlign; },
    set textAlign(v) { state.textAlign = v; },
    get textBaseline() { return state.textBaseline; },
    set textBaseline(v) { state.textBaseline = v; },
    get lineWidth() { return state.lineWidth; },
    set lineWidth(v) { state.lineWidth = v; },
    save() { stack.push({ ...state }); },
    restore() {
      const prev = stack.pop();
      if (prev) Object.assign(state, prev);
    },
    clearRect() {},
    fillRect(x, y, w, h) {
      ops.push({ op: 'fillRect', x, y, w, h, fillStyle: state.fillStyle });
    },
    strokeRect(x, y, w, h) {
      ops.push({ op: 'strokeRect', x, y, w, h, strokeStyle: state.strokeStyle });
    },
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    arcTo() {},
    quadraticCurveTo() {},
    roundRect(x, y, w, h, r) {
      ops.push({ op: 'roundRect', x, y, w, h, r, fillStyle: state.fillStyle });
    },
    rect() {},
    clip() {},
    fill() {
      ops.push({ op: 'fill', fillStyle: state.fillStyle, globalAlpha: state.globalAlpha });
    },
    stroke() {
      ops.push({ op: 'stroke', strokeStyle: state.strokeStyle });
    },
    setLineDash() {},
    translate() {},
    scale() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    measureText(str) {
      const sz = parseFontPx();
      let units = 0;
      for (const ch of Array.from(String(str || ''))) {
        units += ch.charCodeAt(0) > 255 ? 1.0 : 0.56;
      }
      return { width: units * sz };
    },
    fillText(text, x, y) {
      ops.push({
        op: 'fillText',
        text,
        x,
        y,
        font: state.font,
        fillStyle: state.fillStyle,
      });
    },
    strokeText(text, x, y) {
      ops.push({
        op: 'strokeText',
        text,
        x,
        y,
        font: state.font,
        strokeStyle: state.strokeStyle,
      });
    },
    drawImage(img, dx, dy, dw, dh) {
      ops.push({ op: 'drawImage', id: img?.id || null, dx, dy, dw, dh });
    },
    getImageData(sx, sy, sw, sh) {
      ops.push({ op: 'getImageData', sx, sy, sw, sh });
      const data = new Uint8ClampedArray(sw * sh * 4);
      for (let i = 0; i < data.length; i += 4) {
        data[i] = bgRgb[0];
        data[i + 1] = bgRgb[1];
        data[i + 2] = bgRgb[2];
        data[i + 3] = 255;
      }
      return { data };
    },
  };
}

// 1. 5 Commercial-Free Fonts & Default State
const def = m.createDefaultPromoState();
const fontKeys = Object.keys(m.PROMO_FONT_FAMILIES);
const normalizedFonts = {
  sans: m.normalizePromoFontKey('sans'),
  serif: m.normalizePromoFontKey('serif'),
  xiaowei: m.normalizePromoFontKey('xiaowei'),
  huangyou: m.normalizePromoFontKey('huangyou'),
  shufa: m.normalizePromoFontKey('shufa'),
  fallback: m.normalizePromoFontKey('unknown-font'),
  protoGuard: m.normalizePromoFontKey('__proto__'),
};

// 2. License Auto-Contrast: bright snow vs dark aurora + explicit overrides
const snowState = m.createDefaultPromoState();
snowState.adjustments.maskMode = 'none';
const snowCtx = makeMockCtx([245, 250, 255]); // lum ~ 0.98 > 0.60 -> dark license text
const snowBoxes = m.renderPromoCanvas(snowCtx, snowState, {}, { includeGuides: false });
const snowLicDraw = snowCtx.ops.find((o) => o.op === 'fillText' && o.text === m.PROMO_SPEC.license.text);
const snowLicSample = snowCtx.ops.filter((o) => o.op === 'getImageData').pop();

const auroraState = m.createDefaultPromoState();
auroraState.adjustments.maskMode = 'none';
delete auroraState.license.tone; // omitted tone must also default to auto
const auroraCtx = makeMockCtx([14, 28, 46]); // lum ~ 0.10 <= 0.60 -> light license text
const auroraBoxes = m.renderPromoCanvas(auroraCtx, auroraState, {}, { includeGuides: false });
const auroraLicDraw = auroraCtx.ops.find((o) => o.op === 'fillText' && o.text === m.PROMO_SPEC.license.text);

const forcedLightOnSnow = m.createDefaultPromoState();
forcedLightOnSnow.license.tone = 'light';
const forcedCtx = makeMockCtx([245, 250, 255]);
m.renderPromoCanvas(forcedCtx, forcedLightOnSnow, {}, { includeGuides: false });
const forcedLicDraw = forcedCtx.ops.find((o) => o.op === 'fillText' && o.text === m.PROMO_SPEC.license.text);

// 3. Title charScales (1.42x) + charDecos (pill & marker) measurement & rendering
const baseMeasureCtx = makeMockCtx();
const baseState = m.createDefaultPromoState();
baseState.title.fontFamily = 'shufa';
const baseBoxes = m.measurePromoLayers(baseMeasureCtx, baseState);

const richState = m.createDefaultPromoState();
richState.title.fontFamily = 'shufa';
// "定制旅行这件事\\n我们做了13年" -> line 0: 0..6, '\\n': 7, line 1: 8..14 ("13" at 12,13)
richState.title.charScales = [];
richState.title.charScales[12] = 1.42;
richState.title.charScales[13] = 1.42;
richState.title.charDecos = [];
richState.title.charDecos[0] = 'marker-gold';
richState.title.charDecos[1] = 'marker-gold';
richState.title.charDecos[12] = 'pill-orange';
richState.title.charDecos[13] = 'pill-orange';
richState.title.charDecos[14] = 'pill-orange';

const richCtx = makeMockCtx();
const richBoxes = m.renderPromoCanvas(richCtx, richState, {}, { includeGuides: false });
const boosted13Draw = richCtx.ops.find((o) => o.op === 'fillText' && o.text === '13');
const pillFillOp = richCtx.ops.find((o) => o.op === 'fill' && o.fillStyle === '#E64106');
const markerFillOp = richCtx.ops.find((o) => o.op === 'fill' && o.fillStyle === '#F0B94B');

// Also test pill on longest line increases measured width
const singleLineBase = m.createDefaultPromoState();
singleLineBase.title.text = '冰岛极光私家团';
const singleBaseBox = m.measurePromoLayers(makeMockCtx(), singleLineBase).title;
const singleLineBoost = m.createDefaultPromoState();
singleLineBoost.title.text = '冰岛极光私家团';
singleLineBoost.title.charScales = [1.42, 1.42, null, null, null, null, null];
singleLineBoost.title.charDecos = [null, null, null, null, 'pill-orange', 'pill-orange', 'pill-orange'];
const singleBoostBox = m.measurePromoLayers(makeMockCtx(), singleLineBoost).title;

// 4. Collage hero-right-2, Badge non-overlap with top Logo, and QR Sticker hit-testing
const fullState = m.createDefaultPromoState();
fullState.collage = {
  layoutKey: 'hero-right-2',
  gapPx: 8,
  gapColor: 'rgba(255,255,255,0.88)',
  slots: [{ label: '主图' }, { zoom: 1.1 }, { zoom: 1.2 }],
};
fullState.logo = { position: 'top-left', variant: 'badge-white' };
fullState.badge = { key: 'private-group', position: 'top-left', customText: '', scale: 1 };
fullState.sticker = {
  enabled: true,
  position: 'bottom-right',
  size: 128,
  qrFrame: true,
  caption: '扫码咨询定制师',
};
const fullCtx = makeMockCtx();
const fullBoxes = m.renderPromoCanvas(
  fullCtx,
  fullState,
  {
    backgroundImage: { id: 'hero-bg', width: 1280, height: 720 },
    extraBgImages: [
      { id: 'sub-bg-1', width: 800, height: 600 },
      { id: 'sub-bg-2', width: 800, height: 600 },
    ],
    stickerImage: { id: 'wechat-qr', width: 240, height: 240 },
  },
  { includeGuides: true },
);
const drawnImageIds = fullCtx.ops.filter((o) => o.op === 'drawImage').map((o) => o.id);

// Top-right logo + top-right badge non-overlap, plus opposite-corner non-offset check
const trState = m.createDefaultPromoState();
trState.logo = { position: 'top-right', variant: 'plain-white' };
trState.badge = { key: 'early-bird', position: 'top-right', customText: '', scale: 1 };
const trBoxes = m.renderPromoCanvas(makeMockCtx(), trState, {}, { includeGuides: false });

const oppState = m.createDefaultPromoState();
oppState.logo = { position: 'top-left', variant: 'badge-white' };
oppState.badge = { key: 'visa-free', position: 'top-right', customText: '', scale: 1 };
const oppBoxes = m.renderPromoCanvas(makeMockCtx(), oppState, {}, { includeGuides: false });

const hits = {
  sticker: m.hitTestPromoLayer(
    fullBoxes,
    fullBoxes.sticker.x + fullBoxes.sticker.width / 2,
    fullBoxes.sticker.y + fullBoxes.sticker.height / 2,
  ),
  badge: m.hitTestPromoLayer(
    fullBoxes,
    fullBoxes.badge.x + fullBoxes.badge.width / 2,
    fullBoxes.badge.y + fullBoxes.badge.height / 2,
  ),
  cta: m.hitTestPromoLayer(
    fullBoxes,
    fullBoxes.cta.x + fullBoxes.cta.width / 2,
    fullBoxes.cta.y + fullBoxes.cta.height / 2,
  ),
  title: m.hitTestPromoLayer(
    fullBoxes,
    fullBoxes.title.x + 20,
    fullBoxes.title.y + 20,
  ),
  miss: m.hitTestPromoLayer(fullBoxes, 10, 10),
};

console.log(JSON.stringify({
  fontKeys,
  fontStacks: m.PROMO_FONT_FAMILIES,
  normalizedFonts,
  defaultLicenseTone: def.license.tone,
  defaultTitleScales: def.title.charScales,
  defaultTitleDecos: def.title.charDecos,
  defaultCollage: def.collage,
  defaultBadge: def.badge,
  defaultSticker: def.sticker,
  snowResolvedTone: snowBoxes.license.resolvedTone,
  snowLicFill: snowLicDraw?.fillStyle,
  snowSampleRect: snowLicSample
    ? {
        sx: snowLicSample.sx,
        sy: snowLicSample.sy,
        sw: snowLicSample.sw,
        sh: snowLicSample.sh,
      }
    : null,
  snowLicenseBox: snowBoxes.license,
  auroraResolvedTone: auroraBoxes.license.resolvedTone,
  auroraLicFill: auroraLicDraw?.fillStyle,
  forcedLicFill: forcedLicDraw?.fillStyle,
  baseTitleH: baseBoxes.title.height,
  richTitleH: richBoxes.title.height,
  singleBaseW: singleBaseBox.width,
  singleBoostW: singleBoostBox.width,
  singleBaseH: singleBaseBox.height,
  singleBoostH: singleBoostBox.height,
  hasLineCharScales: Array.isArray(richBoxes.title.lineCharScales) && richBoxes.title.lineCharScales.length === 2,
  hasLineCharDecos: Array.isArray(richBoxes.title.lineCharDecos) && richBoxes.title.lineCharDecos.length === 2,
  boosted13Font: boosted13Draw?.font || '',
  hasPillFill: Boolean(pillFillOp),
  hasMarkerFill: Boolean(markerFillOp),
  drawnImageIds,
  tlLogoBox: fullBoxes.logo,
  tlBadgeBox: fullBoxes.badge,
  trLogoBox: trBoxes.logo,
  trBadgeBox: trBoxes.badge,
  oppBadgeBox: oppBoxes.badge,
  stickerBox: fullBoxes.sticker,
  hits,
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

    # 1. 5 Commercial-free font families
    assert res["fontKeys"] == ["sans", "serif", "xiaowei", "huangyou", "shufa"]
    assert '"PicGen ZCOOL XiaoWei"' in res["fontStacks"]["xiaowei"]
    assert '"PicGen ZCOOL HuangYou"' in res["fontStacks"]["huangyou"]
    assert '"PicGen Ma Shan Zheng"' in res["fontStacks"]["shufa"]
    assert res["normalizedFonts"] == {
        "sans": "sans",
        "serif": "serif",
        "xiaowei": "xiaowei",
        "huangyou": "huangyou",
        "shufa": "shufa",
        "fallback": "sans",
        "protoGuard": "sans",
    }

    # 2. Default state & Auto-contrast license on bright snow vs dark aurora
    assert res["defaultLicenseTone"] == "auto"
    assert res["defaultTitleScales"] == []
    assert res["defaultTitleDecos"] == []
    assert res["defaultCollage"]["layoutKey"] == "single"
    assert res["defaultBadge"]["key"] == "none"
    assert res["defaultSticker"] == {
        "enabled": False,
        "position": "bottom-right",
        "size": 128,
        "qrFrame": True,
        "caption": "扫码咨询定制师",
    }
    assert res["snowResolvedTone"] == "dark"
    assert res["snowLicFill"] == "rgba(24, 30, 40, 0.74)"
    assert res["snowSampleRect"] == {
        "sx": res["snowLicenseBox"]["x"],
        "sy": res["snowLicenseBox"]["y"] - 18,
        "sw": res["snowLicenseBox"]["width"],
        "sh": 32,
    }
    assert res["auroraResolvedTone"] == "light"
    assert res["auroraLicFill"] == "rgba(255, 255, 255, 0.68)"
    assert res["forcedLicFill"] == "rgba(255, 255, 255, 0.68)"

    # 3. Title per-character size boost (charScales) + highlight bar/pill (charDecos)
    assert res["richTitleH"] > res["baseTitleH"]
    assert res["singleBoostW"] > res["singleBaseW"]
    assert res["singleBoostH"] > res["singleBaseH"]
    assert res["hasLineCharScales"] is True
    assert res["hasLineCharDecos"] is True
    assert "119px" in res["boosted13Font"]
    assert '"PicGen Ma Shan Zheng"' in res["boosted13Font"]
    assert res["hasPillFill"] is True
    assert res["hasMarkerFill"] is True

    # 4. Collage hero-right-2, Marketing badge non-overlap with top logo, and QR sticker hit-testing
    assert res["drawnImageIds"] == ["hero-bg", "sub-bg-1", "sub-bg-2", "wechat-qr"]
    assert res["tlBadgeBox"]["y"] == 76 + res["tlLogoBox"]["height"] + 14
    assert res["tlBadgeBox"]["y"] >= res["tlLogoBox"]["y"] + res["tlLogoBox"]["height"] + 14
    assert res["trBadgeBox"]["y"] == 76 + res["trLogoBox"]["height"] + 14
    assert res["trBadgeBox"]["x"] + res["trBadgeBox"]["width"] == 1220
    assert res["oppBadgeBox"]["y"] == 76
    assert res["stickerBox"]["x"] + res["stickerBox"]["width"] == 1220
    assert res["stickerBox"]["y"] + res["stickerBox"]["height"] == 653
    assert res["hits"] == {
        "sticker": "sticker",
        "badge": "badge",
        "cta": "cta",
        "title": "title",
        "miss": None,
    }
