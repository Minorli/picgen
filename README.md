# PicGen Console

一个面向 OpenAI 兼容图像生成 / 编辑接口的本地工作台，当前版本 **0.1.84**。它把
`/v1/images/generations`、`/v1/images/edits` 与 `/v1/responses`（含 `image_generation` 工具）
包装成统一可观测的代理，前端是一套零依赖的 Web 控制台。

适合场景：

- 本地图像 / 编辑日常实验
- 私有部署，对接兼容 OpenAI 协议的国内/自建上游
- 嵌入企业内部工具链，作为带审计、限流、健康检查的接口网关

## 界面预览

![PicGen Console 主程序界面](demo1.png)

## 0.1.84 主要特性

- **专业模式新增「推广图」1280×720 图层合成工作台（左栏拓宽 + 双入口底图）**：紧邻「海报生成」右侧上线「推广图」专属工作台，并将左栏控制区拓宽至 `430–496px`；支持“一句话提示词生成纯净无字 16:9 摄影底图”（后端 `POST /api/promo/generate-background` 自动注入左文右景/右文左景/居中通透负空间构图）与“本地上传/拖拽/粘贴底图”（智能无损铺满 1280×720，支持缩放与取景平移）。
- **设计师 16:9 安全红框与官方带 `®` 标矢量 Logo 强约束合成**：从官方 PDF 无损提取 4 款带 `®` 标高分透明 Logo（白底圆角框白字/深色字、透明图标白字/深色字），支持顶部居左/居中/居右切换；大标题（72–150px）、小标题（≥30px）与“找 6 人游定制 →”胶囊按钮（≥30px，可选思源黑体/思源宋体）支持鼠标单层或整组拖放，并强制钳制在四周安全红框（左 60 / 右 60 / 上 76 / 下 67px）内；底部亮证“北京六人游国际旅行社股份有限公司/许可文号:旅发(2016)22号”锁定思源黑体 25px 不可改动（支持底部居左/居右）；一键下载或保存至作品库均自动隐藏参考红框并自适应编码为严格 `<500KB` 的 1280×720 高清 JPG。

### 0.1.83

- **「行程路线 2.0」真 GIS 地理定位 + 奢华手绘地图引擎**：彻底解决旧版路线图海岸线失真、点位南北东西颠倒与白框电路板贴纸感问题；新增离线 0ms 全球高定旅游坐标与微缩地标库（`gazetteer.py`）+ 空间连续性在线 GIS 检索 + 真实 Web Mercator 海岸线地形瓦片拼接蓝图（`itinerary_v2.py`），自动归并重复驻点与门户住宿区（如梅斯特雷归并威尼斯、二世谷坐忘林归并二世谷）并剥离远途出发门户。
- **双版式 × 四大高定地图画风 × 2秒免费预览微调**：支持自动匹配或手选「全景高定手绘地图版」与「上地图 + 下路书杂志概览版」，内置「凝脂浮雕·高定杂志风」「晴空水彩·蔚蓝手绘风」「传世羊皮·古典探险风」「极夜流金·奢华黑金风」4 套审美体系；支持 2 秒免费生成真实 GIS 蓝图、胶囊点位实时增删及生成后「真实 GIS 蓝图 vs 高定手绘成图」同步缩放前后对比。

### 0.1.82

- **6人游全球高定大片组合引擎（20 套目的地母版 × 三轴视觉变化）**：内置覆盖全球 8 大业务板块的 20 套高定样板库，支持一键切换 **5 种下半部信息版式**（杂志无框留白、左单图特写+右混排、极简细线描带、东方书简错落、经典三联小卡）、**6 档大师摄影光影**与 **5 种主标题商业美术字**，提供“🎲 换大片灵感”与“清空填新线路”防旧词残留保护。
- **前后端双重“防许愿式一句话出图”护栏**：前端实时识别简短许愿词，支持一键套用匹配目的地样板或展开导演级提示词（严禁编造虚假天数、酒店与行程）；后端 `brand_rules.py` 在自由生图时自动注入目的地三层景深、黄金自然光影与极简杂志版式护栏。
- **双模式工作台重构与失效控件瘦身**：移除超过上游 `1.57MP` 物理上限的伪 2K/4K 预设、失效底层质量/压缩开关、冗余六宫格与底部状态条；保留全部真实画幅比例、分段出图数选择、折叠式双槽参考图、精简结果操作栏及底部折叠运行诊断抽屉。

### 0.1.81

- **全站 UI/UE 深度巡检与交互修复**：根治全屏弹窗背景滚动穿透（修复 `html` 视口锁滚与 `overscroll-behavior: contain`）；预览窗支持放大后鼠标滚轮顺滑上下平移长图、双击缩放、`前后对比` 双图联动同步缩放/拖拽、拖拽边界钳制与 `长图检查` 顶部对齐；修复悬浮快捷按钮冒泡误弹预览窗、简洁模式动态列表按回车误触付费生图、剪贴板富文本劫持输入框粘贴、Mask 透明通道与尺寸前置校验、以及桌面分栏独立滚动与 `1120x800` / `375x812` 多视口吸顶与断行问题。
- **上游 `1.57MP` 尺寸归一化校准与高定商业美术字恢复**：校准长竖图归一化容差（`848x1855` 等同分桶原生输出自动无感归一化为精确 `1088x2240`），强化提示词自然语言纵横比锚定；恢复主标题高级商业美术字、东方书法笔意艺术字与杂志封面级标题造型表现力（提供 3 档标题字形风格选择，自由模式放开创意构图，仅拦截廉价促销爆炸贴与乱码）。

### 0.1.79

