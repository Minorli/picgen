from __future__ import annotations

import base64
import io
from pathlib import Path

from PIL import Image, ImageDraw

ROOT_DIR = Path(__file__).resolve().parents[1]


def _make_rgb_data_url(width: int, height: int, color: tuple[int, int, int] = (28, 72, 54)) -> str:
    img = Image.new("RGB", (width, height), color)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def _make_rgba_sticker_data_url(width: int = 240, height: int = 240) -> str:
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw.ellipse((24, 24, width - 24, height - 24), fill=(220, 68, 46, 230))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def test_cover_save_persists_recipe_clean_bg_and_aligned_extra_assets(make_client, settings_factory) -> None:
    settings = settings_factory(auth_enabled=True, self_registration_enabled=True)
    client, _, resolved_settings = make_client(settings=settings)

    reg = client.post(
        "/api/auth/register",
        json={"username": "cover_recipe_author", "password": "Password123!"},
    )
    assert reg.status_code == 200

    composed_url = _make_rgb_data_url(1200, 1600, (20, 56, 44))
    # Oversized 2600x1800 clean upload must be capped to <= 2048px RGB JPEG on disk
    clean_bg_data_url = _make_rgb_data_url(2600, 1800, (44, 96, 78))
    collage_slot_data_url = _make_rgb_data_url(900, 1200, (82, 118, 152))
    sticker_slot_data_url = _make_rgba_sticker_data_url(220, 220)

    composer_state = {
        "templateStyle": "collage",
        "eyebrow": {"enabled": True, "text": "Nordic Fjords"},
        "title": {"text": "北欧峡湾极光私家团", "fontFamily": "qingke", "fontSize": 96},
        "subtitles": {"rows": [{"text": "挪威 + 冰岛 9 日 · 全程玻璃屋极光营地"}]},
        "dualPill": {"enabled": True, "leftText": "1v1私享", "rightText": "6人游严选车导"},
        "highlights": {
            "badgeText": "行程亮点",
            "items": ["松恩峡湾游船", "蓝冰洞探险"],
            "cards": [{"title": "私密住宿", "desc": "极光全景玻璃屋连住2晚"}],
        },
        "price": {"enabled": True, "topTag": "早鸟特惠", "amount": "39800", "bottomTag": "元/人起"},
        "badge": {"enabled": True, "customText": "冬季限定"},
        "sticker": {
            "enabled": True,
            "caption": "2027极光季",
            # Accidental inline data URL must be stripped out before SQLite persistence
            "accidentalInlineBlob": sticker_slot_data_url,
        },
    }

    resp = client.post(
        "/api/cover/save",
        json={
            "image_data_url": composed_url,
            "product_id": "660128",
            "title": "北欧峡湾极光私家团",
            "subtitle_summary": "挪威 + 冰岛 9 日",
            "highlights_summary": "松恩峡湾游船 | 蓝冰洞探险",
            "price_text": "¥39800起",
            "template_style": "collage",
            "composer_state": composer_state,
            "background_data_url": clean_bg_data_url,
            "extra_bg_data_urls": ["", collage_slot_data_url, sticker_slot_data_url],
        },
    )
    assert resp.status_code == 200, resp.text
    saved = resp.json()
    assert saved["composer_kind"] == "cover"
    bg_url = saved["composer_bg_url"]
    extra_urls = saved["composer_extra_bg_urls"]
    assert "outputs/" in bg_url
    assert len(extra_urls) == 3
    assert extra_urls[0] == ""
    assert "outputs/" in extra_urls[1]
    assert "outputs/" in extra_urls[2]

    # Verify clean background was downscaled to max 2048px RGB JPEG on disk
    bg_rel = bg_url.removeprefix("/").removeprefix("files/")
    bg_disk = resolved_settings.data_dir / bg_rel
    assert bg_disk.is_file()
    with Image.open(bg_disk) as bg_img:
        assert bg_img.format == "JPEG"
        assert max(bg_img.size) == 2048

    # Verify opaque collage photo became JPEG while transparent sticker preserved RGBA PNG
    collage_disk = resolved_settings.data_dir / extra_urls[1].removeprefix("/").removeprefix("files/")
    sticker_disk = resolved_settings.data_dir / extra_urls[2].removeprefix("/").removeprefix("files/")
    with Image.open(collage_disk) as c_img:
        assert c_img.format == "JPEG"
    with Image.open(sticker_disk) as s_img:
        assert s_img.format == "PNG"
        assert s_img.mode == "RGBA"
        alpha_min, alpha_max = s_img.getchannel("A").getextrema()
        assert alpha_min == 0 and alpha_max > 200

    # Verify GET /api/gallery returns composer_state + asset URLs in item["metadata"]
    gallery = client.get("/api/gallery")
    assert gallery.status_code == 200
    items = gallery.json()["items"]
    matched = next(item for item in items if item["id"] == saved["generated_image_id"])
    meta = matched["metadata"]
    assert meta["composer_kind"] == "cover"
    assert meta["composer_bg_url"] == bg_url
    assert meta["composer_extra_bg_urls"] == extra_urls
    assert meta["composer_state"]["title"]["text"] == "北欧峡湾极光私家团"
    assert meta["composer_state"]["sticker"]["accidentalInlineBlob"] == ""

    # Owner can fetch persisted clean assets via HTTP for re-editing
    for asset_url in (bg_url, extra_urls[1], extra_urls[2]):
        fetch_resp = client.get(f"/{asset_url.lstrip('/')}")
        assert fetch_resp.status_code == 200

    # Another non-admin user cannot fetch owner's uploaded composer assets
    other_client, _, _ = make_client(settings=settings)
    reg2 = other_client.post(
        "/api/auth/register",
        json={"username": "other_consultant", "password": "Password123!"},
    )
    assert reg2.status_code == 200
    denied = other_client.get(f"/{bg_url.lstrip('/')}")
    assert denied.status_code == 404


