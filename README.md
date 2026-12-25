# DSH Paper Skills

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

一个社区维护的 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件：把 [K-Dense scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills) 中经过核查的两个技能适配为 DSH 原生技能。本项目不是 K-Dense 或 DeepSeek 的官方发布，也不包含整套论文写作、自动投稿或科研实验流水线。

## 包含的两个技能

| DSH 技能 | 上游版本 | 主要用途 |
| --- | --- | --- |
| `citation-management` | 2.3 | 用 DOI / 标题查找文献、提取与核对元数据、检查 BibTeX、生成或格式化引用 |
| `paper-lookup` | 2.4 | 检索论文、预印本、引文和开放获取记录；参考文档覆盖 18 个学术 API，并随包提供 arXiv Atom、JATS 全文、OpenAlex 摘要与分页脚本 |

插件只注册这两项技能，不启动后台服务，不额外启动 MCP 服务器或第三方模型。它会通过 DSH 原生技能注册表贡献技能，在相关任务中按需加载说明和脚本。

## 安装

通过 DSH 的 GitHub 源安装（按你的环境选择 profile）：

```bash
dsh plugin add github:DNAmovie-cmd/dsh-paper-skills
```

也可以从 DSH Plugin Manager 的本地 bundle 入口安装本仓库目录，或在插件市场收录后直接搜索安装。市场收录尚不代表 K-Dense 官方背书。

安装后插件会注册名为 `paper-skills-kdense` 的技能提供者，不需要另建 Python 虚拟环境。`citation-management` 所需的 `requests` 运行库已随包提供。

## 使用

在 DSH 对话中直接描述任务即可：

- “用 paper-lookup 找这个主题近年的论文，列出 DOI、检索式与来源。”
- “用 citation-management 核对这份文稿里的引用是否对应真实论文。”
- “把这些 DOI 整理成 BibTeX，并检查重复条目、缺失字段和年份格式。”
- “检查我的参考文献中哪些 DOI 失效或元数据不一致。”

也可以明确点名 `citation-management` 或 `paper-lookup`，让技能路由更稳定。停用或卸载插件不会删除你的论文、BibTeX 或下载结果，再次启用后会恢复两项技能。

## 运行要求与边界

1. **联网**：外部文献检索、DOI 查询、元数据核对和开放获取全文需要访问相应服务。查询词、标题、DOI 等会发送到所选服务的公开端点。插件不会主动读取未提供的文件或凭证；本地 BibTeX 校验、格式化、arXiv/JATS 解析不依赖实时查询。
2. **Python**：`paper-lookup` 上游说明要求 Python 3.11+，随包脚本只用标准库；`citation-management` 上游说明要求 Python 3.9+ 与 requests。本项目在 Windows、DSH 随附的 Python 3.12.14 上验证，并内置 requests 2.32.5 及其依赖。
3. **Google Scholar 是可选扩展**：`search_google_scholar.py` 还需要上游可选的 `scholarly` 包及其依赖，本包没有内置，因此不要把 Google Scholar 搜索视为开箱即用。其他公开检索、DOI 解析与本地引用处理不依赖它。
4. **外部数据可能不完整或过期**：保留来源与检索参数是技能的要求，但任何单一数据库都可能漏收、延迟或返回不一致元数据。重要引用应回到出版社页面、DOI 官方解析或另一数据库交叉核验；某个来源返回“未找到”不等于论文不存在。
5. **不扩大工具权限**：上游的 `allowed-tools` 是说明性的工作流元数据，DSH 不把它当作强制安全策略。网络访问、命令执行、读写文件仍受 DSH 的会话工具与权限控制。技能是指引，不会自动执行未获准的操作。
6. **不是完整论文流水线**：本项目没有移植 `scientific-writing`、LaTeX/绘图或自动投稿流程。`paper-lookup` 的具体功能受各 API 的权限、限流和上游参考文档中的端点约束。
7. **Windows `curl` 兼容性**：在作者测试的 Windows DSH 环境中，工具 shell 的系统 `curl` 在发请求前就以退出码 35 失败（Schannel `SEC_E_NO_CREDENTIALS`）。因此提供者在 `paper-lookup` 加载的正文前加入一段明确标注的 DSH 宿主适配说明，提示优先用已验证的 `scripts/paginate.py`；其他端点可改用 DSH Python 标准库 `urllib.request` 保存原始响应，再交给随包解析器。上游文件未修改；`curl` 在其他环境可能正常。