- **全面吸收 6人游海报设计规范（`v1.9.2`）**：新增后端 `brand_rules.py` 与前端 `brand-designer.mjs` 规则编译引擎，完整落地四大核心物料形态（产品营销海报、行程概览/路线图三变体、对客用车车型介绍图、A1 实色双卡产品对比海报）及一键出无字底图（Canva 协作）流程。
- **双字体字阶、通透全幅与留白红线**：强制思源宋体主导标题/条目名/价格数字（≤0.68×大标题）+ 思源黑体细字重说明；禁止粗黑方块标题、描边发光与两段式割裂/整体压黑背景；自动隐藏“行程亮点”等内部栏目标题并保留“特别安排”尊享标题；3:4/1:1/16:9 自动切换紧凑视觉封面。
- **四变体官方 Logo 与低对比度产品 ID 确定性合成**：内置标准/紧凑 × 正片黑字/深底反白字（保留彩色图形）全套 4 款官方透明 PNG/SVG，按左上角底色亮度与画幅尺寸自动匹配并执行 `≥1/2 A` 四周安全距校验；右上角 `ID:xxxx` 采用 60% 不透明度常规细字重对齐 Logo 中线，且在用车介绍图中自动禁用。
- **生图与改图直连 OpenAI 图形模型通道**：默认启用 `PICGEN_PREFER_IMAGES_FOR_GENERATION=true`、`PICGEN_PREFER_IMAGES_FOR_EDITING=true` 与 `gpt-image-2.6-sunburst`，确保常规海报生图与局部改图均直接命中 `/v1/images/generations` 与 `/v1/images/edits`。

### 0.1.78

- **专业模式顶栏账号菜单层叠与窄屏边界修复**：为 `.app-topbar` 显式建立 `position: relative; z-index: 40` 层叠优先级，消除专业模式下 `backdrop-filter` 局部层叠上下文导致账号下拉菜单被下方画布卡片遮挡的问题；同时增加窄屏/移动端左右边界自适应对齐，并补齐双模式多视口 `elementFromPoint` 真实像素命中检测回归。

### 0.1.77

- **简洁模式免弹窗直出与实时核对**：5 大场景卡片补充画幅比例徽章；表单底部实时显示画面文字核对卡片，点击生成直接提交，不再弹出 14 行强制确认拦截窗（专业模式仍保留完整送出确认）。
- **顶栏精简与独立管理员控制台**：顶栏收敛为模式切换、Team Chat、账号下拉菜单与状态胶囊 4 项；管理员功能从右侧窄栏抽出为独立宽屏分标签控制台（用户与组织 / 密码审批与反馈 / 满意度看板 / 模型与通道配置），支持成员搜索、下拉选人及一键“调岗”。
- **专业工作台减负与编辑画幅保护**：桌面端左轨改用“作品库 / 记录 / 分享”三标签切换并消除重复导航；尺寸预设扩充至 9 项（含 2K/4K 横竖）；编辑面板默认“按输入原图比例”自动匹配源图宽高，避免横图被压成竖幅海报；检测通过态采用柔和绿提示。
- **前端模块化与后端性能安全升级**：拆分 `url-safety.mjs`、`simple-preview.mjs`、`admin-console.mjs` 原生 ES 模块并统一 CSS 设计令牌；行程图 PNG 光栅化改用 Pillow C 加速并按最大经度间隙解缠跨日界线航线；补齐云元数据/重定向 SSRF 防护、增量 SSE 流解析、同源 CSRF 校验、PBKDF2 锁外哈希与会话 `last_seen_at` 60 秒写节流。

### 0.1.76

- **参考图恢复通道**：新增 `PICGEN_PREFER_IMAGES_FOR_EDITING`，开启后将带图生成、参考图、延展和编辑预先交给原生 Images 编辑接口；显式 Responses 选择仍保留。
- 编辑请求补充方向与画幅要求，源图、蒙版、质量、尺寸保护与单次请求策略保持不变。行程地图仍使用原有独立链路。

### 0.1.75

- **普通生图应急通道**：可设置 `PICGEN_PREFER_IMAGES_FOR_GENERATION=true`，让无输入图的普通生图预先走 Images 接口，避开上游 Responses 图片工具的 complexity 拒参。
- **长海报画幅约束**：Images 严格尺寸请求补充方向和宽高比提示，沿用现有小比例偏差归一化及尺寸不符提示，不强裁不同画幅。
- 识图/文字检查的主模型与 `xhigh` 配置保留；原生 Images 生图本身不经过主模型。显式 Responses、带图任务及行程图仍走原有策略；不在失败后自动切通道重发。

### 0.1.74

- **准确识别图片工具失败**：外层 Responses 已完成不再掩盖内部图片工具失败，较早的 SSE 工具结果不会被尾部空摘要覆盖。
- **审核阶段明确**：生成结果被上游审核拦截时，明确提示“生成结果未通过安全检查”，不再误称提示词违规或笼统报无图。
- **成品完整性**：保留完整成功候选；明确失败或已结束却没有最终图时，不把部分预览冒充成品。
- **排障与隐私**：无图任务记录专用警告及有界诊断，页面、历史与告警使用一致安全提示，不回显原始提示词或拒绝正文。
- **安全依赖更新**：Pillow 更新至 13.0.0、证书包 certifi 至 2026.10.19，镜像构建使用 uv 0.13.4。
- 不修改用户提示词、默认模型或无图重试策略；上游输出审核仍由上游决定。

### 0.1.73

- **修复参考图与行程图的快速 400 错误**：Files 上传单独关闭 HTTP/1.1 连接，防止兼容网关提前返回上传错误后污染下一次 Responses 请求。
- 保留原始输入图、尺寸、模型与单次生图语义；正常生成和下载继续使用连接池。新增真实 TCP 回归覆盖上传失败/成功后都不会复用上传连接。

### 0.1.72

- **TG 通知对应真实生成任务**：LOGO 成品通知保留原生成请求 ID、请求尺寸、出图数量与生图耗时；另列本次成品尺寸、文件大小、保存请求与保存耗时。
- **模型信息明确**：Responses 通知区分主模型与请求图像模型，图像模型随本次请求保存，历史未记录的值明确标为“未记录”。
- **候选统计不混用**：多候选任务的实际出图数、请求数与本次保存的一张成品分别展示。

### 0.1.71

- **首页随部署更新**：入口 HTML 明确要求浏览器重新验证缓存，避免新后端搭配旧前端。包含 304 响应；带版本戳的 JS/CSS 仍正常缓存。此前已缓存旧版首页的浏览器首次需手动刷新一次。
- 包含以下 0.1.70 平台审计修复。

### 0.1.70

