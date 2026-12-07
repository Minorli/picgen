from __future__ import annotations

import base64
import json
import subprocess
from io import BytesIO
from pathlib import Path

from PIL import Image

from picgen.brand_rules import (
    BRAND_SPEC_VERSION,
    build_upstream_brand_guard,
    canvas_typography_and_density_guidance,
    match_destination_palette,
)
from picgen.recipes import recipe_public_dict

ROOT_DIR = Path(__file__).resolve().parents[1]


def _run_node_json(module_script: str) -> object:
    completed = subprocess.run(
        ["node", "--input-type=module", "--eval", module_script],
        cwd=ROOT_DIR,
        check=True,
        capture_output=True,
        text=True,
    )
    return json.loads(completed.stdout)


def test_official_four_logo_variants_exist_with_rgba_transparency() -> None:
    logos_dir = ROOT_DIR / "static" / "logos"
    for density in ("standard", "compact"):
        for tone in ("black", "white"):
            png_path = logos_dir / f"logo-{density}-{tone}.png"
            svg_path = logos_dir / f"logo-{density}-{tone}.svg"
            assert png_path.is_file(), f"Missing {png_path}"
            assert svg_path.is_file(), f"Missing {svg_path}"
            with Image.open(png_path) as img:
                assert img.mode == "RGBA"
                alpha_extrema = img.getchannel("A").getextrema()
                assert alpha_extrema is not None
                assert alpha_extrema[0] == 0 and alpha_extrema[1] == 255
            svg_text = svg_path.read_text(encoding="utf-8")
            assert "<svg" in svg_text


def test_logo_variant_selection_half_height_clearance_and_product_id_overlay() -> None:
    result = _run_node_json(
        """
import {
  resolveProductIdOverlaySpec,
  selectOfficialLogoVariant,
  validateLogoHalfHeightClearance,
} from './static/logo-placement.mjs';

const makeCtx = (lum) => ({
  canvas: { width: 1088, height: 2240 },
  getImageData: (_x, _y, w, h) => {
    const data = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = lum;
      data[i + 1] = lum;
      data[i + 2] = lum;
      data[i + 3] = 255;
    }
    return { data };
  },
});

console.log(JSON.stringify({
  lightStandard: selectOfficialLogoVariant({ averageLuminance: 215, canvasWidth: 1088, canvasHeight: 2240 }),
  darkStandard: selectOfficialLogoVariant({ averageLuminance: 42, canvasWidth: 1088, canvasHeight: 2240 }),
  lightCompact: selectOfficialLogoVariant({ averageLuminance: 215, canvasWidth: 768, canvasHeight: 768 }),
  darkCompact: selectOfficialLogoVariant({ averageLuminance: 30, canvasWidth: 720, canvasHeight: 720 }),
  clearanceOk: validateLogoHalfHeightClearance(1088, 2240, { x: 42, y: 42, width: 174, height: 58 }),
  clearanceTooClose: validateLogoHalfHeightClearance(1088, 2240, { x: 18, y: 42, width: 174, height: 58 }),
  idLight: resolveProductIdOverlaySpec(makeCtx(220), 1088, 2240, { x: 42, y: 42, width: 174, height: 58 }, '396396'),
  idDark: resolveProductIdOverlaySpec(makeCtx(25), 1088, 2240, { x: 42, y: 42, width: 174, height: 58 }, 'ID: 778899'),
}));
"""
    )
    assert isinstance(result, dict)
    assert result["lightStandard"]["key"] == "standard-black"
    assert result["darkStandard"]["key"] == "standard-white"
    assert result["lightCompact"]["key"] == "compact-black"
    assert result["darkCompact"]["key"] == "compact-white"
    assert result["clearanceOk"]["compliant"] is True
    assert result["clearanceOk"]["minClearance"] == 29
    assert result["clearanceTooClose"]["compliant"] is False
    assert result["idLight"]["text"] == "ID:396396"
    assert result["idLight"]["fillStyle"] == "rgba(0, 0, 0, 0.6)"
    assert result["idLight"]["fontWeight"] == 400
    assert result["idLight"]["y"] == 71
    assert result["idDark"]["text"] == "ID:778899"
    assert result["idDark"]["fillStyle"] == "rgba(255, 255, 255, 0.6)"


