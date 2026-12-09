from __future__ import annotations

import json
import re
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from .upstream.payload import decode_base64_blob

# SQLite stores INTEGER as signed 64-bit; binding a larger Python int raises
# OverflowError. Cap id-shaped fields here so out-of-range input is a clean 422.
_SQLITE_MAX_INT = 2**63 - 1
ReasoningEffort = Literal["low", "medium", "high", "xhigh", "max", "ultra"]


class FilePayload(BaseModel):
    """Image (or mask) payload sent inline from the browser."""

    model_config = ConfigDict(extra="ignore")

    name: str = Field(default="image.png", max_length=255)
    type: str = Field(default="", max_length=128)
    data_url: str = Field(default="", description="data URL or raw base64 content")
    role: str | None = Field(default=None, max_length=64)

    @field_validator("name", mode="after")
    @classmethod
    def _trim_name(cls, value: str) -> str:
        return value.strip() or "image.png"

    def decoded_bytes(self) -> bytes:
        return decode_base64_blob(self.data_url)


class _ImageOptions(BaseModel):
    quality: Literal["auto", "low", "medium", "high"] | None = None
    background: Literal["auto", "opaque", "transparent"] | None = None
    output_format: Literal["png", "jpeg", "webp"] | None = None
    output_compression: int | None = Field(default=None, ge=0, le=100)
    moderation: Literal["auto", "low"] | None = None


def _require_prompt(value: object, *, empty_message: str) -> str:
    if value is None:
        raise ValueError(empty_message)
    stripped = str(value).strip()
    if not stripped:
        raise ValueError(empty_message)
    if len(stripped) > 32_000:
        raise ValueError("提示词过长")
    return stripped


class GenerateRequest(_ImageOptions):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    prompt: str = Field(default="")
    endpoint_url: str | None = None
    model: str | None = Field(default=None, max_length=128)
    api_key: str | None = Field(default=None, max_length=512)
    size: str | None = Field(default=None, max_length=64)
    mode: str | None = Field(default=None, max_length=64)
    sample_count: int = Field(default=1, ge=1, le=3)
    logo_requested: bool = False
    itinerary_id: str | None = Field(default=None, max_length=64)
    prompt_mode: Literal["free", "recipe"] = "free"
    original_prompt: str | None = Field(default=None, max_length=32_000)
    recipe_id: str | None = Field(default=None, max_length=128)
    recipe_version: str | None = Field(default=None, max_length=64)

    @model_validator(mode="after")
    def _validate_prompt(self) -> GenerateRequest:
        self.prompt = _require_prompt(self.prompt, empty_message="生成提示词不能为空")
        if self.itinerary_id is not None:
            self.itinerary_id = self.itinerary_id.strip()
        if self.original_prompt is not None:
            self.original_prompt = self.original_prompt.strip()
        if self.recipe_id is not None:
            self.recipe_id = self.recipe_id.strip()
        if self.recipe_version is not None:
            self.recipe_version = self.recipe_version.strip()
        return self


class EditRequest(_ImageOptions):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    prompt: str = Field(default="")
    endpoint_url: str | None = None
    model: str | None = Field(default=None, max_length=128)
    api_key: str | None = Field(default=None, max_length=512)
    size: str | None = Field(default=None, max_length=64)
    image: FilePayload | None = None
    images: list[FilePayload] = Field(default_factory=list, max_length=16)
    mask: FilePayload | None = None
    mode: str | None = Field(default=None, max_length=64)
    sample_count: int = Field(default=1, ge=1, le=3)
    logo_requested: bool = False
    source_generated_image_id: int | None = Field(default=None, ge=1, le=_SQLITE_MAX_INT)
    itinerary_id: str | None = Field(default=None, max_length=64)

    @model_validator(mode="after")
    def _validate_prompt(self) -> EditRequest:
        self.prompt = _require_prompt(self.prompt, empty_message="编辑指令不能为空")
        if self.itinerary_id is not None:
            self.itinerary_id = self.itinerary_id.strip()
        return self