- **连接抖动恢复**：仅在首次建连尚未发送请求时重试；读写失败、HTTP 错误和重定向后的连接错误不自动重放付费生图。
- **失败终态准确**：Responses 的 failed、incomplete 与 error 会明确报错，失败前的预览图不再作为成功成品；图像和文字调用均覆盖。
- **账号与错误信息加固**：改密立即作废旧找回链接；管理员配置变更撤销旧会话；找回链接并发只能消费一次；内部异常不暴露敏感详情。
- **历史与工作区更可靠**：任务列表防止旧响应覆盖，失败后即时刷新；切换历史作品清除旧重跑参数；登录失效时停止旧工作区加载。
- **完整任务历史**：任务中心支持“加载更早任务”，按用户隔离的稳定游标分页；切换账号立即清空上一个账号的任务列表。
- **通知可追踪**：Telegram 必须确认成功才算送达；尊重短时限流等待，并记录脱敏后的成功与未配置状态。
- **结果与统计隔离**：已保存的成品不会因附属用量统计失败而被误标成失败。
- **依赖安全更新**：AnyIO 最低版本提高到 4.14.2，修复已公布的 TLS 域名校验和进程池阻塞漏洞。

### 0.1.69

- 默认 Responses 主模型升级为 `gpt-6-astra`；Images 与 Responses 图片工具使用 `gpt-image-2.5-sunburst`，候选列表提供 `gpt-image-2.5-flare`。
- 浏览器加载设置和工作区时更新精确旧默认，自定义模型保留。图片质量仍为 `high`，路由、数据库结构及历史记录不变。
- 部署时请同步持久化 `.env` 中的 `PICGEN_DEFAULT_MODEL` 与 `PICGEN_DEFAULT_RESPONSES_MODEL`；环境变量优先于代码默认。
- 兼容代理已接受新模型 ID 并返回有效图片；长海报完整链路通过。部分方图测试返回不同画幅，继续保留原图与现有尺寸不一致提示，不能保证每次严格按尺寸返回。

### 0.1.68

- **普通海报空结果提示准确**：Responses 流正常结束但没有可用图片时，普通生图任务不再误显示“路线图 AI 底图”，统一提示图片生成服务未返回图片，同时保留 `upstream_no_image` 与 request ID。
- **空流终态更易排查**：结构化日志新增脱敏后的 SSE 事件类型、Responses 终态与上游错误码；不记录上游错误正文，不改变非幂等付费生图的单次请求语义。

### 0.1.67

- **数据库故障不再假健康**：`/api/ready` 会用短超时 `quick_check` 验证 SQLite，并对数据库与输出目录所在文件系统执行相邻临时文件的 write、fsync 和清理；任一依赖异常时返回 HTTP 503。完整性结果最长缓存 5 分钟，文件身份、大小或修改时间变化会立即重检。
- **容器健康检查覆盖 SQLite**：Dockerfile 与 Compose 改探测 `/api/ready`；`/api/health` 继续只表示进程存活。就绪结果缓存 5 秒，限制高频请求造成的探针写放大。

- **简洁模式壳层统一**：顶栏、状态、预览和页脚使用既有 Arco token 重做；专业模式除模式按钮和“我的收藏”需求文案外保持原像素。
- **编辑 Logo 缩放检测闭环**：检测坐标按源画布到结果画布的宽度比例缩放，缺失尺寸会先补齐；保留判定记录匹配率、像素数、阈值和候选关联，便于追查误判。
- **蒙版与错误边界加固**：PNG-8 `tRNS` 蒙版恢复逐像素保留；空 `param` 可继续触发候选数降级；深层错误体和 Pillow 解压炸弹异常均受控处理。
- **收藏与聊天状态诚实**：“团队灵感流”改为“我的收藏”，可见共享图片支持各自收藏；取消筛选会同步隐藏说明，聊天轮询不重绘未变化消息且隔离跨房间和乱序状态。
- **行程图稳定性提升**：字体子集失败会继续尝试候选目录，SVG 渲染移出事件循环，长标题和副标题分档缩小并安全截断。
- **多图结果数量透明**：Responses 请求多张但上游少返回时，结果区明确显示请求数和返回数。

- **模式切换更醒目**：简洁模式和专业模式的切换按钮使用主绿色与白色图文，在桌面和移动端都更容易识别。

- **避免重采样后的 LOGO 重复叠加**：已有官方 LOGO 即使被上游缩放并产生少量像素位移，也会在严格颜色阈值下识别并保留，不再另贴第二枚 LOGO。

- **行程图按需嵌入标题字体**：仅打包本次标题和日期实际使用的字形，保留原字体效果，同时显著降低 SVG 体积和客户浏览器解码压力。

- **简洁模式可直接接收分享**：主页新增“收到分享”区块，支持刷新并直接打开同事分享的成品；新用户无需先切换到专业模式。

- **局部改图保留蒙版外原图**：服务端按 OpenAI 蒙版语义合成最终图片，透明区域采用编辑结果；PNG 成品的非透明区域逐像素保留输入原图。

- **避免重复叠加官方 LOGO**：发现标准位置已有官方透明 PNG 时直接保留原文件，不重复贴入、不重新编码；新贴入时仍默认锁定左上标准位置，只在安全区复杂度明显改善时移动。

- **完整展示真实输出比例**：结果预览与候选缩略图使用完整包含布局，纵向或横向图片不再被工作区网格裁切。

- **正常页面刷新不再误限流**：业务 API 仍受每分钟总配额保护，5 秒 burst 只约束写请求；生成完成后的统计刷新、工作区重载和作品列表读取不会互相挤占短时写入配额。

- **多候选兼容参数路径**：上游若以 `tools[0].n` 等嵌套参数路径拒绝候选数量，自动去掉 `n` 并并发补齐候选；结构化识别只针对候选数字段，不会误重试内容审核错误。

- **上游参数错误不再误报审核**：`invalid_mask_image_format` 会提示客户改用像素尺寸一致的标准 PNG，不再仅因通用 `image_generation_user_error` 类型就提示“内容审核未通过”；明确的内容政策 code 和文案仍会正确分类。

- **Responses 候选数量收敛**：强制使用图像工具、关闭并行工具调用并把请求数量写入提示词；上游仍越界时在落盘前按 `sample_count` 截断，避免单图任务意外生成 6 张候选并拖到数百秒，同时不再为非官方 `n` 参数自动重发付费请求。

