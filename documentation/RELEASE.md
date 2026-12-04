# 发布验证

2026-12-05：源码语法检查、完整构建通过，生成 28 个平台书签和 index.html。构建使用 acorn 8.19.0 与 esbuild 0.28.2。维护者此前已反馈手动测试完全可用，未提供逐平台环境明细。

仓库：https://github.com/yuhuashiziji/afterchat-bookmarklet

下载仓库 ZIP 并解压后打开 index.html 获取书签。详细安装说明见 USAGE.md。重新构建：npm ci，然后 npm run check、npm run build。

本项目免费提供，采用 AGPL-3.0-only，版权与来源见 NOTICE.md。浏览器 CSP、长书签限制和平台 API 更新可能影响运行。

2026-12-05 发布版：根据维护者确认移除 X（x.com）站内 Grok 适配器及其硬编码授权字符串，发布 28 个平台适配器；独立 grok.com 保留。