def test_brand_designer_compiles_four_material_forms_and_validates_compare_pairs() -> None:
    poster_recipe = recipe_public_dict("travel-poster-premium")
    overview_recipe = recipe_public_dict("itinerary-overview-poster")
    vehicle_recipe = recipe_public_dict("vehicle-guide-poster")
    compare_recipe = recipe_public_dict("product-compare-poster")
    edit_recipe = recipe_public_dict("image-edit")

    script = f"""
import {{
  compileBrandScenarioPrompt,
  validateBrandScenarioValues,
}} from './static/brand-designer.mjs';

const posterRecipe = {json.dumps(poster_recipe, ensure_ascii=False)};
const overviewRecipe = {json.dumps(overview_recipe, ensure_ascii=False)};
const vehicleRecipe = {json.dumps(vehicle_recipe, ensure_ascii=False)};
const compareRecipe = {json.dumps(compare_recipe, ensure_ascii=False)};
const editRecipe = {json.dumps(edit_recipe, ensure_ascii=False)};

const posterPrompt = compileBrandScenarioPrompt(posterRecipe, {{
  title: '英伦名校私家漫游',
  subtitle: '牛津剑桥双学府深度访学',
  english_decor: 'UNITED KINGDOM',
  highlights: ['大英博物馆 ｜ 蓝牌学者私享精讲', '温莎古堡 ｜ 皇家礼拜堂入内'],
  special_arrangements: ['剑桥康河包船 ｜ 专属学者伴游下午茶'],
  group_type: '2人成行 · 一单一团',
  departure_date: '7月12日-8月25日',
  price: '¥29800 元/人起',
  atmosphere: ['人文街区'],
  size: '1088x2240',
}});

const compactPosterPrompt = compileBrandScenarioPrompt(posterRecipe, {{
  title: '冰岛极光追猎',
  highlights: ['蓝冰洞探险 ｜ 专业向导领队'],
  size: '1152x1536',
}});

const overviewPrompt = compileBrandScenarioPrompt(overviewRecipe, {{
  variant: 'map-overview',
  title: '摩洛哥奇幻环线',
  subtitle: '10天8晚免签私家团',
  cities: '卡萨布兰卡 → 马拉喀什 → 撒哈拉 → 菲斯 → 舍夫沙万',
  itinerary: 'Day 1 卡萨布兰卡 · 哈桑二世清真寺\\nDay 2 马拉喀什 · 秘密花园',
  size: '1088x2240',
}});

const vehiclePrompt = compileBrandScenarioPrompt(vehicleRecipe, {{
  title: '日本关西定制包车指南',
  subtitle: '绿牌正规商业营运车队',
  badge_tag: '绿牌商业营运车',
  bg_tone: 'light',
  tiers: ['舒适 5 座 ｜ 建议 2-3 人 ｜ 2 件 24 寸行李', '豪华 7 座埃尔法 ｜ 建议 4-5 人 ｜ 4 件 24 寸行李'],
  disclaimer: '车辆外观仅供参考，核载人数及行李承载量请详询旅行顾问。',
  size: '1088x2240',
}});

const compareValid = validateBrandScenarioValues(compareRecipe, {{
  our_items: ['一单一团不拼陌生人', '全程精选五钻景观酒店'],
  other_items: ['30人大巴早起催促赶路', '偏远商务快捷酒店不可选'],
}});
const compareInvalid = validateBrandScenarioValues(compareRecipe, {{
  our_items: ['一单一团不拼陌生人', '全程精选五钻景观酒店'],
  other_items: ['30人大巴早起催促赶路'],
}});
const comparePrompt = compileBrandScenarioPrompt(compareRecipe, {{
  title: '同去新疆喀纳斯，体验差在哪',
  subtitle: '真纯玩私家小团 VS 传统大巴拼团',
  color_route: 'warm',
  our_header: '6人游私家定制小团',
  other_header: '传统常规跟团游',
  our_items: ['一单一团随时停车拍照', '景区核心木屋连住两晚'],
  other_items: ['30人大巴定点打卡催促', '景区外几十公里每日折返'],
  footer_note: '支持按家庭需求灵活调整天数与酒店星级',
  size: '1088x2240',
}});

const cleanPlatePrompt = compileBrandScenarioPrompt(editRecipe, {{
  instruction: '保留风景去掉全部海报字',
  quick_actions: ['出无字底图（去字留底）'],
}});

const quotedInPoster = [...posterPrompt.matchAll(/[“"']([^”"'\\n]{{2,120}})[”"']/gu)].map((m) => m[1]);

console.log(JSON.stringify({{
  posterPrompt,
  compactPosterPrompt,
  overviewPrompt,
  vehiclePrompt,
  compareValid,
  compareInvalid,
  comparePrompt,
  cleanPlatePrompt,
  quotedInPoster,
}}));
"""
    data = _run_node_json(script)
    assert isinstance(data, dict)
    assert "“特别安排”" in data["posterPrompt"]
    assert "隐藏「行程亮点」分组标题字样" in data["posterPrompt"]
    assert "“出发日期”" in data["posterPrompt"]
    assert "英伦藏青" in data["posterPrompt"]
    assert "行程亮点" not in data["quotedInPoster"]
    assert "两组卖点只配一组" not in data["quotedInPoster"]
    assert "紧凑视觉封面" in data["compactPosterPrompt"]
    assert "冰蓝 + 雪白" in data["compactPosterPrompt"]
    assert "严禁箭头与双向箭头" in data["overviewPrompt"]
    assert "摩洛哥橄榄绿" in data["overviewPrompt"]
    assert "右上角绝不放置任何产品编号 ID" in data["vehiclePrompt"]
    assert data["compareValid"]["ok"] is True
    assert data["compareInvalid"]["ok"] is False
    assert "数量相等" in data["compareInvalid"]["message"]
    assert "“VS”" in data["comparePrompt"]
    assert "左卡宽度与高度均大于右卡" in data["comparePrompt"]
    assert "无字底图" in data["cleanPlatePrompt"]


