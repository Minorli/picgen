# Contributing to PicGen Console

感谢参与 **PicGen Console** 的开发与维护。为确保工作台在双模式（简洁模式 / 专业模式）与多端浏览器中的高可靠性及计费安全，提交代码前请遵循以下工程规范。

---

## 1. 开发环境准备

- **Python**：`>= 3.12`
- **依赖管理**：[`uv`](https://docs.astral.sh/uv/)
- **Node.js**：`>= 20`（仅用于运行 `node --check` 静态检查前端原生 ES 模块语法）

初始化并启动本地开发服务：

```bash
cp .env.example .env
./scripts/bootstrap.sh      # uv sync 安装锁定依赖
./scripts/dev.sh            # 启动带热重载的本地开发服务 (http://127.0.0.1:8000)
```

---

## 2. 架构与编码约束

### 2.1 零前端构建依赖与版本戳一致性
- 前端保持原生 **HTML + CSS + ES Modules**（`static/*.js`、`static/*.mjs`），不引入重型打包器或额外运行时框架。
- 新增前端 `.mjs` 模块时，必须同步加入 `scripts/check.sh` 的 `node --check` 列表。
- `static/index.html` 与 `static/app.js` 中所有静态资源查询参数（`?v=x.y.z`）必须与 `pyproject.toml` 版本号严格一致（由 `tests/test_static_assets.py` 自动守护）。

### 2.2 Arco 设计令牌与 CSS 层叠上下文（Stacking Context）
- 样式优先复用 `static/styles.css` 顶部的 `--ux-*` 令牌（规范详见 [`ARCO-STYLE-NOTES.md`](ARCO-STYLE-NOTES.md)）与 `static/icons.svg` 图标精灵。
- 凡包含 `backdrop-filter`、`transform`、`filter` 或 `opacity < 1` 的容器均会创建独立层叠上下文；包含跨区域下拉菜单或浮层的父容器必须显式声明 `position` 与全局 `z-index` 层级：
  - 顶栏 `.app-topbar`：`40`
  - 大图预览弹窗：`50`
  - 业务模态框（管理台 / Team Chat / 个人资料等）：`60–62`
  - 全局 Toast 提示：`80`

### 2.3 非幂等付费生图接口安全边界
- 生图与编辑请求属于非幂等计费调用。仅允许在**首次建立连接、尚未向上游发送任何请求字节前**做有限恢复。
- 请求字节发出后的读写超时、HTTP 错误、SSE 中途断流或内容审核拦截，**严禁自动重放付费请求**。

### 2.4 工作区整洁与凭据安全
- **零临时文件入库**：一次性验证脚本、临时截图或草稿 HTML 必须放在仓库外的临时目录，切勿遗留在仓库内；提交前确认 `git status` 为 `working tree clean`。
- **零敏感凭据落盘**：严禁在代码、测试、日志、文档或提交信息中写入真实 API Key、管理员密码、Telegram Bot Token 或 SMTP 授权码。

---

## 3. 提交前必测门禁（Verification Gate）

### 3.1 静态类型、语法与自动化单测全绿

每次提交或发起 PR 前，必须在本地完整通过：

```bash
./scripts/check.sh && uv lock --check && git diff --check
```

该命令会依次执行：
1. `ruff check .`（Python 代码规范与导入检查）
2. `mypy src`（全量后端源码静态类型检查）
3. `node --check`（`static/app.js` 及全部 `static/*.mjs` 模块语法校验）
4. `pytest -q`（716+ 项路由、鉴权、存储、Logo 寻优、推广图合成、行程路线 GIS 与前端静态契约回归测试）
5. `uv lock --check` 与 `git diff --check`（锁文件一致性与空白字符检查）

### 3.2 真实浏览器双模式 + 三视口像素级验收（涉及前端改动时必做）

凡修改前端 DOM、CSS、顶栏、下拉菜单、模态框或画布工作流，必须使用真实 Google Chrome（Playwright）：
1. **双模式全覆盖**：同时走查简洁模式（`ui-simple-mode`）与专业模式（`ui-professional-mode`）。
2. **三视口全覆盖**：桌面宽屏（`1440×900`）、中屏（`1120×800`）与移动端（`375×812`），确保无横向溢出（`scrollWidth <= innerWidth`）。
3. **真实像素命中校验**：对按钮、下拉菜单、气泡与弹窗执行 `document.elementFromPoint(cx, cy)` 命中校验与视口边界断言，实际触发点击/拖拽交互并人工核验截图，不得仅凭 `display !== "none"` 判定可见。

---

## 4. 发版单一事实来源与 Pull Request 流程

### 4.1 版本号单一事实来源
发版升级版本号时，请同步更新以下文件：
- `pyproject.toml` 与 `uv.lock`（执行 `uv lock`）
- `static/index.html`、`static/app.js`、`tests/test_static_assets.py`
- `docker-compose.yml`、`scripts/docker-build-push.sh`
- `README.md`、`CHANGELOG.md` 与 `ACCEPTANCE-REPORT.md`

### 4.2 Pull Request 提交清单
1. Fork 仓库并从最新分支创建功能或修复分支。
2. 保持改动聚焦，不混入无关重构。
3. 完成自测并通过 `./scripts/check.sh && uv lock --check && git diff --check`。
4. 提交 PR 时清晰说明：**问题背景/动机、核心改动点、兼容性影响、测试验证结果**（前端改动请附关键视口截图）。

治理规则详见 [`GOVERNANCE.md`](GOVERNANCE.md)，社区行为准则详见 [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)。