- **简洁模式尺寸提示**：上游返回不同画幅时继续保留完整原图，并在结果按钮上方直接显示请求尺寸、实际尺寸和未缩放说明；提示随结果持久化，刷新后仍可见。

- **分享成功反馈可见**：站内分享完成后，清空接收人选择不会再覆盖成功状态，客户可以明确看到实际分享人数。

- **并发认证加固**：旧密码校验、账号锁复核和会话创建绑定在同一事务中，密码重置或并发锁定后不再产生有效旧密码会话；不同格式头像并发上传也不会互相删除。
- **尺寸重试按画幅选优**：上游多次返回错误尺寸时，优先保留最接近目标画幅和尺寸的候选，不再误选像素更多但方向错误的图片；额外调用次数和失败原因会写入图片元数据。
- **前端异步状态隔离**：会话过期会取消未完成的提示词确认，候选切换会作废旧版权/文字检查，历史参数重跑不会覆盖当前工作区草稿。
- **存储与格式边界修复**：派生图写入当天目录并清理危险文件名，保留期扫描不跟随符号链接，JPEG EXIF 方向和 SVG 非法 XML 字符得到正确处理。
- **通知不再阻塞提交**：Bug 通知先记录 `pending` 后在后台更新结果，异常会被消费和记录，进程停机时执行限时收尾。

- **统一生图入口**：生成、参考图、延展和编辑统一提交 `/api/image-jobs`，由服务端根据尺寸、模式和输入图选择 Images Generate、Images Edit 或 Responses，前端不再自行猜测调用路径。
- **模型信息分权展示**：普通用户工作台不再展示或提交模型、通道、接口和思考等级；管理员高级设置可覆盖这些参数，并可在任务中心查看实际执行的 transport、model 和 reasoning effort。
- **实际执行记录一致**：任务完成时用上游真实执行信息更新 `generation_jobs`，避免页面显示 `gpt-image-2`、任务表记录 `gpt-5.5`、实际请求却使用 `gpt-5.6-sol` 的不一致。
- **精确尺寸服务端路由**：`1088x2240`、`3840x2160` 和其它合法非 Images 原生尺寸自动走 Responses + `gpt-6-astra` + `reasoning.effort=xhigh`；Images 原生尺寸按是否有输入图选择生成或编辑接口。
- **Responses 旧模型彻底退役**：修复 IndexedDB 工作区快照在设置迁移后再次写回 `gpt-5.5`；数据库升级到 schema v13，前端同步迁移本地设置和工作区，服务端对所有入口无条件把精确旧默认值归一化为 `gpt-5.6-sol`。
- **LOGO 标准位置优先**：官方 LOGO 默认固定在左上标准位置，只有候选区域的归一化复杂度同时达到绝对和相对改善阈值才会移动；评分覆盖扩大后的安全区，并提高 LOGO 本体区域权重，惩罚邻近文字和高密度边缘。
- **Responses 运行时配置**：现有用户保存的旧默认 `gpt-5.5` 会一次性迁移到 `gpt-5.6-sol`；默认思考等级通过 `PICGEN_DEFAULT_RESPONSES_REASONING_EFFORT` 配置，当前为 `xhigh`，无需重新改代码。
- **编辑前后文字对比**：编辑模式自动把"编辑前/编辑后"两张图分别转写并程序化比对，未被要求修改的
  文字发生变化会立即在文字一致性面板提示（个别形近字可能超出自动识别能力，面板会注明需人工复核）。
- **无标签提示词也做文字校验**：提示词里没有"标题：/亮点："等标签时（表格、自由排版很常见），
  文字一致性检查不再空转放行，而是把完整提示词原文作为文字来源逐字核对成图。
- **版本历史不再受图库规模限制**：改为按版本链查询，图片超过 200 张后新图的版本记录不再 404。
- **候选图 ID 精确对齐**：上游返回不可用候选时不再错位挂接 `generated_image_id`，杜绝反馈/收藏/LOGO
  成品写错记录；全占位响应会明确报错而不是"成功但没图"。
- **成功通知移出请求路径**：Telegram 通知改为后台发送并自动重试瞬时失败，生图完成不再被通知超时拖慢。
- **路线图排版加固**：国家大字和站点签条互不遮挡，签条不再压住其他站点的路线圆点；日期完整显示。
- **一批健壮性修复**：`.env.example` 逗号写法不再崩溃启动、空 Bearer 头返回 401 而非 500、
  上游连接被掐断正确重试、保留期清理不再提前一天删图、关闭登录时路线图/匿名保存可用等。
- **透明 LOGO 成品**：最终成品只叠加官方透明 PNG，不再因为深色或复杂背景自动绘制半透明底板；Telegram 通知默认超时提高到 15 秒并记录可诊断的失败类型。
- **标题/正文文字分层**：主标题在逐字准确和高识别度前提下，允许商业美术字、手写标题、立体描边、金属或笔刷字效；正文、地名、日期、序号、说明和贴士继续严格清晰逐字。
- **严格尺寸兜底**：普通海报、编辑图和 Responses 图像工具仍会把用户选择的 `size` 传给上游；若上游按比例降采样，PicGen 会在本地用高质量 cover fit 保存为请求的精确画布，并在响应 metadata 里保留 `upstream_actual_size` 便于排障。路线图仍可按行程内容推测构图尺寸。
- **默认最高图片质量**：OpenAI Images / Responses 图像工具默认发送 `quality: "high"`，兼容 `gpt-image-2` 的官方最高质量参数。
- **异步 + 连接池**：底层用 `httpx.AsyncClient`，含连接池、分段超时、指数退避重试。
- **类型化校验**：所有请求/响应走 Pydantic v2 模型，参数错误统一以中文报错返回。
- **结构化日志**：`logging` + 自定义格式（console / json 双模式），所有日志自动带 `request_id`，
  并对 `api_key / authorization / proxy_auth_token` 等敏感字段自动脱敏。
- **请求中间件**：
  - `RequestIdMiddleware` — 生成或透传 `X-Request-ID`
  - `SecurityHeadersMiddleware` — `X-Content-Type-Options / X-Frame-Options / Referrer-Policy / Permissions-Policy / Cache-Control`
  - `BodySizeLimitMiddleware` — 拒绝超大请求（默认 64 MB）
  - `RateLimitMiddleware` — 滑动窗口限流（默认业务 API 120 req/min + 写请求 20 burst/5s）
  - `ProxyAuthMiddleware` — 可选 Bearer / `X-Proxy-Token` 鉴权
  - `CORSMiddleware` — 配置化跨域
