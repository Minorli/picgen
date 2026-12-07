# PicGen Console 项目工程与运维守则

本文件为仓库常驻工程纪律（适用于所有开发者与 AI Agent），进入本仓库执行代码修改、测试、发版或部署前必须严格遵守。

## 1. 工作区与仓库整洁纪律（Zero-Dirty Workspace）

- **严禁遗留临时文件**：禁止在仓库目录内遗留一次性任务单（如 `TASK-*.md`）、设计草稿 HTML、临时截图、`.tmp-*` 脚本或 `.playwright-mcp/` 日志。一次性验证脚本与截图必须写入仓库外的临时/会话隔离目录，任务收尾前必须确认 `git status` 为 `working tree clean`。
- **清理临时工作树**：若使用 `git worktree` 进行并行验证，合并或收尾后必须立即删除对应 `/tmp` 目录并执行 `git worktree prune`，不得占用分支或遗留废弃副本。
- **凭据零落盘、零回显**：严禁在任何脚本、测试、日志或提交信息中硬编码生产管理员密码、上游 API Key、Telegram Bot Token 或 SMTP 密码；严禁在终端输出 `.env` 的明文敏感值。

## 2. 代码架构与前端样式约束

- **零前端构建依赖**：前端保持原生 HTML + CSS + ES Modules（`static/*.js`、`static/*.mjs`），不引入重型前端打包框架或额外运行时依赖；新增前端模块必须同步加入 `scripts/check.sh` 的 `node --check` 列表，并保持版本查询参数（`?v=x.y.z`）与后端版本严格一致。
- **设计令牌与层叠上下文（Stacking Context）**：
  - 样式统一复用 `static/styles.css` 顶部的 `--ux-*` Arco 令牌（规范详见 `ARCO-STYLE-NOTES.md`）与 `static/icons.svg` 图标精灵。
  - 凡使用 `backdrop-filter`、`transform`、`filter` 或 `opacity < 1` 的容器（例如 `.app-topbar`）均会创建独立 CSS 层叠上下文；包含跨区域下拉菜单或浮层的容器必须显式声明 `position` 与全局 `z-index` 层级（顶栏 `40` < 预览弹窗 `50` < 业务模态框 `60–62` < 全局 Toast `80`），严禁仅设置子元素 `z-index`。
- **付费生图接口安全边界**：生图与编辑请求属于非幂等计费调用。仅允许在首次建连尚未发送请求字节前做有限恢复；请求发出后的读写超时、HTTP 错误、断流或内容审核拦截严禁自动重放付费请求。

## 3. 提交前必测门禁（Verification Gate）

- **静态与单测全绿**：每次提交前必须完整通过：
  ```bash
  ./scripts/check.sh && uv lock --check && git diff --check
  ```
- **真实浏览器双模式 + 多视口像素级验收**：
  - 凡修改前端 DOM、CSS、顶栏、菜单、弹窗或工作流，必须使用真实 Google Chrome（Playwright）**同时走查简洁模式（`ui-simple-mode`）与专业模式（`ui-professional-mode`）**，覆盖桌面宽屏（`1440x900`）、中屏（`1120x800`）与移动端（`375x812`）。
  - 所有下拉菜单、气泡与模态框必须执行 `document.elementFromPoint(cx, cy)` **真实像素命中校验**及视口左右/底部越界断言（`rect.left >= 0 && rect.right <= innerWidth`），并实际触发点击交互、人工检查渲染截图；严禁仅凭 `display !== "none"` 判定可见。

## 4. 发版与生产部署铁律（`admin@172.16.0.199`）

- **小修合并发版与单一事实来源**：同一批次的多个修复合并为一个版本号发布，减少容器更新噪音。发版时同步更新 `pyproject.toml`、`uv.lock`、`static/index.html`、`static/app.js`、`tests/test_static_assets.py`、`docker-compose.yml`、`scripts/docker-build-push.sh`、`README.md`，并在 `ACCEPTANCE-REPORT.md` 追加简短真实的验收记录。
- **生产零中断切换**：生产编排位于 `admin@172.16.0.199:/vol1/data1/picgen`（Docker Compose V2 `docker compose`，映射 `8981->8000`，数据挂载 `/vol1/data1/picgen/data` 与 `/vol2/1001/PicGen`）。重建容器前必须先检查 `generation_jobs` 进行中任务数为 **0**；若有任务运行中，必须等待其自然结束后再切换。
- **SQLite WAL 同命名空间热备铁律**：
  - 生产数据库启用了 SQLite WAL 模式（依赖 POSIX `mmap` 共享内存索引 `-shm`）。在线备份**必须在运行中的容器内部同一挂载/IPC 命名空间执行**（`docker exec picgen python -c "... src.backup('/tmp/backup.sqlite3') ..."` 后再 `docker cp` 至 `/vol1/data1/picgen/backups/` 并校验 `PRAGMA integrity_check=ok`）。
  - **严禁在容器运行期间从宿主机进程直接打开 `/vol1/data1/picgen/data/auth.sqlite3`**，防止跨命名空间 WAL/SHM 视图不一致导致停机 checkpoint 损坏数据库。
- **配置保留与上线后复核**：替换生产容器时仅更新镜像版本（先备份 `docker-compose.yml`），100% 保留原有挂载、端口、运行 UID/GID 及生产环境变量；启动后必须确认 `Health=healthy`、`RestartCount=0`、`PRAGMA integrity_check=ok`、用户/任务/图片计数一致，并通过真实浏览器访问 `:8981` 验证新版本静态资源与计算样式生效。
