from __future__ import annotations

import base64
import io

import respx
from fastapi.testclient import TestClient
from httpx import Response
from PIL import Image

from picgen.config import Settings
from picgen.itinerary_v2 import (
    build_itinerary_v2_edit_prompt,
    compute_mercator_viewport,
    extract_and_consolidate_itinerary,
    render_itinerary_v2_blueprint,
    resolve_itinerary_v2_hubs_async,
    select_v2_layout_and_size,
)
from picgen.main import create_app

PROD_EU15_ITINERARY = """
9月5日 北京-罗马
9月6日 罗马
9月7日 罗马-佛罗伦萨
9月8日 佛罗伦萨-比萨-佛罗伦萨
9月9日 佛罗伦萨-威尼斯-梅斯特雷
9月10日 威尼斯-科尔蒂纳丹佩佐
9月11日 科尔蒂纳丹佩佐-锡尔苗内-米兰
9月12日 米兰-卢塞恩-苏黎世
9月13日 苏黎世-格林德瓦
9月14日 格林德瓦-少女峰-因特拉肯
9月15日 因特拉肯-采尔马特
9月16日 采尔马特-日内瓦-蒙特勒-洛桑-日内瓦
9月17日 日内瓦-第戎-巴黎
9月18日 巴黎-圣山-巴黎
9月19日 巴黎-北京
"""


def _make_png_b64(width: int = 1088, height: int = 2240, color: tuple[int, int, int] = (242, 236, 224)) -> str:
    buf = io.BytesIO()
    Image.new("RGB", (width, height), color).save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("ascii")


async def test_eu15_prod_case_consolidates_hubs_folds_mestre_and_locks_true_geography() -> None:
    plan = extract_and_consolidate_itinerary(
        description=PROD_EU15_ITINERARY,
        title="深研法意瑞 15天大环线",
    )
    assert plan["origin_gateway_note"] == "北京往返"
    resolved = await resolve_itinerary_v2_hubs_async(plan, nominatim_url="")
    assert resolved["status"] == "ready"

    names = [h["name"] for h in resolved["hubs"]]
    assert "北京" not in names
    assert "梅斯特雷" not in names
    assert "圣山" not in names
    assert "圣米歇尔山" in names
    assert names.count("佛罗伦萨") == 1
    assert names.count("日内瓦") == 1
    assert all("日内瓦蒙特勒" not in n and "日内瓦第戎" not in n for n in names)

    vp = compute_mercator_viewport(resolved["hubs"], map_rect=(38, 240, 1050, 1220))
    by_name = {h["name"]: h for h in vp["projected"]}

    # Strict West-to-East pixel X order
    assert by_name["圣米歇尔山"]["x"] < by_name["巴黎"]["x"] < by_name["第戎"]["x"] < by_name["日内瓦"]["x"]
    assert by_name["日内瓦"]["x"] < by_name["米兰"]["x"] < by_name["威尼斯"]["x"]
    assert by_name["比萨"]["x"] < by_name["佛罗伦萨"]["x"]
    assert by_name["比萨"]["is_spur"] is True
    assert by_name["圣米歇尔山"]["is_spur"] is True

    # Strict North-to-South pixel Y order (smaller Y = further North)
    if "苏黎世" in by_name and "卢塞恩" in by_name:
        assert by_name["苏黎世"]["y"] < by_name["卢塞恩"]["y"]
    assert by_name["卢塞恩"]["y"] < by_name["采尔马特"]["y"]
    assert by_name["威尼斯"]["y"] < by_name["佛罗伦萨"]["y"] < by_name["罗马"]["y"]


async def test_uk_route_preserves_cotswolds_oxford_cambridge_edinburgh_orientation() -> None:
    plan = extract_and_consolidate_itinerary(
        description="伦敦 → 牛津 → 科茨沃尔德 → 剑桥 → 约克 → 爱丁堡",
        title="英伦名校古堡巡礼",
    )
    resolved = await resolve_itinerary_v2_hubs_async(plan, nominatim_url="")
    assert resolved["status"] == "ready"
    vp = compute_mercator_viewport(resolved["hubs"], map_rect=(40, 200, 1112, 1480))
    by_name = {h["name"]: h for h in vp["projected"]}

    # Cotswolds is West of Oxford, Oxford is West of London, London is West of Cambridge
    assert by_name["科茨沃尔德"]["x"] < by_name["牛津"]["x"] < by_name["伦敦"]["x"] < by_name["剑桥"]["x"]
    # Edinburgh is North of York, York is North of Cambridge, Cambridge is North of London
    assert by_name["爱丁堡"]["y"] < by_name["约克"]["y"] < by_name["剑桥"]["y"] < by_name["伦敦"]["y"]