def test_backend_brand_guard_and_vehicle_id_suppression(make_client, settings_factory) -> None:
    assert BRAND_SPEC_VERSION == "1.9.2"
    assert "瑞士暖红" in match_destination_palette("瑞士少女峰私家团")
    compact_guidance = canvas_typography_and_density_guidance("1152x1536", "travel-poster-premium")
    assert "30px" in compact_guidance
    assert "紧凑画幅封面规则" in compact_guidance

    guarded = build_upstream_brand_guard(
        "日本京都红叶季私家团",
        mode="generate",
        size="1088x2240",
        recipe_id="travel-poster-premium",
        has_reference_image=False,
        logo_requested=True,
    )
    assert build_upstream_brand_guard(guarded) == guarded
    assert "定制商业美术字" in guarded
    assert "顶部与底部必须固定预留干净" in guarded

    settings = settings_factory(
        auth_enabled=False,
        default_api_key="local-test",
        default_model="gpt-image-2.6-sunburst",
        prefer_images_for_generation=True,
        prefer_images_for_editing=True,
    )
    client, fake, _ = make_client(settings=settings)
    cfg = client.get("/api/config").json()
    assert cfg["default_model"] == "gpt-image-2.6-sunburst"
    assert cfg["prefer_images_for_generation"] is True
    assert cfg["prefer_images_for_editing"] is True
    assert cfg["brand_spec_version"] == "1.9.2"

    buf = BytesIO()
    Image.new("RGB", (64, 64), (120, 140, 160)).save(buf, format="PNG")
    b64_png = base64.b64encode(buf.getvalue()).decode("ascii")
    fake.run_json.return_value = {"data": [{"b64_json": b64_png}]}
    fake.run_multipart.return_value = {"data": [{"b64_json": b64_png}]}

    gen_resp = client.post(
        "/api/image-jobs",
        json={
            "mode": "generate",
            "prompt": "日本东京包车车型介绍",
            "prompt_mode": "recipe",
            "recipe_id": "vehicle-guide-poster",
            "itinerary_id": "998877",
            "size": "1088x2240",
        },
    )
    assert gen_resp.status_code == 200
    gen_body = gen_resp.json()
    assert gen_body["transport"] == "images-generate"
    assert gen_body["model"] == "gpt-image-2.6-sunburst"
    sent_gen_prompt = fake.run_json.await_args.args[2]["prompt"]
    assert "998877" not in sent_gen_prompt
    assert "6人游字体审美与主标题美术字规范" in sent_gen_prompt

    # Verify upstream 1.57MP 848x1855 bucket cleanly normalizes to requested 1088x2240 without mismatch
    tall_buf = BytesIO()
    Image.new("RGB", (848, 1855), (80, 120, 160)).save(tall_buf, format="PNG")
    fake.run_json.return_value = {"data": [{"b64_json": base64.b64encode(tall_buf.getvalue()).decode("ascii")}]}
    tall_resp = client.post(
        "/api/image-jobs",
        json={
            "mode": "generate",
            "prompt": "瑞士阿尔卑斯高山海报",
            "size": "1088x2240",
        },
    )
    assert tall_resp.status_code == 200
    tall_body = tall_resp.json()
    assert tall_body["saved_image_width"] == 1088
    assert tall_body["saved_image_height"] == 2240
    assert tall_body["image_size_normalized"] is True
    assert not tall_body.get("size_mismatch")

    edit_resp = client.post(
        "/api/image-jobs",
        json={
            "mode": "edit",
            "prompt": "把价格改成 ¥26800 元/人起",
            "size": "1088x2240",
            "image": {
                "name": "source.png",
                "type": "image/png",
                "data_url": f"data:image/png;base64,{b64_png}",
            },
        },
    )
    assert edit_resp.status_code == 200
    edit_body = edit_resp.json()
    assert edit_body["transport"] == "images-edit"
    assert edit_body["model"] == "gpt-image-2.6-sunburst"
    fake.run_responses.assert_not_awaited()


