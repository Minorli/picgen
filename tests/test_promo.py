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
