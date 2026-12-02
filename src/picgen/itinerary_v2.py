from __future__ import annotations

import asyncio
import hashlib
import io
import logging
import math
import re
import unicodedata
from pathlib import Path
from typing import Any, Literal

import httpx
from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps

from picgen.gazetteer import (
    DOMESTIC_DEPARTURE_GATEWAYS,
    fold_suburb_or_hotel_to_hub,
    lookup_gazetteer_place,
)
from picgen.restricted_destinations import (
    append_restricted_destination_guard,
    contains_restricted_destination_text,
    coordinates_in_restricted_destination,
    stop_has_restricted_destination,
)

logger = logging.getLogger(__name__)

ItineraryV2Style = Literal["editorial", "watercolor", "vintage", "midnight"]
ItineraryV2Layout = Literal["auto", "full-map", "map-journal"]

LEGACY_STYLE_TO_V2: dict[str, ItineraryV2Style] = {
    "editorial": "editorial",
    "premium": "editorial",
    "watercolor": "watercolor",
    "comic": "watercolor",
    "vintage": "vintage",
    "classic": "vintage",
    "midnight": "midnight",
    "dark": "midnight",
}

SUPPORTED_V2_SIZES: dict[str, tuple[int, int]] = {
    "1088x2240": (1088, 2240),
    "1152x1536": (1152, 1536),
    "1024x1024": (1024, 1024),
    "1536x1024": (1536, 1024),
    # Legacy dropdown aliases mapped cleanly to native distortion-free ratios
    "1792x1792": (1024, 1024),
    "1920x1088": (1536, 1024),
}

ARCGIS_TERRAIN_TILE_URL = (
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Terrain_Base/MapServer/tile/{z}/{y}/{x}"
)
ARCGIS_RELIEF_TILE_URL = (
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}"
)
PHOTON_GEOCODE_URL = "https://photon.komoot.io/api/"

_GEOCODE_MEMORY_CACHE: dict[str, list[dict[str, Any]]] = {}

_COORD_LINE_RE = re.compile(
    r"^\s*@坐标[:：]\s*(.+?)\s*[,，]\s*(-?\d+(?:\.\d+)?)\s*[,，]\s*(-?\d+(?:\.\d+)?)(?:\s*[,，]\s*(.*))?\s*$"
)
_DATED_PREFIX_RE = re.compile(
    r"^\s*(?:[-*•]\s*)?("
    r"(?:D\s*\d+)|(?:Day\s*\d+)|(?:第[一二三四五六七八九十百\d]+天)|"
    r"(?:\d{1,2}\s*月\s*\d{1,2}\s*日?)|"
    r"(?:\d{1,2}\s*[/.]\s*\d{1,2}(?!\d))"
    r")\s*(?:[：:｜|、，,\s]+)(.+)$",
    re.IGNORECASE,
)
_BOILERPLATE_HEADER_RE = re.compile(
    r"^(?:制作一张6人游|版式变体|主标题|副标题|标题|地图标题建议|出行日期|目的地/主题|"
    r"地点与地理校验|地理校验|画面要求|程序坐标|行程基础信息|客户偏好|逐日行程)[:：]?",
    re.IGNORECASE,
)
_CITIES_LINE_RE = re.compile(r"^\s*途经城市[:：]\s*(.+)$")
_INSTRUCTION_ROW_RE = re.compile(
    r"^(?:[-*•]\s*)?(?:必须|不要|不得|禁止|请|如果|每两个|每段|左上角|日期必须|风格|画面|程序|地图准确性|交通工具)"
)
_ROUTE_SPLIT_RE = re.compile(
    r"\s*(?:"
    r"→|->|⇒|↔|<->|"
    r"[—–―－~～]|"
    r"(?<=[\u4e00-\u9fff])-(?=[\u4e00-\u9fff])|"
    r"\s+-\s+|"
    r"驱车前往|乘车前往|乘船前往|搭乘火车前往|飞往|前往|抵达|到达|返回|途经|经停|"
    r"(?<!\d)/(?!\d)|"
    r"[、，,+]"
    r")\s*"
)
_LEADING_STOP_NOISE_RE = re.compile(
    r"^(?:早上|上午|中午|下午|傍晚|晚上|全天|今日|当日|当天|从|由|在|于|游览|游玩|打卡|探访|参观|漫步|入住|夜宿|宿|住)\s*"
)
_TRAILING_STOP_NOISE_RE = re.compile(
    r"\s*(?:出发|启程|返程|送机|接机|一日游|半日游|深度游|巡礼|自由活动|休整|初印象|市区游览|周边游览|观光)$"
)
_NON_PLACE_ACTIVITY_RE = re.compile(
    r"(?:自由活动|休整|初印象|接机|送机|退房|办理入住|特色餐|欢迎晚宴|下午茶|午餐|晚餐|早餐|"
    r"漫步|体验|旅拍|美拍|购物|奥特莱斯|温暖的家|原居地|国内|家园|机场集合|全天自由|"
    r"景点[ABCD]|城市\s*[ABCD]|小镇\s*[ABCD]|景区\s*[ABCD]|酒店\s*[ABCD])$",
    re.IGNORECASE,
)

STYLE_PALETTES: dict[ItineraryV2Style, dict[str, Any]] = {
    "editorial": {
        "label": "凝脂浮雕·高定杂志",
        "canvas_bg": (246, 241, 231),
        "card_bg": (251, 248, 241, 242),
        "card_border": (208, 194, 172),
        "land_tint": (244, 237, 224),
        "sea_tint": (208, 225, 234),
        "ink_primary": (42, 33, 27),
        "ink_secondary": (108, 91, 76),
        "accent": (156, 56, 43),
        "route_main": (156, 56, 43),
        "route_glow": (248, 242, 232, 210),
        "route_flight": (176, 128, 68),
        "pin_fill": (156, 56, 43),
        "pin_spur": (176, 128, 68),
        "pin_text": (255, 251, 245),
        "halo": (248, 244, 236),
    },
    "watercolor": {
        "label": "晴空水彩·蔚蓝手绘",
        "canvas_bg": (247, 246, 240),
        "card_bg": (252, 251, 247, 240),
        "card_border": (190, 209, 220),
        "land_tint": (247, 241, 226),
        "sea_tint": (182, 220, 238),
        "ink_primary": (29, 46, 66),
        "ink_secondary": (84, 105, 124),
        "accent": (198, 74, 49),
        "route_main": (198, 74, 49),
        "route_glow": (250, 248, 242, 215),
        "route_flight": (56, 122, 168),
        "pin_fill": (198, 74, 49),
        "pin_spur": (56, 122, 168),
        "pin_text": (255, 255, 255),
        "halo": (250, 249, 244),
    },
    "vintage": {
        "label": "传世羊皮·古典探险",
        "canvas_bg": (237, 225, 201),
        "card_bg": (244, 235, 216, 240),
        "card_border": (172, 148, 114),
        "land_tint": (236, 222, 194),
        "sea_tint": (194, 210, 209),
        "ink_primary": (54, 37, 24),
        "ink_secondary": (112, 86, 62),
        "accent": (136, 44, 34),
        "route_main": (136, 44, 34),
        "route_glow": (240, 229, 207, 210),
        "route_flight": (142, 102, 52),
        "pin_fill": (136, 44, 34),
        "pin_spur": (122, 92, 54),
        "pin_text": (250, 243, 228),
        "halo": (241, 231, 210),
    },
    "midnight": {
        "label": "极夜流金·奢华黑金",
        "canvas_bg": (16, 24, 38),
        "card_bg": (24, 35, 54, 238),
        "card_border": (148, 122, 76),
        "land_tint": (34, 46, 66),
        "sea_tint": (14, 23, 38),
        "ink_primary": (245, 236, 218),
        "ink_secondary": (188, 174, 148),
        "accent": (226, 188, 114),
        "route_main": (230, 191, 116),
        "route_glow": (16, 24, 38, 215),
        "route_flight": (146, 186, 222),
        "pin_fill": (218, 176, 98),
        "pin_spur": (130, 168, 204),
        "pin_text": (18, 24, 36),
        "halo": (18, 27, 42),
    },
}


def normalize_v2_style(value: str | None) -> ItineraryV2Style:
    cleaned = str(value or "").strip().lower()
    return LEGACY_STYLE_TO_V2.get(cleaned, "editorial")


def normalize_v2_layout(value: str | None) -> ItineraryV2Layout:
    cleaned = str(value or "").strip().lower()
    if cleaned in ("full-map", "standalone-map", "map"):
        return "full-map"
    if cleaned in ("map-journal", "map-overview", "journal"):
        return "map-journal"
    return "auto"


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    radius = 6371.0
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * radius * math.asin(min(1.0, math.sqrt(a)))


def _norm_place_key(value: str) -> str:
    return re.sub(r"\s+", " ", unicodedata.normalize("NFKC", str(value or "")).strip().lower())


def _compact_day_label(raw_date: str, index: int) -> str:
    text = re.sub(r"\s+", "", str(raw_date or "").strip())
    if not text:
        return f"D{index}"
    m_month_day = re.match(r"^(\d{1,2})月(\d{1,2})日?$", text)
    if m_month_day:
        return f"{int(m_month_day.group(1))}.{int(m_month_day.group(2))}"
    m_slash = re.match(r"^(\d{1,2})[/.](\d{1,2})$", text)
    if m_slash:
        return f"{int(m_slash.group(1))}.{int(m_slash.group(2))}"
    m_day_en = re.match(r"^(?:day|d)(\d+)$", text, re.IGNORECASE)
    if m_day_en:
        return f"D{int(m_day_en.group(1))}"
    return text[:10]


def _detect_transport_mode(text: str) -> str:
    if re.search(r"飞机|直飞|航班|飞往|国际航班|航空|✈", text):
        return "flight"
    if re.search(r"高铁|火车|列车|新干线|冰川快车|金色山口|动车|欧洲之星|TGV", text, re.IGNORECASE):
        return "train"
    if re.search(r"游轮|邮轮|轮渡|渡轮|快艇|乘船|游船", text):
        return "ship"
    return "car"