class ResponsesImageRequest(_ImageOptions):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    prompt: str = Field(default="")
    endpoint_url: str | None = None
    model: str | None = Field(default=None, max_length=128)
    reasoning_effort: ReasoningEffort | None = None
    responses_model_storage_version: int | None = Field(default=None, ge=0, le=1000)
    api_key: str | None = Field(default=None, max_length=512)
    size: str | None = Field(default=None, max_length=64)
    image: FilePayload | None = None
    images: list[FilePayload] = Field(default_factory=list, max_length=16)
    # Edit mask forwarded to the image_generation tool as input_image_mask.
    # The frontend has always sent this on masked edits routed through the
    # Responses channel; dropping it silently repainted protected regions.
    mask: FilePayload | None = None
    mode: str | None = Field(default=None, max_length=64)
    sample_count: int = Field(default=1, ge=1, le=3)
    allow_inline_fallback: bool = True
    logo_requested: bool = False
    source_generated_image_id: int | None = Field(default=None, ge=1, le=_SQLITE_MAX_INT)
    itinerary_id: str | None = Field(default=None, max_length=64)
    prompt_mode: Literal["free", "recipe"] = "free"
    original_prompt: str | None = Field(default=None, max_length=32_000)
    recipe_id: str | None = Field(default=None, max_length=128)
    recipe_version: str | None = Field(default=None, max_length=64)

    @model_validator(mode="after")
    def _validate_prompt(self) -> ResponsesImageRequest:
        self.prompt = _require_prompt(self.prompt, empty_message="Responses 图像提示词不能为空")
        if self.itinerary_id is not None:
            self.itinerary_id = self.itinerary_id.strip()
        if self.original_prompt is not None:
            self.original_prompt = self.original_prompt.strip()
        if self.recipe_id is not None:
            self.recipe_id = self.recipe_id.strip()
        if self.recipe_version is not None:
            self.recipe_version = self.recipe_version.strip()
        return self


class CopyrightRiskRequest(BaseModel):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    prompt: str = Field(default="", max_length=32_000)
    context: str = Field(default="", max_length=8_000)
    endpoint_url: str | None = None
    model: str | None = Field(default=None, max_length=128)
    api_key: str | None = Field(default=None, max_length=512)
    images: list[FilePayload] = Field(default_factory=list, min_length=1, max_length=1)


class TextFidelityContract(BaseModel):
    model_config = ConfigDict(extra="ignore")

    required: list[str] = Field(default_factory=list, max_length=80)
    forbidden: list[str] = Field(default_factory=list, max_length=80)

    @field_validator("required", "forbidden", mode="after")
    @classmethod
    def _normalize_items(cls, value: list[str]) -> list[str]:
        cleaned: list[str] = []
        seen: set[str] = set()
        for item in value:
            text = str(item or "").strip()
            if not text or text in seen:
                continue
            cleaned.append(text[:200])
            seen.add(text)
        return cleaned


class ImageJobAdvancedOptions(BaseModel):
    model_config = ConfigDict(extra="forbid")

    api_key: str | None = Field(default=None, max_length=512)
    generate_url: str | None = Field(default=None, max_length=2048)
    edit_url: str | None = Field(default=None, max_length=2048)
    responses_url: str | None = Field(default=None, max_length=2048)
    images_model: str | None = Field(default=None, max_length=128)
    responses_model: str | None = Field(default=None, max_length=128)
    preferred_transport: Literal["auto", "images", "responses"] = "auto"
    reasoning_effort: ReasoningEffort | None = None


