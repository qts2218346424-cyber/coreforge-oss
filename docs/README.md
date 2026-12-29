# CoreForge 开源版 · coreforge-oss

[中文首页](../README.md) · [English overview](../README.en.md) · [贡献指南](../CONTRIBUTING.md)

这个仓库用于本地学习和桌面客户端开发。运行项目请从[部署指南](guides/DEPLOYMENT.md)开始，开发桌面功能从 [Electron 入口目录](../electron/) 开始。

## 改功能，先找入口

| 目标 | 文件或目录 |
| --- | --- |
| 页面和路由 | [路由表](../src/app/ProtectedRoutes.tsx) → [页面](../src/pages/) → [功能模块](../src/features/) |
| 界面与交互 | [公共组件](../src/components/) · [样式](../src/styles/) · [客户端 API](../src/services/) |
| 课件、真题与配图 | [交互课件](../src/data/coursewares/) · [试卷](../src/data/examPapers/) · [题图](../public/images/exam-figures/) |
| 后端接口 | [服务入口](../server/index.ts) → [路由](../server/routes/) → [业务服务](../server/services/) |
| 数据与共享协议 | [数据库](../server/db/) · [前后端共享模块](../shared/) |
| 智能体 | [运行时源码](../server/agent-core/) · [运行时文档](architecture/agent-runtime.md) · [认知架构](architecture/cognitive-architecture.md) |
| 测试与维护 | [服务端测试](../server/__tests__/) · [脚本说明](../scripts/README.md) |

## 开源版专用资料

- **使用与安装**：[功能清单](guides/FEATURES.md) · [本地部署](guides/DEPLOYMENT.md) · [Android 打包](guides/ANDROID_GUIDE.md)
- **工程与发布**：[整体架构](architecture/OPEN_SOURCE_ARCHITECTURE.md) · [设计规范](design/MASTER.md) · [自动检查与发布](../.github/workflows/)
- **桌面支持**：[打包资源](../build/) · [Windows 启动与构建脚本](../scripts/windows/)

## 演示素材

[界面截图](screenshots/) · [动图](media/demo.gif) · [短视频](media/demo.mp4) · [完整演示](media/coreforge_flagship_demo.mp4)
