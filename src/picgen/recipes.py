from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from .brand_rules import BRAND_SPEC_VERSION


@dataclass(frozen=True)
class SceneOption:
    value: str
    label: str
    description: str = ""

    def public_dict(self) -> dict[str, str]:
        return {
            "value": self.value,
            "label": self.label,
            **({"description": self.description} if self.description else {}),
        }


@dataclass(frozen=True)
class SceneField:
    name: str
    label: str
    kind: str
    required: bool = False
    placeholder: str = ""
    max_items: int | None = None
    options: tuple[SceneOption, ...] = ()
    default_value: str = ""

    def public_dict(self) -> dict[str, Any]:
        return {
            "name": self.name,
            "label": self.label,
            "kind": self.kind,
            "required": self.required,
            **({"placeholder": self.placeholder} if self.placeholder else {}),
            **({"max_items": self.max_items} if self.max_items is not None else {}),
            **({"options": [option.public_dict() for option in self.options]} if self.options else {}),
            **({"default_value": self.default_value} if self.default_value else {}),
        }


@dataclass(frozen=True)
class SceneCard:
    order: int
    title: str
    cover: str
    subtitle: str
    fields: tuple[SceneField, ...]
    template: str
    default_size: str
    submit_kind: str
    submit_label: str

    def public_dict(self) -> dict[str, Any]:
        return {
            "order": self.order,
            "title": self.title,
            "cover": self.cover,
            "subtitle": self.subtitle,
            "fields": [field.public_dict() for field in self.fields],
            "template": self.template,
            "default_size": self.default_size,
            "submit": {
                "kind": self.submit_kind,
                "label": self.submit_label,
            },
        }


@dataclass(frozen=True)
class PromptRecipe:
    id: str
    version: str
    title: str
    category: str
    summary: str
    mode: str
    guidance: str
    prompt_suffix: str
    default_size: str
    recommended_keywords: tuple[str, ...]
    scene_card: SceneCard | None = None

    def public_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "version": self.version,
            "title": self.title,
            "category": self.category,
            "summary": self.summary,
            "mode": self.mode,
            "guidance": self.guidance,
            "prompt_suffix": self.prompt_suffix,
            "default_size": self.default_size,
            "recommended_keywords": list(self.recommended_keywords),
            **({"scene_card": self.scene_card.public_dict()} if self.scene_card else {}),
        }


_POSTER_SIZE_OPTIONS = (
    SceneOption("1088x2240", "9:19 手机海报", "1088 x 2240"),
    SceneOption("1152x1536", "3:4 小红书封面", "1152 x 1536"),
    SceneOption("1024x1024", "1:1 方图", "1024 x 1024"),
    SceneOption("1536x864", "16:9 横版宣传", "1536 x 864"),
)

_OVERVIEW_SIZE_OPTIONS = (
    SceneOption("1088x2240", "9:19 竖版长图", "1088 x 2240"),
    SceneOption("1152x1536", "3:4 独立路线图", "1152 x 1536"),
)

_VEHICLE_SIZE_OPTIONS = (
    SceneOption("1088x2240", "9:19 竖版（≤3档/长版）", "1088 x 2240"),
    SceneOption("1152x1536", "3:4 精简版（1-2档）", "1152 x 1536"),
)

_COMPARE_SIZE_OPTIONS = (
    SceneOption("1088x2240", "9:19 竖版对比", "1088 x 2240"),
    SceneOption("1152x1536", "3:4 紧凑对比", "1152 x 1536"),
)

_DEFAULT_VEHICLE_DISCLAIMER = "车辆外观仅供参考，核载人数及行李承载量请详询旅行顾问。"


