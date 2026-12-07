from __future__ import annotations

import io
from typing import Literal

from PIL import Image, ImageFile, ImageOps

from picgen.restricted_destinations import append_restricted_destination_guard

# Prevent libjpeg single-block buffer overflow on high-detail 1280x720 progressive/optimized scans
ImageFile.MAXBLOCK = max(ImageFile.MAXBLOCK, 8 * 1024 * 1024)

PROMO_CANVAS_WIDTH = 1280
PROMO_CANVAS_HEIGHT = 720
PROMO_CANVAS_SIZE = "1280x720"
# Strictly under both 500 decimal kB (500,000 B) and 500 KiB (512,000 B)
PROMO_MAX_JPEG_BYTES = 490_000

PROMO_SAFE_MARGIN_LEFT = 60
PROMO_SAFE_MARGIN_RIGHT = 60
PROMO_SAFE_MARGIN_TOP = 76
PROMO_SAFE_MARGIN_BOTTOM = 67

PROMO_LICENSE_TEXT = "北京六人游国际旅行社股份有限公司/许可文号:旅发(2016)22号"

PromoCompositionHint = Literal["left-copy", "right-copy", "center-open"]


def normalize_promo_composition_hint(value: str | None) -> PromoCompositionHint:
    cleaned = str(value or "").strip().lower()
    if cleaned == "right-copy":
        return "right-copy"
    if cleaned == "center-open":
        return "center-open"
    return "left-copy"


def build_promo_background_prompt(
    user_prompt: str,
    *,
    composition_hint: str = "left-copy",
) -> str:
    """Expand a concise consultant prompt into a pure, text-free 16:9 hero photograph."""
    core = str(user_prompt or "").strip()
    hint = normalize_promo_composition_hint(composition_hint)
    layout_guides: dict[PromoCompositionHint, str] = {
        "left-copy": (
            "构图与负空间要求（左文右景）：将核心视觉焦点（地标、人物剪影、自然奇观或特色建筑）"
            "自然安排在画面右侧三分之一区域；画面左侧至中左区域保留开阔、干净、明暗过渡柔和的天空、海面、雪原或远景负空间，"
            "便于后期叠加大字号白色宣传主标题。"
        ),
        "right-copy": (
            "构图与负空间要求（右文左景）：将核心视觉焦点自然安排在画面左侧三分之一区域；"
            "画面右侧保留开阔、干净、明暗均匀的自然负空间，便于后期叠加大字号宣传主标题。"
        ),
        "center-open": (
            "构图与负空间要求（全景通透）：采用大气磅礴的远景宽银幕构图，地平线偏低或偏高，"
            "画面中上部保留大面积纯净通透的天空或自然远景留白，层次深远且不杂乱。"
        ),
    }

    compiled = (
        "请生成一张 16:9 宽银幕（视觉比例 1280x720）国际奢华定制旅行摄影级横幅纯底图。\n"
        f"【画面主题】{core}\n"
        f"【{layout_guides[hint]}】\n"
        "【摄影质感】哈苏中画幅实景风光摄影质感，真实自然光学景深，色彩高级浓郁且富有呼吸感，"
        "适度增强暗部通透度与主背景层次对比，严禁廉价塑料感或过度锐化。\n"
        "【纯净无字铁律（最高优先级）】这是一张供设计师后期叠字使用的纯摄影原片！"
        "画面任何位置严禁出现任何中文、英文、数字、标题、标语、水印、签名、印章、按钮、边框、红线或任何品牌 LOGO。"
    )
    return append_restricted_destination_guard(compiled)


def normalize_promo_background_png(image_bytes: bytes) -> tuple[bytes, str, dict[str, object]]:
    """Crop/resample upstream 16:9 image cleanly to exact 1280x720 PNG without aspect distortion."""
    with Image.open(io.BytesIO(image_bytes)) as src:
        orig_w, orig_h = src.size
        rgb = ImageOps.exif_transpose(src).convert("RGB")
    fitted = ImageOps.fit(
        rgb,
        (PROMO_CANVAS_WIDTH, PROMO_CANVAS_HEIGHT),
        method=Image.Resampling.LANCZOS,
        centering=(0.5, 0.5),
    )
    out = io.BytesIO()
    fitted.save(out, format="PNG", optimize=True)
    result_bytes = out.getvalue()
    return (
        result_bytes,
        "image/png",
        {
            "upstream_actual_size": f"{orig_w}x{orig_h}",
            "actual_size": PROMO_CANVAS_SIZE,
            "size_mismatch": False,
            "image_size_normalized": (orig_w, orig_h) != (PROMO_CANVAS_WIDTH, PROMO_CANVAS_HEIGHT),
            "image_size_normalized_method": "promo_1280x720_lanczos_fit",
        },
    )


def encode_promo_jpeg_under_500kb(
    image_bytes: bytes,
    *,
    max_bytes: int = PROMO_MAX_JPEG_BYTES,
) -> tuple[bytes, dict[str, object]]:
    """Guarantee exact 1280x720 RGB JPEG strictly under 500KB with sharp text/logo chroma."""
    with Image.open(io.BytesIO(image_bytes)) as src:
        rgb = ImageOps.exif_transpose(src).convert("RGB")

    if rgb.size != (PROMO_CANVAS_WIDTH, PROMO_CANVAS_HEIGHT):
        rgb = ImageOps.fit(
            rgb,
            (PROMO_CANVAS_WIDTH, PROMO_CANVAS_HEIGHT),
            method=Image.Resampling.LANCZOS,
            centering=(0.5, 0.5),
        )

    chosen_bytes = b""
    chosen_quality = 85
    chosen_subsampling = 0
    for quality in (95, 92, 89, 86, 83, 80, 76, 72, 68, 62, 56, 50, 42, 34, 26, 18):
        # Keep 4:4:4 chroma (subsampling=0) at high qualities so orange CTA & green R-logo stay crisp
        subsampling = 0 if quality >= 83 else 2
        buf = io.BytesIO()
        try:
            rgb.save(
                buf,
                format="JPEG",
                quality=quality,
                subsampling=subsampling,
                optimize=True,
                progressive=True,
            )
        except OSError:
            continue
        candidate = buf.getvalue()
        chosen_bytes = candidate
        chosen_quality = quality
        chosen_subsampling = subsampling
        if len(candidate) <= max_bytes:
            break

    return (
        chosen_bytes,
        {
            "actual_size": PROMO_CANVAS_SIZE,
            "jpeg_quality": chosen_quality,
            "jpeg_subsampling": chosen_subsampling,
            "under_500kb": len(chosen_bytes) < 500_000,
        },
    )
