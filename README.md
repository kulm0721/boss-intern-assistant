# 实习海投助手

基于 [Ocyss/boss-helper](https://github.com/Ocyss/boss-helper) 派生的 BOSS 直聘浏览器插件，专注**实习岗位精准筛选**、**防重复投递**与**安全可控打招呼**。

> **当前版本：v0.2.0** · 支持 Chrome / Edge 免构建安装（见 [Releases](https://github.com/kulm0721/boss-intern-assistant/releases)），默认**零配置纯规则筛选**，也支持一键预设接入 AI 阅读岗位描述。核心流程已由项目维护者使用真实 BOSS 账号验证，页面或接口变动可能影响兼容性。

![离线演示界面](docs/images/offline-demo.png)

---

## 下载与安装（普通用户推荐，无需代码环境）

适用于 **Chrome / Edge**（及其他 Chromium 内核浏览器，Manifest V3），全程约 1 分钟，不需要安装 Node.js 或任何开发工具：

1. 前往本仓库 **[Releases 页面](https://github.com/kulm0721/boss-intern-assistant/releases)**，下载最新的 `boss-intern-assistant-v0.2.0-chrome-edge.zip`。
2. **解压压缩包**到一个固定的本地文件夹（安装后请勿删除或移动该文件夹）。
3. 打开浏览器扩展管理页：
   - Chrome 地址栏输入：`chrome://extensions`
   - Edge 地址栏输入：`edge://extensions`
4. 开启右上角的「**开发者模式**」。
5. 点击「**加载已解压的扩展程序**」，选中解压后**直接包含 `manifest.json` 的文件夹**。

> **小建议**：安装完成后，建议点击浏览器右上角的拼图图标，将「实习海投助手」**固定到工具栏**，方便一键打开 BOSS 实习搜索、离线演示和 AI 设置。

---

## 3 分钟快速上手

点击浏览器右上角的「实习海投助手」图标，即可看到快捷弹窗：

- 想先无风险体验？点击「**离线安全演示**」（内置 4 个示例岗位，完全不连网、不发真实消息）。
- 准备开始投递？点击「**打开 BOSS 实习搜索**」，登录 BOSS 后页面上方会自动出现「实习海投」面板。

### 方式一：零配置直接开投（默认推荐）

默认已关闭 AI，不需要 API Key，填好硬条件就能直接跑：

1. **填写岗位方向与城市**：可直接点击输入框下方的常用快捷标签（如 `Java`、`前端`、`上海`、`北京`），也可手动输入多个关键词（逗号分隔）。需要卡日薪时填写最低/最高日薪，留空则不限。
2. **选择打招呼方式**：
   - **只使用 BOSS 自带招呼（默认）**：通过筛选后仅建立沟通，插件不追加消息。平台是否自动发送由你的 BOSS 设置决定，最稳妥、不易连发两条。
   - **发送固定话术**：如需由插件原样发送自己写好的话术，请先前往 [BOSS 打招呼设置](https://www.zhipin.com/web/geek/notify-set?type=greetSet) **关闭自动打招呼**，再切换为「发送固定话术」、填写话术并勾选本轮确认（确认仅本轮有效，防误发）。
3. **加载列表并启动**：点击「**打开实习搜索**」（会自动带上第一个方向与常见城市代码）或在 BOSS 原生筛选中选好城市/关键词；确认「当前候选岗位」大于 0 后，点击「**启动实习海投**」。
4. **导出投递台账**：底部投递记录支持「**导出 CSV**」（Excel / WPS 双击直接打开不乱码）和「**导出 JSON**」。

### 方式二：开启 AI 辅助匹配（可选进阶）

如果你希望在硬条件通过后，再由 AI 阅读完整岗位描述（JD）帮你剔除外包、技术栈不符或出勤天数不匹配的岗位：

1. 点击浏览器右上角扩展图标 →「**配置 AI 模型**」→「**新建模型**」。
2. 在弹窗顶部点击**常用服务商一键填入**（内置 **DeepSeek、通义千问、硅基流动、智谱 GLM、Kimi、OpenAI、本地 Ollama** 预设），只需粘贴你的 API Key。
3. 可点击「测试」验证模型能正常输出 JSON，然后点击「**保存到列表**」（模型增删改均会**自动保存**）。
4. 回到 BOSS 页面，展开「AI 辅助匹配」，勾选启用并选择刚保存的模型，可在「补充匹配要求」里写下你的偏好。

> **隐私与边界**：API Key 仅保存在本机扩展存储中，不经由任何第三方中转。AI 只做岗位匹配判断，不生成或改写打招呼语，不自动回复 HR，不自动发送附件。

---

## 核心特性与筛选语义

- **严格实习筛选**：按实习标识、方向、城市、日薪逐项核对，不靠猜。
- **持久防重**：同一 BOSS 账号下的岗位和 HR 在本机 IndexedDB 持久化去重，事务级防多标签页重复联系同一 HR。
- **安全停机**：发送前先记录预留状态；遇到网络错误、AI 返回异常或页面变化立即暂停；结果不明确时标记为「待核对」，绝不盲目重试。
- **可控节流**：内置每日联系上限、处理间隔和随时停止按钮；不读取上游远程公告。

| 条件 | 行为 |
| --- | --- |
| 仅实习 | 岗位标题含“实习”/英文 `intern`，或类型标签明确为实习；“有实习经历优先”的普通岗位不算实习，无充分证据直接跳过。 |
| 岗位方向 | 多个词用逗号或换行分隔，岗位标题/岗位方向命中任一关键词即可；AI 只在硬条件通过后再分析。 |
| 城市 | 工作城市准确匹配，允许“上海”与“上海市”；城市字段缺失时只检查工作地址开头，不在描述全文里猜城市。 |
| 最低日薪 | 岗位公布的日薪下限必须不低于设置值。 |
| 最高日薪 | 可留空；设置时岗位公布的日薪上限也必须不高于设置值。 |
| 薪资无法解析 | 设置了日薪要求时，月薪、时薪、面议和混合单位全部跳过，不自动换算；两端均留空则不限制薪资。 |
| 已联系 / 待核对 | 自动跳过，不重发；请到 BOSS 聊天记录核对后手动处理。 |

每日联系上限统计本机已预留、已建立沟通、成功与待核对记录，并非平台额度承诺。软件不会绕过验证码、登录验证、频率或联系数量限制。

---

## 常见问题（FAQ）

**1. 装好插件后打开 BOSS，看不到「实习海投」面板？**
请先登录 BOSS 直聘，并进入职位搜索页（`/web/geek/jobs`）或职位推荐页后刷新一次页面；也可以直接点浏览器右上角扩展图标里的「打开 BOSS 实习搜索」。

**2. 升级到新版本后，之前的配置和投递去重记录会丢吗？**
不会。下载新版 ZIP 后**解压覆盖原来的扩展文件夹**，再到 `chrome://extensions`（或 `edge://extensions`）点击该扩展的刷新图标即可保留本机配置和历史去重记录。（请勿卸载后再换路径重装。）

**3. 为什么很多岗位被跳过了？**
展开面板底部的「岗位处理详情与跳过原因」可以逐条查看具体原因（例如未标明实习、月薪无法与日薪换算、城市不匹配或同一 HR 已联系过）。

**4. 记录里显示「已建立沟通（固定话术未发送）」或「发送结果待核对」是什么意思？**
- 在默认的「只使用 BOSS 自带招呼」模式下，建立沟通后状态即显示为「已建立沟通（固定话术未发送）」，平台自带招呼是否送达请在 BOSS 聊天窗口确认。
- 若显示「发送结果待核对」，表示网络或页面状态异常，插件已主动停止重试，请前往 BOSS 聊天窗口核对后再手动处理。

---

## 开发与发布 Release

环境要求：Node.js 24.17+、pnpm 11.25+。仓库内已包含日志组件源码，无需额外初始化 Git 子模块。

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec wxt prepare
pnpm test
pnpm check
pnpm build:chrome
```

### 本地打包 Release

```sh
pnpm run release:pack
```

会在 `release/` 目录生成：
- `boss-intern-assistant-v<version>-chrome-edge.zip`（Chrome / Edge 通用 MV3 压缩包）
- `SHA256SUMS.txt`

### 自动化测试与 UI 检查

- 单元测试：`pnpm test`
- 类型检查：`pnpm check`
- 离线真实扩展检查：`node scripts/verify-internship-ui.mjs`（默认使用本机 Edge 独立测试配置，完全阻断外网 HTTP 请求，自动验证 Popup、离线演示、AI 预设自动保存，并更新 `docs/images/offline-demo.png`；其他系统可通过 `INTERN_TEST_BROWSER` 指定 Chromium 路径，或用 `INTERN_TEST_EXTENSION` 指定解压后的 Release 目录进行冒烟验收）。

### 自动发布 GitHub Release

仓库已配置 `.github/workflows/release.yml`，支持两种发版方式：

1. **推送版本 Tag（推荐）**：更新 `package.json` 中的 `version` 后，打对应标签并推送：
   ```sh
   git tag v0.2.0
   git push origin v0.2.0
   ```
2. **手动触发**：在 GitHub 仓库的 **Actions → Release** 页面点击 **Run workflow**。

工作流会自动运行测试、类型检查、打包 Chrome/Edge 通用 ZIP 与 SHA256 校验和，并自动生成带中文安装说明的 GitHub Release。

---

## 项目结构

- `src/internship/policy.ts`：独立可测试的实习、城市、方向、日薪与 AI 结果校验。
- `src/internship/presets.ts`：常用方向/城市快捷标签、BOSS 城市代码映射、AI 服务商预设与 CSV 导出格式化。
- `src/internship/delivery.ts`：筛选 → AI → 去重预留 → 建立沟通 → 固定话术 → 记录结果。
- `src/internship/history.ts`：扩展后台的 IndexedDB 事务、去重和每日联系上限。
- `src/entrypoints/popup/`：浏览器工具栏快捷弹窗。
- `src/components/InternshipPanel.vue`：BOSS 页内实习筛选与运行面板。
- `src/entrypoints/options/`：AI 模型配置页（含服务商一键预设与自动保存）。
- `src/entrypoints/boss/`：沿用并修改上游的网站适配器。
- `scripts/package-release.mjs`：Release ZIP 与 SHA256 一键打包脚本。
- `.github/workflows/release.yml`：GitHub Releases 自动构建与发布工作流。

## 来源、范围与合规提醒

本项目不是 BOSS 官方产品。派生自 `Ocyss/boss-helper` 提交 [`7526ebab572a98823904e3cfb9f979a715fe58f6`](https://github.com/Ocyss/boss-helper/tree/7526ebab572a98823904e3cfb9f979a715fe58f6)，保留 MIT 许可证和版权声明；上游原始说明存于 `docs/UPSTREAM_README.md`。依赖来源见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

实际发送依赖登录状态、BOSS 页面结构、接口和消息回执。自动操作可能触发平台风控，请合理设置处理间隔与每日上限并遵守平台规则。
