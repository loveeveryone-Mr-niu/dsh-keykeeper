# dsh-keykeeper（钥匙管家）

DSH 的本地钥匙保险库：集中保存各家模型 API Key、加密落盘、一键写入 DSH 模型配置，并顺带看余额、跳官方充值页。

- 插件 ID：`dsh-keykeeper`（bundle 条目 `keykeeper`）
- 版本：0.4.5（完整使用说明与排错见 [docs/使用说明.md](./docs/使用说明.md)）
- 源码目录：`E:\deepseek研究成果\已完成-dsh-api管理器-12.07`
- 已安装：以 `link:` 方式挂在 profile `desktop`（不复制源码，改完源码刷新/重启即生效）

## 功能

| 模块 | 说明 |
| --- | --- |
| 加密保险库 | 主密码 → scrypt(N=65536,r=8,p=1) 派生 32 字节 → AES-256-GCM；`vault.json` 只存密文，主密码不落盘；默认 15 分钟无操作自动上锁（设置里可改 5/15/30/60 分钟、4 小时或不自动锁）；锁定后仍可只读查看已缓存的余额，看 Key/导出仍需解锁；旧库（N=16384）解锁成功后自动迁移到 N=65536 |
| 平台目录 | 27 个内置入口：DeepSeek、Kimi/Moonshot、智谱 GLM、MiniMax、阶跃、硅基流动、通义百炼、火山方舟、腾讯混元、OpenAI、Anthropic、Gemini、xAI、Groq、Together、Fireworks、DeepInfra、Novita、Mistral、OpenRouter、Cerebras、Ollama（22 个 API 平台），以及 5 个订阅入口（ChatGPT / Claude Pro / Kimi Code / GLM Coding / MiniMax Plan） |
| 导入导出 | 粘贴 `platform=key` 逐行文本，或点「从文件读取」选本地 `keys.txt`/`.json`（支持 `#` 注释和 kimi→moonshot、glm→zhipu、qwen→dashscope、doubao→volcengine 等别名；订阅类行会被跳过并提示原因）；可导出明文备份、导入备份（先校验格式，覆盖前自动留 `.bak-<时间>`，导入后同步/清理对应 DSH 路由） |
| 写入 DSH | 为每个平台生成路由 `kk-<平台>` 和凭据 `KEYKEEPER_KK_<平台>_API_KEY`，调用 `settings.update('llm-pi-ai', …)` 热写入；模型选择器立即可用。换 Key 或导入后会自动同步已应用路由的凭据。写入失败时返回 YAML 片段，可手工粘贴到 `llm-pi-ai` 配置 |
| 自动检测模型 | 保存 Key 后自动 GET `{baseURL}/models` 拉该平台真实模型 id，过滤向量/重排/绘图/语音类，挑 8 个对话模型写进路由；也可手动点「检测并配置」重跑 |
| 自选模型 | 点「选择模型…」弹出该平台全部对话模型清单（搜索 + 勾选，可全选/清空），只把勾中的模型写进 DSH 路由，适合硅基流动这类“模型市场”平台 |
| 自定义平台 | 密钥页「➕ 自定义平台」：名称随便起（路由 id 自动生成 `custom-<slug>`），只填 API 地址 + 协议 + Key，自动拉模型清单勾选（拉不到可手填 model id），可选填上下文长度、网页地址；保存即写入 `kk-custom-*` 路由，可编辑、可删除。任何 OpenAI/Anthropic/Gemini 兼容的中转站、自建网关、本地兼容代理都能接 |
| 地址探测助手 | 网页、域名、半个地址都能粘：先 GET 一次你给的网页、从源码里找 `baseURL`/`/v1` 端点（这一枪不带 Key），再按 `https://host/v1`、`https://api.host/v1`、`https://api.主域名/v1`（自动去掉 cloud./console. 前缀）、`/openai/v1`、`/api/v1` 等候选逐个请求 `/models`，区分「可用 / Key 无效(401) / 不是 API(404 或网页) / 连不上」，点一条结果自动填入 |
| 测试对话 / 设为默认 | 用真实 Key 发一条最小对话验证连通并显示耗时；「设为默认」把该平台模型写进 DSH 的 `agent-default-model`（不可写时提示手动设置） |
| 余额 | 官方接口可自动查的：DeepSeek、Moonshot、阶跃 StepFun、OpenRouter；其余平台显示“去控制台看”（硅基流动的 `/v1/user/info` 已于 2026-08-14 下线，改为只读显示充值余额需去控制台）。支持任意 OpenAI 兼容中转的自定义余额接口（URL + 请求头名/前缀 + JSON 字段路径 + 独立 Key；URL 必须 https） |
| 充值 | 每个平台一张卡，“充值/控制台”按钮用系统浏览器打开官方页面；链接可在 `ui.rechargeOverrides` 里覆盖。**不代付、不碰支付** |
| 订阅类 | 只提供登录/充值入口与备注，不写 DSH 路由（订阅没有可用的 API key/端点）；可在卡片里手动记录套餐、额度、续费日（厂商不开放额度接口），随保险库加密保存 |
| 设置页入口 | 设置侧边栏新增独立「钥匙管家」页（`settings.section` + 图标），内含同一套密钥/余额/充值/设置四个 tab；同时保留 Models 页底部卡片与输入框旁药丸 |