- **原子化落盘**：图片与 sidecar JSON 用临时文件 + rename 写入，崩溃不留半截文件；核心生成、
  反馈、分享和取图送达数据会进入 SQLite，便于管理员后续审计。
- **健康分级**：`/api/health` 仅看进程存活；`/api/ready` 联动客户端、输出存储、SQLite 与数据库文件系统、版本号。
- **Telegram 统一通知**：可配置 Telegram Bot 接收后台/上游异常、成功生图、Bug 反馈和找回密码申请；
  消息以 `【PicGen｜分类】` 开头，Telegram 列表里可直接区分事件类型和关键标题。
- **旅行提示词标签**：生成提示词下方的快捷标签改为“高级旅行 / 精致海报 / 酒店质感 /
  山野度假 / 电影光影 / 色彩克制”，更贴近 6 人游当前常用出图方向。
- **账号自助维护**：普通用户可登录后自助修改密码；忘记密码优先走邮箱自助重置，没有邮箱或
  SMTP 不可用时仍会通知管理员，且对外保持枚举安全。
- **交付一致性**：请求集成 6 人游 LOGO 时，成品保存完成前下载按钮会进入处理中状态，避免误下无 LOGO 底图。
- **精准路线图**：AI 只负责高级漫画地图底图，最终路线、编号、日期和地点文字由程序按真实坐标覆盖；
  手动尺寸优先，只有选择“自动比例”时才会根据真实经纬度自动选择横版、竖版或方图。
- **私有文件缓存**：鉴权后的 `/files/...` 图片使用 private cache 指令，避免共享代理缓存私有交付物。
- **会话清理**：后台保留循环会定期清理过期登录会话，避免 sessions 表长期只增不减。
- **OpenAPI**：默认开启 `/api/docs`（Swagger）与 `/api/openapi.json`。
- **生产级 CLI**：支持 `--workers / --log-level / --log-format / --reload / --prune-now / --print-config`。
- **容器化**：`Dockerfile` 多层缓存 + 非 root 用户 + healthcheck；`docker-compose.yml` 直接可跑。

## 启动

### 本地（开发）

```bash
./scripts/bootstrap.sh          # uv sync
./scripts/dev.sh                # 自动重载
```

默认监听 `http://127.0.0.1:8000`，OpenAPI 文档在 `http://127.0.0.1:8000/api/docs`。

### 本地（生产单机）

```bash
./scripts/serve.sh              # 多 worker、JSON 日志
```

可通过环境变量覆盖：

```bash
PICGEN_HOST=0.0.0.0 \
PICGEN_PORT=8080 \
PICGEN_WORKERS=4 \
PICGEN_LOG_FORMAT=json \
./scripts/serve.sh
```

### Docker

```bash
docker build -t minorli/picgen:0.1.76 .
docker run --rm -p 8000:8000 \
  -v picgen-data:/app/data \
  minorli/picgen:0.1.76
```

或：

```bash
docker compose up -d
```

发布镜像按 `openai-shelf` 的 Docker Hub 命名方式：

```bash
./scripts/docker-build-push.sh
```

默认会构建并推送 `minorli/picgen:0.1.76`。也可以覆盖：

```bash
IMAGE=minorli/picgen VERSION=0.1.76 PLATFORM=linux/amd64 ./scripts/docker-build-push.sh
```

镜像不会包含 `.env`、本地用户库或历史图片。容器内置 `HEALTHCHECK` 探测 `/api/ready`，以非 root
用户 `picgen` 运行。`docker-compose.yml` 使用 `picgen-data` volume 保存 `/app/data`，因此注册用户、
用量统计和落盘结果会在容器重启后继续保留。

容器内默认固定三条上游 URL：

- `https://sub.tidba.com/v1/images/generations`
- `https://sub.tidba.com/v1/images/edits`
- `https://sub.tidba.com/v1/responses`

普通用户不接触 API Key、模型或上游地址。部署时应设置全站服务端 Key：运行容器时传入
`PICGEN_DEFAULT_API_KEY`，或在持久化 volume 的 `/app/data/.env` 中写入该变量。管理员高级设置仅用于诊断或
切换自定义提供者；自定义 Key 只会发送给本次实际选中的自定义端点，不会串用到默认提供者。一个 Key 只能覆盖
同一 scheme、host 和 port 的自定义端点；多个不同提供者必须分开配置。

## 配置

所有配置走 `Pydantic Settings`，可通过环境变量或 `.env` 文件提供。完整模板见
[`.env.example`](.env.example)。容器镜像把 `PICGEN_ENV_FILE` 指向 `/app/data/.env`，便于把运行期配置
放在持久化 volume 中；源码目录里的 `.env` 不会被打进镜像。常用项：