def _clean_place_candidate(raw_token: str) -> str:
    token = unicodedata.normalize("NFKC", str(raw_token or "")).strip()
    if not token:
        return ""
    token = re.sub(r"（[^）]*）|\([^)]*\)|【[^】]*】|\[[^\]]*\]", "", token).strip()
    for field_prefix in ("入住", "参考酒店", "酒店", "交通方式", "交通", "当天重点", "今日重点", "重点", "活动"):
        idx = token.find(f"{field_prefix}:")
        if idx < 0:
            idx = token.find(f"{field_prefix}：")
        if idx == 0:
            return ""
        if idx > 0:
            token = token[:idx].strip()
    for sep_word in ("全天", "半天", "自由活动", "一日游", "深度游", "巡礼", "私教"):
        sep_idx = token.find(sep_word)
        if sep_idx >= 2:
            token = token[:sep_idx].strip()
    token = _LEADING_STOP_NOISE_RE.sub("", token).strip()
    token = _TRAILING_STOP_NOISE_RE.sub("", token).strip()
    token = token.strip("·•—–-_:：；;，,。！？!?\t ")
    if len(token) < 2 or len(token) > 36:
        return ""
    if _INSTRUCTION_ROW_RE.search(token) or _NON_PLACE_ACTIVITY_RE.search(token):
        return ""
    if re.fullmatch(r"[0-9./-]+", token):
        return ""
    return token


def _split_places_from_route_segment(segment: str) -> list[str]:
    text = unicodedata.normalize("NFKC", str(segment or "")).strip()
    if not text:
        return []
    text = re.sub(r"（[^）]*）|\([^)]*\)", " ", text)
    # Handle "·" specially: in "伦敦 · 牛津大学城 · 科茨沃尔德", dots separate places;
    # in "抵达伦敦 · 泰晤士河畔漫步", the second half is an activity phrase.
    if "·" in text and not re.search(r"→|->|[—–―－]|(?<=[\u4e00-\u9fff])-(?=[\u4e00-\u9fff])", text):
        dot_parts = [p.strip() for p in text.split("·") if p.strip()]
        if len(dot_parts) >= 2:
            matched_places: list[str] = []
            for idx, part in enumerate(dot_parts):
                cleaned = _clean_place_candidate(part)
                if not cleaned:
                    continue
                if idx == 0 or lookup_gazetteer_place(cleaned) is not None:
                    matched_places.append(cleaned)
            if matched_places:
                return matched_places
            text = dot_parts[0]

    raw_tokens = _ROUTE_SPLIT_RE.split(text)
    places: list[str] = []
    for raw in raw_tokens:
        cleaned = _clean_place_candidate(raw)
        if cleaned:
            places.append(cleaned)
    return places


def _font_safe_text(text: str) -> str:
    """Replace punctuation missing from ZCOOLXiaoWei-Regular.ttf so tofu boxes never appear."""
    cleaned = str(text or "")
    cleaned = cleaned.replace("·", " • ").replace("→", " — ").replace("->", " — ").replace("…", "..")
    cleaned = re.sub(r"\s{2,}", " ", cleaned).strip()
    return cleaned


def _declutter_resolved_hubs_for_scale(
    hubs: list[dict[str, Any]],
    legs: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[str]]:
    """Fold micro-stops (<3.8% of total route span) into their adjacent hub on macro continental maps."""
    ok_hubs = [h for h in hubs if h.get("status") == "ok"]
    if len(ok_hubs) <= 8:
        return hubs, legs, []

    max_span_km = 0.0
    for i in range(len(ok_hubs)):
        for j in range(i + 1, len(ok_hubs)):
            max_span_km = max(
                max_span_km,
                haversine_km(
                    float(ok_hubs[i]["lat"]),
                    float(ok_hubs[i]["lng"]),
                    float(ok_hubs[j]["lat"]),
                    float(ok_hubs[j]["lng"]),
                ),
            )
    # Only declutter macro routes (>650km) with >8 hubs; regional routes keep every village
    min_sep_km = max_span_km * 0.026
    if max_span_km < 650.0 or min_sep_km < 22.0:
        return hubs, legs, []

    kept: list[dict[str, Any]] = []
    old_idx_to_new_idx: dict[int, int] = {}
    declutter_notes: list[str] = []

    for pos, h in enumerate(hubs):
        is_terminal = pos == 0 or pos == len(hubs) - 1
        if h.get("status") != "ok" or not kept or is_terminal:
            new_h = {**h, "index": len(kept) + 1, "dates": list(h.get("dates") or [])}
            kept.append(new_h)
            old_idx_to_new_idx[int(h["index"])] = new_h["index"]
            continue

        # Check distance against already-kept hubs (prevent crowding in dense mountain/lake valleys)
        nearest_kept: dict[str, Any] | None = None
        nearest_km = 1e9
        for kh in kept:
            if kh.get("status") != "ok":
                continue
            d_km = haversine_km(float(h["lat"]), float(h["lng"]), float(kh["lat"]), float(kh["lng"]))
            if d_km < nearest_km:
                nearest_km = d_km
                nearest_kept = kh

        if nearest_kept is not None and nearest_km < min_sep_km and len(kept) >= 2:
            for d in h.get("dates") or []:
                if d and d not in nearest_kept["dates"]:
                    nearest_kept["dates"].append(d)
            nearest_kept["stay_label"] = _merge_stay_dates(nearest_kept["dates"])
            if len(str(h.get("landmark") or "")) > len(str(nearest_kept.get("landmark") or "")):
                nearest_kept["landmark"] = h["landmark"]
            old_idx_to_new_idx[int(h["index"])] = int(nearest_kept["index"])
            declutter_notes.append(f"大尺度地图防重叠：近邻点「{h['name']}」已合并至「{nearest_kept['name']}」")
        else:
            new_h = {**h, "index": len(kept) + 1, "dates": list(h.get("dates") or [])}
            kept.append(new_h)
            old_idx_to_new_idx[int(h["index"])] = new_h["index"]

    rebuilt_legs: list[dict[str, Any]] = []
    seen_pairs: set[tuple[int, int]] = set()
    kept_spur_indices = {int(kh["index"]) for kh in kept if kh.get("is_spur")}
    for leg in legs:
        u_new = old_idx_to_new_idx.get(int(leg["from_index"]))
        v_new = old_idx_to_new_idx.get(int(leg["to_index"]))
        if u_new is None or v_new is None or u_new == v_new:
            continue
        pair = (
            (min(u_new, v_new), max(u_new, v_new))
            if (u_new in kept_spur_indices or v_new in kept_spur_indices)
            else (u_new, v_new)
        )
        if pair in seen_pairs:
            continue
        seen_pairs.add(pair)
        rebuilt_legs.append(
            {
                "from_index": u_new,
                "to_index": v_new,
                "kind": leg["kind"],
                "transport": leg["transport"],
            }
        )

    return kept, rebuilt_legs, declutter_notes


def _merge_stay_dates(dates: list[str]) -> str:
    unique_dates: list[str] = []
    for d in dates:
        if d and d not in unique_dates:
            unique_dates.append(d)
    if not unique_dates:
        return ""
    if len(unique_dates) == 1:
        return unique_dates[0]
    return f"{unique_dates[0]}-{unique_dates[-1]}"


