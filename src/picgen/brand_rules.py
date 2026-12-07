from __future__ import annotations

import re

BRAND_SPEC_VERSION = "1.9.2"

# 依据 references/design-spec.md 第 5 节与 references/overview-guide.md 第 10 节整理的目的地主色对照
DESTINATION_COLOR_PALETTES: tuple[tuple[tuple[str, ...], str], ...] = (
    (("英国", "伦敦", "爱丁堡", "苏格兰", "牛津", "剑桥", "温莎"), "英伦藏青 + 暖白米金低饱和点缀"),
    (("瑞士", "少女峰", "采尔马特", "卢塞恩", "苏黎世", "因特拉肯"), "瑞士暖红点缀 + 阿尔卑斯冰蓝与雪白"),
    (("摩洛哥", "马拉喀什", "菲斯", "舍夫沙万", "撒哈拉", "卡萨布兰卡"), "摩洛哥橄榄绿 + 沙金与暖陶土"),
    (("澳洲", "澳大利亚", "悉尼", "墨尔本", "大堡礁", "黄金海岸", "塔斯马尼亚"), "明快海蓝 + 浅米暖沙"),
    (("加拿大", "班夫", "温哥华", "多伦多", "魁北克", "落基山"), "枫红点缀 + 雪白冰蓝"),
    (("泰国", "曼谷", "清迈", "普吉", "苏梅"), "暖金棕 + 深棕与热带自然绿"),
    (("阿联酋", "迪拜", "阿布扎比"), "沙金 + 暖棕与米白"),
    (("马来西亚", "吉隆坡", "仙本那", "槟城", "兰卡威"), "椰绿 + 暖沙米白"),
    (("坦桑尼亚", "肯尼亚", "塞伦盖蒂", "马赛马拉", "纳米比亚", "非洲"), "暖金 + 赭石 + 深棕 + 落日橙"),
    (("冰岛", "挪威", "芬兰", "极光", "极地", "南极", "北极", "北海道", "长白山"), "冰蓝 + 雪白 + 灰蓝 + 柔和暖金"),
    (("马尔代夫", "巴厘岛", "斐济", "毛里求斯", "塞舌尔", "冲绳", "三亚", "海岛"), "海洋蓝 + 浅青 + 自然白 + 沙滩金"),
    (
        ("巴黎", "罗马", "京都", "东京", "佛罗伦萨", "巴塞罗那", "里斯本", "布拉格"),
        "石灰暖白 + 建筑原色 + 低饱和人文复古色",
    ),
    (
        ("喀纳斯", "禾木", "赛里木湖", "林芝", "云南", "腾冲", "桂林", "森林", "山野"),
        "自然苔藓绿 + 木质暖棕 + 晨雾灰与秋金",
    ),
    (("敦煌", "青海", "宁夏", "中亚", "约旦", "埃及", "沙漠"), "沙金 + 暖橙 + 深褐 + 低饱和日落紫"),
)