| 变量 | 说明 | 默认 |
| --- | --- | --- |
| `PICGEN_DEFAULT_API_KEY` | 服务端默认上游 key（浏览器留空即用此值） | 空 |
| `PICGEN_DEFAULT_GENERATE_URL` / `PICGEN_DEFAULT_EDIT_URL` / `PICGEN_DEFAULT_RESPONSES_URL` | 上游接口 URL | Tidb 兼容代理 |
| `PICGEN_DEFAULT_MODEL` / `PICGEN_DEFAULT_RESPONSES_MODEL` | 默认模型 | `gpt-image-2.5-sunburst` / `gpt-6-astra` |
| `PICGEN_DEFAULT_RESPONSES_REASONING_EFFORT` | `gpt-5.6-sol` 默认思考等级，可选 `low/medium/high/xhigh/max/ultra`；其它模型为兼容性不发送该字段 | `xhigh` |
| `PICGEN_DEFAULT_SIZE` | 默认生图尺寸；当前按 6 人游主场景设置 | `1088x2240` |
| `PICGEN_UPSTREAM_TIMEOUT_SECONDS` | 上游读取/写入单次等待超时（非整个生图任务时限） | 1200 |
| `PICGEN_UPSTREAM_CONNECT_TIMEOUT_SECONDS` | 建立连接/等待连接池的单次超时 | 15 |
| `PICGEN_UPSTREAM_MAX_RETRIES` | POST 首次建连失败的额外重试次数；图片下载也用于 5xx / 网络错误重试。POST 已发送后的错误不重试 | 2 |
| `PICGEN_SIZE_MISMATCH_MAX_RETRIES` | 上游按比例缩小返回时自动重新生成的次数（仅精确尺寸+单张；保留最接近目标的一次结果）。上游确定性缩小时开重试只会重复扣费，默认关闭 | 0 |
| `PICGEN_UPSTREAM_MAX_CONNECTIONS` | 连接池上限 | 64 |
| `PICGEN_RATE_LIMIT_PER_MINUTE` / `PICGEN_RATE_LIMIT_BURST` | 限流配额 | 120 / 20 |
| `PICGEN_MAX_REQUEST_BODY_BYTES` / `PICGEN_MAX_IMAGE_BYTES` | 请求与图片大小上限 | 64 MB / 32 MB |
| `PICGEN_CORS_ALLOW_ORIGINS` | 允许跨域来源（逗号分隔，空=禁用 CORS） | 空 |
| `PICGEN_PROXY_AUTH_TOKEN` | 可选 Bearer 鉴权 token；未设置则不校验 | 空 |
| `PICGEN_AUTH_ENABLED` | 启用应用内账号登录 | `true` |
| `PICGEN_SELF_REGISTRATION_ENABLED` | 允许用户自助注册；生产环境默认关闭 | `false` |
| `PICGEN_ALLOW_ANONYMOUS_EXECUTION_OVERRIDES` | 关闭登录时允许浏览器覆盖上游 URL、Key、模型和 reasoning；仅限可信本地环境 | `false` |
| `PICGEN_ADMIN_USERNAME` / `PICGEN_ADMIN_PASSWORD` | 内置管理员账号；生产环境必须设置管理员密码 | `admin` / 空 |
| `PICGEN_PUBLIC_BASE_URL` | 生成密码重置邮件链接时使用的公网地址 | 请求来源 |
| `PICGEN_SMTP_HOST` / `PICGEN_SMTP_PORT` | SMTP 主机与端口 | 空 / `465` |
| `PICGEN_SMTP_USERNAME` / `PICGEN_SMTP_PASSWORD` | SMTP 登录账号与授权码/密码 | 空 |
| `PICGEN_SMTP_FROM_EMAIL` / `PICGEN_SMTP_FROM_NAME` | 发件人地址与名称 | 空 / `PicGen` |
| `PICGEN_SMTP_USE_TLS` / `PICGEN_SMTP_STARTTLS` | SMTP SSL 或 STARTTLS | `true` / `false` |
| `PICGEN_PASSWORD_RESET_TOKEN_MINUTES` | 邮箱重置链接有效期 | `30` |
| `PICGEN_BUG_REPORT_WEBHOOK_URL` | 可选兼容 webhook；未配置 Telegram 时用于 Bug 反馈/找回密码通知 | 空 |
| `PICGEN_BUG_REPORT_WEBHOOK_KIND` | webhook 类型：`wecom` / `serverchan` / `generic` | `wecom` |
| `PICGEN_ERROR_ALERT_TELEGRAM_BOT_TOKEN` / `PICGEN_ERROR_ALERT_TELEGRAM_CHAT_ID` | Telegram 通知；用于后台异常、成功生图、Bug 反馈和找回密码申请 | 空 |
| `PICGEN_TRUST_FORWARDED_FOR` | 反向代理后启用，用 `X-Forwarded-For` 作为客户端 IP | `false` |
| `PICGEN_STORAGE_RETENTION_DAYS` | 输出按天清理（0=保留） | 0 |
| `PICGEN_LOG_LEVEL` / `PICGEN_LOG_FORMAT` | 日志等级 / `console`\|`json` | `INFO` / `console` |

随时可以查看运行时实际配置：

```bash
uv run picgen --print-config
```

输出会自动脱敏 `default_api_key`、`proxy_auth_token` 与 Bug 反馈 webhook URL。

生产环境默认关闭自助注册。系统内置 `PICGEN_ADMIN_USERNAME` 对应的管理员账号，
`PICGEN_ADMIN_PASSWORD` 设置后会在启动时创建或更新管理员密码。管理员登录后可在“用户管理”创建账号，
并在“组织与部门”先添加公司/部门，再用用户 ID 将账号分配到相应组织。确需开放自助注册时，显式设置
`PICGEN_SELF_REGISTRATION_ENABLED=true` 并重启服务；使用 Docker Compose 时可在部署环境或 Compose 的
`.env` 文件中设置。自助注册的新账号仍不属于任何组织，必须由管理员分配。普通用户只能查看自己的用量；
管理员可以查看所有用户用量、结果满意度反馈、Bug 反馈并维护用户。

即使关闭 `PICGEN_AUTH_ENABLED`，执行参数覆盖默认仍是关闭的，必须由服务端提供上游 Key 和 URL。只有完全可信的
本地开发环境才应启用 `PICGEN_ALLOW_ANONYMOUS_EXECUTION_OVERRIDES=true`；启用后页面会显示高级设置。管理员若填写
自定义上游 URL，必须同时填写该上游自己的 API Key，PicGen 不会把服务端默认 Key 自动发送到其它地址。

忘记密码支持邮箱自助重置。用户在 Profile 里填写邮箱后，提交“忘记密码”会收到一次性重置链接；
链接默认 30 分钟有效，成功重置后会清掉该用户其它会话。为避免账号枚举，接口无论账号是否存在都返回同一句
提示；没有邮箱、SMTP 未配置或邮件发送失败时，系统仍会把找回申请发给管理员作为兜底。

阿里云可用两类 SMTP 来源：

- **阿里云邮件推送 DirectMail**：先在控制台完成发信域名、SPF/DKIM/DMARC 和发信地址配置，再使用
  SMTP 发信地址作为 `PICGEN_SMTP_USERNAME` 和 `PICGEN_SMTP_FROM_EMAIL`，密码填控制台生成的 SMTP
  授权密码。常用主机为 `smtpdm.aliyun.com`，SSL 端口 `465`。
