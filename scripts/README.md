# 维护脚本 · coreforge-oss 开源版

[返回仓库导航](../docs/README.md) · [查看 npm 命令](../package.json)

以下命令在仓库根目录执行。离线内容工具集中在 [content/](content/)，与运行时调用的 [server/scripts/](../server/scripts/) 分开维护。

## 只读检查

```sh
npx tsx scripts/content/audit-exam-figures.ts
npm run doctor
```

## 内容生成

- [生成题图映射](content/build-figure-data.py)：读取题图清单，写入前端试卷数据。先确认输入目录和清单完整，避免空数据覆盖现有结果。
- [提取真题知识点](content/extract_real_exam_knowledge.py)：从试卷数据生成服务端知识点索引。

## 本地运行

- [环境配置](autoconfig.ts) · [安装引导](setup.mjs) · [Windows 桌面工具](windows/)
- [本地知识库 MCP](vault-mcp-server.mjs) · [模型接口冒烟检查](openai-compatible-smoke.ts)
- [局域网端口](allow-lan-port.bat) · [远程访问](start-tunnel.mjs) · [服务更新](update-server.sh)