DESTINATION_SCENE_SCAFFOLDS: tuple[tuple[tuple[str, ...], str, str], ...] = (
    (
        ("冰岛", "极光", "蓝冰洞", "挪威", "罗弗敦", "芬兰", "北极", "南极", "格陵兰", "邮轮"),
        "前景晶莹冰川纹理或镜面海湾浮冰、中景极地峡湾或破冰船/玻璃屋暖光、远景雪峰与流淌极光或清澈极昼天光",
        "修长高挑的现代高定冰晶切面衬线商业美术字",
    ),
    (
        ("北海道", "粉雪", "二世谷", "小樽", "滑雪", "银山温泉", "冬"),
        "前景覆雪岩石露天风吕升起袅袅暖雾与木灯笼柔光、中景静谧白桦雪林、远景清澈雪山暮色",
        "温润雅致的现代高定艺术衬线或宋刻美学商业美术字",
    ),
    (
        ("京都", "红叶", "岚山", "樱花", "富士山", "箱根", "奈良", "日本", "江南", "苏州"),
        "前景青苔石阶或垂落花枫木廊框景、中景古刹庭院汀步与晨雾水汽、远景柔和山岚晨光",
        "苍劲灵动富东方笔墨飞白韵味的行楷书法商业美术字",
    ),
    (
        ("敦煌", "莫高窟", "鸣沙山", "新疆", "喀纳斯", "禾木", "赛里木湖", "埃及", "尼罗河", "摩洛哥", "约旦"),
        "前景起伏金色沙脊风纹或高山木栅草甸、中景绿洲人文古迹或木屋炊烟、远景辽阔蓝调天际或雪峰晨雾",
        "融合碑刻金石风骨与飘逸笔意的泥金岩彩书法衬线美术字",
    ),
    (
        ("肯尼亚", "坦桑尼亚", "塞伦盖蒂", "马赛马拉", "游猎", "东非", "纳米比亚", "南非"),
        "前景合欢树剪影与金色草浪、中景象群或长颈鹿自然漫步于原野、远景壮丽雪峰与黄金落日晚霞",
        "国家地理封面级宽体鎏金雕刻衬线商业美术字",
    ),
    (
        ("瑞士", "阿尔卑斯", "采尔马特", "少女峰", "意大利", "多洛米蒂", "托斯卡纳", "法国", "南法", "西班牙", "欧洲"),
        "前景高山野花草坡或古石拱廊、中景翡翠湖泊景观列车或古典山谷庄园、远景清澈雪峰与通透晴空",
        "欧洲古典画报级优雅高挑衬线商业美术字",
    ),
    (
        ("马尔代夫", "马代", "水屋", "巴厘岛", "乌布", "塞舌尔", "大溪地", "毛里求斯", "普吉", "海岛", "三亚"),
        "前景清澈透光渐层果冻玻璃海浅滩与细腻白沙、中景原木水上无边泳池别墅延伸入海、远景松弛晴空",
        "轻盈舒展富海风呼吸感的现代纤巧艺术衬线美术字",
    ),
    (
        ("英国", "伦敦", "牛津", "剑桥", "研学", "游学", "博物馆", "新西兰", "皇后镇", "库克山", "澳大利亚"),
        "前景翠绿草坪河岸或鲁冰花湖畔、中景古典石砌学院或纯净冰川湖木船、远景金色午后暖光与澄澈晴空",
        "温润儒雅富人文书卷气韵的定制衬线商业美术字",
    ),
    (
        ("林芝", "西藏", "南迦巴瓦", "云南", "梅里", "松赞", "香格里拉", "川西", "稻城", "不丹"),
        "前景盛放野桃花枝或青稞草甸、中景云雾藏式石木山居院落、远景日照金山雪峰尖顶与圣洁晴空",
        "融合宋刻风骨与东方书法飞白意境的定制商业美术字",
    ),
)

_VISUAL_DIRECTION_MARKERS: tuple[str, ...] = (
    "【主视觉",
    "前景",
    "中景",
    "远景",
    "美术字",
    "衬线",
    "书法",
    "留白安全区",
    "构图",
    "A1 实色双卡",
    "版式变体",
)

INTERNAL_SECTION_TITLES: frozenset[str] = frozenset(
    {"行程亮点", "亮点", "体验活动", "体验项目", "行程安排", "活动安排", "特色活动"}
)

VIP_SECTION_TITLES: frozenset[str] = frozenset(
    {"特别安排", "尊享安排", "特别赠送", "特别体验", "专属权益", "尊享礼遇", "专属服务"}
)