- **阿里云企业邮箱**：用企业邮箱账号作为 `PICGEN_SMTP_USERNAME` 和 `PICGEN_SMTP_FROM_EMAIL`，
  密码填邮箱密码或客户端授权码；SMTP 主机和端口以企业邮箱控制台为准，通常也是 SSL 465 或 STARTTLS 587。

示例：

```dotenv
PICGEN_PUBLIC_BASE_URL=https://picgen.example.com
PICGEN_SMTP_HOST=smtpdm.aliyun.com
PICGEN_SMTP_PORT=465
PICGEN_SMTP_USERNAME=noreply@example.com
PICGEN_SMTP_PASSWORD=your-smtp-auth-code
PICGEN_SMTP_FROM_EMAIL=noreply@example.com
PICGEN_SMTP_FROM_NAME=PicGen
PICGEN_SMTP_USE_TLS=true
PICGEN_SMTP_STARTTLS=false
PICGEN_PASSWORD_RESET_TOKEN_MINUTES=30
```

Bug 反馈和找回密码申请会先写入本地认证库，再优先发送到 Telegram。配置
`PICGEN_ERROR_ALERT_TELEGRAM_BOT_TOKEN` 和 `PICGEN_ERROR_ALERT_TELEGRAM_CHAT_ID` 后，上游限流/超时/异常响应、
后端未预期错误、成功生图摘要、Bug 反馈和需要管理员兜底的找回密码申请都会发送到该 chat；登录失败、参数校验、
提示词为空等用户可修正错误不会刷屏。旧版企业微信/Server 酱 webhook 仍作为兼容回退：未配置 Telegram
但配置 `PICGEN_BUG_REPORT_WEBHOOK_URL` 时，Bug 反馈和找回密码申请会走 webhook。通知正文和返回给用户的技术
详情都会脱敏。
用户对结果选择“满意”后，可以把图片链接、提示词、模型和备注分享给站内其他用户，接收方会在左侧
“收到分享”里看到。

## 图像通道

PicGen 0.1.76 把四类图像操作统一提交给 `/api/image-jobs`，实际通道由服务端决定：

| 用户操作 | 默认接口 | 默认模型 |
| --- | --- | --- |
| Images 原生尺寸、无参考图 | `/api/image-jobs` → `/v1/images/generations` | `gpt-image-2.5-sunburst` |
| Images 原生尺寸、含输入图 | `/api/image-jobs` → `/v1/images/edits` | `gpt-image-2.5-sunburst` |
| `1088x2240`、`3840x2160` 或其它合法精确尺寸 | `/api/image-jobs` → `/v1/responses` | `gpt-6-astra` + `xhigh` |

普通用户只选择任务模式和尺寸，不显示模型或通道。管理员可在高级设置里使用自动路由、优先 Images 或强制
Responses，并覆盖模型、接口和 reasoning effort。非 Images 原生精确尺寸即使选择 Images 仍会切到 Responses，
避免上游静默返回错误尺寸。Responses 参考图会优先上传到同源 `/v1/files` 获取 `file_id`，必要时回退内联 Base64。
旧 `/api/generate`、`/api/edit` 和 `/api/responses-image` 仅为未刷新页面与既有客户端保留；登录后的普通用户即使
继续提交 URL、Key、模型或 reasoning 覆盖，服务端也会忽略这些字段并使用部署配置。

## 接口概览

| 路径 | 方法 | 说明 |
| --- | --- | --- |
| `/api/config` | GET | 返回前端用的配置（不含 key 明文） |
| `/api/health` | GET | 进程健康 |
| `/api/ready` | GET | 联动健康（输出存储、SQLite、数据库存储、HTTP 客户端、版本） |
| `/api/image-jobs` | POST | 统一生成、参考图、延展和编辑入口，由服务端选择实际通道 |
| `/api/generate` | POST | 调上游 Images 生成接口（默认通道） |
| `/api/edit` | POST | 调上游 Images 编辑接口（默认通道，含参考图 / 延展 / 编辑） |
| `/api/responses-image` | POST | 调上游 Responses + `image_generation` 工具，含 SSE 流解析（兜底通道） |
| `/files/{relative_path}` | GET | 服务本地落盘图片（防路径穿越） |
| `/api/usage` | GET | 登录用户用量；管理员返回全员汇总 |
| `/api/admin/users` | GET/POST | 管理员查看/创建用户 |
| `/api/admin/users/{user_id}` | DELETE | 管理员删除用户 |
| `/api/feedback` | POST | 登录用户提交生成结果满意度 |
| `/api/feedback/summary` | GET | 管理员查看满意度汇总 |
| `/api/bug-reports` | POST/GET | 登录用户提交 Bug；管理员查看 Bug 列表 |
| `/api/users` | GET | 登录用户获取可分享对象 |
| `/api/shares` | POST | 登录用户分享满意结果给站内用户 |
| `/api/shares/inbox` | GET | 登录用户查看收到的分享 |
| `/api/docs` | GET | Swagger UI |
| `/api/openapi.json` | GET | OpenAPI schema |

错误统一返回：

```json
{
  "error": "缺少 API Key",
  "details": null,
  "code": "bad_request",
  "request_id": "1f8e3a92b40c"
}
```

所有响应都带 `X-Request-ID` 响应头，便于和上游日志拼接。

## 上游接口契约

生成接口（默认）：

```json
{
  "model": "gpt-image-2.5-sunburst",
  "prompt": "...",
  "size": "1088x2240",
  "quality": "auto",
  "background": "auto",
  "output_format": "png",
  "output_compression": 100,
  "moderation": "auto"
}
```

编辑接口（默认，multipart）会发送 `model / prompt / image / mask / size / quality / background /
output_format / output_compression / moderation`。本机校验后透传给 `/v1/images/edits`，避免把生成区
的隐藏字段误带入；同时把业务模式（`edit / variant / reference`）写进 sidecar 元数据。

Responses 兜底通道默认 `stream: true`，并优先把参考图上传到同源 `/v1/files` 获取 `file_id`：

```json
{
  "model": "gpt-6-astra",
  "reasoning": {"effort": "xhigh"},
  "stream": true,
  "input": [
    {
      "role": "user",
      "content": [
        {"type": "input_text", "text": "把背景改成纯白"},
        {"type": "input_image", "file_id": "file-..."}
      ]
    }
  ],
  "tools": [{"type": "image_generation", "model": "gpt-image-2.5-sunburst", "size": "1088x2240", "quality": "auto"}]
}
```

