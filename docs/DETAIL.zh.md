# 论文技能：引文管理与文献检索

这个 DeepSeek Harness 本地插件把经过审计的两个 K-Dense 技能接入 DSH 原生技能注册表。它没有后台服务，也没有额外的 JavaScript 依赖。

## 具体增加什么

- **`citation-management`**：把 DOI 转为 BibTeX，检索 OpenAlex 与 PubMed，提取并整理题录，检查参考文献。引文脚本内嵌了请求这些服务所需的 Python `requests` 及其依赖。Google Scholar 是可选扩展，依赖 `scholarly` 和 `lxml`；本包未内嵌这两项。
- **`paper-lookup`**：提供跨 18 个学术来源的可复现检索流程和离线解析脚本，覆盖标识符、引用关系、摘要、开放获取全文、预印本、作者论文和仓库记录。它提供的是技能说明，不会额外启动 MCP 服务。

安装后直接说任务即可，例如：“把这条 DOI 转成 BibTeX，并核对作者和年份”，或“找这个主题近五年的开放获取论文，说明用了哪些检索式”。DSH 通过 `skills.registerProvider` 发现这两个技能。

## 安装与兼容性

通过公开仓库安装，或把本地检出作为 DSH bundle 安装。公开包名为 `dsh-paper-skills`，插入的插件条目为 `paper-skills`。适配层已在 DSH Runtime `0.3.0-rc.5` 上完成本地安装和功能检查；不代表验证过其他 DSH 版本或升级流程。

`citation-management` 需要 Python 3.9+，可使用随包提供的 `requests 2.32.5` 及依赖栈；实测解释器为 DSH 随附的 Python `3.12.14`。`paper-lookup` 的解析脚本需要 Python 3.11+，只使用标准库；实际访问学术站点还需要网络。上游流程使用 `curl`，但本机 Windows `curl` 实测会在请求到达 API 前因 Schannel 错误以退出码 35 失败。因此提供者在 `paper-lookup` 正文前加入明确标注的适配说明，指向已验证的 `paginate.py` 以及改用 DSH Python 自带 `urllib.request` 的备选方案；上游文件本身未改动。基础公开查询不要求 API key，部分来源可配置可选的 key 来提高额度或解锁访问。

## 验证、局限与使用边界

已通过 Plugin Manager 的真实本地 bundle 路径安装、启用，并用真实 `skill` 工具加载两个技能正文。打包后的脚本在移除外部 Python 包路径的环境中通过功能检查；上游离线测试合计覆盖两个模块的 194 个测试项与 104 个 subtests。从已安装副本实测：CrossRef DOI 转 BibTeX 成功；限定数量的 Crossref 分页查询返回 1 条，并明确标记为部分结果。匿名 OpenAlex 搜索收到 HTTP 429；直接请求也确认 OpenAlex 匿名限流，而 Crossref 与 NCBI 返回 HTTP 200。这是联网抽查，不保证外部 API 随时可用；认证全文未验证。

本包只包含这两个技能，不是 K-Dense 全量合集。外层注册、目录打包、图标、本地验证和明确标注的宿主适配说明是适配工作；上游技能文件是 K-Dense 的 MIT 许可内容。上游的 `allowed-tools` 仅作为工作流说明保留，不授予权限，也不能覆盖 DSH 的权限策略。正式投稿或交付前仍应核对出版社页面或权威数据库。

来源：[K-Dense-AI/scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills)。上游许可见 `LICENSE-KDENSE.md`，内嵌 Python 包许可见 `THIRD_PARTY_NOTICES.md`。