def test_promo_save_persists_recipe_and_validates_existing_output_urls(make_client, settings_factory) -> None:
    settings = settings_factory(auth_enabled=True, self_registration_enabled=True)
    client, _, _ = make_client(settings=settings)

    reg = client.post(
        "/api/auth/register",
        json={"username": "promo_recipe_author", "password": "Password123!"},
    )
    assert reg.status_code == 200

    composed_url = _make_rgb_data_url(1280, 720, (18, 48, 86))
    sticker_url = _make_rgba_sticker_data_url(160, 160)
    promo_state = {
        "title": {"text": "定制旅行这件事\n我们做了13年", "fontFamily": "calligraphy"},
        "subtitle": {"text": "IATA国际航协认证 · 私家小团"},
        "cta": {"enabled": True, "text": "找 6 人游定制 →"},
        "badge": {"enabled": True, "customText": "匠心定制"},
    }

    resp = client.post(
        "/api/promo/save",
        json={
            "image_data_url": composed_url,
            "title": "定制旅行这件事\n我们做了13年",
            "subtitle": "IATA国际航协认证 · 私家小团",
            "cta_text": "找 6 人游定制 →",
            "composer_state": promo_state,
            "background_image_url": "/outputs/20261209/promo-clean-bg.png",
            "extra_bg_urls": ["/outputs/../auth.sqlite3", "/outputs/20261209/slot1.jpg"],
            "extra_bg_data_urls": [sticker_url, ""],
        },
    )
    assert resp.status_code == 200, resp.text
    payload = resp.json()
    assert payload["composer_kind"] == "promo"
    assert payload["composer_bg_url"] == "/outputs/20261209/promo-clean-bg.png"
    # Slot 0 rejected traversal URL and fell back to sticker_url; slot 1 kept valid /outputs/... URL
    assert len(payload["composer_extra_bg_urls"]) == 2
    assert payload["composer_extra_bg_urls"][0].endswith(".png")
    assert "outputs/" in payload["composer_extra_bg_urls"][0]
    assert payload["composer_extra_bg_urls"][1] == "/outputs/20261209/slot1.jpg"

    gallery = client.get("/api/gallery")
    assert gallery.status_code == 200
    item = gallery.json()["items"][0]
    assert item["metadata"]["composer_kind"] == "promo"
    assert item["metadata"]["composer_state"]["badge"]["customText"] == "匠心定制"
    assert item["metadata"]["composer_bg_url"] == "/outputs/20261209/promo-clean-bg.png"