_RECIPES: tuple[PromptRecipe, ...] = (
    PromptRecipe(
        id="travel-poster-premium",
        version=BRAND_SPEC_VERSION,
        title="高级旅行海报",
        category="旅行营销",
        summary="6人游主力产品营销海报与多尺寸社媒封面：全幅连续实景、宋体主导双字体层级、顶部底部品牌留白。",
        mode="generate",
        guidance=(
            "写明目的地、主副标题、体验亮点（或特别安排）、出发日期、团型与参考价；"
            "9:16 可配横向实景小图卡，3:4/1:1/16:9 自动按紧凑视觉封面处理。"
        ),
        prompt_suffix=(
            "6人游定制旅行高端营销海报（v1.9.2）：全幅连续真实目的地商业摄影大片贯通全版（前中远三层戏剧性景深，主背景通透不整体压暗，"
            "不做上半截照片+下半截纯色底板割裂，信息区仅用局部低透明同源渐层承托）；"
            "大标题采用富有视觉张力的高定商业美术字/书法韵味宋刻艺术字（拒绝呆板默认印刷体），"
            "卡片体验名与价格数字用雅致衬线粗体（价格字号不超大标题0.68），说明/单位/日期用思源黑体细字重；"
            "装饰英文随标题组对齐不放右上角；出发日期/团型/价格带明确标签；"
            "顶部与底部预留干净品牌留白，严禁模型自行绘制 Logo、水印或廉价爆炸贴。"
        ),
        default_size="1088x2240",
        recommended_keywords=("高级旅行", "山野度假", "电影光影", "色彩克制", "精致海报"),
        scene_card=SceneCard(
            order=1,
            title="竖版海报",
            cover="scene-poster.jpg",
            subtitle="6人游产品营销海报 / 小红书封面",
            fields=(
                SceneField("title", "主标题", "text", required=True, placeholder="例如：草原之上·狂野之息"),
                SceneField(
                    "title_style",
                    "主标题艺术字风格",
                    "select",
                    default_value="artistic-serif",
                    options=(
                        SceneOption("artistic-serif", "高定杂志美术字（默认推荐：有笔锋张力与设计感）"),
                        SceneOption("calligraphy", "东方书法行楷美术字（苍劲灵动，适合人文/山野/国风）"),
                        SceneOption("editorial-song", "经典典雅宋刻衬线（克制端庄）"),
                    ),
                ),
                SceneField(
                    "subtitle",
                    "副标题 / 天数",
                    "text",
                    placeholder="例如：坦桑尼亚塞伦盖蒂野奢游猎 4晚5日",
                ),
                SceneField(
                    "english_decor",
                    "目的地英文装饰（可选，随标题组对齐）",
                    "text",
                    placeholder="例如：Serengeti Safari",
                ),
                SceneField(
                    "highlights",
                    "行程亮点（分组名默认不上屏，一行一条）",
                    "list",
                    placeholder="例如：丛林早餐｜草原清晨私人野餐",
                    max_items=8,
                ),
                SceneField(
                    "special_arrangements",
                    "特别安排 / 尊享礼遇（可选，标题保留并优先配图）",
                    "list",
                    placeholder="例如：内陆轻型飞机接驳｜免去长途颠簸",
                    max_items=6,
                ),
                SceneField(
                    "group_type",
                    "团型 / 轻量标签",
                    "text",
                    placeholder="例如：1人可定制 · 私家成团 / 6人精致小团",
                ),
                SceneField(
                    "departure_date",
                    "出发日期",
                    "text",
                    placeholder="例如：2027年1月-6月（绝佳动物迁徙季）",
                ),
                SceneField("price", "参考价", "text", placeholder="例如：33600 元/人起"),
                SceneField(
                    "itinerary_id",
                    "产品/行程 ID（选填）",
                    "text",
                    placeholder="例如：100654（留空则不显示右上角编号）",
                ),
                SceneField(
                    "atmosphere",
                    "画面氛围",
                    "chips",
                    options=tuple(
                        SceneOption(keyword, keyword)
                        for keyword in ("高级旅行", "山野度假", "电影光影", "色彩克制", "精致海报")
                    ),
                ),
                SceneField("reference_image", "参考图 / 实拍素材", "image"),
                SceneField("size", "画幅比例", "size", required=True, options=_POSTER_SIZE_OPTIONS),
            ),
            template=(
                "制作一张6人游高端定制旅行营销海报。\n"
                "主标题：{{title}}\n副标题：{{subtitle}}\n装饰英文：{{english_decor}}\n"
                "行程亮点：{{highlights}}\n特别安排：{{special_arrangements}}\n"
                "团型：{{group_type}}\n出发日期：{{departure_date}}\n"
                "参考价：{{price}}\n画面氛围：{{atmosphere}}"
            ),
            default_size="1088x2240",
            submit_kind="generate",
            submit_label="生成海报",
        ),
    ),
    PromptRecipe(
        id="itinerary-overview-poster",
        version=BRAND_SPEC_VERSION,
        title="行程概览海报",
        category="行程路线",
        summary=(
            "纯图直出三种官方变体：带地图概览版、纯行程概览版、独立路线图"
            "（单一焦点底衬 + 半透明冷暖跟随大圆角卡）。"
        ),
        mode="generate",
        guidance=(
            "选择概览变体并粘贴逐日行程或途经城市；纯图直出，遵循单一焦点实景背景、Day 1 单行标签、"
            "陆路实线/航空虚线无箭头与纯中文点位规范。"
        ),
        prompt_suffix=(
            "6人游行程概览/路线图纯图海报（v1.9.2）：单一焦点目的地实景贯通全版不压暗；"
            "大圆角半透明均匀浅色卡片冷暖跟随背景（无毛玻璃、无明显大投影、行高1.4-1.6倍呼吸感）；"
            "Day 1/Day 2 单行标签不套两行序号；内嵌或独立地图陆路实线、航空虚线、无箭头、城市纯中文一点一名不标序号；"
            "主标题/城名宋体衬线，Day标签/景点说明思源黑体细字重；上下预留干净品牌留白，不画伪 Logo。"
        ),
        default_size="1088x2240",
        recommended_keywords=("带地图概览", "纯行程概览", "独立路线图", "冷暖跟随"),
        scene_card=SceneCard(
            order=2,
            title="行程概览图",
            cover="scene-itinerary.jpg",
            subtitle="带地图概览 / 纯概览 / 独立路线图",
            fields=(
                SceneField(
                    "variant",
                    "概览版式变体",
                    "select",
                    required=True,
                    default_value="map-overview",
                    options=(
                        SceneOption("map-overview", "带地图概览版（标题 + 紧凑小地图 + 逐日卡片）"),
                        SceneOption("pure-overview", "纯行程概览版（去地图层 + 单一实景底 + 逐日卡片）"),
                        SceneOption("standalone-map", "独立路线图（整版真实地理轮廓 + 纯中文城市连线）"),
                    ),
                ),
                SceneField(
                    "title",
                    "行程主标题",
                    "text",
                    required=True,
                    placeholder="例如：英伦经典名城巡礼",
                ),
                SceneField(
                    "subtitle",
                    "副标题 / 天数",
                    "text",
                    required=True,
                    placeholder="例如：英国一地 8晚10日私家团",
                ),
                SceneField(
                    "cities",
                    "途经城市（按顺序，供地图点位连线）",
                    "text",
                    placeholder="例如：伦敦 → 牛津 → 科茨沃尔德 → 爱丁堡（伦敦飞爱丁堡为航空虚线）",
                ),
                SceneField(
                    "itinerary",
                    "逐日行程（独立路线图可留空）",
                    "textarea",
                    placeholder=(
                        "例如：\nDay 1 抵达伦敦 · 泰晤士河畔漫步\n"
                        "Day 2 大英博物馆 · 西区剧院\nDay 3 伦敦 · 牛津大学城 · 科茨沃尔德"
                    ),
                ),
                SceneField(
                    "itinerary_id",
                    "产品/行程 ID（选填）",
                    "text",
                    placeholder="例如：100654（留空则不显示右上角编号）",
                ),
                SceneField("size", "画幅比例", "size", required=True, options=_OVERVIEW_SIZE_OPTIONS),
            ),
            template=(
                "制作一张6人游行程概览/路线图纯图海报。\n"
                "版式变体：{{variant}}\n主标题：{{title}}\n副标题：{{subtitle}}\n"
                "途经城市：{{cities}}\n逐日行程：\n{{itinerary}}"
            ),
            default_size="1088x2240",
            submit_kind="generate",
            submit_label="生成行程海报",
        ),
    ),
    PromptRecipe(
        id="vehicle-guide-poster",
        version=BRAND_SPEC_VERSION,
        title="用车车型介绍",
        category="对客沟通",
        summary="顾问对客发送的目的地主流车型选车指南：按座位档位分档展示人数、行李容量、参考车型与适用人群。",
        mode="generate",
        guidance=(
            "按座位档次列出车型名称、可乘人数、行李容量与适用场景；默认带标准免责声明，"
            "标题区上方留净左上角标准 Logo 安全区，默认不加英文装饰与右上产品 ID。"
        ),
        prompt_suffix=(
            "6人游对客用车/车型介绍图（v1.9.2）：低细节目的地地标实景贯通全版不割裂；"
            "顶部标题组居中或左对齐，上方预留干净左上角标准 Logo 安全区，"
            "默认不加目的地英文装饰、右上角不放产品编号 ID；"
            "左文右图圆角实底卡片穿插低饱和米白/浅蓝/暖米轮换（不透明轻渐变实底，禁用毛玻璃），右侧为前45度真实车辆外观图（不虚构伪车标）；"
            "大标题与座位档名/车型名用粗宋体衬线，参考车型/人数/行李/场景与底部免责声明"
            "用思源黑体细字重配统一细线描图标（禁用彩色 emoji）。"
        ),
        default_size="1088x2240",
        recommended_keywords=("左文右图卡片", "前45度实车", "细线描图标", "标准免责"),
        scene_card=SceneCard(
            order=3,
            title="用车车型图",
            cover="scene-vehicle.jpg",
            subtitle="按人数行李分档的对客选车指南",
            fields=(
                SceneField("title", "主题标题", "text", required=True, placeholder="例如：日本主流车型 / 悉尼旅游用车"),
                SceneField(
                    "subtitle",
                    "副标 / 定位句",
                    "text",
                    default_value="境外出行车辆一目了然 · 安排以下或同等级车型",
                    placeholder="例如：境外出行车辆一目了然",
                ),
                SceneField(
                    "badge_tag",
                    "资质或亮点短标签（可选，仅真实提供时填写）",
                    "text",
                    placeholder="例如：绿牌合法运营车辆",
                ),
                SceneField(
                    "bg_tone",
                    "背景明暗版本",
                    "select",
                    default_value="light",
                    options=(
                        SceneOption("light", "浅色通透版（晴日低细节地标，默认）"),
                        SceneOption("dark", "深色沉稳版（黄昏/城市天际线夜景）"),
                    ),
                ),
                SceneField(
                    "tiers",
                    "车型档位列表（一行一档：座别车型｜人数｜行李｜参考车型/适用人群）",
                    "list",
                    required=True,
                    placeholder="例如：7座 丰田埃尔法｜4人或以内｜4件24寸行李｜适合小家庭、贵宾接待",
                    max_items=6,
                ),
                SceneField(
                    "disclaimer",
                    "底部免责与温馨提示",
                    "text",
                    default_value=_DEFAULT_VEHICLE_DISCLAIMER,
                    placeholder=_DEFAULT_VEHICLE_DISCLAIMER,
                ),
                SceneField("reference_image", "上传车型实拍图（可选）", "image"),
                SceneField("size", "画幅比例", "size", required=True, options=_VEHICLE_SIZE_OPTIONS),
            ),
            template=(
                "制作一张6人游目的地用车/车型介绍海报。\n"
                "主题标题：{{title}}\n副标题：{{subtitle}}\n资质标签：{{badge_tag}}\n"
                "背景版本：{{bg_tone}}\n车型档位：\n{{tiers}}\n底部提示：{{disclaimer}}"
            ),
            default_size="1088x2240",
            submit_kind="generate",
            submit_label="生成车型图",
        ),
    ),
    PromptRecipe(
        id="product-compare-poster",
        version=BRAND_SPEC_VERSION,
        title="产品对比海报",
        category="优势转化",
        summary=(
            "A1 默认实色双卡紧贴基准版式：左强右弱五维拉开差距、"
            "头卡接缝固定圆形 VS 徽章、左右条目严格逐行一一对应。"
        ),
        mode="generate",
        guidance=(
            "左右两栏条目数量必须严格相等、按同一维度逐行对应；"
            "A1 默认采用左宽右窄、左高右低的不透明实色双卡紧贴版式。"
        ),
        prompt_suffix=(
            "6人游产品对比海报（v1.9.2 A1 实色卡片基准版式）："
            "顶部品牌留白 → 居中标题组 → 左右紧贴无缝隙不透明大圆角实色双卡"
            "（左卡宽高均大于右卡呈左高右低，两张头卡标题栏接缝正中固定浅米白圆形衬线 VS 徽章，"
            "头卡标题栏比内容区同色系深一档微渐变）；"
            "左头卡标题前置扁平暖金点赞手势（无发光、不用钻石），"
            "左栏每行前置浅米白实心圆底座+主题色对勾徽章，右栏无任何图标且灰字弱化；"
            "左右条目数量严格相等、逐行一一配对，同行高度取内容多的一侧且矮侧顶部对齐，横向细分隔线左右贯通；"
            "标题与左栏条目名走宋体衬线，说明与对照侧走思源黑体 Regular 细字重；底部预留干净品牌留白。"
        ),
        default_size="1088x2240",
        recommended_keywords=("A1实色双卡", "左强右弱", "逐行严格配对", "接缝固定VS"),
        scene_card=SceneCard(
            order=4,
            title="产品对比图",
            cover="scene-compare.jpg",
            subtitle="6人游定制 vs 传统跟团 / 双产品对照",
            fields=(
                SceneField(
                    "title",
                    "对比主标题",
                    "text",
                    required=True,
                    placeholder="例如：摩洛哥私家定制 vs 传统大巴团",
                ),
                SceneField(
                    "subtitle",
                    "副标题胶囊",
                    "text",
                    default_value="产品对比 · 一眼看懂核心差异",
                    placeholder="例如：产品对比",
                ),
                SceneField(
                    "color_route",
                    "冷暖配色路线（跟随目的地）",
                    "select",
                    default_value="warm",
                    options=(
                        SceneOption("warm", "暖色路线（南欧/非洲/沙漠：左卡暖红赭陶土 vs 右卡奶油浅米）"),
                        SceneOption("cool", "冷色路线（海岛/北欧/城市蓝调：左卡深海军蓝 vs 右卡极浅冷灰）"),
                    ),
                ),
                SceneField(
                    "our_header",
                    "左栏我方头卡标题",
                    "text",
                    required=True,
                    default_value="6人游私家定制小团",
                    placeholder="例如：6人游私家定制",
                ),
                SceneField(
                    "other_header",
                    "右栏对照方头卡标题",
                    "text",
                    required=True,
                    default_value="传统常规跟团游",
                    placeholder="例如：市面常规大巴团",
                ),
                SceneField(
                    "our_items",
                    "我方优势条目（左栏，与右栏逐行一一对应）",
                    "list",
                    required=True,
                    placeholder="例如：1家1车私密出行｜随走随停不凑团",
                    max_items=10,
                ),
                SceneField(
                    "other_items",
                    "对照方条目（右栏，行数须与左栏一致）",
                    "list",
                    required=True,
                    placeholder="例如：30人以上大巴拼团｜集合等待耗时长",
                    max_items=10,
                ),
                SceneField(
                    "footer_note",
                    "底部说明（可选）",
                    "text",
                    placeholder="例如：*具体行程细节可详询专属旅行顾问",
                ),
                SceneField(
                    "itinerary_id",
                    "产品/行程 ID（选填）",
                    "text",
                    placeholder="例如：100654（留空则不显示右上角编号）",
                ),
                SceneField("size", "画幅比例", "size", required=True, options=_COMPARE_SIZE_OPTIONS),
            ),
            template=(
                "制作一张6人游产品对比海报（A1 实色双卡基准版式）。\n"
                "主标题：{{title}}\n副标题：{{subtitle}}\n配色路线：{{color_route}}\n"
                "左栏头卡：{{our_header}}\n右栏头卡：{{other_header}}\n"
                "我方条目：\n{{our_items}}\n对照方条目：\n{{other_items}}\n底部说明：{{footer_note}}"
            ),
            default_size="1088x2240",
            submit_kind="generate",
            submit_label="生成对比海报",
        ),
    ),
    PromptRecipe(
        id="list-ranking",
        version=BRAND_SPEC_VERSION,
        title="清单/榜单",
        category="信息海报",
        summary="适合 TOP10、推荐清单与主题盘点长图，严格遵守宋体标题层级与留白呼吸感。",
        mode="generate",
        guidance="填写清晰的榜单标题和精炼条目，避免单条信息过载；上下保留干净品牌留白。",
        prompt_suffix=(
            "6人游信息盘点/榜单海报（v1.9.2）：全幅通透目的地氛围背景与同源信息层自然衔接；"
            "主标题与条目小标题采用思源宋体加粗衬线，说明文字与编号采用思源黑体 Regular 细字重；"
            "网格基线对齐、行距宽松、留白稳定，上下预留干净品牌留白，严禁文字遮挡、粗黑方块字与虚构 Logo。"
        ),
        default_size="1088x2240",
        recommended_keywords=("精致海报", "色彩克制", "高级旅行", "电影光影"),
        scene_card=SceneCard(
            order=5,
            title="清单/榜单",
            cover="scene-ranking.jpg",
            subtitle="TOP10、推荐盘点信息长图",
            fields=(
                SceneField("title", "榜单标题", "text", required=True, placeholder="例如：欧洲亲子博物馆 TOP10"),
                SceneField(
                    "items",
                    "条目列表",
                    "list",
                    required=True,
                    placeholder="一行一个条目",
                    max_items=15,
                ),
                SceneField(
                    "style",
                    "风格",
                    "chips",
                    options=tuple(
                        SceneOption(keyword, keyword) for keyword in ("高级旅行", "精致海报", "色彩克制", "电影光影")
                    ),
                ),
                SceneField(
                    "itinerary_id",
                    "产品/行程 ID（选填）",
                    "text",
                    placeholder="例如：100654（留空则不显示右上角编号）",
                ),
                SceneField("size", "尺寸", "size", required=True, options=_POSTER_SIZE_OPTIONS),
            ),
            template="制作一张6人游清单或榜单海报。\n榜单标题：{{title}}\n条目：\n{{items}}\n视觉风格：{{style}}",
            default_size="1088x2240",
            submit_kind="generate",
            submit_label="生成榜单",
        ),
    ),
    PromptRecipe(
        id="image-edit",
        version=BRAND_SPEC_VERSION,
        title="改一张图",
        category="图像编辑",
        summary="严格遵循模式C局部保留原则：换字、调色、去杂物，或一键生成供 Canva 排版的干净无字底图。",
        mode="generate",
        guidance="明确写出需要修改的局部内容；若需导入 Canva 二次排字，可直接点选“出无字底图（去字留底）”。",
        prompt_suffix=(
            "6人游局部改稿纪律（v1.9.2）：以保留原设计为第一原则，仅修改明确指定的内容；"
            "未点名的主视觉背景、主体身份、版式对齐、已确认文案、色彩明暗与上下品牌留白严格保持不变；严禁非等比拉伸或黑边。"
        ),
        default_size="auto",
        recommended_keywords=("出无字底图（去字留底）", "只改指定文字", "去杂物", "边缘干净", "统一色调"),
        scene_card=SceneCard(
            order=6,
            title="改一张图",
            cover="scene-edit.jpg",
            subtitle="局部改字调色 / 一键出无字底图",
            fields=(
                SceneField("image", "图片", "image", required=True),
                SceneField(
                    "instruction",
                    "想改哪里",
                    "textarea",
                    required=True,
                    placeholder="例如：只把主标题改为“初雪喀纳斯”，价格改为“23800”，其余背景和版式完全保持不变",
                ),
                SceneField(
                    "quick_actions",
                    "快捷要求",
                    "chips",
                    options=tuple(
                        SceneOption(keyword, keyword)
                        for keyword in (
                            "出无字底图（去字留底）",
                            "只改指定文字",
                            "只改背景",
                            "去杂物",
                            "边缘干净",
                            "统一色调",
                        )
                    ),
                ),
            ),
            template="{{instruction}}\n补充要求：{{quick_actions}}",
            default_size="auto",
            submit_kind="edit",
            submit_label="开始改图",
        ),
    ),
    PromptRecipe(
        id="free-create",
        version=BRAND_SPEC_VERSION,
        title="自由创作",
        category="自由创作",
        summary="自然语言直接描述需求，自动兜底 6人游高端摄影质感、宋体主导字体分工与上下品牌留白规范。",
        mode="generate",
        guidance="用自然语言写明目的地、主体、氛围、比例和需要上屏的文案。",
        prompt_suffix=(
            "符合6人游高端定制旅行杂志广告品质：真实自然摄影质感，主背景通透不压暗，宋体标题+细黑说明层级清晰，"
            "顶部与底部预留干净品牌留白，严格保留用户指定文案，不生成伪 Logo 或水印。"
        ),
        default_size="1088x2240",
        recommended_keywords=(),
        scene_card=SceneCard(
            order=7,
            title="自由创作",
            cover="scene-free.jpg",
            subtitle="自然语言自由描述（自动注入6人游品牌规范）",
            fields=(
                SceneField(
                    "prompt",
                    "提示词",
                    "textarea",
                    required=True,
                    placeholder="描述你想生成的旅行海报或视觉画面",
                ),
                SceneField(
                    "itinerary_id",
                    "产品/行程 ID（选填）",
                    "text",
                    placeholder="例如：100654（留空则不显示右上角编号）",
                ),
                SceneField("size", "尺寸", "size", required=True, options=_POSTER_SIZE_OPTIONS),
            ),
            template="{{prompt}}",
            default_size="1088x2240",
            submit_kind="generate",
            submit_label="开始生成",
        ),
    ),
    PromptRecipe(
        id="hotel-texture",
        version=BRAND_SPEC_VERSION,
        title="酒店质感",
        category="高端住宿",
        summary="适合奢华度假村、野奢营地、极光玻璃屋与精品酒店视觉，突出建筑与自然关系及静谧松弛感。",
        mode="generate",
        guidance="提示词里写明空间类型、自然景观框景、材质细节、光线时段与需要上屏的酒店名/权益。",
        prompt_suffix=(
            "6人游奢华度假酒店视觉（v1.9.2）：精品酒店商业实拍质感，真实空间尺度与木材/石材/织物细节，柔和自然光影通透不压暗；"
            "大标题与酒店/房型名采用思源宋体衬线加粗，说明采用思源黑体细字重；"
            "顶部与底部预留干净品牌留白，拒绝样板间塑料感与伪 Logo。"
        ),
        default_size="1088x2240",
        recommended_keywords=("酒店质感", "色彩克制", "精致海报"),
    ),
    PromptRecipe(
        id="wild-retreat",
        version=BRAND_SPEC_VERSION,
        title="山野度假",
        category="自然度假",
        summary="适合草原游猎、极地冰雪、徒步营地与轻奢自然探索产品，强调前中远三层真实地貌与呼吸感。",
        mode="generate",
        guidance="提示词里写清地貌、季节时段、前景框景与中远景主体层次。",
        prompt_suffix=(
            "6人游山野自然探索海报（v1.9.2）：真实自然地貌前中远三层空间纵深，柔和可信自然光影，人物尺度自然不摆拍；"
            "宋体衬线大标题与细黑说明拉开对比，局部同源渐变承托文字，保留天空原本明度，上下预留干净品牌留白。"
        ),
        default_size="1088x2240",
        recommended_keywords=("山野度假", "高级旅行", "电影光影"),
    ),
    PromptRecipe(
        id="route-map-comic",
        version=BRAND_SPEC_VERSION,
        title="漫画路线图",
        category="行程路线",
        summary="适合经纬度精准投影 + SVG 矢量站点叠加的漫画路线图（专业模式行程路线面板使用）。",
        mode="itinerary",
        guidance="粘贴真实日期、地点、交通和活动，补充地理校验要求；不要用具体旧客户行程当模板。",
        prompt_suffix=(
            "水彩漫画路线图；真实地图相对位置准确；每日日期完整；每段路线有交通方式和距离说明；"
            "地标小插画精致；路线清晰不缠绕；不要为了好看交换地点位置。"
        ),
        default_size="1792x1792",
        recommended_keywords=("漫画路线图", "地理真实", "日期完整"),
    ),
)


def list_prompt_recipes() -> list[dict[str, Any]]:
    return [recipe.public_dict() for recipe in _RECIPES]


def get_prompt_recipe(recipe_id: str) -> PromptRecipe | None:
    normalized = recipe_id.strip()
    for recipe in _RECIPES:
        if recipe.id == normalized:
            return recipe
    return None


def recipe_public_dict(recipe_id: str) -> dict[str, Any] | None:
    recipe = get_prompt_recipe(recipe_id)
    return recipe.public_dict() if recipe else None