class ImageJobRequest(_ImageOptions):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    prompt: str = Field(default="")
    mode: Literal["generate", "reference", "edit", "variant"] = "generate"
    size: str | None = Field(default=None, max_length=64)
    sample_count: int = Field(default=1, ge=1, le=3)
    image: FilePayload | None = None
    images: list[FilePayload] = Field(default_factory=list, max_length=16)
    mask: FilePayload | None = None
    allow_inline_fallback: bool = True
    logo_requested: bool = False
    itinerary_id: str | None = Field(default=None, max_length=64)
    source_generated_image_id: int | None = Field(default=None, ge=1, le=_SQLITE_MAX_INT)
    prompt_mode: Literal["free", "recipe"] = "free"
    original_prompt: str | None = Field(default=None, max_length=32_000)
    recipe_id: str | None = Field(default=None, max_length=128)
    recipe_version: str | None = Field(default=None, max_length=64)
    text_contract: TextFidelityContract = Field(default_factory=TextFidelityContract)
    advanced: ImageJobAdvancedOptions | None = None

    @model_validator(mode="after")
    def _validate_image_job(self) -> ImageJobRequest:
        self.prompt = _require_prompt(self.prompt, empty_message="图片提示词不能为空")
        if self.itinerary_id is not None:
            self.itinerary_id = self.itinerary_id.strip()
        if self.original_prompt is not None:
            self.original_prompt = self.original_prompt.strip()
        if self.recipe_id is not None:
            self.recipe_id = self.recipe_id.strip()
        if self.recipe_version is not None:
            self.recipe_version = self.recipe_version.strip()
        return self


class TextFidelityRequest(BaseModel):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    prompt: str = Field(default="", max_length=32_000)
    context: str = Field(default="", max_length=8_000)
    endpoint_url: str | None = None
    model: str | None = Field(default=None, max_length=128)
    api_key: str | None = Field(default=None, max_length=512)
    text_contract: TextFidelityContract = Field(default_factory=TextFidelityContract)
    # 1 image: check the result against the contract/prompt.
    # 2 images: BEFORE/AFTER comparison for edits — every piece of text in the
    # first image must survive verbatim in the second unless the prompt asked
    # for the change.
    images: list[FilePayload] = Field(default_factory=list, min_length=1, max_length=2)


class AuthRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    username: str = Field(min_length=2, max_length=64)
    password: str = Field(min_length=8, max_length=256)
    company: str = Field(default="6renyou", max_length=120)
    department: str = Field(default="PD & OPS", max_length=120)

    @field_validator("username", "company", "department", mode="after")
    @classmethod
    def _trim_text(cls, value: str) -> str:
        return value.strip()

    @field_validator("username", mode="after")
    @classmethod
    def _validate_username(cls, value: str) -> str:
        if any(char.isspace() for char in value):
            raise ValueError("用户名不能包含空白字符")
        return value


class AdminCreateUserRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    username: str = Field(min_length=2, max_length=64)
    password: str = Field(min_length=8, max_length=256)
    role: Literal["admin", "user"] = "user"

    @field_validator("username", mode="after")
    @classmethod
    def _trim_username(cls, value: str) -> str:
        stripped = value.strip()
        if any(char.isspace() for char in stripped):
            raise ValueError("用户名不能包含空白字符")
        return stripped


class PasswordResetRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    username: str = Field(min_length=2, max_length=64)

    @field_validator("username", mode="after")
    @classmethod
    def _trim_username(cls, value: str) -> str:
        stripped = value.strip()
        if any(char.isspace() for char in stripped):
            raise ValueError("用户名不能包含空白字符")
        return stripped


class PasswordResetConfirmRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    token: str = Field(min_length=20, max_length=512)
    password: str = Field(min_length=8, max_length=256)

    @field_validator("token", mode="after")
    @classmethod
    def _trim_token(cls, value: str) -> str:
        return value.strip()


class AdminResetPasswordRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    password: str = Field(min_length=8, max_length=256)


class OrganizationUnitRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    company: str = Field(min_length=1, max_length=120)
    department: str = Field(min_length=1, max_length=120)

    @field_validator("company", "department", mode="after")
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()


class AdminUpdateUserOrgRequest(OrganizationUnitRequest):
    reason: str = Field(default="", max_length=1000)

    @field_validator("reason", mode="after")
    @classmethod
    def _strip_reason(cls, value: str) -> str:
        return value.strip()


class ChangePasswordRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    current_password: str = Field(min_length=8, max_length=256)
    new_password: str = Field(min_length=8, max_length=256)


class UserProfileRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    username: str = Field(min_length=2, max_length=64)
    current_password: str = Field(default="", max_length=256)
    display_name: str = Field(default="", max_length=80)
    wechat: str = Field(default="", max_length=120)
    phone_country_code: str = Field(default="+86", max_length=8)
    phone: str = Field(default="", max_length=40)
    email: str = Field(default="", max_length=160)
    company: str = Field(default="6renyou", max_length=120)
    department: str = Field(default="PD & OPS", max_length=120)
    team: str = Field(default="", max_length=120)
    job_title: str = Field(default="", max_length=120)
    note: str = Field(default="", max_length=1000)

    @field_validator(
        "username",
        "display_name",
        "wechat",
        "phone_country_code",
        "phone",
        "email",
        "company",
        "department",
        "team",
        "job_title",
        "note",
        mode="after",
    )
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()

    @field_validator("username", mode="after")
    @classmethod
    def _validate_username(cls, value: str) -> str:
        if any(char.isspace() for char in value):
            raise ValueError("用户名不能包含空白字符")
        return value

    @field_validator("phone_country_code", mode="after")
    @classmethod
    def _validate_phone_country_code(cls, value: str) -> str:
        cleaned = value or "+86"
        if not cleaned.startswith("+") or not cleaned[1:].isdigit():
            raise ValueError("电话国家码格式不正确")
        return cleaned

    @field_validator("phone", mode="after")
    @classmethod
    def _validate_phone(cls, value: str) -> str:
        if value and not all(char.isdigit() or char in {"-", " ", "(", ")"} for char in value):
            raise ValueError("电话号码格式不正确")
        return value

    @field_validator("email", mode="after")
    @classmethod
    def _validate_email(cls, value: str) -> str:
        if not value:
            return value
        # Whitespace/control characters would be stored and later crash SMTP
        # header construction (EmailMessage rejects CR/LF in "To").
        if any(char.isspace() or ord(char) < 32 or char in {",", ";", "<", ">", '"'} for char in value):
            raise ValueError("邮箱格式不正确")
        if value.count("@") != 1:
            raise ValueError("邮箱格式不正确")
        local_part, domain_part = value.split("@", 1)
        if not local_part or "." not in domain_part or domain_part.startswith(".") or domain_part.endswith("."):
            raise ValueError("邮箱格式不正确")
        return value


class AvatarUploadRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    image: FilePayload


class FeedbackRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    rating: Literal["good", "ok", "bad"]
    reason: str = Field(default="", max_length=1000)
    prompt: str = Field(default="", max_length=32_000)
    mode: str = Field(default="", max_length=64)
    model: str = Field(default="", max_length=128)
    saved_image_path: str = Field(default="", max_length=1024)
    saved_image_url: str = Field(default="", max_length=1024)
    generated_image_id: int | None = Field(default=None, ge=1, le=_SQLITE_MAX_INT)

    @field_validator("reason", "prompt", "mode", "model", "saved_image_path", "saved_image_url", mode="after")
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()


class BugReportRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    title: str = Field(default="", max_length=160)
    description: str = Field(min_length=1, max_length=4000)
    contact: str = Field(default="", max_length=256)
    page_url: str = Field(default="", max_length=1024)

    @field_validator("title", "description", "contact", "page_url", mode="after")
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()


class ShareResultRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    recipient_ids: list[Annotated[int, Field(ge=1, le=_SQLITE_MAX_INT)]] = Field(min_length=1, max_length=50)
    prompt: str = Field(default="", max_length=32_000)
    mode: str = Field(default="", max_length=64)
    model: str = Field(default="", max_length=128)
    rating: Literal["", "good", "ok", "bad"] = ""
    saved_image_path: str = Field(default="", max_length=1024)
    saved_image_url: str = Field(default="", max_length=1024)
    generated_image_id: int | None = Field(default=None, ge=1, le=_SQLITE_MAX_INT)
    note: str = Field(default="", max_length=1000)

    @field_validator("recipient_ids", mode="after")
    @classmethod
    def _validate_recipient_ids(cls, value: list[int]) -> list[int]:
        cleaned = [int(user_id) for user_id in value if int(user_id) > 0]
        if not cleaned:
            raise ValueError("请选择至少一个分享对象")
        return list(dict.fromkeys(cleaned))

    @field_validator("prompt", "mode", "model", "rating", "saved_image_path", "saved_image_url", "note", mode="after")
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()


class TeamChatMessageRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    room_type: Literal["team", "dm", "bot"] = "team"
    recipient_user_id: int | None = Field(default=None, ge=1, le=_SQLITE_MAX_INT)
    content: str = Field(min_length=1, max_length=4000)

    @field_validator("content", mode="after")
    @classmethod
    def _strip_content(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("消息不能为空")
        return stripped


class TeamChatReadRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    room_type: Literal["team", "dm", "bot"] = "team"
    recipient_user_id: int | None = Field(default=None, ge=1, le=_SQLITE_MAX_INT)
    message_id: int = Field(default=0, ge=0, le=_SQLITE_MAX_INT)


class GroupAnnouncementRequest(OrganizationUnitRequest):
    content: str = Field(default="", max_length=2000)

    @field_validator("content", mode="after")
    @classmethod
    def _strip_content(cls, value: str) -> str:
        return value.strip()


class GroupSavedItemRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    generated_image_id: int = Field(ge=1, le=_SQLITE_MAX_INT)
    title: str = Field(default="", max_length=160)
    note: str = Field(default="", max_length=1000)

    @field_validator("title", "note", mode="after")
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()


class GalleryUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    is_favorite: bool = False
    tags: list[str] = Field(default_factory=list, max_length=20)

    @field_validator("tags", mode="after")
    @classmethod
    def _normalize_tags(cls, value: list[str]) -> list[str]:
        cleaned: list[str] = []
        seen: set[str] = set()
        for raw_tag in value:
            tag = str(raw_tag).strip()[:40]
            if not tag:
                continue
            folded = tag.casefold()
            if folded in seen:
                continue
            seen.add(folded)
            cleaned.append(tag)
        return cleaned


class FinalImageRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    generated_image_id: int = Field(ge=1, le=_SQLITE_MAX_INT)
    image: FilePayload
    source_saved_image_path: str = Field(default="", max_length=1024)
    source_saved_image_url: str = Field(default="", max_length=1024)
    logo_overlay_applied: bool = False
    logo_overlay_source: str = Field(default="", max_length=255)
    logo_text_color: str = Field(default="", max_length=32)

    @field_validator(
        "source_saved_image_path",
        "source_saved_image_url",
        "logo_overlay_source",
        "logo_text_color",
        mode="after",
    )
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()


class ItineraryMapStopRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    date: str = Field(default="", max_length=32)
    name: str = Field(min_length=1, max_length=120)
    lat: float | None = Field(default=None, ge=-90, le=90)
    lng: float | None = Field(default=None, ge=-180, le=180)
    country: str = Field(default="", max_length=48)
    transport: str = Field(default="", max_length=40)
    note: str = Field(default="", max_length=180)

    @field_validator("date", "name", "country", "transport", "note", mode="after")
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()


class ItineraryMapPlanRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    title: str = Field(default="定制旅行路线图", max_length=120)
    subtitle: str = Field(default="", max_length=160)
    stops: list[ItineraryMapStopRequest] = Field(min_length=1, max_length=80)
    route_style: Literal["comic", "premium", "classic", "dark"] = "comic"

    @field_validator("title", "subtitle", "route_style", mode="after")
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()

    @model_validator(mode="after")
    def _validate_subtitle(self) -> ItineraryMapPlanRequest:
        if not self.subtitle.strip():
            raise ValueError("请填写副标题日期，例如：5/12 - 5/24")
        return self


class ItineraryMapRenderRequest(ItineraryMapPlanRequest):
    background_image_url: str = Field(default="", max_length=1024)
    endpoint_url: str = Field(default="", max_length=512)
    api_key: str = Field(default="", max_length=4096)
    model: str = Field(default="", max_length=128)
    size: str = Field(default="", max_length=64)
    generate_background: bool = True
    logo_requested: bool = True

    @field_validator("background_image_url", "endpoint_url", "api_key", "model", "size", mode="after")
    @classmethod
    def _strip_render_text(cls, value: str) -> str:
        return value.strip()


class ItineraryV2HubItem(BaseModel):
    model_config = ConfigDict(extra="ignore")

    name: str = Field(min_length=1, max_length=120)
    stay_label: str = Field(default="", max_length=48)
    date: str = Field(default="", max_length=48)
    lat: float | None = Field(default=None, ge=-90, le=90)
    lng: float | None = Field(default=None, ge=-180, le=180)
    transport: str = Field(default="car", max_length=32)
    landmark: str = Field(default="", max_length=180)
    country: str = Field(default="", max_length=48)

    @field_validator("name", "stay_label", "date", "transport", "landmark", "country", mode="after")
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()


class ItineraryMapV2PreviewRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    title: str = Field(default="高定私家旅行路线图", max_length=120)
    subtitle: str = Field(default="", max_length=160)
    description: str = Field(default="", max_length=12000)
    hubs: list[ItineraryV2HubItem] | None = Field(default=None, max_length=30)
    layout_mode: str = Field(default="auto", max_length=32)
    style: str = Field(default="editorial", max_length=32)
    size: str = Field(default="auto", max_length=64)
    exclude_gateway: bool = True
    logo_requested: bool = True
    itinerary_id: str = Field(default="", max_length=64)
    fetch_tiles: bool = True

    @field_validator("title", "subtitle", "description", "layout_mode", "style", "size", "itinerary_id", mode="after")
    @classmethod
    def _strip_v2_text(cls, value: str) -> str:
        return value.strip()


class ItineraryMapV2GenerateRequest(ItineraryMapV2PreviewRequest):
    endpoint_url: str = Field(default="", max_length=512)
    api_key: str = Field(default="", max_length=4096)
    model: str = Field(default="", max_length=128)
    generate_background: bool = True

    @field_validator("endpoint_url", "api_key", "model", mode="after")
    @classmethod
    def _strip_v2_exec_text(cls, value: str) -> str:
        return value.strip()


class PromoBackgroundGenerateRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    prompt: str = Field(default="", max_length=4000)
    composition_hint: Literal["left-copy", "right-copy", "center-open"] = "left-copy"
    endpoint_url: str = Field(default="", max_length=512)
    api_key: str = Field(default="", max_length=4096)
    model: str = Field(default="", max_length=128)

    @field_validator("prompt", mode="after")
    @classmethod
    def _validate_promo_prompt(cls, value: str) -> str:
        return _require_prompt(value, empty_message="底图提示词不能为空")

    @field_validator("endpoint_url", "api_key", "model", mode="after")
    @classmethod
    def _strip_promo_bg_text(cls, value: str) -> str:
        return value.strip()


_MAX_COMPOSER_STATE_CHARS = 131_072
_INLINE_DATA_URL_PREFIXES = ("data:image/", "data:application/", "data:octet-stream")
_SAFE_TEMPLATE_STYLE_RE = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


def _strip_composer_inline_data_urls(node: Any, *, _depth: int = 0) -> Any:
    if _depth > 24:
        raise ValueError("排版配方层级过深")
    if isinstance(node, str):
        trimmed = node.lstrip()
        lower_head = trimmed[:32].lower()
        if lower_head.startswith(_INLINE_DATA_URL_PREFIXES) or (
            lower_head.startswith("data:") and len(trimmed) > 256
        ):
            return ""
        return node
    if isinstance(node, dict):
        return {
            str(key): _strip_composer_inline_data_urls(val, _depth=_depth + 1)
            for key, val in node.items()
        }
    if isinstance(node, list):
        return [_strip_composer_inline_data_urls(item, _depth=_depth + 1) for item in node]
    return node


def _validate_composer_state_payload(value: dict[str, Any] | None) -> dict[str, Any] | None:
    if value is None:
        return None
    cleaned = _strip_composer_inline_data_urls(value)
    if not isinstance(cleaned, dict):
        raise ValueError("排版配方格式无效")
    try:
        encoded = json.dumps(cleaned, ensure_ascii=False, allow_nan=False)
    except (TypeError, ValueError) as exc:
        raise ValueError("排版配方格式无效") from exc
    if len(encoded) > _MAX_COMPOSER_STATE_CHARS:
        raise ValueError("排版配方数据过大")
    return cleaned


def _normalize_composer_url_list(values: list[str], *, max_item_length: int, label: str) -> list[str]:
    normalized: list[str] = []
    for item in values:
        cleaned = item.strip()
        if len(cleaned) > max_item_length:
            raise ValueError(f"{label}单条数据过大")
        normalized.append(cleaned)
    return normalized


class PromoSaveRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    image_data_url: str = Field(min_length=32, max_length=12_000_000)
    title: str = Field(default="6人游定制推广图", max_length=240)
    subtitle: str = Field(default="", max_length=240)
    cta_text: str = Field(default="找 6 人游定制 →", max_length=120)
    source_generated_image_id: int | None = Field(default=None, ge=1, le=_SQLITE_MAX_INT)
    composer_state: dict[str, Any] | None = Field(default=None)
    background_image_url: str = Field(default="", max_length=1024)
    background_data_url: str = Field(default="", max_length=16_000_000)
    extra_bg_urls: list[str] = Field(default_factory=list, max_length=4)
    extra_bg_data_urls: list[str] = Field(default_factory=list, max_length=4)

    @field_validator(
        "image_data_url",
        "title",
        "subtitle",
        "cta_text",
        "background_image_url",
        "background_data_url",
        mode="after",
    )
    @classmethod
    def _strip_promo_save_text(cls, value: str) -> str:
        return value.strip()

    @field_validator("composer_state", mode="after")
    @classmethod
    def _validate_promo_composer_state(cls, value: dict[str, Any] | None) -> dict[str, Any] | None:
        return _validate_composer_state_payload(value)

    @field_validator("extra_bg_urls", mode="after")
    @classmethod
    def _validate_promo_extra_bg_urls(cls, value: list[str]) -> list[str]:
        return _normalize_composer_url_list(value, max_item_length=1024, label="附加底图链接")

    @field_validator("extra_bg_data_urls", mode="after")
    @classmethod
    def _validate_promo_extra_bg_data_urls(cls, value: list[str]) -> list[str]:
        return _normalize_composer_url_list(value, max_item_length=16_000_000, label="附加底图图像")


class CoverBackgroundGenerateRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    prompt: str = Field(default="", max_length=4000)
    composition_hint: Literal["editorial-sandwich", "top-open", "center-hero"] = "editorial-sandwich"
    endpoint_url: str = Field(default="", max_length=512)
    api_key: str = Field(default="", max_length=4096)
    model: str = Field(default="", max_length=128)

    @field_validator("prompt", mode="after")
    @classmethod
    def _validate_cover_prompt(cls, value: str) -> str:
        return _require_prompt(value, empty_message="封面底图提示词不能为空")

    @field_validator("endpoint_url", "api_key", "model", mode="after")
    @classmethod
    def _strip_cover_bg_text(cls, value: str) -> str:
        return value.strip()


class CoverSaveRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    image_data_url: str = Field(min_length=32, max_length=16_000_000)
    product_id: str = Field(default="", max_length=64)
    title: str = Field(default="6人游定制封面首图", max_length=240)
    subtitle_summary: str = Field(default="", max_length=400)
    highlights_summary: str = Field(default="", max_length=500)
    price_text: str = Field(default="", max_length=120)
    template_style: str = Field(default="editorial", max_length=64)
    source_generated_image_id: int | None = Field(default=None, ge=1, le=_SQLITE_MAX_INT)
    composer_state: dict[str, Any] | None = Field(default=None)
    background_image_url: str = Field(default="", max_length=1024)
    background_data_url: str = Field(default="", max_length=16_000_000)
    extra_bg_urls: list[str] = Field(default_factory=list, max_length=4)
    extra_bg_data_urls: list[str] = Field(default_factory=list, max_length=4)

    @field_validator(
        "image_data_url",
        "product_id",
        "title",
        "subtitle_summary",
        "highlights_summary",
        "price_text",
        "background_image_url",
        "background_data_url",
        mode="after",
    )
    @classmethod
    def _strip_cover_save_text(cls, value: str) -> str:
        return value.strip()

    @field_validator("template_style", mode="after")
    @classmethod
    def _validate_cover_template_style(cls, value: str) -> str:
        cleaned = value.strip() or "editorial"
        if not _SAFE_TEMPLATE_STYLE_RE.fullmatch(cleaned):
            raise ValueError("封面模板风格参数无效")
        return cleaned

    @field_validator("composer_state", mode="after")
    @classmethod
    def _validate_cover_composer_state(cls, value: dict[str, Any] | None) -> dict[str, Any] | None:
        return _validate_composer_state_payload(value)

    @field_validator("extra_bg_urls", mode="after")
    @classmethod
    def _validate_cover_extra_bg_urls(cls, value: list[str]) -> list[str]:
        return _normalize_composer_url_list(value, max_item_length=1024, label="附加底图链接")

    @field_validator("extra_bg_data_urls", mode="after")
    @classmethod
    def _validate_cover_extra_bg_data_urls(cls, value: list[str]) -> list[str]:
        return _normalize_composer_url_list(value, max_item_length=16_000_000, label="附加底图图像")


class UserPreferencesRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    default_model: str = Field(default="", max_length=128)
    default_responses_model: str = Field(default="", max_length=128)
    responses_model_storage_version: int | None = Field(default=None, ge=0, le=1000)
    default_size: str = Field(default="", max_length=64)
    default_quality: Literal["", "auto", "low", "medium", "high"] = ""
    default_output_format: Literal["", "png", "jpeg", "webp"] = ""
    default_image_transport: Literal["", "auto", "images", "responses"] = ""
    logo_overlay_enabled: bool = True
    auto_copyright_check_enabled: bool = True
    simple_checklist_completed: bool | None = None
    last_seen_version: str | None = Field(default=None, max_length=32)
    ui_mode: Literal["simple", "professional"] = "simple"

    @field_validator(
        "default_model",
        "default_responses_model",
        "default_size",
        "default_quality",
        "default_output_format",
        "default_image_transport",
        mode="after",
    )
    @classmethod
    def _strip_text(cls, value: str) -> str:
        return value.strip()


class UserUiModeRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    ui_mode: Literal["simple", "professional"]


class SimpleChecklistPreferenceRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    completed: bool


_SEMVER_TOKEN_RE = re.compile(r"^v?\d+\.\d+\.\d+(?:[-+][0-9A-Za-z._-]+)?$")


class LastSeenVersionPreferenceRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    version: str = Field(min_length=1, max_length=32)

    @field_validator("version", mode="after")
    @classmethod
    def _validate_version(cls, value: str) -> str:
        cleaned = value.strip().lstrip("vV")
        if not _SEMVER_TOKEN_RE.match(cleaned):
            raise ValueError("版本号格式无效")
        return cleaned


class ConfigResponse(BaseModel):
    app_version: str = ""
    generate_url: str
    edit_url: str
    responses_url: str
    default_model: str
    default_responses_model: str
    default_responses_reasoning_effort: ReasoningEffort
    default_size: str
    prefer_images_for_generation: bool = False
    prefer_images_for_editing: bool = False
    brand_spec_version: str = "1.9.2"
    has_default_api_key: bool
    storage_dir: str
    max_image_bytes: int
    max_request_body_bytes: int
    rate_limit_per_minute: int
    upstream_timeout_seconds: float
    auth_enabled: bool
    self_registration_enabled: bool
    allow_anonymous_execution_overrides: bool
    bug_report_notifications_enabled: bool
    error_alert_notifications_enabled: bool
    password_reset_email_enabled: bool
    map_provider: str
    map_geocoding_enabled: bool


class HealthResponse(BaseModel):
    ok: bool = True


class ReadinessResponse(BaseModel):
    ok: bool
    storage_writable: bool
    database_writable: bool
    upstream_client_ready: bool
    version: str


class ErrorResponse(BaseModel):
    error: str
    details: str | None = None
    code: str | None = None
    request_id: str | None = None


class ImageResultResponse(BaseModel):
    """Loose schema for responses sent to the browser (kept flexible for clients)."""

    model_config = ConfigDict(extra="allow")

    mode: str
    prompt: str
    model: str

    @classmethod
    def from_payload(cls, payload: dict[str, Any]) -> ImageResultResponse:
        return cls.model_validate(payload)