BRAND_TYPOGRAPHY_REDLINE = (
    "6人游字体审美与主标题美术字规范："
    "1) 中文主标题必须具备高级旅行杂志封面级的视觉张力与艺术记忆点——支持定制商业美术字、书法笔意衬线艺术字、"
    "宋刻美学变形字或错落有致的艺术标题编排（允许笔锋韵味、轻盈金石肌理或主副字阶节奏变化，拒绝呆板生硬的电脑默认印刷字）；"
    "主标题左右各留≥5%安全边距。"
    "2) 副标题/行程名、卡片体验名（单独成行）与价格数字主体（单档字号不超过主标题 0.68）采用端正雅致衬线质感；"
    "条目说明、价格单位（元/人起）、出发日期、团型、Day 标签、车型参数统一采用"
    "清晰利落的思源黑体 Regular/Medium 细至中等字重。"
    "3) 审美底线：重点层严禁使用臃肿粗黑工业方块字，严禁廉价促销爆炸贴、五彩塑料粗描边或刺眼霓虹发光。"
)

BRAND_VISUAL_AND_WHITESPACE_REDLINE = (
    "6人游版式、明暗与品牌留白红线（不可突破）："
    "1) 顶部与底部必须固定预留干净、低纹理的品牌留白安全区（高度足够容纳后期官方 Logo 及 ≥1/2 Logo 高度的四周安全距），"
    "不得被标题、正文、卡片、人物主体或装饰侵占；"
    "生图阶段严禁绘制任何 6人游 Logo、伪车标、水印、二维码、假按钮或用文字品牌名占位。"
    "2) 背景优先一张连续真实目的地摄影实景贯通全版（前/中/远景层次清晰，可信实拍感，"
    "拒绝塑料感、过度锐化、过度 HDR 与夸张丁达尔光束），"
    "严禁做成上半截照片、下半截纯色底板的两段式割裂；主背景严禁整体压成深黑或灰黑，保留天空与环境原本通透明度，"
    "文字可读性仅靠局部低透明度同源渐变、颜色对比与留白解决，不为整组信息套孤立白色大底板（对比海报实色双卡除外）。"
    "3) 目的地英文装饰必须跟随标题组整体对齐（标题居中则英文在中轴正上方/下方居中，左对齐则随组左对齐），"
    "严禁模板化固定在右上角。"
    "4) 出发日期、团型、价格等事实信息必须带字段标签（如“出发日期”“私家成团”），严禁裸放日期或孤立数字；"
    "内部组织型分组名（如“行程亮点”“体验活动”）默认不上屏，仅排列其下全部条目且一条不删；“特别安排/尊享礼遇”等尊享标题保留上屏。"
)

BRAND_ASSET_CROP_REDLINE = (
    "上传/参考素材适配红线：严格按目标框等比铺满并按画面主体重心裁切（可适度微调明暗色温融入画面），"
    "绝对禁止横向或纵向非等比拉伸变形，禁止出现 letterbox 黑边或白边；"
    "主视觉场景与体验小图职责分离，不得重复同一场景机位。"
)

CLEAN_PLATE_PROMPT_RULES = (
    "无字底图（去字留底）专项规则：完整保留原图主视觉风景/建筑/人物构图、自然光影、色调以及全部非文字细线描装饰小图标；"
    "彻底移除主标题、副标题、体验条目文字、价格、日期、团型、英文装饰、标签与编号等所有可见文字；"
    "原文字区域按周围真实背景纹理自然无痕填补，不留字痕、模糊补丁或重影，不新增任何文字、Logo 或水印。"
)


def match_destination_palette(text: str) -> str:
    cleaned = (text or "").strip()
    if not cleaned:
        return ""
    for keywords, palette in DESTINATION_COLOR_PALETTES:
        if any(keyword in cleaned for keyword in keywords):
            return palette
    return ""


def parse_canvas_dimensions(size: str | None) -> tuple[int, int] | None:
    if not size:
        return None
    match = re.fullmatch(r"\s*(\d{2,5})x(\d{2,5})\s*", str(size))
    if not match:
        return None
    return int(match.group(1)), int(match.group(2))


def is_compact_cover_size(size: str | None) -> bool:
    dims = parse_canvas_dimensions(size)
    if dims is None:
        return False
    width, height = dims
    if width <= 0 or height <= 0:
        return False
    # 9:16 约为 1.778，9:19 约为 2.06；3:4(1.33)、1:1(1.0)、16:9(0.56) 均属于紧凑封面画幅
    return (height / width) < 1.55