def extract_and_consolidate_itinerary(
    *,
    description: str,
    title: str = "",
    subtitle: str = "",
    explicit_hubs: list[dict[str, Any]] | None = None,
    exclude_long_haul_gateway: bool = True,
) -> dict[str, Any]:
    """Parse raw consultant itinerary text into deduplicated hubs, legs, and daily journal."""
    raw_lines = [line.strip() for line in str(description or "").splitlines() if line.strip()]
    coord_overrides: dict[str, tuple[float, float, str]] = {}
    cities_header_stops: list[str] = []
    dated_rows: list[dict[str, Any]] = []
    undated_candidate_lines: list[str] = []
    extracted_title = str(title or "").strip()
    extracted_subtitle = str(subtitle or "").strip()

    for line in raw_lines:
        coord_match = _COORD_LINE_RE.match(line)
        if coord_match:
            raw_name = coord_match.group(1).strip()
            if "," in raw_name or "，" in raw_name:
                raw_name = re.split(r"[,，]", raw_name, maxsplit=1)[-1].strip()
            coord_overrides[_norm_place_key(raw_name)] = (
                float(coord_match.group(2)),
                float(coord_match.group(3)),
                (coord_match.group(4) or "").strip(),
            )
            continue

        cities_match = _CITIES_LINE_RE.match(line)
        if cities_match:
            cities_header_stops.extend(_split_places_from_route_segment(cities_match.group(1)))
            continue

        if not extracted_title and line.startswith(("主标题：", "主标题:")):
            extracted_title = line.split("：", 1)[-1].split(":", 1)[-1].strip()
            continue
        if not extracted_subtitle and line.startswith(("副标题：", "副标题:", "出行日期：", "出行日期:")):
            extracted_subtitle = line.split("：", 1)[-1].split(":", 1)[-1].strip()
            continue

        if _BOILERPLATE_HEADER_RE.match(line) or _INSTRUCTION_ROW_RE.match(line):
            continue

        dated_match = _DATED_PREFIX_RE.match(line)
        if dated_match:
            raw_day = dated_match.group(1)
            body = dated_match.group(2).strip()
            day_label = _compact_day_label(raw_day, len(dated_rows) + 1)
            transport = _detect_transport_mode(line)
            clauses = [c.strip() for c in re.split(r"[；;｜|]", body) if c.strip()]
            route_clause = clauses[0] if clauses else body
            for clause in clauses:
                if re.search(r"→|->|[—–―－]|前往|抵达|飞往", clause) and not clause.startswith(
                    ("交通", "入住", "重点")
                ):
                    route_clause = clause
                    break
            places = _split_places_from_route_segment(route_clause)
            highlight = ""
            for clause in clauses[1:]:
                if clause.startswith(("当天重点", "今日重点", "重点", "活动")):
                    highlight = re.sub(r"^[^：:]+[：:]\s*", "", clause).strip()
                    break
            if not highlight and "·" in body:
                tail = body.split("·", 1)[-1].strip()
                if tail and tail not in places:
                    highlight = tail[:36]
            summary_route = " → ".join(places[:4]) if places else re.sub(r"（[^）]*）|\([^)]*\)", "", route_clause)[:28]
            dated_rows.append(
                {
                    "day_label": day_label,
                    "raw_day": raw_day.strip(),
                    "places": places,
                    "transport": transport,
                    "route_summary": summary_route.strip(),
                    "highlight": highlight,
                }
            )
        else:
            undated_candidate_lines.append(line)

    # Build raw ordered stop sequence
    raw_sequence: list[dict[str, Any]] = []
    if cities_header_stops:
        for idx, place_name in enumerate(cities_header_stops):
            raw_sequence.append({"name": place_name, "date": "", "transport": "car" if idx else ""})
    if dated_rows:
        if not raw_sequence:
            for row in dated_rows:
                for p_idx, place_name in enumerate(row["places"]):
                    raw_sequence.append(
                        {
                            "name": place_name,
                            "date": row["day_label"],
                            "transport": row["transport"] if p_idx == 0 else "car",
                        }
                    )
        else:
            # Attach stay dates from dated_rows onto matching cities_header_stops
            for row in dated_rows:
                for place_name in row["places"]:
                    for item in raw_sequence:
                        if _norm_place_key(item["name"]) == _norm_place_key(place_name) and not item["date"]:
                            item["date"] = row["day_label"]
    elif not raw_sequence and undated_candidate_lines:
        for line in undated_candidate_lines:
            transport = _detect_transport_mode(line)
            for place_name in _split_places_from_route_segment(line):
                raw_sequence.append({"name": place_name, "date": "", "transport": transport})

    # Pre-scan context countries from gazetteer hits so contextual aliases ("圣山" -> "圣米歇尔山") work!
    context_countries: set[str] = set()
    source_items = explicit_hubs if explicit_hubs else raw_sequence
    for item in source_items:
        hit = lookup_gazetteer_place(str(item.get("name") or ""))
        if hit is not None:
            context_countries.add(hit.country)

    # Fold suburbs/airports/hotels and collapse consecutive identical stops
    folded_sequence: list[dict[str, Any]] = []
    folded_notes: list[str] = []
    for item in explicit_hubs if explicit_hubs is not None else raw_sequence:
        raw_name = str(item.get("name") or "").strip()
        if not raw_name:
            continue
        folded_name, fold_note = fold_suburb_or_hotel_to_hub(raw_name)
        gaz_hit = lookup_gazetteer_place(folded_name, context_countries=context_countries)
        canonical_name = gaz_hit.name if gaz_hit is not None else folded_name
        if fold_note and raw_name != canonical_name:
            folded_notes.append(f"已将住宿/门户点「{raw_name}」归并至核心驻点「{canonical_name}」")

        key = _norm_place_key(canonical_name)
        date_val = str(item.get("date") or item.get("stay_label") or "").strip()
        transport_val = str(item.get("transport") or "car").strip() or "car"
        explicit_lat = item.get("lat")
        explicit_lng = item.get("lng")
        if key in coord_overrides and (explicit_lat is None or explicit_lng is None):
            explicit_lat, explicit_lng, ov_tr = coord_overrides[key]
            if ov_tr:
                transport_val = _detect_transport_mode(ov_tr)

        if folded_sequence and _norm_place_key(folded_sequence[-1]["name"]) == key:
            if date_val and date_val not in folded_sequence[-1]["dates"]:
                folded_sequence[-1]["dates"].append(date_val)
            continue

        folded_sequence.append(
            {
                "name": canonical_name,
                "dates": [date_val] if date_val else [],
                "transport": transport_val,
                "lat": float(explicit_lat) if isinstance(explicit_lat, (int, float)) else None,
                "lng": float(explicit_lng) if isinstance(explicit_lng, (int, float)) else None,
                "landmark": str(item.get("landmark") or (gaz_hit.landmark if gaz_hit else "")).strip(),
                "country": str(item.get("country") or (gaz_hit.country if gaz_hit else "")).strip(),
            }
        )

    # Automatic Long-Haul Domestic Departure Gateway Exclusion (only when explicit_hubs not locked by user)
    origin_gateway_note = ""
    if exclude_long_haul_gateway and explicit_hubs is None and len(folded_sequence) >= 3:
        first_name = folded_sequence[0]["name"]
        last_name = folded_sequence[-1]["name"]
        if first_name in DOMESTIC_DEPARTURE_GATEWAYS:
            first_place = lookup_gazetteer_place(first_name)
            trim_end = last_name == first_name or last_name in DOMESTIC_DEPARTURE_GATEWAYS
            core_slice = folded_sequence[1 : -1 if trim_end else len(folded_sequence)]
            core_coords: list[tuple[float, float]] = []
            for s in core_slice:
                if s["lat"] is not None and s["lng"] is not None:
                    core_coords.append((s["lat"], s["lng"]))
                else:
                    g = lookup_gazetteer_place(s["name"], context_countries=context_countries)
                    if g is not None:
                        core_coords.append((g.lat, g.lng))
            if first_place is not None and len(core_coords) >= 2:
                first_hop_km = haversine_km(first_place.lat, first_place.lng, core_coords[0][0], core_coords[0][1])
                max_dest_span_km = 0.0
                for i in range(len(core_coords)):
                    for j in range(i + 1, len(core_coords)):
                        max_dest_span_km = max(
                            max_dest_span_km,
                            haversine_km(core_coords[i][0], core_coords[i][1], core_coords[j][0], core_coords[j][1]),
                        )
                if first_hop_km >= 1850.0 and max_dest_span_km <= first_hop_km * 0.78:
                    folded_sequence = core_slice
                    if trim_end and last_name == first_name:
                        origin_gateway_note = f"{first_name}往返"
                    elif trim_end:
                        origin_gateway_note = f"{first_name}出发 · {last_name}返程"
                    else:
                        origin_gateway_note = f"{first_name}出发"

    # Consolidate into UNIQUE hubs + directed/spur legs so no city EVER gets duplicate pins!
    hub_by_key: dict[str, dict[str, Any]] = {}
    ordered_hubs: list[dict[str, Any]] = []
    sequence_keys: list[str] = []
    sequence_transports: list[str] = []

    for idx, entry in enumerate(folded_sequence):
        key = _norm_place_key(entry["name"])
        sequence_keys.append(key)
        sequence_transports.append("car" if idx == 0 else entry["transport"])
        if key not in hub_by_key:
            hub_obj: dict[str, Any] = {
                "index": len(ordered_hubs) + 1,
                "key": key,
                "name": entry["name"],
                "dates": list(entry["dates"]),
                "transport": "start" if len(ordered_hubs) == 0 else entry["transport"],
                "lat": entry["lat"],
                "lng": entry["lng"],
                "country": entry["country"],
                "landmark": entry["landmark"],
                "is_spur": False,
                "status": "ok" if entry["lat"] is not None and entry["lng"] is not None else "pending",
            }
            hub_by_key[key] = hub_obj
            ordered_hubs.append(hub_obj)
        else:
            existing = hub_by_key[key]
            for d in entry["dates"]:
                if d and d not in existing["dates"]:
                    existing["dates"].append(d)

    # Detect out-and-back day-trip spurs (A -> B -> A where B only appears once)
    key_counts: dict[str, int] = {}
    for k in sequence_keys:
        key_counts[k] = key_counts.get(k, 0) + 1

    spur_keys: set[str] = set()
    for i in range(1, len(sequence_keys) - 1):
        prev_k, curr_k, next_k = sequence_keys[i - 1], sequence_keys[i], sequence_keys[i + 1]
        if prev_k == next_k and curr_k != prev_k and key_counts.get(curr_k, 0) == 1:
            spur_keys.add(curr_k)
            hub_by_key[curr_k]["is_spur"] = True

    # Build clean non-duplicated legs
    legs: list[dict[str, Any]] = []
    seen_undirected_spurs: set[tuple[str, str]] = set()
    seen_directed_legs: set[tuple[str, str]] = set()
    for i in range(1, len(sequence_keys)):
        u_key = sequence_keys[i - 1]
        v_key = sequence_keys[i]
        if u_key == v_key:
            continue
        if u_key in spur_keys or v_key in spur_keys:
            pair = (min(u_key, v_key), max(u_key, v_key))
            if pair in seen_undirected_spurs:
                continue
            seen_undirected_spurs.add(pair)
            anchor_key = v_key if u_key in spur_keys else u_key
            target_key = u_key if u_key in spur_keys else v_key
            legs.append(
                {
                    "from_index": hub_by_key[anchor_key]["index"],
                    "to_index": hub_by_key[target_key]["index"],
                    "kind": "spur",
                    "transport": sequence_transports[i],
                }
            )
        else:
            d_pair = (u_key, v_key)
            if d_pair in seen_directed_legs:
                continue
            seen_directed_legs.add(d_pair)
            legs.append(
                {
                    "from_index": hub_by_key[u_key]["index"],
                    "to_index": hub_by_key[v_key]["index"],
                    "kind": "flight" if sequence_transports[i] == "flight" else "main",
                    "transport": sequence_transports[i],
                }
            )

    for hub in ordered_hubs:
        hub["stay_label"] = _merge_stay_dates(hub["dates"])

    # Auto-synthesize title & subtitle if omitted so user is NEVER blocked
    final_title = extracted_title or "高定私家旅行路线图"
    if not extracted_subtitle:
        if len(dated_rows) >= 2:
            first_raw = dated_rows[0]["raw_day"]
            last_raw = dated_rows[-1]["raw_day"]
            if re.match(r"^\d", first_raw) and re.match(r"^\d", last_raw):
                extracted_subtitle = f"{first_raw} - {last_raw} · {len(dated_rows)}日定制路书"
            else:
                extracted_subtitle = f"{len(dated_rows)}天{max(1, len(dated_rows) - 1)}晚 · 私家定制路书"
        elif len(ordered_hubs) >= 2:
            extracted_subtitle = (
                f"{ordered_hubs[0]['name']} — {ordered_hubs[-1]['name']} · {len(ordered_hubs)}站臻选巡礼"
            )
        else:
            extracted_subtitle = "6人游定制旅行专属路书"
    if origin_gateway_note and origin_gateway_note not in extracted_subtitle:
        extracted_subtitle = f"{extracted_subtitle}（{origin_gateway_note}）"

    daily_journal = [
        {
            "day_label": row["day_label"],
            "route_summary": row["route_summary"],
            "highlight": row["highlight"],
        }
        for row in dated_rows[:18]
    ]

    return {
        "title": final_title,
        "subtitle": extracted_subtitle,
        "origin_gateway_note": origin_gateway_note,
        "context_countries": sorted(context_countries),
        "hubs": ordered_hubs[:20],
        "legs": [leg for leg in legs if leg["from_index"] <= 20 and leg["to_index"] <= 20],
        "daily_journal": daily_journal,
        "notes": folded_notes,
        "explicit_hubs_locked": explicit_hubs is not None,
    }