## 安装与更新

已安装。需要重装、换机器或从 GitHub 安装时：

- **GitHub 仓库**：<https://github.com/loveeveryone-Mr-niu/dsh-keykeeper>（公开；`main` 分支，版本以 tag 标出）
- 本机重装：GUI 设置 → 插件 → 安装 → 选择 `E:\deepseek研究成果\已完成-dsh-api管理器-12.07`；或双击 `scripts\install.cmd`（内部用 `powershell -ExecutionPolicy Bypass` 调 `install.ps1`；直接运行 `.ps1` 会被系统的执行策略拦住）。
- 换机器 / 新机器安装：GUI 设置 → 插件 → 安装，填 `git@github.com:loveeveryone-Mr-niu/dsh-keykeeper.git`（本机网络连不上 `https://github.com`，必须用这个 SSH 地址；新机器需先把它的公钥加到 GitHub 账号）。
- 不会命令行：仓库页 → `Code` → `Download ZIP`，解压后在本机插件页选该目录安装。

更新流程：`git pull` → 跑 `test\host.test.mjs` 与 `test\client.test.mjs` → 在插件页禁用再启用（Host 端热重载）→ 浏览器 `Ctrl+R`（Client 端）。改源码时另需 `node --check index.js`、`node --check client.js`。

安装器实测：`scripts\install.cmd -Profile desktop` 走通（pnpm 输出 `Packages: -12` 属正常去重），profile 依赖与 `node_modules\dsh-keykeeper` 链接保持完好。

测试（不启动 DSH，用假 ctx 直接跑路由与加载器）：

```powershell
$env:ELECTRON_RUN_AS_NODE='1'
& 'C:\Users\Administrator\AppData\Local\Programs\DeepSeek Harness\DeepSeek Harness.exe' 'E:\deepseek研究成果\已完成-dsh-api管理器-12.07\test\host.test.mjs'
& 'C:\Users\Administrator\AppData\Local\Programs\DeepSeek Harness\DeepSeek Harness.exe' 'E:\deepseek研究成果\已完成-dsh-api管理器-12.07\test\client.test.mjs'
```

当前基线：Host 74 项、Client 20 项、迁移 5 项，全部通过。

## 更新日志

最新代码始终在 `main` 分支，`Code → Download ZIP` 拿到的就是最新版；下面的版本号与 tag 一一对应。

