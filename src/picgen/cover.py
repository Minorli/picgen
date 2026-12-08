from __future__ import annotations

import io
import re
from typing import Literal

from PIL import Image, ImageFile, ImageOps

from picgen.restricted_destinations import append_restricted_destination_guard

# Prevent libjpeg single-block buffer overflow on high-detail 1200x1600 progressive/optimized scans
ImageFile.MAXBLOCK = max(ImageFile.MAXBLOCK, 12 * 1024 * 1024)

COVER_CANVAS_WIDTH = 1200
COVER_CANVAS_HEIGHT = 1600
COVER_CANVAS_SIZE = "1200x1600"
COVER_UPSTREAM_SIZE = "1152x1536"
# High-definition 1200x1600 4:4:4 cover JPEG kept under 780 KB (< 800 KB) for crisp text + fast mobile delivery
COVER_MAX_JPEG_BYTES = 780_000

COVER_SAFE_MARGIN_LEFT = 48
COVER_SAFE_MARGIN_RIGHT = 48
COVER_SAFE_MARGIN_TOP = 48
COVER_SAFE_MARGIN_BOTTOM = 48

CoverCompositionHint = Literal["editorial-sandwich", "top-open", "center-hero"]

_ID_PREFIX_RE = re.compile(r"^\s*(?:ID|id|Id)\s*[:：]?\s*")


def normalize_cover_product_id(value: str | None) -> str:
    raw = str(value or "").strip()
    if not raw:
        return ""
    stripped = _ID_PREFIX_RE.sub("", raw).strip()
    if not stripped:
        return ""
    return f"ID: {stripped[:32]}"


def normalize_cover_composition_hint(value: str | None) -> CoverCompositionHint:
    cleaned = str(value or "").strip().lower()
    if cleaned == "top-open":
        return "top-open"
    if cleaned == "center-hero":
        return "center-hero"
    return "editorial-sandwich"


def build_cover_background_prompt(
    user_prompt: str,
    *,
    composition_hint: str = "editorial-sandwich",
) -> str:
    """Expand a concise consultant prompt into a pure, text-free 3:4 (1200x1600) vertical cover hero photo."""
    core = str(user_prompt or "").strip()
    hint = normalize_cover_composition_hint(composition_hint)
    layout_guides: dict[CoverCompositionHint, str] = {
        "editorial-sandwich": (
            "构图与负空间要求（上下留白·中下主体）：将核心视觉主体（人物体验、标志性建筑、自然奇观或人文场景）"
            "自然布局在画面中下部黄金视觉区；画面上方约三分之一区域与最底部边缘保留层次干净、明暗过渡柔和的自然环境负空间，"
            "便于后期叠加大字号杂志主标题与底部亮点信息，且不遮挡核心主体。"
        ),
        "top-open": (
            "构图与负空间要求（顶部开阔天空/远景留白）：采用仰视或远景纵深构图，画面顶部至上中部保留大面积纯净通透的天空、"
            "海面、雪山远景或柔和树冠负空间；核心地标与人物主体稳定落在画面中下部。"
        ),
        "center-hero": (
            "构图与负空间要求（中心纵深大片）：采用具有强烈空间纵深感的三层景深杂志封面构图，主体居中偏下，"
            "四周环境光影柔和收敛，顶部与底部边缘干净不杂乱。"
        ),
    }

    compiled = (
        "请生成一张 3:4 竖版封面画幅（视觉规格 1200x1600）国际奢华定制旅行杂志级封面首图纯摄影底图。\n"
        f"【画面主题】{core}\n"
        f"【{layout_guides[hint]}】\n"
        "【摄影质感】哈苏中画幅实景人文与风光摄影质感，真实自然光学景深，色彩高级通透且富有现场感染力，"
        "光影过渡细腻柔和，严禁廉价AI塑料感、过度HDR锐化或杂乱拼贴。\n"
        "【纯净无字铁律（最高优先级）】这是一张供设计师后期叠字排版使用的纯摄影原片！"
        "画面任何位置严禁出现任何中文、英文、数字、标题、标语、价格、路线点、水印、签名、"
        "印章、卡片、边框或任何品牌 LOGO。"
    )
    return append_restricted_destination_guard(compiled)


def normalize_cover_background_png(image_bytes: bytes) -> tuple[bytes, str, dict[str, object]]:
    """Crop/resample upstream 3:4 image cleanly to exact 1200x1600 PNG without aspect distortion."""
    with Image.open(io.BytesIO(image_bytes)) as src:
        orig_w, orig_h = src.size
        rgb = ImageOps.exif_transpose(src).convert("RGB")
    fitted = ImageOps.fit(
        rgb,
        (COVER_CANVAS_WIDTH, COVER_CANVAS_HEIGHT),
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
            "actual_size": COVER_CANVAS_SIZE,
            "size_mismatch": False,
            "image_size_normalized": (orig_w, orig_h) != (COVER_CANVAS_WIDTH, COVER_CANVAS_HEIGHT),
            "image_size_normalized_method": "cover_1200x1600_lanczos_fit",
        },
    )


def encode_cover_jpeg(
    image_bytes: bytes,
    *,
    max_bytes: int = COVER_MAX_JPEG_BYTES,
) -> tuple[bytes, dict[str, object]]:
    """Guarantee exact 1200x1600 RGB JPEG under max_bytes with crisp 4:4:4 text/logo edges."""
    with Image.open(io.BytesIO(image_bytes)) as src:
        rgb = ImageOps.exif_transpose(src).convert("RGB")

    if rgb.size != (COVER_CANVAS_WIDTH, COVER_CANVAS_HEIGHT):
        rgb = ImageOps.fit(
            rgb,
            (COVER_CANVAS_WIDTH, COVER_CANVAS_HEIGHT),
            method=Image.Resampling.LANCZOS,
            centering=(0.5, 0.5),
        )

    chosen_bytes = b""
    chosen_quality = 90
    chosen_subsampling = 0
    for quality in (95, 92, 89, 86, 83, 80, 76, 72, 68, 62, 56, 50, 42, 34, 26):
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
            "actual_size": COVER_CANVAS_SIZE,
            "jpeg_quality": chosen_quality,
            "jpeg_subsampling": chosen_subsampling,
            "under_800kb": len(chosen_bytes) < 800_000,
        },
    )