def canvas_typography_and_density_guidance(size: str | None, recipe_id: str = "") -> str:
    dims = parse_canvas_dimensions(size)
    parts: list[str] = []
    if dims is not None:
        width, height = dims
        main_min_px = max(24, round(width * 0.026))
        meta_min_px = max(22, round(width * 0.024))
        parts.append(
            f"母版字号像素下限（按当前画布宽 {width}px 等比锚定）：主文字/条目名 ≥ {main_min_px}px（≥2.6% W），"
            f"辅助标签/单位/日期 ≥ {meta_min_px}px（≥2.4% W）；"
            "字阶以正文 1× 为基准（大标题 3–6×、副标/条目名 1.5–2.5×、辅助信息 0.75–0.95×），"
            "成熟客群取偏大端，成品无需放大即可清晰阅读。"
        )
        if is_compact_cover_size(size) and recipe_id not in {
            "product-compare-poster",
            "vehicle-guide-poster",
            "itinerary-overview-poster",
        }:
            parts.append(
                f"紧凑画幅封面规则（当前 {width}x{height} 属视觉封面而非长海报）："
                "主视觉承担核心吸引力，体验/卖点默认采用纯文字、标签胶囊或统一极简细线描图标在标题下方做横向卖点带，"
                "不堆砌实景照片卡片，不使用彩色 emoji，不照搬 9:16 长海报的重配图模块。"
            )
    return "\n".join(parts)


def is_clean_plate_request(prompt: str) -> bool:
    text = (prompt or "").strip()
    return any(marker in text for marker in ("无字底图", "去字留底", "移除全部文字", "去掉全部文字"))


def _extract_user_core_prompt(prompt: str) -> str:
    """Strip system-appended Logo/compliance/ID guard blocks so length check sees only user text."""
    text = (prompt or "").strip()
    for marker in (
        "\n\n硬性目的地限制：",
        "\n\n汉字与文字准确性要求：",
        "\n\nLOGO 布局要求：",
        "\n\n目的地合规要求：",
        "\n\n右上角产品编号规则：",
        "\n\n严禁 AI 在画面任何位置自行绘制",
        "\n\n【6人游画面构图与尺寸铁律】",
    ):
        idx = text.find(marker)
        if idx != -1:
            text = text[:idx].strip()
    return text


def is_underspecified_wishful_prompt(prompt: str) -> bool:
    cleaned = _extract_user_core_prompt(prompt)
    if not cleaned or len(cleaned) >= 120:
        return False
    if any(marker in cleaned for marker in _VISUAL_DIRECTION_MARKERS):
        return False
    non_empty_lines = [line for line in cleaned.splitlines() if line.strip()]
    return len(non_empty_lines) <= 4


def build_wishful_prompt_art_direction(prompt: str, *, logo_requested: bool = True) -> str:
    cleaned = _extract_user_core_prompt(prompt)
    scene_hint = "前景自然框景、中景目的地代表性实景主体、远景通透天际纵深层次分明，黄金时刻柔和自然光影贯通全版"
    font_hint = "杂志封面级定制商业美术字或东方书法笔意衬线艺术字"
    for keywords, matched_scene, matched_font in DESTINATION_SCENE_SCAFFOLDS:
        if any(kw in cleaned for kw in keywords):
            scene_hint = matched_scene
            font_hint = matched_font
            break
    logo_note = (
        "画面顶部左上角与底部预留充足干净的自然背景品牌留白安全区（严禁模型手绘伪造 Logo 或二维码）。"
        if logo_requested
        else ""
    )
    return (
        "防许愿简短提示词高定大片导演补全（严格生效）：\n"
        f"1) 画面摄影构图：将该主题演绎为国际奢华旅行杂志封面级一镜到底真实摄影大片——{scene_hint}；"
        "保留天空与环境自然通透明度，严禁死黑压暗、严禁上半截照片+下半截色块割裂、严禁廉价旅行社拼贴风。"
        f"{logo_note}\n"
        "2) 主标题美术字：提炼用户原文核心目的地/主题词居中上部排布为视觉焦点主标题，"
        f"采用{font_hint}，拒绝呆板默认印刷体。\n"
        "3) 零编造极简杂志排版（最高红线）：只做一张纯粹通透的高定杂志视觉封面，"
        "画面上只允许排印用户原文明确写出的标题、天数团型与价格；"
        "严禁自行画「行程速览 D1-D6 时间轴」、严禁画「行程亮点」三联小图卡框、严禁画底部餐住行图标栏；"
        "绝对禁止凭空编造用户未提及的虚假景点列表、虚假日期或虚假价格。"
    )


