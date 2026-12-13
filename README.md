# OpenHuman

> AGI is not artificial.
> Intelligence, biologically engineered.

虚构的碳基智能公司官网、开发者文档与本地体验平台。Vue 3、TypeScript、Vite、Vue Router、Tailwind CSS、Lucide、SVG 和 Canvas。文档通过 markdown-it 渲染，代码由 Shiki 在浏览器内高亮。中英文与浅色、深色、系统主题均可切换，字体由项目本地提供。

## 本地运行

使用 Node.js 22.12+ 和 npm。首次安装依赖需要联网。无需环境密钥、后端或数据库。

```powershell
npm install
npm run dev
```

访问终端打印的本地 URL。推荐通过 localhost 或 HTTPS 访问，以启用 Web Locks、剪贴板和安全随机数。请勿直接双击 HTML 文件。

| 命令 | 用途 |
| --- | --- |
| `npm run typecheck` | Vue 与 TypeScript 类型检查 |
| `npm run build` | 先检查类型，再生成 dist/ |
| `npm run preview` | 预览构建产物 |
| `npm run format:check` | 检查 Prettier 格式 |
| `npm test` | 对已构建的 dist/ 启动 Playwright 验收 |

测试优先使用 Windows 默认安装位置的 Edge。没有该浏览器时，先执行 `npx playwright install chromium`。测试需要空闲的 4173 端口，使用独立浏览器上下文和固定日期，截图写入 test-results/。先按站点根路径构建，再执行测试。

## 体验路径

- 在 /models 比较八种策略，或由 /agents 选择智能体进入 /playground。输入 `12 * 7`、`求 x² 的导数`、`介绍 BioCore` 等，试用流式输出、停止、重试和上下文管理。系统提示支持 JSON 和简短回复关键词，温度较高时部分任务会附加备选路径。
- /docs 提供 14 个主题、四种代码示例和 JSON 编辑器。示例地址 `https://api.openhuman.example/v1` 不提供网络服务。编辑器与工作台共用本地规则引擎，支持文本 Responses 和 Chat Completions 的模拟子集，不执行通用模型推理、真实工具或任意代码。
- /pricing 切换套餐，/console/billing 查看余额、模拟充值和交易。/console/keys 生成的密钥只能演示本地管理流程，编辑器使用本地工作空间身份。/console/settings 可导出 JSON 或清除本地模拟业务数据。语言与主题偏好单独保存。
- /technology 切换功耗和吞吐策略，/status 查阅最近 90 天事件。右上角波形按钮打开 Runtime Inspector。/benchmarks 的所有得分均为 Synthetic Benchmark，仅供比较模拟策略。技术架构是工程类比，参数量不代表人脑参数或个人能力。
- /research、/about 和 /changelog 介绍虚构的研究方法、团队与版本演进。

## 模拟规则

以浏览器系统时间换算 UTC+8，无需运维操作。每天 00:00–08:00 固定睡眠，返回 503，此时仍可免费回放预设任务。08:00、12:00、18:00 起各一小时补充营养，23:00–24:00 学习，其余时段通常在线。按日期生成可复现的短时事件。维护期间和故障状态由各浏览器自行计算。可用率排除计划维护，部分或重大中断计为不可用。

初始账户为 Free，余额 500 饭票。月费分别为 0、39、199，每天 10、100、500 次，UTC+8 零点重置。切换时立即收全额，不退差价。每月 1 日扣费，关闭页面期间的续费在下次打开时补算，余额不足时转为 Free。额度和各模式权限见 src/mocks/catalog.ts。成功的推理按估算 Token 数、单价与推理预算扣费，工具调用额外消耗 0.05 饭票。失败、停止与回放均不收费。

TTFT 和输出速度是虚拟时间指标，实际播放按比例缩短。历史请求可命中本地记忆，降低延迟并减少检索。重复任务命中基于输入文本匹配，记忆可在控制台修改。无调用时仅概览趋势图展示标明的示例数据，不计入账本。

业务数据以明文存放于当前来源的 localStorage，包括消息、模拟密钥与用量。请勿输入敏感信息。清理浏览器数据会移除工作空间。Web Locks 保证支持它的同源标签页互斥，不支持时使用本地占用标记作尽力协调。设备之间没有真实全局队列或数据同步。

## 静态部署

### GitHub Pages 自动部署

首次部署时，在 GitHub 仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

将 [.github/workflows/pages.yml](.github/workflows/pages.yml) 推送到仓库默认分支后，每次推送到该分支都会自动构建并部署。也可在 **Actions → Deploy OpenHuman to GitHub Pages → Run workflow** 选择默认分支手动运行。其他分支会跳过部署。

工作流使用 Node.js 24 和 `npm ci` 安装锁定依赖，读取 Pages 站点路径设置 `DEPLOY_BASE`，通过类型检查和构建后只发布 `dist/`。无需配置个人令牌或手动维护 `gh-pages` 分支。部署地址见工作流运行记录中的 `github-pages` 环境。

### 手动构建与其他静态托管

默认使用 History 路由。根路径部署直接发布 dist/ 的内容。子目录通过构建时的 DEPLOY_BASE 指定，保留首尾斜杠。

- GitHub Pages 项目站使用下方命令，将 OpenHuman 替换为实际仓库名。构建会同时输出 404.html，在直接访问深链接时由它加载应用，初始 HTTP 响应可能为 404。
- Cloudflare Pages 使用 `npm run build` 并发布 dist。若希望深链接返回 HTTP 200，可在部署产物放置 _redirects 文件，内容为 `/* /index.html 200`。
- Nginx 以 dist 为站点根目录，使用 `location / { try_files $uri $uri/ /index.html; }`。子目录部署时将回退地址同步改为子目录下的 index.html。

```powershell
$env:DEPLOY_BASE = '/OpenHuman/'
npm run build
Remove-Item Env:DEPLOY_BASE
```

## 代码位置

| 路径 | 职责 |
| --- | --- |
| src/mocks | 模型、Agent、套餐、作息事件、合成评测 |
| src/stores | 账户、配额、会话、账本和推理状态机 |
| src/content | 双语开发者文档 |
| src/components | 动态神经纤维图、图表、代码示例与对话框 |
| src/pages | 官网、文档、控制台和工作台 |
| tests | 浏览器流程与响应式检查 |

设计参考见 docs/DESIGN.md，保留该文件原有来源与许可信息。标题使用 Noto Serif SC 和 Source Serif 4，浏览器按字形范围加载本地字体分片。Soma 是模型系列，OpenHuman 是公司与 API 命名空间。
