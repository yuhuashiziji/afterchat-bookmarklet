# 配置与敏感信息

| 名称 | 来源/使用方 | 范围与风险 |
|---|---|---|
| afterchat.user.js / dist | build.js / gen-index.js 相对当前目录 | 必须在根目录构建 |
| 平台 token / Cookie | 目标平台现有会话、适配器 | 客户端敏感凭据，轮换由平台退出登录或撤销会话完成 |
| chat-export-afterchat-workspace | 浏览器 localStorage | 工作区配置 |
| m365-export-anchor-* | 浏览器 localStorage | 增量导出时间戳 |
| theme | 安装页 localStorage | 明暗偏好 |

没有项目 .env 配置接口。未做全量秘密扫描，不能给出“所有代码不含秘密”的认证；发布前检查源码和锁文件，禁止加入实际令牌。