def test_composer_save_rejects_restricted_destinations_in_nested_recipe_and_oversized_state(
    make_client,
    settings_factory,
) -> None:
    settings = settings_factory(auth_enabled=False)
    client, _, _ = make_client(settings=settings)
    cover_img = _make_rgb_data_url(1200, 1600, (30, 60, 50))
    promo_img = _make_rgb_data_url(1280, 720, (30, 50, 80))

    # 1. Restricted destination hidden in composer_state["eyebrow"]["text"] = "Vatican"
    bad_eyebrow = client.post(
        "/api/cover/save",
        json={
            "image_data_url": cover_img,
            "title": "意大利文艺复兴之旅",
            "composer_state": {
                "eyebrow": {"enabled": True, "text": "Vatican"},
                "title": {"text": "意大利文艺复兴之旅"},
            },
        },
    )
    assert bad_eyebrow.status_code == 400
    assert bad_eyebrow.json()["code"] == "restricted_destination"

    # 2. Restricted destination hidden in composer_state["badge"]["customText"] = "梵蒂冈"
    bad_badge = client.post(
        "/api/promo/save",
        json={
            "image_data_url": promo_img,
            "title": "南欧阳光海岸私家团",
            "composer_state": {
                "badge": {"enabled": True, "customText": "梵蒂冈"},
            },
        },
    )
    assert bad_badge.status_code == 400
    assert bad_badge.json()["code"] == "restricted_destination"

    # 3. Restricted destination hidden in sticker.caption or highlights.cards[*].desc
    bad_card = client.post(
        "/api/cover/save",
        json={
            "image_data_url": cover_img,
            "title": "罗马假日深度游",
            "composer_state": {
                "highlights": {
                    "cards": [{"title": "艺术巡礼", "desc": "专人讲解圣彼得大教堂穹顶"}],
                },
            },
        },
    )
    assert bad_card.status_code == 400
    assert bad_card.json()["code"] == "restricted_destination"

    # 4. Oversized composer_state (>128KB) rejected cleanly with HTTP 400
    oversized_state = {"title": {"text": "正常标题"}, "padding": "x" * 135_000}
    too_big_cover = client.post(
        "/api/cover/save",
        json={
            "image_data_url": cover_img,
            "title": "正常标题",
            "composer_state": oversized_state,
        },
    )
    assert too_big_cover.status_code == 400
    assert "排版配方数据过大" in too_big_cover.json()["error"]

    too_big_promo = client.post(
        "/api/promo/save",
        json={
            "image_data_url": promo_img,
            "title": "正常标题",
            "composer_state": oversized_state,
        },
    )
    assert too_big_promo.status_code == 400
    assert "排版配方数据过大" in too_big_promo.json()["error"]


def test_self_hosted_ofl_web_fonts_and_licenses_exist_with_valid_magic_bytes() -> None:
    fonts_root = ROOT_DIR / "static" / "fonts"
    # Existing backend TTF must remain untouched for itinerary_map.py
    xiaowei_ttf = fonts_root / "zcool-xiaowei" / "ZCOOLXiaoWei-Regular.ttf"
    assert xiaowei_ttf.is_file() and xiaowei_ttf.stat().st_size > 1_000_000

    expected_families = (
        ("zcool-xiaowei", "ZCOOLXiaoWei-Regular"),
        ("zcool-qingke-huangyou", "ZCOOLQingKeHuangYou-Regular"),
        ("ma-shan-zheng", "MaShanZheng-Regular"),
    )
    for folder, stem in expected_families:
        family_dir = fonts_root / folder
        ofl_path = family_dir / "OFL.txt"
        assert ofl_path.is_file(), f"Missing OFL.txt in {family_dir}"
        ofl_text = ofl_path.read_text(encoding="utf-8")
        assert "SIL OPEN FONT LICENSE" in ofl_text

        web_candidates = [family_dir / f"{stem}.woff2", family_dir / f"{stem}.woff"]
        existing_web = [p for p in web_candidates if p.is_file()]
        assert existing_web, f"Missing .woff2/.woff font for {stem} in {family_dir}"
        for font_file in existing_web:
            header = font_file.read_bytes()[:4]
            assert header in (b"wOF2", b"wOFF"), f"Invalid web font magic {header!r} in {font_file}"
            assert font_file.stat().st_size > 500_000

        if folder != "zcool-xiaowei":
            assert not (family_dir / f"{stem}.ttf").exists(), f"Redundant raw TTF left in {family_dir}"