def test_all_20_global_templates_and_3_axis_combinations_compile_cleanly() -> None:
    data = _run_node_json(
        """
import {
  GLOBAL_POSTER_TEMPLATES,
  GLOBAL_TEMPLATE_CATEGORIES,
  LIGHTING_MOODS,
  LOWER_LAYOUT_MODES,
  TITLE_FONT_STYLES,
  analyzeWishfulPrompt,
  compileGlobalTemplate,
  pickRandomVisualCombination,
  upgradeWishfulPromptText,
} from './static/global-templates.mjs';

const layouts = Object.keys(LOWER_LAYOUT_MODES);
const lightings = Object.keys(LIGHTING_MOODS);
const fonts = Object.keys(TITLE_FONT_STYLES);

let combinationCount = 0;
let badCount = 0;
for (const tpl of GLOBAL_POSTER_TEMPLATES) {
  if (tpl.isCompare) {
    const out = compileGlobalTemplate(tpl, null, {});
    combinationCount += 1;
    if (!out || out.includes('undefined') || out.includes('NaN')) badCount += 1;
    continue;
  }
  for (const lowerLayout of layouts) {
    for (const lightingMood of lightings) {
      for (const fontStyle of fonts) {
        const out = compileGlobalTemplate(tpl, null, { lowerLayout, lightingMood, fontStyle });
        combinationCount += 1;
        if (!out || out.length < 180 || out.includes('undefined') || out.includes('NaN')) {
          badCount += 1;
        }
      }
    }
  }
}

// Verify fallbackToExample=false never leaks old example words when optional fields are cleared
const maldives = GLOBAL_POSTER_TEMPLATES.find((t) => t.id === 'gt15-maldives-villa');
const replacedPrompt = compileGlobalTemplate(
  maldives,
  {
    title: '毛里求斯山海私享',
    en: 'MAURITIUS LUXURY',
    subtitle: '7天5晚私家海岛度假',
    scene: '毛里求斯莫纳山下碧蓝潟湖与棕榈白沙滩实景',
    hl1: '莫纳山海景别墅 ｜ 直通潟湖浮潜',
    hl2: '',
    hl3: '',
    special: '',
    meta: '',
    price: '',
  },
  { lowerLayout: 'minimal-editorial', fallbackToExample: false },
);

const wishfulHokkaido = analyzeWishfulPrompt('帮我做一张北海道冬天泡温泉海报 29800起');
const wishfulDetailed = analyzeWishfulPrompt(compileGlobalTemplate(maldives, null, {}));
const upgraded = upgradeWishfulPromptText('北海道二世谷粉雪温泉6天5晚 29800元/人起');
const randomPick = pickRandomVisualCombination({
  lowerLayout: 'minimal-editorial',
  lightingMood: 'golden-sunset',
  fontStyle: 'luxury-serif',
});
const leaksMaldives = (
  replacedPrompt.includes('马尔代夫')
  || replacedPrompt.includes('白马庄园')
  || replacedPrompt.includes('36,800')
);

console.log(JSON.stringify({
  templateCount: GLOBAL_POSTER_TEMPLATES.length,
  categoryCount: GLOBAL_TEMPLATE_CATEGORIES.length,
  combinationCount,
  badCount,
  leaksMaldives,
  wishfulHokkaido: {
    isWishful: wishfulHokkaido.isWishful,
    matchedId: wishfulHokkaido.matchedTemplate?.id || '',
  },
  wishfulDetailed: wishfulDetailed.isWishful,
  upgraded,
  randomChangedLayout: randomPick.lowerLayout !== 'minimal-editorial',
}));
"""
    )
    assert isinstance(data, dict)
    assert data["templateCount"] == 20
    assert data["categoryCount"] == 9
    assert data["combinationCount"] == 19 * (5 * 6 * 5) + 1  # 2,851 combinations!
    assert data["badCount"] == 0
    assert data["leaksMaldives"] is False
    assert data["wishfulHokkaido"]["isWishful"] is True
    assert data["wishfulHokkaido"]["matchedId"] == "gt06-hokkaido-snow"
    assert data["wishfulDetailed"] is False
    assert "北海道二世谷粉雪温泉6天5晚 29800元/人起" in data["upgraded"]
    assert "严禁凭空编造用户未提供的虚假景点" in data["upgraded"]
    assert data["randomChangedLayout"] is True