- **0.4.5**（2026-12-07）源码目录改名：`已完成-dsh-api管理器-11.26` → `已完成-dsh-api管理器-12.07`，同步 README / 使用说明 / AGENTS 里的绝对路径；无功能变化，升级不影响 `data\` 里的保险库。
- **0.4.4**（2026-12-07）探测助手支持「给网页」：粘贴控制台/官网地址时先抓页面源码找 `baseURL`、`/v1` 端点（不带 Key），再推导 `api.<原主机>`、`api.<主域名>` 等候选（自动跳过 cloud./console. 等前缀）。例：`https://cloud.siliconflow.cn` → `https://api.siliconflow.cn/v1`。
- **0.4.3**（2026-12-07）新增「自定义平台」与「地址探测助手」：密钥页「➕ 自定义平台」可接任意 OpenAI / Anthropic / Gemini 兼容接口（中转站、自建网关、本地代理），自动拉 `/models` 勾选或手填 model id，写入 `kk-custom-*` 路由，可编辑/删除。
- **0.4.2**（2026-12-07）**便携化**：保险库搬进插件目录 `data\`，换电脑 = 拷文件夹；`data/` 进 `.gitignore`；首次加载自动把旧位置 `%USERPROFILE%\.dsh\keykeeper\` 的库复制一份过来（旧文件保留）。
- **0.4.1**（2026-11-26）首次发布到 GitHub（`main` + 标签 `v0.4.1`）。

## 使用

> 面向使用者的完整步骤（安装、迁移、换模型、余额/充值、常见问题）在 [docs/使用说明.md](./docs/使用说明.md)。

1. 打开 **设置 → 钥匙管家**（侧边栏独立页）；或设置 → 模型最下方的「🔑 钥匙管家」卡片；或点输入框右下角的钥匙药丸。首次打开先设主密码（至少 6 位，建议 10 位以上）。
2. 密钥页：粘贴 keys.txt、点「从文件读取」选 `keys.txt`/`.json`、逐个平台填 Key，或从备份导入。
3. 保存 Key 即自动「检测并配置」：插件拉取该平台真实模型、挑 8 个写入 DSH；成功后点「测试对话」确认连通，需要就点「设为默认」。
   - 没有你要的平台？点 **「➕ 自定义平台」**：名称随便起，填 API 地址（不知道就点「探测地址」逐个试）+ 协议 + Key，自动拉模型或手填 model id，保存即写入。
4. 余额页点「刷新」；充值页点卡片跳官方收银台。
5. 设置页：改主密码、导出明文备份、导入备份、查看保险库路径、手动上锁、**运行自检**（写 DSH 没反应时先跑它：检查 settings 服务、`llm-pi-ai` 入口、凭据服务、已写入路由）。

## 数据与迁移

- 保险库：`<插件目录>\data\vault.json`（0.4.2 起数据跟着插件走；升级时自动从 `%USERPROFILE%\.dsh\keykeeper\` 复制过来并保留旧文件）。可用 `DSH_KEYKEEPER_DATA` 换整个数据目录，或 `DSH_KEYKEEPER_VAULT` 精确指定库文件。
- `data\` 已写进 `.gitignore`：保险库虽然加密，也不该进仓库。
- 余额缓存：同目录 `balance-cache.json`（只有余额数字和时间，不含 key）。
- 挂载戳：同目录 `last-mount.json`（每次 Host 端加载插件时写入时间与版本号，可用来确认运行中的 DSH 是否已加载最新代码）。
- 换电脑：整个插件文件夹（含 `data\`）拷过去 → 在新机安装一次 → 用原主密码解锁 → 对要用的平台点「检测并配置」重建本机路由（`link:` 登记和凭据/路由都是每台机器本地的）。
- 卸载插件不会删除 `data\`；确需清除请手动删目录。

## 安全边界

- Key 只存两处：加密的 `vault.json`、DSH 凭据库（`credentials.set`）。UI 只显示掩码，接口不回传明文 key（导出接口需再次输入主密码）。
- 余额与路由请求只发往厂商官方域名；自定义余额接口由你显式配置（强制 https，本机 localhost 例外），且只有 URL 与平台 `baseURL` 同 host 时才复用平台 Key，否则使用该适配器自己的 Key 或匿名。本机管理接口只监听 DSH Web 的回环地址，且有 Host 回环校验、同源校验、`x-keykeeper: 1` 自定义头校验。
- 已知限制：没有公开余额 API 的平台无法自动读取余额；订阅类无法读取剩余额度；充值只能跳转，不能代付。新建与迁移后为 scrypt N=65536；旧库解锁时自动升级（迁移失败只记日志、不影响解锁），主密码建议 10 位以上。
- 插件代码跑在本机、与 DSH 同权限；本插件没有外部上报、没有遥测。

## 已知问题

- Web GUI 的外部 HTTP 探测会先被 DSH 自身的登录令牌拦成 401（这是 DSH 的安全机制，不是插件问题）；验证请在浏览器页面内进行。
- 首次安装 Host 端可能已热挂载，但 Client 端需要刷新页面（Ctrl+R）；若模型页没有卡片，重启 DSH 后再看。

开发、测试与维护约定见 [AGENTS.md](./AGENTS.md)。