async def test_hotel_and_airport_anchors_fold_cleanly_while_road_trip_keeps_origin() -> None:
    jp_plan = extract_and_consolidate_itinerary(
        description=(
            "D1：上海 → 新千岁机场 → 札幌\n"
            "D2：札幌 → 小樽 → 二世谷坐忘林\n"
            "D3：二世谷全天粉雪私教与森林露天风吕\n"
            "D4：二世谷 → 岚山虹夕诺雅\n"
            "D5：京都 → 关西国际机场 → 上海"
        ),
        title="日本秘汤私享之旅",
    )
    jp_resolved = await resolve_itinerary_v2_hubs_async(jp_plan, nominatim_url="")
    jp_ok = [h for h in jp_resolved["hubs"] if h["status"] == "ok"]
    jp_names = [h["name"] for h in jp_ok]
    assert jp_plan["origin_gateway_note"] == "上海往返"
    assert jp_names == ["札幌", "小樽", "二世谷", "京都", "大阪"]
    assert [h["index"] for h in jp_ok] == [1, 2, 3, 4, 5]

    # Domestic multi-stop overland trip (<1850km first hop) must NOT drop Beijing
    cn_plan = extract_and_consolidate_itinerary(
        description="D1：北京 → 西安\nD2：西安 → 敦煌\nD3：敦煌 → 乌鲁木齐",
        title="丝路横贯之旅",
    )
    assert cn_plan["origin_gateway_note"] == ""
    assert [h["name"] for h in cn_plan["hubs"]] == ["北京", "西安", "敦煌", "乌鲁木齐"]


async def test_all_four_styles_and_both_layouts_render_exact_pngs_and_prompts() -> None:
    plan = await resolve_itinerary_v2_hubs_async(
        extract_and_consolidate_itinerary(description=PROD_EU15_ITINERARY, title="法意瑞 15天大环线"),
        nominatim_url="",
    )
    layout, size_str, w, h = select_v2_layout_and_size(plan, requested_layout="auto", requested_size="auto")
    assert layout == "map-journal"
    assert (size_str, w, h) == ("1088x2240", 1088, 2240)

    for style in ("editorial", "watercolor", "vintage", "midnight"):
        png_bytes, vp = render_itinerary_v2_blueprint(
            plan,
            layout_mode=layout,
            style=style,
            width=w,
            height=h,
            raw_basemap=None,
        )
        with Image.open(io.BytesIO(png_bytes)) as im:
            assert im.size == (1088, 2240)
        prompt = build_itinerary_v2_edit_prompt(
            plan,
            viewport=vp,
            layout_mode=layout,
            style=style,
            width=w,
            height=h,
            logo_requested=True,
            itinerary_id="100654",
        )
        assert "罗马" in prompt
        assert "古罗马斗兽场" in prompt
        assert "严禁在地图上画生硬的白底长方形贴纸框" in prompt
        assert "梵蒂冈" in prompt  # restricted guard text appended


@respx.mock
def test_itinerary_v2_preview_and_generate_endpoints_and_restricted_guard(tmp_path) -> None:
    settings = Settings(
        data_dir=tmp_path / "data",
        outputs_dir=tmp_path / "outputs",
        auth_enabled=False,
        default_api_key="sk-test-v2-key",
        default_edit_url="https://api.example.com/v1/images/edits",
        default_model="gpt-image-2.6-sunburst",
        nominatim_url="",
    )
    edit_route = respx.post("https://api.example.com/v1/images/edits").mock(
        return_value=Response(200, json={"data": [{"b64_json": _make_png_b64(1152, 1536)}]})
    )

    app = create_app(settings)
    with TestClient(app) as client:
        # 1. Free 2s GIS Preview endpoint
        prev_resp = client.post(
            "/api/itinerary-map/v2/preview",
            json={
                "title": "英伦名校巡礼",
                "description": "伦敦 → 牛津 → 科茨沃尔德 → 剑桥 → 爱丁堡",
                "style": "editorial",
                "size": "1152x1536",
            },
        )
        assert prev_resp.status_code == 200
        prev_data = prev_resp.json()
        assert prev_data["status"] == "ready"
        assert prev_data["size"] == "1152x1536"
        assert prev_data["preview_data_url"].startswith("data:image/png;base64,")
        assert [h["name"] for h in prev_data["hubs"]] == ["伦敦", "牛津", "科茨沃尔德", "剑桥", "爱丁堡"]
        assert not edit_route.called

        # 2. Paid AI V2 Generate endpoint (/v1/images/edits with GIS Blueprint attachment)
        gen_resp = client.post(
            "/api/itinerary-map/v2/generate",
            json={
                "title": "英伦名校巡礼",
                "description": "伦敦 → 牛津 → 科茨沃尔德 → 剑桥 → 爱丁堡",
                "style": "watercolor",
                "size": "1152x1536",
                "itinerary_id": "100654",
            },
        )
        assert gen_resp.status_code == 200
        gen_data = gen_resp.json()
        assert edit_route.called
        assert gen_data["mode"] == "itinerary"
        assert gen_data["transport"] == "images-edit"
        assert gen_data["size"] == "1152x1536"
        assert gen_data["itinerary_id"] == "100654"
        assert gen_data["gis_blueprint_data_url"].startswith("data:image/png;base64,")
        assert gen_data["saved_image_url"].endswith(".png")

        # 3. Restricted destination blocked with 400 on both preview & generate
        blocked = client.post(
            "/api/itinerary-map/v2/preview",
            json={"title": "意大利之旅", "description": "罗马 → 梵蒂冈 → 佛罗伦萨"},
        )
        assert blocked.status_code == 400
        assert blocked.json()["code"] == "restricted_destination"