def build_upstream_brand_guard(
    prompt: str,
    *,
    mode: str = "generate",
    size: str | None = None,
    recipe_id: str = "",
    has_input: bool = False,
    has_reference_image: bool = False,
    logo_requested: bool = True,
    user_prompt: str | None = None,
) -> str:
    """Append 6renyou v1.9.2 poster design rules idempotently to upstream execution prompt."""
    _ = logo_requested
    base = (prompt or "").rstrip()
    if not base or mode == "itinerary":
        return base

    if is_clean_plate_request(base):
        if "无字底图（去字留底）专项规则" in base:
            return base
        return f"{base}\n\n{CLEAN_PLATE_PROMPT_RULES}"

    # Avoid duplicating if frontend brand-designer.mjs already compiled full v1.9.2 redlines
    already_has_brand_spec = (
        "6人游字体审美与主标题美术字规范" in base
        or "6人游字体分工与字阶红线" in base
        or "6人游海报设计规范 v1.9.2" in base
    )
    blocks: list[str] = [base]
    candidate_user_text = user_prompt if user_prompt is not None else base

    if not already_has_brand_spec:
        if mode == "edit":
            blocks.append(
                "6人游局部改稿纪律（模式C）：以保留原设计为第一原则，只修改用户明确点名的文字、颜色或局部区域；"
                "未要求改动的背景、主体、构图版式、标题美术字造型、已确认文案与留白严格保持原状。"
            )
        elif not recipe_id or recipe_id == "free-create":
            if is_underspecified_wishful_prompt(candidate_user_text):
                blocks.append(
                    build_wishful_prompt_art_direction(candidate_user_text, logo_requested=logo_requested)
                )
            else:
                # 自由创作 / 专业模式完整提示词：保留充分的艺术构图与商业美术字自由度，仅守住品牌留白与反廉价底线
                blocks.append(
                    "视觉与主标题表现力要求：主标题优先采用富有张力的高识别度商业美术字、书法艺术字或杂志封面级定制标题造型，"
                    "画面构图讲究电影感景深与光影层次；严禁廉价促销贴纸、二维码或伪造品牌 Logo。"
                    + (
                        "顶部左上角与底部保留自然干净的品牌安全留白，供程序贴入官方透明 Logo。"
                        if logo_requested
                        else ""
                    )
                )
        else:
            blocks.append(BRAND_TYPOGRAPHY_REDLINE)
            blocks.append(BRAND_VISUAL_AND_WHITESPACE_REDLINE)

    if (has_input or has_reference_image) and "素材适配红线" not in base:
        blocks.append(BRAND_ASSET_CROP_REDLINE)

    size_guidance = canvas_typography_and_density_guidance(size, recipe_id=recipe_id)
    if size_guidance and "母版字号像素下限" not in base:
        blocks.append(size_guidance)

    palette = match_destination_palette(base)
    if palette and "目的地主色参考" not in base and mode != "edit":
        blocks.append(f"目的地主色参考（服从真实目的地实景氛围，低饱和克制协调）：{palette}。")

    return "\n\n".join(part for part in blocks if part)
