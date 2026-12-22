# PicGen Console

> **当前版本：`v0.1.93`** ｜ Python 3.12 + FastAPI + SQLite WAL + 零构建原生 ES Modules ｜ MIT License

**PicGen Console** 是一套面向企业与高定旅行视觉创作团队的本地/私有云 AI 图像工作台与可观测网关。它将 OpenAI 兼容的 `/v1/images/generations`、`/v1/images/edits`、`/v1/responses`（含 `image_generation` 工具）与 `/v1/files` 接口封装为具备**账号组织权限、防许愿提示词编译、品牌规范自动叠标、1280×720 推广图实时图层合成、真 GIS 行程路线地图重绘、AI 版权/文字双检、部门群协作与全链路审计**的生产级平台。

---

## 目录

- [界面预览](#界面预览)
- [一、核心创作引擎与产品能力全景](#一核心创作引擎与产品能力全景)
- [二、系统架构与源码模块地图](#二系统架构与源码模块地图)
- [三、快速启动与容器化部署](#三快速启动与容器化部署)
- [四、完整环境变量配置参考](#四完整环境变量配置参考)
- [五、图像通道路由与付费请求安全边界](#五图像通道路由与付费请求安全边界)
- [六、REST API 接口全景](#六rest-api-接口全景)
- [七、文件存储布局、SQLite 数据模型与安全机制](#七文件存储布局sqlite-数据模型与安全机制)
- [八、开发质量门禁、快捷键与常见排障](#八开发质量门禁快捷键与常见排障)
- [九、近期版本演进与文档导航](#九近期版本演进与文档导航)

---

## 界面预览

![PicGen Console v0.1.84 双模式与推广图图层合成工作台](demo1.png)

---

## 一、核心创作引擎与产品能力全景

### 1.1 双模式渐进式交互架构（简洁模式 vs 专业模式）

- **简洁模式（`ui-simple-mode`）**：面向一线旅行顾问的 **「1 选场景 → 2 填内容 → 3 出成品」** 零门槛工作流。内置产品营销海报、行程概览图、对客用车介绍图、A1 双卡产品对比图、榜单清单图、局部改图与自由创作场景卡；表单底部实时展示画面文字核对卡片，免拦截弹窗一键直出，主页直接集成「收到分享」与「最近作品」。
- **专业模式（`ui-professional-mode`）**：面向资深顾问与设计师的五标签全功能工作台（**`海报生成` ｜ `封面首图` ｜ `推广图` ｜ `行程路线` ｜ `编辑图像`**），左栏拓宽至 `430–496px` 以承载精细参数，左轨集成「作品库 / 记录 / 分享」，底部收纳折叠式「任务队列、参数摘要与运行诊断」抽屉；普通用户无需接触底层 API Key、模型或通道参数。

### 1.2 海报生成引擎（品牌设计规范 `v1.9.2` + 20 套全球母版 + 防许愿护栏）

- **品牌视觉规范自动编译（`brand_rules.py` + `brand-designer.mjs`）**：
  - **双字体字阶与通透构图**：强制主标题/条目名/价格数字采用高质感衬线/商业美术字（价格字号 `≤ 0.68 × 主标题`），正文说明采用细字重黑体；严禁两段式生硬割裂或大面积死黑压底，支持一键出纯净无字底图（供 Canva / PS 二次排版）。
  - **四变体官方透明 Logo 与产品 ID 确定性合成（`logo-placement.mjs`）**：内置标准/紧凑 × 正片深色字/深底反白字 4 款官方透明资产，按画面左上角底色亮度与画幅比例自动择优并校验 `≥ 1/2 A` 安全边距（重采样后已有官方 Logo 自动识别防重贴）；右上角 `ID:xxxx` 以 60% 不透明度常规细黑体与 Logo 水平中线精准对齐（对客用车介绍图自动豁免 ID）。
- **全球 20 套高定大片组合引擎（`global-templates.mjs`）**：覆盖极地邮轮、日本东方四时、丝路古文明、非洲荒野游猎、欧洲雪山庄园、海岛顶奢酒店、名校亲子澳新及秘境山居等 8 大业务板块，支持实时切换 **5 种下半部信息版式 × 6 档大师摄影光影 × 5 种主标题美术字**，提供“↻ 换灵感”与“清空填新词”防旧示范词残留保护。
- **前后端双重“防许愿式一句话出图”护栏**：自动识别过短、缺少画面支点的许愿式输入，支持前端一键展开导演级构图提示词或匹配目的地样板；后端在严禁编造虚假天数、酒店与报价的前提下，自动补齐前中远三层景深、自然黄金光影与杂志留白结构。

### 1.3 封面首图 `1200×1600` 与推广图 `1280×720` 双图层合成工作台（`cover.py` / `cover-composer.mjs` + `promo.py` / `promo-composer.mjs`）

- **封面首图 `1200×1600`（`3:4` 标准竖版产品首图，位于「推广图」左侧）**：
  - **双入口底图与自由取景**：支持一句话生成纯净无字 `3:4` 摄影底图（`POST /api/cover/generate-background`）或本地上传/拖拽/`Ctrl+V` 粘贴，默认点击空白处 1:1 直拖平移、滚轮/双指 `50%–300%` 焦点缩放（缩小自动配高斯模糊氛围衬底）。
  - **一键双母版 + 模块化自由编排**：内置 **「秘境杂志款」**（宋刻大字 + 1–4 行动态增删小标题 + 底部描边胶囊与竖线分隔亮点条）与 **「爆款商城款」**（双拼胶囊卖点条 `[1v1定制 | 核心卖点]` + 可选大字价格块 `不含机票/4人出行 · 31800元 起/人` + 底部 2–4 张并排白帽描边背书卡）；左上角自动落位带 `®` 标官方 6人游 Logo，右上角自动对齐规范化 `ID: xxxxxx`（留空自动隐藏），所有文案/价格/亮点块均支持安全区内鼠标拖放与中轴磁吸，一键下载高清 JPG / 无损 PNG 或归档入库（`POST /api/cover/save`）。
  - **傻瓜化 PS 级明暗、局部渐变与自由色彩系统（`canvas-effects.mjs`，封面首图与推广图双工作台共享）**：内置 `✦ 压暗衬白字`、`☀ 柔雾衬黑字`、`◐ 电影暗调`、`❖ 柔焦去杂` 一键预设，支持整体明暗/对比/饱和三滑杆，支持上下双区独立深浅、左右/上下单向、中心聚光及**自动跟随文字位置移动的局部柔光垫（`text-cushion`）**（可选深邃压暗、柔白晨雾局部提亮、森绿/深蓝/暖棕或自定义渐变色），并配备 **12 款设计师高定色卡 + 系统自由拾色器 + `✦ 智能配字色`** 及反差描边/立体托字重影/疏朗字距调节。
- **推广图 `1280×720`（`16:9` 标准化横版投放物料）**：

- **双底图入口**：
  1. **一句话提示词生底图**（`POST /api/promo/generate-background`）：顾问只需输入简短画面主题（如“挪威极光与冰原海岸”），系统自动编译为最高优先级**零文字纯摄影底图**，并按所选排版注入**左文右景 / 右文左景 / 全景通透**负空间构图，Lanczos 无损拟合为精确 `1280×720`。
  2. **本地图片上传 / 拖拽 / `Ctrl+V` 粘贴**：非 `16:9` 原图自动按 `object-fit: cover` 无变形铺满画布，无需勾选任何模式开关即可**直接在空白背景上 1:1 拖动平移取景**，并支持鼠标滚轮 / 触控板双指捏合焦点中心缩放、画布顶部快捷缩放胶囊条（`50%–300%`，缩小 `<100%` 时自动生成同图高斯模糊氛围衬底消除黑边）及双击空白一键复位。
- **设计师强约束实时 Canvas 交互**：
  - **四周红框安全区**：精确锁定 **左 `60px`、右 `60px`、上 `76px`、下 `67px`**（安全区 `x ∈ [60, 1220], y ∈ [76, 653]`）；编辑态展示半透明红框与尺寸标注及中线磁吸辅助线，**下载与保存时 100% 自动剥离红框**，且所有文案图层鼠标拖放硬性钳制不越界。
  - **三行可拖放文案层**（可选 **思源黑体 / 思源宋体**，支持单层独立拖放或“三行文案整组联动拖放”）：① **大标题**字号锁定 `72px–150px`；② **小标题/背书行**最小字号锁定 `≥ 30px`（`30px–60px`）；③ **行动号召行**（默认 `#E64106` 橙红胶囊按钮 `找 6 人游定制 →`）最小字号锁定 `≥ 30px`。
  - **两项必含固定元素**：① 顶部带 `®` 注册商标的 **6人游®定制旅行** 官方四变体矢量提取 Logo（支持**顶部居左 / 顶部居中 / 顶部居右**及自动随背景明暗切换）；② 底部合规亮证 `北京六人游国际旅行社股份有限公司/许可文号:旅发(2016)22号`（**强制锁定思源黑体 · `25px` 不可改动**，支持**底部居左 / 底部居右**）。
- **严格 `< 500KB` 高清 JPG 导出与归档**：浏览器端直接下载与服务端 `POST /api/promo/save` 归档入库均采用自适应质量阶梯编码（上限锁定 `490,000 Bytes`，高画质段启用 `4:4:4` 无损色度采样保持橙色按钮与绿色图形标边缘锐利）。

### 1.4 行程路线 2.0：真 GIS 地理定位 + 高定微缩地标手绘地图（`gazetteer.py` + `itinerary_v2.py`）

- **真实世界地理坐标锁定**：内置离线 `0ms` 全球核心旅游城市、秘境、卫星城与顶奢酒店坐标及微缩地标库（`gazetteer.py`），结合空间连续性在线 GIS 地理编码（Nominatim / 高德 / Mapbox）与真实 Web Mercator 海岸线地形瓦片拼接蓝图，彻底消除 AI 凭空捏造海岸线或颠倒南北东西方位的问题。
- **驻点智能清洗与聚合**：自动剥离远途国内出发门户城市（如欧洲环线自动剥离“北京/上海”往返段）、归并卫星住宿区（如“梅斯特雷”归并入“威尼斯”、“坐忘林”归并入“二世谷”）、识别单日往返支线并保持 `1..N` 严格连续编号。
- **2 秒免费真 GIS 点位核对 + 四大高定画风**：生成付费手绘地图前，可先 **2 秒免费预览真实 GIS 蓝图** 并通过驻点胶囊实时增删点位；支持自动匹配或手选 **「全景高定手绘地图版」** 与 **「上地图 + 下路书杂志概览版」** 双版式，内置 **凝脂浮雕·高定杂志风、晴空水彩·蔚蓝手绘风、传世羊皮·古典探险风、极夜流金·奢华黑金风** 4 套审美体系，出图后支持「真 GIS 蓝图 vs 高定手绘成图」双图联动同步缩放对比。

### 1.5 图像编辑、智能双检与团队协作治理

- **原比例保护与像素级蒙版编辑**：编辑模式默认自动继承输入源图宽高比（防止横图被误压为竖版海报）；支持双槽“左风格模板 + 右实拍素材”参考生图、“基于当前结果延展”以及 PNG 透明蒙版局部重绘（服务端对蒙版外非透明区域逐像素保留原图），并提供无上限长度的版本链追溯。
- **AI 版权风险与文字一致性自动双检**：出图后后台异步校验画面版权风险与用户文案逐字准确度；编辑模式自动对“编辑前 / 编辑后”双图分别转写比对，提示未被要求改动却发生漂移的文字。
- **Team Chat 部门群协作、站内分享与智能版本更新通知**：按公司/部门隔离的站内实时群聊、未读角标、群公告、部门共享参考资产库、站内成品定向分享与个人收藏夹；内置分级**版本更新亮点通知与常驻「更新日志」**（`release-notes.mjs`，仅对老用户展示新功能亮点摘要且账号多端已读同步，零历史新用户首登免打扰，长挂旧标签页空闲时温和提示刷新）。
- **独立四标签管理员控制台（`admin-console.mjs`）**：涵盖 **用户与组织管理（支持搜索与一键调岗审计）、密码重置审批与 Bug 反馈处理、全员满意度与出图统计看板、全局模型与通道路由诊断**。

---

## 二、系统架构与源码模块地图

### 2.1 分层架构图

```mermaid
flowchart LR
  subgraph Client["浏览器零构建前端 (static/)"]
    UI["双模式壳层 index.html + styles.css"]
    AppJS["核心控制器 app.js"]
    MJS["专职 ES 模块 (*.mjs)<br/>品牌规范 / 全球20母版 / 推广图合成<br/>Logo寻优 / 预览 / 管理台"]
    UI --> AppJS --> MJS
  end

  subgraph Gateway["FastAPI 安全与治理网关 (src/picgen/)"]
    MW["六层中间件链<br/>RequestID / SecurityHeaders / BodyLimit<br/>RateLimit / ProxyAuth / CORS"]
    Routes["统一业务路由 routes.py"]
    Engines["五大领域引擎<br/>brand_rules / recipes / promo<br/>itinerary_v2 + gazetteer"]
    Store["持久化与审计<br/>auth.py (SQLite WAL)<br/>storage.py (原子落盘)"]
    Notify["异步通知中心 notifications.py<br/>Telegram / SMTP / Webhook"]
    MW --> Routes
    Routes --> Engines
    Routes --> Store
    Routes --> Notify
  end

  subgraph Upstream["外部上游服务"]
    ImgAPI["OpenAI 兼容图像网关<br/>/v1/images/generations<br/>/v1/images/edits"]
    RespAPI["Responses & Files 网关<br/>/v1/responses + /v1/files"]
    GIS["GIS 地理与瓦片服务<br/>离线 Gazetteer / Nominatim / AMap / Mapbox"]
  end

  Client <-->|"同源 Cookie / Bearer + JSON"| MW
  Routes -->|"httpx 连接池 (非幂等计费保护)"| ImgAPI
  Routes -->|"SSE 流解析 / 独立上传连接"| RespAPI
  Engines --> GIS
```

### 2.2 源码目录职责速查

| 路径 | 职责说明 |
| --- | --- |
| `src/picgen/main.py` / `cli.py` | FastAPI 应用工厂、生命周期管理（连接池、后台过期清理、停机通知收尾）与生产 CLI 入口 |
| `src/picgen/config.py` | 基于 `Pydantic Settings` 的类型化运行时配置、安全校验与脱敏导出 |
| `src/picgen/middleware.py` | `X-Request-ID` 注入、安全响应头、请求体大小限制、读写分级滑动窗口限流、代理 Token 鉴权 |
| `src/picgen/routes.py` / `schemas.py` | 60+ REST 接口编排、Pydantic v2 中文错误翻译、服务端参数托管与尺寸自适应归一化 |
| `src/picgen/brand_rules.py` / `recipes.py` | 6人游海报设计规范 `v1.9.2` 编译、防许愿构图增强护栏、简洁模式场景配方定义 |
| `src/picgen/cover.py` | 封面首图 `1200×1600`（`3:4`）无字摄影底图负空间提示词编译、Lanczos 拟合、产品 ID 规范化与 `4:4:4` 高清 JPG 编码 |
| `src/picgen/promo.py` | 推广图 `1280×720` 无字摄影底图负空间提示词编译、Lanczos 拟合与 `<500KB` `4:4:4` JPG 编码器 |
| `src/picgen/itinerary_v2.py` / `gazetteer.py` | 行程路线 2.0 离线全球旅游坐标/地标库、驻点智能归并、Web Mercator 真实地形蓝图与手绘重绘指令 |
| `src/picgen/itinerary_map.py` | 经典 SVG/PNG 矢量路线图投影、字体按需子集化与跨日界线航线解缠 |
| `src/picgen/auth.py` | SQLite WAL 认证与业务数据库（21 张表、schema 自动迁移、PBKDF2 锁外哈希、组织隔离授权） |
| `src/picgen/storage.py` / `readiness.py` | 临时文件 + `os.replace` 原子图片与 sidecar 落盘、路径穿越防御、SQLite + 文件系统双写就绪探针 |
| `src/picgen/upstream/` | `httpx.AsyncClient` 封装、增量 SSE 解析、`/v1/files` 连接隔离、非幂等计费请求前置建连恢复 |
| `src/picgen/notifications.py` / `redaction.py` | Telegram 分级通知、阿里云/企业邮箱 SMTP 自助重置密码、企业微信/Server酱 Webhook 与全链路敏感字段脱敏 |
| `static/app.js` / `index.html` / `styles.css` | 零构建双模式前端主控、Arco Design `--ux-*` 设计令牌体系与三视口响应式布局 |
| `static/canvas-effects.mjs` | 封面首图与推广图共享的傻瓜化 PS 照片调色、分区/文字跟随局部羽化渐变、12 色高定色板、自由拾色器、智能配字色与反差描边护字引擎 |
| `static/cover-composer.mjs` | `1200×1600` 封面首图实时 Canvas 合成引擎（秘境杂志款 / 爆款商城款双母版、多行小标题、双拼卖点胶囊、大字报价与双版式底部亮点） |
| `static/promo-composer.mjs` | `1280×720` 推广图实时 Canvas 合成引擎、四周红框防越界钳制、磁吸辅助线与浏览器 `<500KB` JPG 导出 |
| `static/global-templates.mjs` / `brand-designer.mjs` | 全球 20 套高定大片母版库（三轴组合编译）与海报排版规则前端编译辅助 |
| `static/logo-placement.mjs` | 四变体官方透明 Logo 区域复杂度评分、重采样已有 Logo 像素匹配识别与防重贴 |
| `static/simple-preview.mjs` / `admin-console.mjs` | 简洁模式实时文案预览核对卡、独立四标签宽屏管理员控制台视图逻辑 |
| `static/release-notes.mjs` | 分级版本亮点日志库、语义化版本对比、新老用户未读摘要聚合与长挂页面新版本探测 |
| `static/responses-settings.mjs` / `url-safety.mjs` | 本地历史模型配置平滑迁移与前端自定义 URL 安全校验 |
| `static/logos/promo/` | 从官方带 `®` 标矢量 PDF 无损提取的 4 套 SVG + 4x Retina 透明 PNG 资产 |

---

## 三、快速启动与容器化部署

### 3.1 环境前置要求

- **Python**：`>= 3.12`
- **包管理器**：[`uv`](https://docs.astral.sh/uv/)
- **Node.js**：`>= 20`（仅用于 `./scripts/check.sh` 静态校验前端 ES 模块语法，**前端运行无需任何 npm 依赖或打包构建**）
- **Docker**（容器部署时）：Docker Engine + Docker Compose V2（`docker compose`）

### 3.2 本地开发启动

```bash
cp .env.example .env
# 编辑 .env，至少填入 PICGEN_DEFAULT_API_KEY 与本地 PICGEN_ADMIN_PASSWORD

./scripts/bootstrap.sh          # 执行 uv sync 安装锁定依赖
./scripts/dev.sh                # 启动热重载开发服务
```

默认监听 `http://127.0.0.1:8000`：
- Web 工作台：`http://127.0.0.1:8000`
- Swagger OpenAPI 文档：`http://127.0.0.1:8000/api/docs`
- 就绪探针：`http://127.0.0.1:8000/api/ready`

### 3.3 本地或裸机生产运行

```bash
PICGEN_HOST=0.0.0.0 \
PICGEN_PORT=8000 \
PICGEN_WORKERS=1 \
PICGEN_LOG_FORMAT=json \
./scripts/serve.sh
```

> **注意**：当启用本地 SQLite 会话与限流状态时，单实例部署建议保持 `--workers 1`（基于 `asyncio` + `anyio` 线程池已支持高并发非阻塞上游 I/O，同时避免多进程内存限流桶分裂与 SQLite 写锁竞争）。

CLI 支持的全部运维参数：

```bash
uv run picgen --print-config    # 打印脱敏后的生效配置并退出
uv run picgen --prune-now       # 按 PICGEN_STORAGE_RETENTION_DAYS 立即执行一次过期图片清理
uv run picgen --host 0.0.0.0 --port 8000 --workers 1 --log-format json --log-level INFO
```

### 3.4 Docker 与 Docker Compose V2 部署

直接通过 Docker Compose 启动（推荐）：

```bash
docker compose up -d
```

或使用单容器运行：

```bash
docker build -t minorli/picgen:0.1.93 .
docker run -d --name picgen \
  -p 8000:8000 \
  -e PICGEN_ADMIN_PASSWORD="your-strong-admin-password" \
  -e PICGEN_DEFAULT_API_KEY="sk-your-upstream-key" \
  -v picgen-data:/app/data \
  --restart unless-stopped \
  minorli/picgen:0.1.93
```

构建并推送多标签镜像到镜像仓库：

```bash
./scripts/docker-build-push.sh --tag minorli/picgen:latest
# 或覆盖参数：
IMAGE=minorli/picgen VERSION=0.1.93 PLATFORM=linux/amd64 ./scripts/docker-build-push.sh
```

容器镜像设计要点：
- **零敏感信息入镜**：源码目录的 `.env`、`data/` 与历史图片均被 `.dockerignore` 排除；容器内 `PICGEN_ENV_FILE` 默认指向持久化卷中的 `/app/data/.env`。
- **最小权限与真就绪探针**：以非 root 用户 `picgen`（`UID/GID 10001`）运行，`HEALTHCHECK` 探测 `/api/ready`（同时校验进程、HTTP 客户端、输出目录写权限与 SQLite `quick_check`）。

### 3.5 生产环境零中断升级与 SQLite WAL 在线热备规范

生产数据库启用了 **SQLite WAL 模式**（依赖同一挂载与 IPC 命名空间下的 `-shm` 共享内存索引）。升级容器前请严格遵守以下零损切换流程：

1. **确认无运行中生图任务**（若 `running > 0`，等待任务自然结束）：
   ```bash
   docker exec -i picgen /app/.venv/bin/python -c '
   import sqlite3
   con = sqlite3.connect("/app/data/auth.sqlite3")
   print("running_jobs =", con.execute("SELECT COUNT(*) FROM generation_jobs WHERE status=\"running\"").fetchone()[0])
   '
   ```
2. **在运行中容器同一命名空间内执行在线热备并校验完整性**（**严禁在容器运行期间从宿主机直接打开宿主机挂载路径下的 `auth.sqlite3`**）：
   ```bash
   docker exec -i picgen /app/.venv/bin/python -c '
   import sqlite3
   src = sqlite3.connect("/app/data/auth.sqlite3")
   dst = sqlite3.connect("/tmp/auth-backup.sqlite3")
   with dst:
       src.backup(dst)
   assert dst.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
   dst.close(); src.close()
   '
   docker cp picgen:/tmp/auth-backup.sqlite3 ./backups/auth-pre-upgrade.sqlite3
   docker exec picgen rm -f /tmp/auth-backup.sqlite3
   ```
3. **备份 `docker-compose.yml`、更新镜像版本号并平滑重建**：
   ```bash
   docker compose pull && docker compose up -d
   curl -fsS http://127.0.0.1:8000/api/ready
   ```

---

## 四、完整环境变量配置参考

所有配置均通过 `PICGEN_*` 环境变量或 `.env` 文件加载（完整示例见 [`.env.example`](.env.example)）：

### 4.1 上游模型与通道路由

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `PICGEN_DEFAULT_API_KEY` | 服务端托管的默认上游 API Key（普通用户无感知） | 空 |
| `PICGEN_DEFAULT_GENERATE_URL` | 上游 Images 生图端点 | `https://sub.tidba.com/v1/images/generations` |
| `PICGEN_DEFAULT_EDIT_URL` | 上游 Images 编辑端点 | `https://sub.tidba.com/v1/images/edits` |
| `PICGEN_DEFAULT_RESPONSES_URL` | 上游 Responses 多模态端点（同源自动推导 `/v1/files`） | `https://sub.tidba.com/v1/responses` |
| `PICGEN_DEFAULT_MODEL` | 默认图像生成/编辑模型（`.env.example` 与生产 Compose 推荐 `gpt-image-2.6-sunburst`） | `gpt-image-2.6-sunburst`（代码回退 `gpt-image-2.5-sunburst`） |
| `PICGEN_DEFAULT_RESPONSES_MODEL` | 默认识图质检、坐标推理与 Responses 主模型 | `gpt-6-astra` |
| `PICGEN_DEFAULT_RESPONSES_REASONING_EFFORT` | Responses 推理强度（`low / medium / high / xhigh / max / ultra`） | `xhigh` |
| `PICGEN_DEFAULT_SIZE` | 默认海报画幅尺寸 | `1088x2240` |
| `PICGEN_PREFER_IMAGES_FOR_GENERATION` | 普通无参考图生图优先直连 `/v1/images/generations` | Compose 默认 `true` |
| `PICGEN_PREFER_IMAGES_FOR_EDITING` | 改图与带参考图任务优先直连 `/v1/images/edits` | Compose 默认 `true` |

### 4.2 HTTP 客户端、限流与付费重试安全

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `PICGEN_UPSTREAM_TIMEOUT_SECONDS` | 上游单次读写等待超时（秒） | `1200` |
| `PICGEN_UPSTREAM_CONNECT_TIMEOUT_SECONDS` | 建立 TCP/TLS 连接及连接池等待超时（秒） | `15` |
| `PICGEN_UPSTREAM_MAX_CONNECTIONS` / `PICGEN_UPSTREAM_MAX_KEEPALIVE` | 上游连接池最大连接数 / 保活连接数 | `64` / `16` |
| `PICGEN_UPSTREAM_MAX_RETRIES` | **仅限 POST 尚未发出请求字节前的建连重试次数**及图片结果下载重试次数 | `2` |
| `PICGEN_UPSTREAM_RETRY_BACKOFF` | 退避基准间隔（秒） | `0.75` |
| `PICGEN_SIZE_MISMATCH_MAX_RETRIES` | 上游返回尺寸不符时自动重生成次数（默认 `0` 关闭，避免确定性降采样时重复计费） | `0` |
| `PICGEN_UPSTREAM_USER_AGENT` | 请求上游网关使用的 User-Agent（留空使用内置桌面 Chrome UA） | 内置 Chrome UA |
| `PICGEN_MAX_REQUEST_BODY_BYTES` / `PICGEN_MAX_IMAGE_BYTES` | 请求体上限 / 单张输入图片上限 | `64 MB` / `32 MB` |
| `PICGEN_RATE_LIMIT_PER_MINUTE` / `PICGEN_RATE_LIMIT_BURST` | 业务 API 每分钟总配额 / 写操作 5 秒突发上限（`0` 表示不限制） | `120` / `20` |

### 4.3 认证、组织权限与网络安全

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `PICGEN_AUTH_ENABLED` | 启用应用内账号会话认证与作品权限隔离 | `true` |
| `PICGEN_SELF_REGISTRATION_ENABLED` | 是否开放自助注册（生产环境建议保持 `false`，由管理员分配账号与部门） | `false` |
| `PICGEN_ADMIN_USERNAME` / `PICGEN_ADMIN_PASSWORD` | 内置管理员用户名与启动同步密码（生产环境必填强密码） | `admin` / 空 |
| `PICGEN_AUTH_DB_PATH` | SQLite 数据库文件路径（留空默认 `<PICGEN_DATA_DIR>/auth.sqlite3`） | 空 |
| `PICGEN_AUTH_COOKIE_NAME` / `PICGEN_AUTH_COOKIE_SECURE` | 会话 Cookie 名称 / 是否强制 HTTPS `Secure` 属性 | `picgen_session` / `false` |
| `PICGEN_AUTH_SESSION_DAYS` | 登录会话有效期（天） | `14` |
| `PICGEN_ALLOW_ANONYMOUS_EXECUTION_OVERRIDES` | 关闭登录时是否允许前端覆盖 URL/Key/模型（仅限本机可信调试） | `false` |
| `PICGEN_PROXY_AUTH_TOKEN` | 可选外层网关 Bearer / `X-Proxy-Token` 鉴权令牌 | 空 |
| `PICGEN_CORS_ALLOW_ORIGINS` / `PICGEN_CORS_ALLOW_CREDENTIALS` | 允许跨域来源（逗号分隔，空=禁用 CORS） / 是否允许携带凭据 | 空 / `false` |
| `PICGEN_TRUST_FORWARDED_FOR` | 位于可信反向代理后时开启，使用 `X-Forwarded-For` 识别客户端 IP | `false` |

### 4.4 行程路线 GIS、自助改密邮件、通知与存储清理

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `PICGEN_MAP_PROVIDER` | 在线地理编码提供方（`nominatim` / `amap` / `mapbox`，留空自动按已配密钥回退，优先结合离线 `gazetteer.py`） | 空（自动） |
| `PICGEN_AMAP_KEY` / `PICGEN_MAPBOX_TOKEN` | 可选高德 Web 服务 Key / Mapbox Token | 空 |
| `PICGEN_NOMINATIM_URL` / `PICGEN_MAP_GEOCODE_TIMEOUT_SECONDS` | Nominatim 检索地址 / 地理编码单次超时（秒） | OSM 官方地址 / `4.0` |
| `PICGEN_PUBLIC_BASE_URL` | 生成密码重置邮件链接的公网根地址（如 `https://picgen.example.com`） | 请求 Origin |
| `PICGEN_SMTP_HOST` / `PICGEN_SMTP_PORT` | SMTP 服务器地址与端口（如阿里云邮件推送 `smtpdm.aliyun.com:465`） | 空 / `465` |
| `PICGEN_SMTP_USERNAME` / `PICGEN_SMTP_PASSWORD` | SMTP 登录账号与授权码 | 空 |
| `PICGEN_SMTP_FROM_EMAIL` / `PICGEN_SMTP_FROM_NAME` | 发件人邮箱与显示名 | 空 / `PicGen` |
| `PICGEN_SMTP_USE_TLS` / `PICGEN_SMTP_STARTTLS` | 启用 SSL 直连或 STARTTLS | `true` / `false` |
| `PICGEN_PASSWORD_RESET_TOKEN_MINUTES` | 一次性密码重置链接有效期（分钟） | `30` |
| `PICGEN_ERROR_ALERT_TELEGRAM_BOT_TOKEN` / `PICGEN_ERROR_ALERT_TELEGRAM_CHAT_ID` | Telegram 机器人告警与生图/反馈/找回密码统一通知配置 | 空 |
| `PICGEN_ERROR_ALERT_TELEGRAM_TIMEOUT_SECONDS` | Telegram 推送超时（秒） | `15` |
| `PICGEN_BUG_REPORT_WEBHOOK_URL` / `PICGEN_BUG_REPORT_WEBHOOK_KIND` | 兼容 Webhook 通知（支持 `wecom` / `serverchan` / `generic`） | 空 / `wecom` |
| `PICGEN_STORAGE_RETENTION_DAYS` | 历史输出按天自动清理保留天数（`0` 表示永久保留） | `0` |
| `PICGEN_LOG_LEVEL` / `PICGEN_LOG_FORMAT` | 日志级别 / 输出格式（`console` 或生产推荐的 `json`） | `INFO` / `console` |

---

## 五、图像通道路由与付费请求安全边界

### 5.1 服务端智能通道路由表

前端普通用户工作台统一隐藏底层通道细节，由服务端按任务形态与配置自动选择最优执行链路：

| 业务场景 | 入口端点 | 实际执行链路与归一化行为 |
| --- | --- | --- |
| **普通海报生成**（无参考图） | `POST /api/image-jobs` | 开启 `PICGEN_PREFER_IMAGES_FOR_GENERATION` 时直连 `/v1/images/generations`（`gpt-image-2.6-sunburst`）；长竖幅 `1088×2240` 自动注入纵横比自然语言锚点并在同分桶输出时无损归一化为精确目标像素 |
| **参考图生图 / 局部蒙版改图 / 结果延展** | `POST /api/image-jobs` | 开启 `PICGEN_PREFER_IMAGES_FOR_EDITING` 时直连 `/v1/images/edits`（multipart 传输原图与蒙版，蒙版外非透明区域服务端逐像素保留原图）；显式指定 Responses 时经独立短连接上传 `/v1/files` 后调用 `/v1/responses` |
| **推广图 16:9 纯净底图生成** | `POST /api/promo/generate-background` | 调用 `/v1/images/generations` 请求 `1536×864` 零文字负空间摄影原片，服务端 Lanczos 无变形拟合为精确 `1280×720` PNG |
| **推广图图层合成归档** | `POST /api/promo/save` | 接收前端 `1280×720` 合成画布（已剥离安全红框），服务端二次校验并以 `4:4:4` 高画质阶梯压缩为严格 `< 500KB` JPG 写入作品库 |
| **行程路线 2.0 点位预览** | `POST /api/itinerary-map/v2/preview` | 纯本地 `gazetteer.py` + GIS + Web Mercator 海岸线地形瓦片拼接，**2 秒免费生成真实地理蓝图与可编辑驻点胶囊**（不消耗生图额度） |
| **行程路线 2.0 高定手绘成图** | `POST /api/itinerary-map/v2/generate` | 将锁定真实地理坐标的 GIS 蓝图送入图像编辑/重绘通道，生成带微缩地标插画与中文签条的高定手绘路线图 |
| **版权风险与文字一致性双检** | `POST /api/copyright-risk`<br>`POST /api/text-fidelity` | 调用 `/v1/responses`（`gpt-6-astra`）对成品进行多模态视觉审校与编辑前后逐字差异对比 |

### 5.2 非幂等付费生图接口安全铁律

生图与改图属于高成本、非幂等计费调用。PicGen 在 `src/picgen/upstream/` 中严格执行以下重试边界：
1. **仅建连前有限恢复**：只有在首次建立 TCP/TLS 连接失败、**尚未向上游套接字发送任何请求字节**时，才允许按 `PICGEN_UPSTREAM_MAX_RETRIES` 进行有限建连恢复。
2. **发出后零自动重放**：一旦请求字节已发出，任何上游读取超时、`4xx/5xx` HTTP 错误、SSE 中途断流、无图终态或内容安全拦截，**严禁自动重发付费请求**，直接向前端返回清晰准确的分级中文错误与 `request_id`。
3. **跨源密钥零泄漏**：管理员在诊断模式下若填写自定义上游 URL，必须显式提供对应端点的 API Key；系统绝不会把服务端默认 `PICGEN_DEFAULT_API_KEY` 发送至非默认 scheme/host/port。

---

## 六、REST API 接口全景

除 `/api/health` 与 `/api/ready` 外，所有业务接口均遵循认证与限流策略，所有响应均携带 `X-Request-ID` 头。交互式文档可访问 `/api/docs` 或 `/api/openapi.json`。

### 6.1 系统配置与健康探针

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/health` | 轻量进程存活探针（Liveness，不触发磁盘/数据库 I/O） |
| `GET` | `/api/ready` | 深度就绪探针（Readiness，校验存储目录写/fsync、SQLite `quick_check`、HTTP 客户端与当前版本号） |
| `GET` | `/api/config` | 返回前端初始化公开配置（模型默认项、开关、限额、品牌规范版本，**绝不含密钥明文**） |
| `GET` | `/api/recipes` | 获取简洁模式与品牌场景配方列表 |
| `GET` | `/api/success-templates` | 获取当前用户可复用的高分成功模板 |

### 6.2 账号认证、个人资料与偏好设置

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/api/auth/login` / `/api/auth/logout` | 账号密码登录（含防爆破锁定与同事务会话签发） / 安全登出 |
| `POST` | `/api/auth/register` | 自助注册（仅当 `PICGEN_SELF_REGISTRATION_ENABLED=true` 时开放，新账号默认未分配部门） |
| `POST` | `/api/password-reset-requests` | 提交忘记密码找回申请（优先发一次性重置邮件，无邮箱/SMTP 异常时自动转管理员审批，对外防账号枚举） |
| `POST` | `/api/password-reset/confirm` | 使用一次性重置 Token 设置新密码并吊销历史会话 |
| `GET` | `/api/me` / `PUT` `/api/me/profile` | 获取当前登录用户信息 / 更新姓名、手机、微信、邮箱、职位与备注 |
| `PUT` | `/api/me/password` / `POST` `/api/me/avatar` | 修改当前账号密码 / 上传更新个人头像（`no-cache` 实时生效） |
| `GET/PUT` | `/api/preferences` | 读取或全量保存个人创作偏好（不含任何 API Key） |
| `PATCH` | `/api/preferences/ui-mode` | 窄接口独立持久化“简洁模式 / 专业模式”切换状态 |
| `PATCH` | `/api/preferences/simple-checklist` | 窄接口独立持久化新手引导清单完成状态 |
| `PATCH` | `/api/preferences/last-seen-version` | 窄接口独立持久化当前账号已读版本号（跨设备多端同步防重复弹窗） |

### 6.3 海报生图、图像编辑、推广图与行程路线 2.0

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/api/image-jobs` | **统一图像创作主入口**（支持 `generate` / `reference` / `edit` / `variant`） |
| `POST` | `/api/final-images` | 保存前端叠加官方透明 Logo 与右上角 `ID:xxxx` 后的最终交付成品图，并关联原生成记录 |
| `POST` | `/api/cover/generate-background` | **封面首图工作台**：一句话生成 `1200×1600` 纯净无字负空间 3:4 竖版摄影底图 |
| `POST` | `/api/cover/save` | **封面首图工作台**：将合成好的 `1200×1600` 封面首图编码为 `4:4:4` 高清 JPG 并存入作品库 |
| `POST` | `/api/promo/generate-background` | **推广图工作台**：一句话生成 `1280×720` 纯净无字负空间 16:9 摄影底图 |
| `POST` | `/api/promo/save` | **推广图工作台**：将合成好的 `1280×720` 推广图编码为 `< 500KB` `4:4:4` JPG 并存入作品库 |
| `POST` | `/api/itinerary-map/v2/preview` | **行程路线 2.0**：2 秒免费解析行程文本、归并驻点并渲染真实 Web Mercator GIS 海岸线蓝图 |
| `POST` | `/api/itinerary-map/v2/generate` | **行程路线 2.0**：基于确认后的真实 GIS 驻点蓝图生成高定微缩地标手绘路线图 |
| `POST` | `/api/itinerary-map/plan` / `render` | 经典版路线图坐标规划与矢量 SVG/PNG 渲染兼容接口 |
| `POST` | `/api/copyright-risk` / `/api/text-fidelity` | 成品版权风险审校 / 画面文字逐字一致性（及改图前后文字对比）校验 |
| `POST` | `/api/generate` / `edit` / `responses-image` | 兼容旧版客户端的底层直调入口（普通登录用户提交的执行覆盖参数仍会被服务端安全剥离） |

### 6.4 作品库、任务历史、版本链、分享与质量反馈

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/files/{relative_path}` | 按所有者 / 被分享人 / 同部门群资产 / 管理员权限校验分发私有图片文件，并记录送达审计 |
| `GET` | `/api/gallery` / `PUT` `/api/gallery/{id}` | 分页检索个人作品库（支持关键词与只看收藏） / 更新收藏状态与自定义标签 |
| `GET` | `/api/generated-images/{id}` | 查询单张生成作品完整详情与审计元数据 |
| `GET` | `/api/generated-images/{id}/versions` | 按完整父子派生版本链查询一张作品的全部历史演进版本（不受图库总规模限制） |
| `GET` | `/api/jobs` | 游标分页查询当前用户的生成任务历史 |
| `GET` | `/api/image-stats` / `/api/usage` | 个人出图计数胶囊 / 用量统计（管理员返回全站与各成员汇总） |
| `GET` | `/api/users` / `/api/org-units` | 获取站内可分享成员列表 / 已注册组织部门列表 |
| `POST` | `/api/shares` / `GET` `/api/shares/inbox` | 将作品定向分享给站内同事 / 查看“收到分享”收件箱 |
| `POST` | `/api/feedback` / `GET` `/api/feedback/summary` | 提交作品满意度评价（满意/一般/不好及原因） / 管理员查看满意度统计看板 |
| `POST/GET` | `/api/bug-reports` | 用户一键上报带上下文的 Bug 反馈 / 管理员查看反馈列表 |

### 6.5 Team Chat 部门群协作与管理员控制台

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/team-chat/members` / `unread` | 获取群聊与私聊成员列表 / 轮询未读消息计数 |
| `GET/POST` | `/api/team-chat/messages` | 拉取部门群或私信消息流 / 发送文本或作品卡片消息 |
| `POST` | `/api/team-chat/read` | 标记房间消息已读位置 |
| `GET/PUT` | `/api/team-chat/group-announcement` | 读取或更新本部门群置顶公告 |
| `GET/POST` | `/api/team-chat/group-assets` | 浏览本部门共享参考图与高分资产库 / 将作品存入部门群资产 |
| `GET` | `/api/team-chat/group-stats` / `group-summary` | 本部门协作活跃度与资产统计摘要 |
| `GET/POST` | `/api/admin/users` | 管理员查看全员列表 / 创建新员工账号 |
| `PUT/DELETE` | `/api/admin/users/{user_id}/password` / `{user_id}` | 管理员重置指定用户密码（立即吊销旧会话与旧找回链接） / 删除用户 |
| `GET/POST` | `/api/admin/org-units` | 管理员查看或新增“公司 - 部门”组织单元 |
| `PUT` | `/api/admin/users/{user_id}/org` | 管理员为员工分配部门或一键调岗（支持填写调岗原因并写入审计表） |
| `GET` | `/api/admin/org-audit` / `org-stats` | 查询组织调岗审计流水 / 各部门出图与成员分布统计 |
| `GET` | `/api/admin/password-reset-requests` | 管理员查看待人工协助处理的密码找回申请队列 |

统一错误返回结构：

```json
{
  "error": "生成结果未通过安全检查，请调整画面描述后重试。",
  "details": null,
  "code": "content_policy_violation",
  "request_id": "9c41f2a08b1e"
}
```

---

## 七、文件存储布局、SQLite 数据模型与安全机制

### 7.1 原子化文件落盘结构

```text
data/
├── auth.sqlite3                                                 # SQLite WAL 核心业务与认证数据库
├── avatars/                                                     # 用户头像（private, no-cache）
└── outputs/
    └── YYYYMMDD/
        └── <username>/
            ├── <username>-<mode>-<HHMMSS>-<uuid>.png|jpg        # 原子写入的原始图 / 合成成品图
            └── <username>-<mode>-<HHMMSS>-<uuid>.json           # 同名 sidecar 诊断与溯源元数据
```

- 所有图片与 sidecar JSON 均通过**同目录临时文件 + `fsync` + `os.replace` 原子重命名**落盘，即使进程意外中断也绝不会留下半截损坏图片。
- 输出文件名包含随机 UUID，鉴权通过后返回 `Cache-Control: private, max-age=31536000, immutable`（既加速个人浏览器复用，又防止公共代理服务器缓存私有交付物）。

### 7.2 SQLite WAL 核心数据域（21 张表，自动迁移）

- **身份、安全与偏好**：`schema_migrations`、`users`、`sessions`、`password_reset_requests`、`user_preferences`
- **组织架构与调岗审计**：`organization_units`、`organization_audit_events`
- **任务生命周期与作品版本链**：`generation_jobs`、`generated_images`、`generated_image_metadata`、`gallery_image_metadata`、`gallery_image_tags`、`image_delivery_events`、`usage_events`
- **协作、分享与质量反馈**：`shared_results`、`result_feedback`、`bug_reports`、`team_chat_messages`、`team_chat_reads`、`group_announcements`、`group_saved_items`

### 7.3 安全纵深机制

- **严格授权边界**：`/files/outputs/...` 按**作品所有者、显式结构化分享接收人、同组织部门群资产成员、管理员**四类身份校验，越权访问统一以 `404` 拒绝防探测。
- **SSRF 与重定向防御**：自定义上游地址校验拒绝内网环回、链路本地与云厂商元数据网段（`169.254.169.254` 等），并拦截跨源危险重定向。
- **同源 CSRF 与凭据吊销闭环**：写接口执行同源校验；密码修改、管理员重置密码或角色变更在同一事务中吊销该用户关联会话与未消费的找回链接。
- **全链路脱敏（`redaction.py`）**：结构化日志、`--print-config`、Telegram/Webhook 告警与前端“技术详情”折叠框自动剥离所有 API Key、Token、Cookie 与原始敏感凭据。

---

## 八、开发质量门禁、快捷键与常见排障

### 8.1 提交前必测门禁

每次提交代码或发版前必须完整通过以下静态、类型、前端模块与单测门禁（当前包含 **28 个后端源码文件 Mypy 严格类型检查、12 个前端 JS/MJS 模块 `node --check` 语法检查与 725+ 项 Pytest 自动化测试**）：

```bash
./scripts/check.sh && uv lock --check && git diff --check
```

若修改涉及前端 DOM、CSS 层叠上下文、顶栏下拉菜单、模态框或交互画布，还须使用真实 Google Chrome（Playwright）同时走查**简洁模式**与**专业模式**下的 `1440×900`、`1120×800` 与 `375×812` 三个视口，并对浮层与控件执行 `document.elementFromPoint(cx, cy)` 真实像素命中校验（详见 [`AGENTS.md`](AGENTS.md) 与 [`CONTRIBUTING.md`](CONTRIBUTING.md)）。

### 8.2 键盘与画布交互快捷键

| 快捷键 / 手势 | 作用范围 | 功能说明 |
| --- | --- | --- |
| `Ctrl / Cmd + Enter` | 全局输入区 | 提交当前活动模式的生成或编辑请求 |
| `Ctrl / Cmd + K` | 全局（非输入焦点） | 一键触发「＋ 新建任务」重置当前工作区 |
| `Alt / Option + 1` | 专业模式 | 快速切换至「海报生成」并聚焦提示词框 |
| `Alt / Option + 2` | 专业模式 | 快速切换至「编辑图像」并聚焦改图指令框 |
| `Alt / Option + 3` | 专业模式 | 快速切换至「行程路线」并聚焦行程输入框 |
| `/` | 全局（非输入焦点） | 立即聚焦当前模式的主文本输入框 |
| `Ctrl / Cmd + V` | 全局 | 在海报生成、推广图或编辑模式下直接从剪贴板粘贴参考图/底图（在纯文本输入框内粘贴富文本时不会误劫持文字） |
| `方向键 ↑↓←→`（配合 `Shift`） | 推广图 `1280×720` 画布 | 对当前选中的标题/胶囊图层执行 `1px`（按住 `Shift` 为 `10px`）像素级微调，自动遵守四周红框安全边界 |
| `拖拽空白背景 / 滚轮 / 双指 / 双击` | 推广图 `1280×720` 画布 | 无需切换开关，直接拖拽空白处 1:1 平移底图；滚轮/双指围绕鼠标焦点在 `50%–300%` 间自由缩放（快捷键 `+ / - / 0`）；双击空白背景一键恢复 `100%` 铺满居中 |
| `滚轮 / 双击 / 拖拽` | 大图预览与前后对比弹窗 | 放大后滚轮顺滑上下检视长海报、双击快速放大/复位、「前后对比」模式下左右双图同步缩放与同步平移 |
| `Esc` | 全局弹窗与下拉菜单 | 按优先级依次关闭确认弹窗、管理员控制台、Team Chat、大图预览或顶栏菜单 |

### 8.3 常见上游排障指南

- **Cloudflare `Error 1010`（`browser_signature_banned`）**：表示上游 CDN 拦截了默认 HTTP 客户端指纹。可在 `.env` 中调整 `PICGEN_UPSTREAM_USER_AGENT` 与上游网关白名单 UA 对齐；系统不会自动重放此类被拒请求以免加剧封禁。
- **兼容代理 `/v1/images/edits` 偶发 `502`**：若特定第三方代理在大图编辑上超时，管理员可在控制台「模型与通道配置」中临时切换通道策略，或排查代理侧超时阈值。
- **上游 `1.57MP` 物理像素上限与长竖图归一化**：部分上游模型对 `1088×2240` 请求会原生输出同比例分桶（如 `848×1855`）；PicGen 会自动识别同分桶输出并高质量无损归一化为精确 `1088×2240`，同时在 sidecar 元数据中保留 `upstream_actual_size` 供审计溯源。若上游返回了完全不同方向/画幅的图片，系统不会强行拉伸裁切，而是保留完整原图并在结果区显式提示实际尺寸。

---

## 九、近期版本演进与文档导航

### 近期核心里程碑

- **`v0.1.93`**：推广图与封面图「高定企业角标」新增「自定义企业角标内容」独立选项、选「不显示角标」自动收起附属控件，并支持 `18px–56px` 滑杆/数字框字号自由调节与安全区自动缩放。
- **`v0.1.92`**：「一键填表」每次粘贴视为一个产品，新文案未包含的产品 ID、卖点、价格、价格旁标签与亮点会被清空，不再沿用上一条文案或模板示例内容。
- **`v0.1.91`**：修复封面「一键填表」错价风险——多档报价、团费+单房差、按团计价或未写明计价单位时价格留空交由顾问确认，原文未写「起」不再补「起 / 人」。
- **`v0.1.90`**：上线 **旅行营销全能傻瓜化合成套件（12 大高频场景全量落地）**——① IndexedDB 跨刷新草稿持久化 + 30 步 `Ctrl+Z` / `Ctrl+Y` 撤销重做；② 作品库历史封面/推广图保存完整图层配方与纯净无字底图，支持 `✎ 重新编辑文字/改价` 0 成本秒改；③ `封面首图 (3:4)` ⇄ `推广图 (16:9)` 一键双向互转 + 一键智能重排导出 `1:1 朋友圈方图 (1080×1080)` 与 `9:16 视频号封面 (1080×1920)`；④ 简洁模式直通卡片 + 作品库选底图弹窗 + 底图切换胶片条；⑤ 微信/携程线路文案「✦ 懒人一键填表」；⑥ 上中下三区独立智能配字色 + 底部亮点独立选色 + WCAG 低反差护字提醒；⑦ 大标题选字局部字号放大（`1.25×` / `1.42×`）与鎏金/翡翠荧光笔及实心胶囊底纹（PS 三通道无串色合成）；⑧ 内置思源宋体/黑体、站酷小薇、站酷庆科、东方行楷 5 款 SIL OFL 免费商用 WebFont；⑨ 酒店/专车实拍多图拼版（上主下双/左主右双/双景拼图）；⑩ 东方朱砂印章「秘境私享」等矢量角标与可拖动顾问微信二维码贴纸；⑪ 网页画笔交互式涂抹去路人/杂物（自动生成透明蒙版联动局部编辑）；⑫ 《广告法》极限词柔光黄牌提醒一键合规替换与涉敏目的地导出硬拦截对齐。
- **`v0.1.89`**：为「封面首图」与「推广图」大标题新增 **精致逐字局部选色与双通道护字渲染系统**——标题下方内置可视化单字点选条（支持点选、鼠标滑动扫选及输入框直接划词双向同步），配合 12 色高定色板与自由拾色器可为标题任意关键词单独上亮色（不选字则改整行主色）；编辑增删标题前后文字时自动锚定保留已设局部色，画布采用底影/描边先行、清晰字面后叠的 PS 双通道合成确保相邻异色字边缘零串色。
- **`v0.1.88`**：为「封面首图」与「推广图」同步上线 **傻瓜化 PS 级明暗、局部渐变与自由色彩系统（`canvas-effects.mjs`）**——内置一键护字调色预设（压暗衬白字 / 柔雾衬黑字 / 电影暗调 / 柔焦去杂）、整体明暗/对比/饱和三滑杆、分区及**跟随文字自动移动的局部渐变遮罩**（支持局部压暗与柔白晨雾提亮）、**12 款高定色卡 + 自由拾色器 + `✦ 智能配字色`**，以及反差描边、立体托字重影与字距疏朗调节。
- **`v0.1.87`**：在专业模式「推广图」左侧上线 **「封面首图」`1200×1600`（`3:4`）图层合成工作台**——支持 AI 无字摄影底图生成与本地上传/粘贴、`50%–300%` 滚轮焦点缩放与默认 1:1 直拖取景；内置 **「秘境杂志款」**（宋刻大字 + 多行动态增删小标题 + 底部描边胶囊与竖线分隔亮点）与 **「爆款商城款」**（双拼胶囊卖点条 + 可选大字报价块 + 底部并排白帽描边背书卡）双母版，自动锁定左上角 6人游® Logo 与右上角 `ID: xxxxxx`。
- **`v0.1.86`**：上线 **智能版本更新亮点通知、多端已读同步与常驻「更新日志」**——仅对有感知的新功能升级（`notable: true`）向老用户弹出一次精简汇总卡并一键直达新功能（底层小修静默已读、零历史新账号首登免打扰）；`user_preferences.last_seen_version` 随账号多设备同步；右上角账号菜单新增常驻「更新日志」入口，长挂未刷新的旧标签页在空闲态提供非阻断右下角温和刷新横幅。
- **`v0.1.85`**：推广图画布交互体验升级——移除“拖动底图”勾选开关，改为**空白背景默认 1:1 直拖平移**；新增**鼠标滚轮 / 触控板与移动端双指焦点中心缩放（`50%–300%`）**、画布上方快捷缩放胶囊条（`− / 滑杆 / ＋ / 100%`）、缩小 `<100%` 时的同源高斯模糊无黑边氛围衬底，以及双击空白一键复位。
- **`v0.1.84`**：专业模式上线 **「推广图」`1280×720` 图层合成工作台**（左栏拓宽至 `430–496px`、双入口底图、官方带 `®` 标四变体矢量提取 Logo、四周红框安全区硬钳制拖放、思源黑体/思源宋体切换、25px 固定思源黑体合规亮证、双端严格 `< 500KB` `4:4:4` 高清 JPG 导出与入库）。
- **`v0.1.83`**：上线 **「行程路线 2.0」真 GIS 地理定位与微缩地标手绘地图引擎**（离线全球旅游坐标/微缩地标库、Web Mercator 海岸线地形瓦片蓝图、2 秒免费点位胶囊预览微调、双版式 × 四大高定画风、蓝图与成图同步缩放对比）。
- **`v0.1.82`**：上线 **全球 20 套高定大片母版 × 三轴视觉变化引擎**、前后端双重**防许愿式提示词护栏**，并完成双模式工作台失效控件瘦身重构。
- **`v0.1.80` – `v0.1.81`**：全站弹窗锁滚、长图预览同步缩放交互加固、上游 `1.57MP` 长竖图归一化校准及主标题高定商业美术字/东方书法笔意表现力恢复。
- **`v0.1.79`**：全面落地 **6人游海报设计规范 `v1.9.2`**、四变体官方透明 Logo + 右上角低对比度 `ID:xxxx` 确定性合成，默认启用原生 Images 生图与改图直连通道（`gpt-image-2.6-sunburst`）。
- **`v0.1.77` – `v0.1.78`**：简洁模式免弹窗实时核对直出、独立四标签宽屏管理员控制台、顶栏 `z-index` 层叠上下文修复、SSRF/CSRF/锁外哈希等全栈安全性能升级。

### 项目文档导航

- 📜 **完整版本演进历史（`0.1.55` – `0.1.93`）**：[`CHANGELOG.md`](CHANGELOG.md)
- ✅ **历次双模式实测与工程验收记录**：[`ACCEPTANCE-REPORT.md`](ACCEPTANCE-REPORT.md)
- 🎨 **Arco Design 设计令牌与视觉规范映射说明**：[`ARCO-STYLE-NOTES.md`](ARCO-STYLE-NOTES.md)
- 🛡️ **仓库常驻工程纪律与生产运维守则**：[`AGENTS.md`](AGENTS.md)
- 🤝 **开发贡献指南与门禁标准**：[`CONTRIBUTING.md`](CONTRIBUTING.md)
- ⚖️ **开源治理、社区准则与许可证**：[`GOVERNANCE.md`](GOVERNANCE.md) ｜ [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) ｜ [`LICENSE`](LICENSE)