`/v1/files` 失败时，可通过请求里的 `allow_inline_fallback` 开关决定是否退回内联 Base64。

## 落盘与用户数据

```text
data/outputs/YYYYMMDD/<username>-<mode>-<HHMMSS>-<uuid>.png
data/outputs/YYYYMMDD/<username>-<mode>-<HHMMSS>-<uuid>.json   # sidecar 元数据
```

登录用户的新图会在文件名里带安全化用户名作为前缀，旧文件名保持兼容。图片仍按日期目录分组；
sidecar JSON 保留在图片旁边，主要用于排障、人工取证和离线导出。系统事实数据以 SQLite 为准：

- `users / sessions`：账号、角色、登录与活跃时间。
- `user_preferences`：用户默认模型、尺寸、格式、通道和 LOGO/版权检查开关；不保存 API Key。
- `generation_jobs / generated_images`：每次生成请求、每张结果图、文件路径、字节数、是否请求 LOGO。
- `image_delivery_events`：图片是否通过 `/files/...` 成功返回给用户。
- `result_feedback / shared_results / bug_reports`：满意度、站内分享和 Bug 反馈。

当前下载格式跟随上游 Images API：`png / jpeg / webp`。PSD 是 Photoshop 的分层工程格式，单张 AI
生成结果本身是扁平位图，不能无损还原成可编辑图层；如需后期微调，建议下载 PNG 或透明 PNG 进入 PS
编辑。未来可另做“PSD 导出包”，但那需要服务端显式生成图层结构，而不是简单改扩展名。

落盘走临时文件 + `os.replace`，崩溃不会留下半截文件。设置 `PICGEN_STORAGE_RETENTION_DAYS>0`
后，服务运行期间会有后台任务定期（每 6 小时）清理过期日期目录；也可随时手动跑一次性清理：

```bash
uv run picgen --prune-now
```

## 安全建议

- 本地使用建议保持 `PICGEN_HOST=127.0.0.1`。
- 对外部署务必：
  - 设置 `PICGEN_PROXY_AUTH_TOKEN`，API 客户端通过 `Authorization: Bearer <token>` 或
    `X-Proxy-Token: <token>` 调用 `/api/*`。使用自带 Web 控制台时，需在浏览器控制台执行
    `localStorage.setItem("picgen-proxy-token", "<token>")` 后刷新页面，前端会自动附带该头。
  - 设置强随机 `PICGEN_ADMIN_PASSWORD`，不要使用空密码启动对外服务。
  - 通过反代终止 TLS，并设置 `PICGEN_TRUST_FORWARDED_FOR=true`。
  - 按需配置 `PICGEN_CORS_ALLOW_ORIGINS`。
  - 收紧 `PICGEN_MAX_REQUEST_BODY_BYTES` / `PICGEN_MAX_IMAGE_BYTES` 以降低 DoS 面积。

`/api/health` 与 `/api/ready` 默认绕过鉴权与限流，便于容器探针；就绪结果会短时缓存。

## 可观测性

- 控制台日志（默认）人类可读，每行带 `request_id`，便于本地调试。
- 生产部署建议 `PICGEN_LOG_FORMAT=json`，JSON 直接喂日志聚合系统。
- 关键事件覆盖：`http_request`、`upstream_*_start/ok/http_error/timeout/retry`、
  `rate_limited`、`proxy_auth_failed`、`storage_saved`、`storage_pruned` 等。
- 敏感字段（api_key / authorization / token）自动脱敏，不会泄漏到日志或 `--print-config` 中。

## 开发与测试

```bash
./scripts/test.sh        # pytest
./scripts/check.sh       # ruff + mypy + pytest
```

测试覆盖：

- 路由：生成 / 编辑 / Responses 全链路，含错误与回退分支
- 中间件：请求 ID、安全头、限流、Body 上限、Bearer 鉴权
- httpx 客户端：5xx 重试、超时翻译、SSE 解析、远端图下载
- 存储：原子落盘、路径穿越防御、保留期清理

## 使用方式

1. `./scripts/bootstrap.sh && ./scripts/dev.sh`
2. 浏览器访问 `http://127.0.0.1:8000`
3. 普通用户选择尺寸并填写提示词；模型、通道、上游 URL 和 Key 由服务端管理
4. Images 原生尺寸无输入图时走 `/v1/images/generations`，有输入图时走 `/v1/images/edits`
5. `1088x2240`、`3840x2160` 等非原生精确尺寸自动走 Responses + `gpt-6-astra` + `xhigh`
6. 想"换风格保持主体"时切到生成区的"基于当前结果延展"，系统会自动携带最新结果
7. 管理员需要诊断兼容代理时，可在"高级设置"里强制 Responses 或填写自定义端点与对应 Key

快捷操作：

- `Cmd/Ctrl + Enter` 提交当前模式
- `Alt + 1 / Alt + 2` 切换生成 / 编辑
- `/` 聚焦提示词输入框

## 常见上游错误

### Cloudflare Error 1010

返回中带 `Error 1010 / browser_signature_banned` 表示上游 CDN 按浏览器签名拦截。可调
`PICGEN_UPSTREAM_USER_AGENT` 与上游约定的 UA 对齐；若仍被拒绝需要联系上游放行。
PicGen 不会自动重试这类错误，以免触发更严格的封锁。

### sub2api Images API 返回 502

`/v1/images/edits` + `gpt-image-2` 在某些 OAuth 池兼容代理上可能在 ~3 分钟后 502。
在"连接设置 → 图像通道"切到 Responses，把 Responses 接口 URL 配为相同站点的
`/v1/responses`、模型用上游已验证的 `gpt-5.6-sol`，编辑 / 参考图 / 延展会自动改走流式
`image_generation` 工具。带参考图时 PicGen 会先上传到 `/v1/files` 再用 `file_id` 调用。

## 协作与开源

- 公开协作，欢迎 fork + PR；贡献流程见 [`CONTRIBUTING.md`](CONTRIBUTING.md)。
- 治理规则见 [`GOVERNANCE.md`](GOVERNANCE.md)，社区行为预期见 [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)。
- 协议：MIT，详见 [`LICENSE`](LICENSE)。