def test_backend_wishful_prompt_guard_rescues_short_free_prompts_without_hallucinating() -> None:
    from picgen.brand_rules import build_wishful_prompt_art_direction, is_underspecified_wishful_prompt

    short_prompt = "北海道二世谷冬季私汤温泉 6天5晚私家团，32800元/人起"
    assert is_underspecified_wishful_prompt(short_prompt) is True
    # Must still detect short wishful prompt even after Logo + restricted-destination guards are appended!
    with_system_guards = (
        f"{short_prompt}\n\nLOGO 布局要求：这是最终成品海报底图，后续程序会把官方透明 PNG 原样贴入左上角。"
        "\n\n目的地合规要求：不得生成任何涉及梵蒂冈、不丹、帕劳等未建交或限制目的地的旅游宣传内容。"
    )
    assert is_underspecified_wishful_prompt(with_system_guards) is True
    rescue = build_wishful_prompt_art_direction(with_system_guards, logo_requested=True)
    assert "露天风吕" in rescue
    assert "绝对禁止凭空编造用户未提及的虚假景点列表" in rescue
    assert "严禁自行画「行程速览 D1-D6 时间轴」" in rescue

    full_guard = build_upstream_brand_guard(
        short_prompt,
        mode="generate",
        size="1088x2240",
        recipe_id="free-create",
        logo_requested=True,
    )
    assert "防许愿简短提示词高定大片导演补全" in full_guard

    detailed_prompt = (
        "制作一张 9:19 竖版旅行海报，前景是木质露天私汤温泉热气氤氲，中景是北海道白桦林厚重粉雪，"
        "远景是羊蹄山破晓微光，黄金时段逆光实拍电影级景深，主标题采用东方行楷书法美术字“雪国秘汤”。"
    )
    assert is_underspecified_wishful_prompt(detailed_prompt) is False