async def _fetch_photon_and_nominatim_candidates(
    query: str,
    *,
    nominatim_url: str,
    user_agent: str,
) -> list[dict[str, Any]]:
    cache_key = _norm_place_key(query)
    if cache_key in _GEOCODE_MEMORY_CACHE:
        return list(_GEOCODE_MEMORY_CACHE[cache_key])

    candidates: list[dict[str, Any]] = []
    headers = {"User-Agent": user_agent or "PicGenConsole/0.1"}

    # 1. Fast Photon OSM geocoder (no 1 req/s bottleneck, ~400ms)
    if nominatim_url:
        try:
            async with httpx.AsyncClient(timeout=3.5, headers=headers) as http:
                resp = await http.get(PHOTON_GEOCODE_URL, params={"q": query, "limit": 5})
                if resp.status_code == 200:
                    data = resp.json()
                    for feat in data.get("features") or []:
                        geom = feat.get("geometry") or {}
                        coords = geom.get("coordinates") or []
                        props = feat.get("properties") or {}
                        if len(coords) >= 2:
                            lng_v, lat_v = float(coords[0]), float(coords[1])
                            cand = {
                                "lat": lat_v,
                                "lng": lng_v,
                                "name": str(props.get("name") or query),
                                "country": str(props.get("country") or ""),
                                "osm_value": str(props.get("osm_value") or props.get("type") or ""),
                                "source": "photon_osm",
                            }
                            if not stop_has_restricted_destination(cand):
                                candidates.append(cand)
        except Exception:
            pass

    # 2. Fallback to configured Nominatim URL if Photon returned nothing
    if not candidates and nominatim_url:
        try:
            async with httpx.AsyncClient(timeout=4.0, headers=headers) as http:
                resp = await http.get(
                    nominatim_url,
                    params={
                        "q": query,
                        "format": "jsonv2",
                        "limit": 5,
                        "accept-language": "zh-CN,zh,en",
                    },
                )
                if resp.status_code == 200:
                    rows = resp.json()
                    if isinstance(rows, list):
                        for row in rows:
                            if not isinstance(row, dict):
                                continue
                            lat_v = float(row["lat"])
                            lng_v = float(row["lon"])
                            cand = {
                                "lat": lat_v,
                                "lng": lng_v,
                                "name": str(row.get("name") or row.get("display_name") or query),
                                "country": "",
                                "osm_value": str(row.get("type") or row.get("addresstype") or ""),
                                "source": "nominatim_osm",
                            }
                            if not stop_has_restricted_destination(cand):
                                candidates.append(cand)
        except Exception:
            pass

    if candidates:
        _GEOCODE_MEMORY_CACHE[cache_key] = candidates
    return candidates


def _pick_best_candidate_by_spatial_continuity(
    candidates: list[dict[str, Any]],
    *,
    neighbor_coords: list[tuple[float, float]],
    context_countries: set[str],
) -> dict[str, Any] | None:
    if not candidates:
        return None
    best_cand: dict[str, Any] | None = None
    best_score = -1e9
    preferred_types = {"city", "town", "village", "island", "administrative", "peak", "national_park", "attraction"}

    for idx, cand in enumerate(candidates):
        score = 50.0 - idx * 2.5
        osm_type = str(cand.get("osm_value") or "").lower()
        if osm_type in preferred_types:
            score += 18.0
        cand_country = str(cand.get("country") or "")
        if cand_country and any(c in cand_country or cand_country in c for c in context_countries):
            score += 32.0
        if neighbor_coords:
            avg_dist = sum(
                haversine_km(float(cand["lat"]), float(cand["lng"]), n_lat, n_lng) for n_lat, n_lng in neighbor_coords
            ) / len(neighbor_coords)
            score -= min(55.0, avg_dist / 85.0)
        if score > best_score:
            best_score = score
            best_cand = cand
    return best_cand


async def resolve_itinerary_v2_hubs_async(
    plan: dict[str, Any],
    *,
    nominatim_url: str = "https://nominatim.openstreetmap.org/search",
    user_agent: str = "PicGenConsole/0.1",
) -> dict[str, Any]:
    """Resolve all hubs via L1 Offline Gazetteer (0ms) + L2 Spatial-Continuity GIS."""
    hubs: list[dict[str, Any]] = [dict(h) for h in plan.get("hubs", [])]
    context_countries: set[str] = set(plan.get("context_countries") or [])

    # Pass 1: Resolve explicit coordinates & L1 Gazetteer (0ms)
    for hub in hubs:
        if isinstance(hub.get("lat"), (int, float)) and isinstance(hub.get("lng"), (int, float)):
            if coordinates_in_restricted_destination(hub["lat"], hub["lng"]):
                hub["status"] = "restricted"
                continue
            gaz = lookup_gazetteer_place(hub["name"], context_countries=context_countries)
            if gaz is not None:
                hub["landmark"] = hub.get("landmark") or gaz.landmark
                hub["country"] = hub.get("country") or gaz.country
                context_countries.add(gaz.country)
            hub["status"] = "ok"
            hub["source"] = hub.get("source") or "explicit"
            continue

        gaz = lookup_gazetteer_place(hub["name"], context_countries=context_countries)
        if gaz is not None:
            hub["lat"] = gaz.lat
            hub["lng"] = gaz.lng
            hub["country"] = gaz.country
            hub["landmark"] = hub.get("landmark") or gaz.landmark
            hub["status"] = "ok"
            hub["source"] = "gazetteer"
            context_countries.add(gaz.country)

    # Pass 2: Re-check any unresolved hubs with enriched context_countries, then L2 Photon/Nominatim concurrently
    unresolved_indices = [i for i, h in enumerate(hubs) if h.get("status") != "ok"]
    for i in list(unresolved_indices):
        gaz = lookup_gazetteer_place(hubs[i]["name"], context_countries=context_countries)
        if gaz is not None:
            hubs[i]["lat"] = gaz.lat
            hubs[i]["lng"] = gaz.lng
            hubs[i]["country"] = gaz.country
            hubs[i]["landmark"] = hubs[i].get("landmark") or gaz.landmark
            hubs[i]["status"] = "ok"
            hubs[i]["source"] = "gazetteer"
            unresolved_indices.remove(i)

    if unresolved_indices and nominatim_url:
        tasks = [
            _fetch_photon_and_nominatim_candidates(
                hubs[i]["name"],
                nominatim_url=nominatim_url,
                user_agent=user_agent,
            )
            for i in unresolved_indices
        ]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        for idx_pos, i in enumerate(unresolved_indices):
            cands_or_err = results[idx_pos]
            if not isinstance(cands_or_err, list) or not cands_or_err:
                hubs[i]["status"] = "unresolved"
                continue
            neighbors: list[tuple[float, float]] = []
            for prev_j in range(i - 1, -1, -1):
                if hubs[prev_j].get("status") == "ok":
                    neighbors.append((float(hubs[prev_j]["lat"]), float(hubs[prev_j]["lng"])))
                    break
            for next_j in range(i + 1, len(hubs)):
                if hubs[next_j].get("status") == "ok":
                    neighbors.append((float(hubs[next_j]["lat"]), float(hubs[next_j]["lng"])))
                    break
            chosen = _pick_best_candidate_by_spatial_continuity(
                cands_or_err,
                neighbor_coords=neighbors,
                context_countries=context_countries,
            )
            if chosen is not None:
                hubs[i]["lat"] = float(chosen["lat"])
                hubs[i]["lng"] = float(chosen["lng"])
                hubs[i]["country"] = str(chosen.get("country") or hubs[i].get("country") or "")
                hubs[i]["status"] = "ok"
                hubs[i]["source"] = str(chosen.get("source") or "gis_online")
            else:
                hubs[i]["status"] = "unresolved"

    legs = list(plan.get("legs") or [])
    notes = list(plan.get("notes") or [])
    if not plan.get("explicit_hubs_locked"):
        hubs, legs, declutter_notes = _declutter_resolved_hubs_for_scale(hubs, legs)
        notes.extend(declutter_notes)

    # Ensure resolved hubs have strictly contiguous 1..N numbering on the map
    ok_old_to_new: dict[int, int] = {}
    contiguous_hubs: list[dict[str, Any]] = []
    next_ok_idx = 1
    for h in hubs:
        old_idx = int(h["index"])
        if h.get("status") == "ok":
            ok_old_to_new[old_idx] = next_ok_idx
            contiguous_hubs.append({**h, "index": next_ok_idx})
            next_ok_idx += 1
        else:
            contiguous_hubs.append(h)

    remapped_legs: list[dict[str, Any]] = []
    for leg in legs:
        u_new = ok_old_to_new.get(int(leg["from_index"]))
        v_new = ok_old_to_new.get(int(leg["to_index"]))
        if u_new is not None and v_new is not None and u_new != v_new:
            remapped_legs.append({**leg, "from_index": u_new, "to_index": v_new})

    resolved_count = len(ok_old_to_new)
    warnings = [
        f"站点「{h['name']}」暂未匹配到精确坐标，建议补充所在城市或景区全称。"
        for h in contiguous_hubs
        if h.get("status") != "ok"
    ]
    return {
        **plan,
        "hubs": contiguous_hubs,
        "legs": remapped_legs,
        "notes": notes,
        "context_countries": sorted(context_countries),
        "resolved_count": resolved_count,
        "status": "ready"
        if resolved_count >= 2 or (len(contiguous_hubs) == 1 and resolved_count == 1)
        else "incomplete",
        "warnings": warnings,
    }