更多实现和适配细节见 [中文详情](docs/DETAIL.zh.md) 与 [English details](docs/DETAIL.md)。

## 验证记录

验证环境：Windows 11 上的 DSH Desktop，DSH Runtime `0.3.0-rc.5`，DSH 随附 Python `3.12.14` 与 Node.js `24.22.3`。

| 验证项 | 结果 |
| --- | --- |
| DSH 原生 skill provider 合同（列目录、加载正文、资源路径、双语 locale、图标与卸载） | 通过，两个技能正文均可加载 |
| `citation-management` 上游离线测试，对打包文件副本运行 | **103 passed，39 subtests passed，0 failed** |
| `paper-lookup` 上游离线测试，对打包文件副本运行 | **91 passed，65 subtests passed，0 failed** |
| 使用内置 requests 在移除外部 Python 包路径的隔离解释器导入 | 通过，无需系统安装 requests |
| 从已安装副本运行 `doi_to_bibtex.py 10.1038/s41586-021-03819-2` | 通过，实时访问 CrossRef，退出码 0，生成 AlphaFold 论文的 BibTeX |
| 从已安装副本运行有界的 `paginate.py --api crossref` 查询 | 通过，实时访问 Crossref，退出码 0，返回 1 条记录并按 1 条上限标记为部分结果 |
| 从已安装副本运行 `search_openalex.py` | 脚本运行但收到外部 HTTP 429 匿名限流；直接请求 OpenAlex 同为 429，同时 Crossref 与 NCBI E-utilities 返回 200 |
| `paper-lookup` 五个 Python 脚本从安装位置编译/导入 | 通过，只用标准库 |

上游部分测试使用模拟 HTTP 和离线文档样本，并不代表逐个实时验证过全部 18 个学术 API。本项目真实联网抽查了 CrossRef DOI 转换、Crossref 分页查询和 OpenAlex 限流诊断；没有完成全部数据源、API key 或机构认证全文的端到端验证。

公开发布前，适配层先在 DSH Runtime `0.3.0-rc.5` 上以临时包名 `@local/dsh-paper-skills` 的本地 bundle 完成安装与加载验证。公开发布后，已从 GitHub Release 匿名下载预构建包并核对 SHA-256，在移除旧本地包后用 DSH Plugin Manager 安装 `dsh-paper-skills@1.0.1`。DSH 的技能目录重新显示两项技能，并从新安装副本再次完成 CrossRef DOI → BibTeX 实测。

## 许可、归属与引用

- 上游技能 `citation-management` 2.3 和 `paper-lookup` 2.4 来自 [K-Dense-AI/scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills)，项目版本 2.72.0，MIT 许可，版权归 K-Dense Inc.；完整上游许可见 [LICENSE-KDENSE.md](LICENSE-KDENSE.md)。原始技能文件保留在 `assets/skills/` 中。
- 外层 DSH 提供者、打包、图标、适配说明与本地验证代码由 DNAmovie-cmd 维护，按 MIT 许可发布，见 [LICENSE](LICENSE)。
- `citation-management/scripts/` 内的 requests 2.32.5、urllib3 2.8.1、certifi 2026.11.20、charset-normalizer 3.5.3、idna 3.22 保留原始分布文件与许可，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- 图标是原创的抽象叠页图形，不含第三方品牌标志。尚未对所有主题与显示尺寸做浏览器级视觉回归。

如果这些上游技能实质帮助了你的论文或软件发布，请按其技能文档中的说明引用 K-Dense 的 *Scientific Agent Skills: A Library of Procedural Knowledge for Research Agents*（arXiv:2609.00065）。本项目不声称获得 K-Dense 的官方背书。

## 包结构

```text
package.json             插件清单、npm 元数据与 bundle patch
cordis.patch.yml         DSH 配置插入项
index.js                 原生技能提供者（仅注册两个技能）
locale/{en,zh}.json      插件管理展示文案
icon.svg                 小尺寸图标（透明背景）
docs/                    中英文详情与验证边界
assets/catalog.json      技能路由元数据与来源版本
assets/DSH_HOST_NOTE.md  仅注入 paper-lookup 正文前的明确标注适配说明
assets/skills/           上游 SKILL.md、参考文档、脚本、模板与内置运行库
tests/                   适配层自动化测试
```
