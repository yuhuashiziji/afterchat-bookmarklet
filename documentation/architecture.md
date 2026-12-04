# 架构

输入 afterchat.user.js → acorn 定位 IIFE 与 PLATFORM_ADAPTERS → 每个平台合并通用 helpers 与 engine → 注入 navigator.share 补丁 → esbuild 压缩 → dist → gen-index.js 内嵌所有 URI → index.html。

运行时：浏览器书签 → 识别站点适配器 → 使用平台会话/API → 转换对话 → 文本、JSON 或 ZIP 下载。没有本项目后端；浏览器页面和平台 API 是主要信任边界。

已知风险：build.js 依赖特定 AST 形状及正则补丁；平台接口未经统一实测；分享错误处理见审查报告。无项目邮件服务、服务端定时任务或嵌入式 LLM 调用，不创建对应空文档。

文档索引：[流程](flows.md)、[权限](permissions.md)、[配置](variables.md)、[测试覆盖](tests.md)、[发布](RELEASE.md)、[README](../README.md)、[隐私](../PRIVACY.md)、[来源](../NOTICE.md)、[审查](../reports/REVIEW.md)。