def select_v2_layout_and_size(
    plan: dict[str, Any],
    *,
    requested_layout: str = "auto",
    requested_size: str = "auto",
) -> tuple[Literal["full-map", "map-journal"], str, int, int]:
    """Choose optimal layout mode and distortion-free native canvas dimensions."""
    norm_layout = normalize_v2_layout(requested_layout)
    raw_size = str(requested_size or "auto").strip()
    daily_count = len(plan.get("daily_journal") or [])
    ok_hubs = [h for h in plan.get("hubs", []) if h.get("status") == "ok"]

    # Calculate geographic aspect span in Web Mercator
    lon_span = 1.0
    lat_span = 1.0
    if len(ok_hubs) >= 2:
        lats = [float(h["lat"]) for h in ok_hubs]
        lngs = [float(h["lng"]) for h in ok_hubs]
        mid_lat = sum(lats) / len(lats)
        lon_span = max(0.25, (max(lngs) - min(lngs)) * max(0.35, math.cos(math.radians(mid_lat))))
        lat_span = max(0.25, max(lats) - min(lats))
    geo_ratio = lon_span / lat_span

    if norm_layout == "auto":
        if raw_size in ("1536x1024", "1920x1088", "1024x1024", "1792x1792"):
            chosen_layout: Literal["full-map", "map-journal"] = "full-map"
        elif daily_count >= 6:
            chosen_layout = "map-journal"
        else:
            chosen_layout = "full-map"
    else:
        chosen_layout = norm_layout

    if raw_size in SUPPORTED_V2_SIZES:
        width, height = SUPPORTED_V2_SIZES[raw_size]
        canonical_size = f"{width}x{height}"
        # Landscape/square canvases have insufficient vertical height for a bottom roadbook card
        if height <= width and chosen_layout == "map-journal":
            chosen_layout = "full-map"
        return chosen_layout, canonical_size, width, height

    # Auto size selection
    if chosen_layout == "map-journal":
        return chosen_layout, "1088x2240", 1088, 2240
    if geo_ratio >= 1.42:
        return chosen_layout, "1536x1024", 1536, 1024
    if geo_ratio >= 0.92:
        return chosen_layout, "1152x1536", 1152, 1536
    return chosen_layout, "1088x2240", 1088, 2240


def _mercator_uv(lat: float, lng: float) -> tuple[float, float]:
    clamped_lat = max(-82.0, min(82.0, float(lat)))
    u = (float(lng) + 180.0) / 360.0
    lat_rad = math.radians(clamped_lat)
    v = (1.0 - math.log(math.tan(lat_rad) + 1.0 / math.cos(lat_rad)) / math.pi) / 2.0
    return u, v


def compute_mercator_viewport(
    hubs: list[dict[str, Any]],
    *,
    map_rect: tuple[int, int, int, int],
) -> dict[str, Any]:
    """Compute exact Web Mercator window and projected pixel coordinates for every hub."""
    mx0, my0, mx1, my1 = map_rect
    mw = max(120, mx1 - mx0)
    mh = max(120, my1 - my0)
    ok_hubs = [h for h in hubs if h.get("status") == "ok"]

    if not ok_hubs:
        return {"u0": 0.45, "v0": 0.32, "du": 0.1, "dv": 0.1 * (mh / mw), "zoom": 5, "projected": []}

    uvs = [_mercator_uv(float(h["lat"]), float(h["lng"])) for h in ok_hubs]
    u_min = min(u for u, _ in uvs)
    u_max = max(u for u, _ in uvs)
    v_min = min(v for _, v in uvs)
    v_max = max(v for _, v in uvs)

    u_center = (u_min + u_max) / 2.0
    v_center = (v_min + v_max) / 2.0
    # Ensure a minimum city-region span (~35km) when only 1 stop or ultra-close stops
    raw_du = max(u_max - u_min, 0.0012)
    raw_dv = max(v_max - v_min, 0.0012)

    # Pad generously (1.56x) so coastal peninsulas, islands, and miniature landmarks breathe
    aspect = mw / mh
    win_u = max(raw_du * 1.56, (raw_dv * 1.56) * aspect)
    win_v = win_u / aspect
    # Slight upward bias (0.48) leaves calm air near header/bottom edges
    u0 = u_center - win_u * 0.50
    v0 = max(0.02, min(0.96 - win_v, v_center - win_v * 0.50))

    ideal_z = math.ceil(math.log2(mw / (256.0 * win_u)))
    zoom = max(3, min(10, int(ideal_z)))
    # Cap zoom if tile count would exceed 25 tiles
    while zoom > 3:
        n_tiles = 2**zoom
        tx0 = math.floor(u0 * n_tiles)
        tx1 = math.floor((u0 + win_u) * n_tiles)
        ty0 = math.floor(v0 * n_tiles)
        ty1 = math.floor((v0 + win_v) * n_tiles)
        if (tx1 - tx0 + 1) * (ty1 - ty0 + 1) <= 25:
            break
        zoom -= 1

    projected: list[dict[str, Any]] = []
    for hub, (u, v) in zip(ok_hubs, uvs, strict=True):
        px = mx0 + ((u - u0) / win_u) * mw
        py = my0 + ((v - v0) / win_v) * mh
        projected.append(
            {
                **hub,
                "x": round(px, 1),
                "y": round(py, 1),
            }
        )

    return {
        "u0": u0,
        "v0": v0,
        "du": win_u,
        "dv": win_v,
        "zoom": zoom,
        "map_rect": map_rect,
        "projected": projected,
    }


async def _fetch_single_tile(
    http: httpx.AsyncClient,
    url_template: str,
    *,
    z: int,
    x: int,
    y: int,
    cache_dir: Path | None,
) -> Image.Image | None:
    n_tiles = 2**z
    wrapped_x = x % n_tiles
    if y < 0 or y >= n_tiles:
        return None
    url = url_template.format(z=z, x=wrapped_x, y=y)
    cache_path: Path | None = None
    if cache_dir is not None:
        digest = hashlib.sha1(url.encode("utf-8")).hexdigest()[:20]
        cache_path = cache_dir / f"{z}_{wrapped_x}_{y}_{digest}.png"
        if cache_path.is_file():
            try:
                with Image.open(cache_path) as im:
                    return im.convert("RGB")
            except Exception:
                pass
    try:
        resp = await http.get(url)
        if resp.status_code != 200 or not resp.content:
            return None
        with Image.open(io.BytesIO(resp.content)) as im:
            rgb = im.convert("RGB")
        if cache_path is not None:
            try:
                cache_path.parent.mkdir(parents=True, exist_ok=True)
                rgb.save(cache_path, format="PNG")
            except Exception:
                pass
        return rgb
    except Exception:
        return None


async def fetch_stitched_basemap_async(
    viewport: dict[str, Any],
    *,
    cache_dir: Path | None = None,
    enable_network_tiles: bool = True,
) -> tuple[Image.Image | None, bool]:
    """Fetch & stitch real Web Mercator terrain + shaded relief tiles without political borders."""
    if not enable_network_tiles:
        return None, False

    mx0, my0, mx1, my1 = viewport["map_rect"]
    mw, mh = mx1 - mx0, my1 - my0
    u0, v0, du, dv = viewport["u0"], viewport["v0"], viewport["du"], viewport["dv"]
    z = int(viewport["zoom"])
    n_tiles = 2**z

    tx0 = math.floor(u0 * n_tiles)
    tx1 = math.floor((u0 + du) * n_tiles)
    ty0 = math.floor(v0 * n_tiles)
    ty1 = math.floor((v0 + dv) * n_tiles)

    coords = [(tx, ty) for ty in range(ty0, ty1 + 1) for tx in range(tx0, tx1 + 1)]
    if not coords or len(coords) > 30:
        return None, False

    headers = {"User-Agent": "PicGenConsole/0.1"}
    async with httpx.AsyncClient(timeout=2.8, headers=headers) as http:
        terrain_tasks = [
            _fetch_single_tile(http, ARCGIS_TERRAIN_TILE_URL, z=z, x=tx, y=ty, cache_dir=cache_dir) for tx, ty in coords
        ]
        relief_tasks = [
            _fetch_single_tile(http, ARCGIS_RELIEF_TILE_URL, z=z, x=tx, y=ty, cache_dir=cache_dir) for tx, ty in coords
        ]
        all_tiles = await asyncio.gather(*terrain_tasks, *relief_tasks)

    half = len(coords)
    terrain_tiles = all_tiles[:half]
    relief_tiles = all_tiles[half:]
    valid_terrain = sum(1 for t in terrain_tiles if t is not None)
    if valid_terrain < max(1, int(half * 0.6)):
        return None, False

    grid_w = (tx1 - tx0 + 1) * 256
    grid_h = (ty1 - ty0 + 1) * 256
    mosaic = Image.new("RGB", (grid_w, grid_h), (214, 228, 236))
    relief_mosaic = Image.new("RGB", (grid_w, grid_h), (242, 242, 242))

    for idx, (tx, ty) in enumerate(coords):
        px = (tx - tx0) * 256
        py = (ty - ty0) * 256
        t_img = terrain_tiles[idx]
        if t_img is not None:
            mosaic.paste(t_img, (px, py))
        r_img = relief_tiles[idx]
        if r_img is not None:
            relief_mosaic.paste(r_img, (px, py))

    # Blend subtle 3D mountain hillshade into physical terrain base
    blended = Image.blend(mosaic, relief_mosaic, alpha=0.22)

    # Exact sub-tile Web Mercator crop so projected hub pixels align to 0.1px!
    crop_x0 = (u0 * n_tiles - tx0) * 256.0
    crop_y0 = (v0 * n_tiles - ty0) * 256.0
    crop_x1 = ((u0 + du) * n_tiles - tx0) * 256.0
    crop_y1 = ((v0 + dv) * n_tiles - ty0) * 256.0
    cropped = blended.crop((round(crop_x0), round(crop_y0), round(crop_x1), round(crop_y1)))
    resized = cropped.resize((mw, mh), Image.Resampling.LANCZOS)
    return resized, True


