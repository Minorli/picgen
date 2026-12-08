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
