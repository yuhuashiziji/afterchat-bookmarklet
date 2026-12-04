# AfterChat Bookmarklet

![安装书签、打开对话、导出保存](assets/usage-banner.webp)

在浏览器中通过书签启动导出面板，将 AI 对话保存为文件。

[查看完整使用说明](USAGE.md)

维护者已手动测试并确认可用；不同平台、浏览器和系统版本的兼容性以实际环境为准。

仓库与源码：https://github.com/yuhuashiziji/afterchat-bookmarklet

## 使用

打开安装页，将对应平台链接拖到书签栏，或复制完整 javascript: 地址新建书签。随后打开对应平台并登录，在对话页面点击书签，使用导出面板。不要在安装页点击“运行”来验证平台导出。浏览器可能删除粘贴地址的 javascript: 前缀，请检查完整性。

导出依赖平台现有登录状态和接口。CSP、书签长度限制、移动浏览器与平台接口变化均可能导致失败。

## 构建

安装能运行锁定依赖的 Node.js（建议 Node 22.12+），在仓库根目录执行：

```sh
npm ci
node build.js
node gen-index.js
```

输出为 dist/ 下的平台脚本、书签文本、manifest.json 以及根目录 index.html。必须按上述顺序执行；安装页嵌入生成时的书签，修改源码后须重新构建两步。

## 许可证

本工具免费提供，不收取使用费用。本项目采用 GNU AGPL 第 3 版（AGPL-3.0-only），允许依许可证使用、修改和再分发，包括商业用途；再分发和修改版本须遵守相应的源码提供与版权保留义务。版权归属与来源集中见 [NOTICE](NOTICE.md)，完整条款见 [LICENSE](LICENSE)。发布文件包含对应构建源码。

## 数据与限制

书签在目标站点页面执行，可使用该站点现有会话读取对话。代码包含平台 API 网络请求，并非离线工具。安装页加载 Fontshare 字体。导出文件可能包含隐私、附件地址或敏感内容，请自行妥善保管。

[架构](documentation/architecture.md) · [隐私](PRIVACY.md) · [贡献](CONTRIBUTING.md) · [审查](reports/REVIEW.md) · [发布准备](documentation/RELEASE.md)

2026-12-05 发布版：根据维护者确认移除 X（x.com）站内 Grok 适配器及其硬编码授权字符串，发布 28 个平台适配器；独立 grok.com 保留。