def _style_grade_basemap(
    raw_map: Image.Image | None,
    *,
    width: int,
    height: int,
    style: ItineraryV2Style,
) -> Image.Image:
    palette = STYLE_PALETTES[style]
    if raw_map is None:
        # Clean offline fallback parchment with subtle latitude/longitude graticule
        fallback = Image.new("RGB", (width, height), palette["land_tint"])
        draw = ImageDraw.Draw(fallback)
        grid_col = tuple(max(0, min(255, c - 14)) for c in palette["land_tint"])
        for gx in range(width // 6, width, max(80, width // 6)):
            draw.line([(gx, 0), (gx, height)], fill=grid_col, width=1)
        for gy in range(height // 6, height, max(80, height // 6)):
            draw.line([(0, gy), (width, gy)], fill=grid_col, width=1)
        return fallback

    # Differentiate water (higher blue-minus-red in World_Terrain_Base) vs land softly
    r_ch, g_ch, b_ch = raw_map.split()
    gray = ImageOps.grayscale(raw_map)
    if style == "midnight":
        dark_base = ImageOps.colorize(gray, black=(11, 18, 30), mid=(28, 39, 57), white=(58, 74, 98))
        # Darken water areas slightly deeper navy
        water_mask = Image.eval(
            Image.merge("RGB", (r_ch, g_ch, b_ch)).convert("L"),
            lambda v: 0,
        )
        # Compute b - r water mask cleanly via point math
        b_bytes = b_ch.tobytes()
        r_bytes = r_ch.tobytes()
        mask_bytes = bytes(min(255, max(0, (bv - rv - 4) * 9)) for bv, rv in zip(b_bytes, r_bytes, strict=True))
        water_mask = Image.frombytes("L", raw_map.size, mask_bytes)
        deep_sea = Image.new("RGB", raw_map.size, palette["sea_tint"])
        return Image.composite(deep_sea, dark_base, water_mask)

    tinted_land = ImageOps.colorize(
        ImageEnhance.Contrast(gray).enhance(1.16),
        black=tuple(max(0, c - 46) for c in palette["land_tint"]),
        mid=palette["land_tint"],
        white=tuple(min(255, c + 10) for c in palette["land_tint"]),
    )
    b_bytes = b_ch.tobytes()
    r_bytes = r_ch.tobytes()
    mask_bytes = bytes(min(235, max(0, (bv - rv - 3) * 11)) for bv, rv in zip(b_bytes, r_bytes, strict=True))
    water_mask = Image.frombytes("L", raw_map.size, mask_bytes)
    sea_layer = Image.new("RGB", raw_map.size, palette["sea_tint"])
    graded = Image.composite(sea_layer, tinted_land, water_mask)
    return ImageEnhance.Color(graded).enhance(1.05)


def _load_cjk_font(static_dir: Path | None, size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates: list[Path] = []
    if static_dir is not None:
        candidates.append(static_dir / "fonts" / "zcool-xiaowei" / "ZCOOLXiaoWei-Regular.ttf")
    repo_font = Path(__file__).resolve().parents[2] / "static" / "fonts" / "zcool-xiaowei" / "ZCOOLXiaoWei-Regular.ttf"
    candidates.append(repo_font)
    candidates.extend(
        [
            Path("/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc"),
            Path("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"),
            Path("/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc"),
        ]
    )
    for path in candidates:
        if path.is_file():
            try:
                return ImageFont.truetype(str(path), size=size)
            except Exception:
                continue
    return ImageFont.load_default()


def _quadratic_bezier_points(
    p0: tuple[float, float],
    p1: tuple[float, float],
    p2: tuple[float, float],
    steps: int = 28,
) -> list[tuple[float, float]]:
    pts: list[tuple[float, float]] = []
    for idx in range(steps + 1):
        t = idx / steps
        mt = 1.0 - t
        x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0]
        y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1]
        pts.append((x, y))
    return pts


def _draw_styled_curve(
    draw: ImageDraw.ImageDraw,
    pts: list[tuple[float, float]],
    *,
    color: tuple[int, ...],
    glow_color: tuple[int, ...],
    width: int,
    kind: str,
) -> None:
    if len(pts) < 2:
        return
    if kind == "main":
        draw.line(pts, fill=glow_color, width=width + 4, joint="curve")
        draw.line(pts, fill=color, width=width, joint="curve")
    elif kind == "flight":
        for i in range(0, len(pts) - 1, 2):
            draw.line([pts[i], pts[i + 1]], fill=glow_color, width=width + 2)
            draw.line([pts[i], pts[i + 1]], fill=color, width=max(2, width - 1))
    else:  # spur (day-trip excursion)
        for i in range(0, len(pts) - 1, 3):
            draw.line([pts[i], pts[min(len(pts) - 1, i + 1)]], fill=color, width=max(2, width - 1))


def _draw_direction_arrow(
    draw: ImageDraw.ImageDraw,
    pts: list[tuple[float, float]],
    *,
    color: tuple[int, ...],
    halo_color: tuple[int, ...],
    size: float = 9.0,
) -> None:
    if len(pts) < 6:
        return
    mid = int(len(pts) * 0.56)
    x0, y0 = pts[mid - 1]
    x1, y1 = pts[mid + 1]
    dx, dy = x1 - x0, y1 - y0
    norm = math.hypot(dx, dy)
    if norm < 1e-3:
        return
    ux, uy = dx / norm, dy / norm
    nx, ny = -uy, ux
    tip = (x1, y1)
    left = (x1 - ux * size * 1.45 + nx * size * 0.72, y1 - uy * size * 1.45 + ny * size * 0.72)
    right = (x1 - ux * size * 1.45 - nx * size * 0.72, y1 - uy * size * 1.45 - ny * size * 0.72)
    draw.polygon([tip, left, right], fill=color, outline=halo_color)


def _boxes_overlap(a: tuple[float, float, float, float], b: tuple[float, float, float, float]) -> float:
    ix0 = max(a[0], b[0])
    iy0 = max(a[1], b[1])
    ix1 = min(a[2], b[2])
    iy1 = min(a[3], b[3])
    if ix1 <= ix0 or iy1 <= iy0:
        return 0.0
    return (ix1 - ix0) * (iy1 - iy0)


def _draw_compass_rose(
    draw: ImageDraw.ImageDraw,
    cx: int,
    cy: int,
    radius: int,
    *,
    ink: tuple[int, ...],
    accent: tuple[int, ...],
    font_small: ImageFont.FreeTypeFont | ImageFont.ImageFont,
) -> None:
    draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), outline=ink, width=1)
    inner = max(4, int(radius * 0.24))
    # North pointer in accent
    draw.polygon([(cx, cy - radius + 3), (cx - inner, cy), (cx + inner, cy)], fill=accent)
    # South pointer
    draw.polygon([(cx, cy + radius - 3), (cx - inner, cy), (cx + inner, cy)], outline=ink)
    draw.text((cx, cy - radius - 10), "N", fill=ink, font=font_small, anchor="ms")


def render_itinerary_v2_blueprint(
    plan: dict[str, Any],
    *,
    layout_mode: Literal["full-map", "map-journal"],
    style: ItineraryV2Style,
    width: int,
    height: int,
    raw_basemap: Image.Image | None,
    static_dir: Path | None = None,
    logo_requested: bool = True,
) -> tuple[bytes, dict[str, Any]]:
    """Render a luxury editorial GIS Blueprint PNG with real coastlines, curves & halo CJK labels."""
    palette = STYLE_PALETTES[style]
    canvas = Image.new("RGBA", (width, height), (*palette["canvas_bg"], 255))
    scale = min(width, height) / 1088.0

    # Header & Map/Journal geometry
    pad_x = max(28, round(38 * scale))
    top_safe = round((114 if logo_requested else 56) * scale)
    header_h = round(126 * scale)
    my0 = top_safe + header_h

    if layout_mode == "map-journal" and height > width:
        my1 = round(height * 0.545)
        jy0 = my1 + round(24 * scale)
        jy1 = height - max(34, round(44 * scale))
    else:
        my1 = height - max(34, round(44 * scale))
        jy0, jy1 = 0, 0

    map_rect = (pad_x, my0, width - pad_x, my1)
    mw, mh = map_rect[2] - map_rect[0], map_rect[3] - map_rect[1]
    viewport = compute_mercator_viewport(plan.get("hubs", []), map_rect=map_rect)
    projected_hubs: list[dict[str, Any]] = viewport["projected"]

    # Grade and paste map with subtle rounded editorial frame
    graded_map = _style_grade_basemap(raw_basemap, width=mw, height=mh, style=style).convert("RGBA")
    map_mask = Image.new("L", (mw, mh), 0)
    corner_r = max(16, round(24 * scale))
    ImageDraw.Draw(map_mask).rounded_rectangle((0, 0, mw - 1, mh - 1), radius=corner_r, fill=255)
    canvas.paste(graded_map, (map_rect[0], map_rect[1]), map_mask)

    draw = ImageDraw.Draw(canvas, "RGBA")
    draw.rounded_rectangle(
        (map_rect[0], map_rect[1], map_rect[2] - 1, map_rect[3] - 1),
        radius=corner_r,
        outline=palette["card_border"],
        width=2,
    )

    # Load editorial CJK typography
    font_title = _load_cjk_font(static_dir, max(28, round(46 * scale)))
    font_sub = _load_cjk_font(static_dir, max(16, round(23 * scale)))
    font_stop = _load_cjk_font(static_dir, max(15, round(22 * scale)))
    font_date = _load_cjk_font(static_dir, max(12, round(16 * scale)))
    font_pin = _load_cjk_font(static_dir, max(12, round(15 * scale)))
    font_journal = _load_cjk_font(static_dir, max(14, round(20 * scale)))
    font_journal_sub = _load_cjk_font(static_dir, max(13, round(17 * scale)))

    # Header block (clean centered editorial typography below top-left Logo safe zone)
    title_text = _font_safe_text(str(plan.get("title") or "高定私家旅行路线图"))[:32]
    subtitle_text = _font_safe_text(str(plan.get("subtitle") or ""))[:56]
    cx = width // 2
    title_y = top_safe + round(36 * scale)
    draw.text((cx, title_y), title_text, fill=palette["ink_primary"], font=font_title, anchor="mm")
    if subtitle_text:
        sub_y = title_y + round(48 * scale)
        draw.text((cx, sub_y), subtitle_text, fill=palette["ink_secondary"], font=font_sub, anchor="mm")
    rule_w = round(120 * scale)
    rule_y = my0 - round(16 * scale)
    draw.line([(cx - rule_w, rule_y), (cx + rule_w, rule_y)], fill=palette["card_border"], width=2)

    # Compass rose in calm map corner
    _draw_compass_rose(
        draw,
        map_rect[2] - round(44 * scale),
        map_rect[1] + round(48 * scale),
        max(16, round(22 * scale)),
        ink=palette["ink_secondary"],
        accent=palette["accent"],
        font_small=font_pin,
    )

    # Map route curves (minimum-curvature outward bend away from route centroid)
    hub_lookup = {int(h["index"]): h for h in projected_hubs}
    if projected_hubs:
        centroid_x = sum(float(h["x"]) for h in projected_hubs) / len(projected_hubs)
        centroid_y = sum(float(h["y"]) for h in projected_hubs) / len(projected_hubs)
    else:
        centroid_x, centroid_y = cx, (my0 + my1) / 2.0

    route_sample_points: list[tuple[float, float]] = []
    curve_w = max(3, round(4 * scale))
    for leg in plan.get("legs", []):
        u_hub = hub_lookup.get(int(leg["from_index"]))
        v_hub = hub_lookup.get(int(leg["to_index"]))
        if u_hub is None or v_hub is None:
            continue
        x0, y0 = float(u_hub["x"]), float(u_hub["y"])
        x1, y1 = float(v_hub["x"]), float(v_hub["y"])
        dx, dy = x1 - x0, y1 - y0
        seg_len = math.hypot(dx, dy)
        if seg_len < 3.0:
            continue
        mx_mid, my_mid = (x0 + x1) * 0.5, (y0 + y1) * 0.5
        nx, ny = -dy / seg_len, dx / seg_len
        # Choose normal pointing away from centroid so loops open gracefully outward
        if (mx_mid + nx * 10 - centroid_x) ** 2 + (my_mid + ny * 10 - centroid_y) ** 2 < (
            mx_mid - nx * 10 - centroid_x
        ) ** 2 + (my_mid - ny * 10 - centroid_y) ** 2:
            nx, ny = -nx, -ny
        bend_ratio = 0.18 if leg["kind"] == "flight" else 0.09
        bend_px = max(6.0, min(32.0 * scale, seg_len * bend_ratio))
        ctrl = (mx_mid + nx * bend_px, my_mid + ny * bend_px)
        pts = _quadratic_bezier_points((x0, y0), ctrl, (x1, y1), steps=28)
        route_sample_points.extend(pts[::4])
        line_col = palette["route_flight"] if leg["kind"] == "flight" else palette["route_main"]
        _draw_styled_curve(
            draw,
            pts,
            color=line_col,
            glow_color=palette["route_glow"],
            width=curve_w,
            kind=str(leg["kind"]),
        )
        if leg["kind"] != "spur" and seg_len >= 42 * scale:
            _draw_direction_arrow(
                draw,
                pts,
                color=line_col,
                halo_color=palette["halo"],
                size=max(7.0, 9.5 * scale),
            )

    # Numbered jewel pins & collision-free halo CJK labels (ZERO white circuit-board boxes!)
    pin_r = max(10, round(13 * scale))
    occupied_boxes: list[tuple[float, float, float, float]] = [
        (float(h["x"]) - pin_r - 3, float(h["y"]) - pin_r - 3, float(h["x"]) + pin_r + 3, float(h["y"]) + pin_r + 3)
        for h in projected_hubs
    ]

    for h in projected_hubs:
        hx, hy = float(h["x"]), float(h["y"])
        is_spur = bool(h.get("is_spur"))
        r = max(8, pin_r - 2) if is_spur else pin_r
        fill_col = palette["pin_spur"] if is_spur else palette["pin_fill"]
        draw.ellipse((hx - r - 2, hy - r - 2, hx + r + 2, hy + r + 2), fill=palette["halo"])
        draw.ellipse((hx - r, hy - r, hx + r, hy + r), fill=fill_col)
        draw.text((hx, hy), str(h["index"]), fill=palette["pin_text"], font=font_pin, anchor="mm")

    # Ring 1 (adjacent) + Ring 2 (clean offset for dense Alpine/island clusters)
    candidate_offsets = [
        (1.0, -0.25, 0.0),
        (-1.0, -0.25, 0.0),
        (0.0, -1.25, 4.0),
        (0.0, 1.25, 4.0),
        (1.0, 0.75, 6.0),
        (-1.0, 0.75, 6.0),
        (0.85, -1.15, 8.0),
        (-0.85, -1.15, 8.0),
        (2.15, -0.55, 22.0),
        (-2.15, -0.55, 22.0),
        (2.15, 0.85, 24.0),
        (-2.15, 0.85, 24.0),
        (0.0, -2.35, 26.0),
        (0.0, 2.35, 26.0),
    ]
    show_pin_dates = layout_mode == "full-map" and len(projected_hubs) <= 10

    for h in projected_hubs:
        hx, hy = float(h["x"]), float(h["y"])
        name_txt = _font_safe_text(str(h["name"]))
        stay_txt = _font_safe_text(str(h.get("stay_label") or "")) if show_pin_dates else ""
        bbox_name = draw.textbbox((0, 0), name_txt, font=font_stop)
        tw = float(bbox_name[2] - bbox_name[0])
        th = float(bbox_name[3] - bbox_name[1])
        if stay_txt:
            bbox_stay = draw.textbbox((0, 0), stay_txt, font=font_date)
            tw = max(tw, float(bbox_stay[2] - bbox_stay[0]))
            th += float(bbox_stay[3] - bbox_stay[1]) + 4.0

        best_box: tuple[float, float, float, float] | None = None
        best_penalty = 1e12
        best_ring_dist = 1.0
        dist_step = pin_r + 7.5 * scale

        for ox, oy, base_cost in candidate_offsets:
            if ox > 0.2:
                lx0 = hx + dist_step * ox
            elif ox < -0.2:
                lx0 = hx + dist_step * ox - tw
            else:
                lx0 = hx - tw * 0.5

            if oy < -0.6:
                ly0 = hy + dist_step * abs(oy) * (-1.0) - th * 0.65
            elif oy > 0.6:
                ly0 = hy + dist_step * oy - th * 0.15
            else:
                ly0 = hy - th * 0.5 + oy * 8.0

            cand_box = (lx0 - 5, ly0 - 3, lx0 + tw + 5, ly0 + th + 3)
            penalty = base_cost
            if cand_box[0] < map_rect[0] + 10:
                penalty += (map_rect[0] + 10 - cand_box[0]) * 120.0
            if cand_box[2] > map_rect[2] - 10:
                penalty += (cand_box[2] - (map_rect[2] - 10)) * 120.0
            if cand_box[1] < map_rect[1] + 10:
                penalty += (map_rect[1] + 10 - cand_box[1]) * 120.0
            if cand_box[3] > map_rect[3] - 10:
                penalty += (cand_box[3] - (map_rect[3] - 10)) * 120.0

            for occ in occupied_boxes:
                penalty += _boxes_overlap(cand_box, occ) * 14.0
            for rx, ry in route_sample_points:
                if cand_box[0] <= rx <= cand_box[2] and cand_box[1] <= ry <= cand_box[3]:
                    penalty += 85.0

            if penalty < best_penalty:
                best_penalty = penalty
                best_box = cand_box
                best_ring_dist = math.hypot(ox, oy)

        if best_box is not None:
            occupied_boxes.append(best_box)
            tx = max(map_rect[0] + 8, min(map_rect[2] - tw - 8, best_box[0] + 5))
            ty = max(map_rect[1] + 8, min(map_rect[3] - th - 8, best_box[1] + 3))
            if best_ring_dist > 1.8:
                near_x = max(tx, min(tx + tw, hx))
                near_y = max(ty, min(ty + th, hy))
                dx_t, dy_t = near_x - hx, near_y - hy
                d_len = math.hypot(dx_t, dy_t)
                if d_len > pin_r + 4:
                    sx = hx + (dx_t / d_len) * (pin_r + 3)
                    sy = hy + (dy_t / d_len) * (pin_r + 3)
                    draw.line([(sx, sy), (near_x, near_y)], fill=palette["ink_secondary"], width=1)
            draw.text(
                (tx, ty),
                name_txt,
                fill=palette["ink_primary"],
                font=font_stop,
                stroke_width=max(3, round(4 * scale)),
                stroke_fill=palette["halo"],
            )
            if stay_txt:
                draw.text(
                    (tx, ty + (bbox_name[3] - bbox_name[1]) + 4),
                    stay_txt,
                    fill=palette["ink_secondary"],
                    font=font_date,
                    stroke_width=max(2, round(3 * scale)),
                    stroke_fill=palette["halo"],
                )

    # Lower Editorial Roadbook Card for `map-journal` layout
    if layout_mode == "map-journal" and jy1 > jy0:
        draw.rounded_rectangle(
            (pad_x, jy0, width - pad_x - 1, jy1 - 1),
            radius=corner_r,
            fill=palette["card_bg"],
            outline=palette["card_border"],
            width=2,
        )
        journal_rows: list[dict[str, str]] = list(plan.get("daily_journal") or [])
        if not journal_rows:
            journal_rows = [
                {
                    "day_label": h.get("stay_label") or f"第{h['index']}站",
                    "route_summary": h["name"],
                    "highlight": re.sub(r"微缩.*$", "", str(h.get("landmark") or "")),
                }
                for h in projected_hubs[:12]
            ]

        inner_x0 = pad_x + round(34 * scale)
        inner_x1 = width - pad_x - round(34 * scale)
        inner_y0 = jy0 + round(30 * scale)
        header_bar_h = round(40 * scale)
        draw.text(
            (inner_x0, inner_y0),
            "行程概览  |  ITINERARY JOURNAL",
            fill=palette["accent"],
            font=font_journal_sub,
        )
        draw.line(
            [(inner_x0, inner_y0 + header_bar_h), (inner_x1, inner_y0 + header_bar_h)],
            fill=palette["card_border"],
            width=1,
        )

        rows_y0 = inner_y0 + header_bar_h + round(22 * scale)
        avail_h = max(80, jy1 - rows_y0 - round(24 * scale))
        two_cols = len(journal_rows) > 9
        cols = 2 if two_cols else 1
        max_rows = min(len(journal_rows), 18 if two_cols else 9)
        rows_per_col = max(1, math.ceil(max_rows / cols))
        row_step = min(round(88 * scale), max(round(38 * scale), avail_h // rows_per_col))
        col_w = (inner_x1 - inner_x0 - (round(32 * scale) if two_cols else 0)) // cols

        for idx, j_row in enumerate(journal_rows[:max_rows]):
            col_idx = idx // rows_per_col
            row_idx = idx % rows_per_col
            rx = inner_x0 + col_idx * (col_w + round(32 * scale))
            ry = rows_y0 + row_idx * row_step
            day_lbl = _font_safe_text(str(j_row.get("day_label") or f"D{idx + 1}"))
            summary = _font_safe_text(str(j_row.get("route_summary") or ""))
            hl = _font_safe_text(str(j_row.get("highlight") or ""))
            line_txt = f"{summary} • {hl}" if hl and not two_cols else summary
            max_chars = 16 if two_cols else 28
            if len(line_txt) > max_chars:
                line_txt = line_txt[: max_chars - 1] + ".."
            draw.text((rx, ry), day_lbl, fill=palette["accent"], font=font_journal)
            day_w = max(round(62 * scale), draw.textbbox((0, 0), day_lbl, font=font_journal)[2] + 14)
            draw.text((rx + day_w, ry), line_txt, fill=palette["ink_primary"], font=font_journal)

    out_buf = io.BytesIO()
    canvas.convert("RGB").save(out_buf, format="PNG", optimize=True)
    return out_buf.getvalue(), viewport


def build_itinerary_v2_edit_prompt(
    plan: dict[str, Any],
    *,
    viewport: dict[str, Any],
    layout_mode: Literal["full-map", "map-journal"],
    style: ItineraryV2Style,
    width: int,
    height: int,
    logo_requested: bool = True,
    itinerary_id: str = "",
) -> str:
    """Compile the strict GIS-locked luxury cartographic beautification prompt for gpt-image-2.6-sunburst."""
    style_instructions: dict[ItineraryV2Style, str] = {
        "editorial": (
            "Condé Nast Traveler / Belmond 奢华旅行路书高定手绘地图风："
            "温暖棉浆凝脂艺术纸肌理，细腻微浮雕山脉阴影，海岸线呈柔和雾霭蔚蓝水彩晕染，"
            "勃艮第暗红与香槟暖金实线/虚线航迹，点位旁绘制钢笔淡彩微缩地标建筑与自然风物插画。"
        ),
        "watercolor": (
            "地中海晴空透明水彩手绘地图风："
            "通透清澈的蔚蓝渐变海域、水彩笔触海岸涟漪与暖沙色陆地，珊瑚朱红与晴空蓝灵动路线，"
            "点位旁绘制清新灵动的水彩微缩地标与自然风景插画。"
        ),
        "vintage": (
            "19世纪皇家地理学会传世羊皮纸探险地图风："
            "干净温润的古典暖羊皮纸底、铜版画山脉晕渲、古典航海罗盘花与双线细画框，"
            "暗红墨水路线与精致铜版淡彩微缩古建地标插画（严禁脏乱焦黑污渍）。"
        ),
        "midnight": (
            "安缦私享夜航极夜流金黑金奢华地图风："
            "深邃静谧的午夜蓝海洋与暗岩浮雕大陆，24K香槟流金发光路线与精致暖金地标微缩插画，"
            "标题与地名采用清晰高对比象牙暖金衬线字体，静奢高贵。"
        ),
    }

    projected: list[dict[str, Any]] = viewport.get("projected") or []
    stop_lock_lines: list[str] = []
    landmark_lines: list[str] = []
    for h in projected:
        stay_part = f"（{h['stay_label']}）" if h.get("stay_label") else ""
        stop_lock_lines.append(
            f"- {h['index']}. {h['name']}{stay_part}：严格锁定在输入底图对应点位 (x≈{int(h['x'])}, y≈{int(h['y'])})"
        )
        lm = str(h.get("landmark") or "").strip()
        if lm and len(landmark_lines) < 9:
            landmark_lines.append(f"- 在「{h['name']}」点位旁空白处绘制：{lm}（精致微缩点缀，绝不遮挡地名与路线）")

    layout_clause = (
        "版式结构锁定（上地图 + 下路书杂志概览版）：上半部分为真实地理手绘路线地图，"
        "下半部分保持输入图的大圆角半透明高定路书卡片结构，将逐日行程排版得更加呼吸通透、字体端庄清晰。"
        if layout_mode == "map-journal"
        else "版式结构锁定（全景高定手绘地图版）：整幅画布为完整通透的奢华定制手绘旅行地图，四周边框优雅考究。"
    )
    logo_clause = (
        "左上角保留干净自然的纯底色品牌安全留白区（后续由系统叠加官方 6人游 LOGO），"
        "严禁自行绘制任何 LOGO、徽章或占位框。"
        if logo_requested
        else "顶部保持干净大气的杂志留白，不绘制任何品牌水印或二维码。"
    )
    id_clause = (
        f"右上角不自行手写编号（系统将精确叠加 ID:{itinerary_id}）。"
        if itinerary_id
        else "右上角保持干净，不添加任何产品编号或杂乱角标。"
    )

    prompt = (
        f"请以这张真实 Web Mercator GIS 地理蓝图（{width}x{height}）为严格几何底稿，"
        "将其精修重绘为一张博物馆级、极具高级感的奢华定制旅行手绘路线图海报。\n\n"
        f"【艺术风格】{style_instructions[style]}\n"
        f"【主标题】{plan.get('title') or '高定私家旅行路线图'}\n"
        f"【副标题】{plan.get('subtitle') or ''}\n"
        f"【{layout_clause}】\n\n"
        "【硬性地理与点位铁律（最高优先级）】\n"
        "1. 海岸线、半岛、岛屿、湖泊、山脉走向以及所有城市的像素位置、东西南北相对方位、连线拓扑顺序与箭头方向，"
        "必须 100% 严格贴合输入 GIS 底图！严禁移动任何城市位置、严禁虚构不存在的陆地或岛屿、严禁增删站点。\n"
        "2. 站点名称必须使用输入底图上的准确简体中文，直接以优雅衬线体配细腻浅色描边融入地图背景；"
        "严禁在地图上画生硬的白底长方形贴纸框、严禁画电路板式的折线引线、严禁出现乱码或错别字！\n"
        "3. 锁定站点清单：\n"
        f"{chr(10).join(stop_lock_lines)}\n\n"
        "【高定微缩地标手绘点缀（提升审美灵魂）】\n"
        + (
            "\n".join(landmark_lines)
            if landmark_lines
            else "- 在主要驻点旁自然点缀与当地地貌建筑匹配的精致手绘微缩地标插画，尺度克制，不遮挡路线与汉字。"
        )
        + f"\n\n【品牌与纯净度要求】\n- {logo_clause}\n- {id_clause}\n"
        "- 不绘制丑陋的图例说明框（Legend）、比例尺条或导航软件UI按钮。"
    )
    return append_restricted_destination_guard(prompt)


def check_v2_plan_restricted_destinations(plan: dict[str, Any], raw_text: str = "") -> bool:
    if contains_restricted_destination_text(raw_text):
        return True
    if contains_restricted_destination_text(plan.get("title")) or contains_restricted_destination_text(
        plan.get("subtitle")
    ):
        return True
    return any(stop_has_restricted_destination(h) for h in plan.get("hubs", []) if isinstance(h, dict))
