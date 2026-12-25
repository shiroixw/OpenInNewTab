# Open In New Tab（在新标签页中打开）

[English](README.md) | [简体中文](README.zh-CN.md)

![扩展弹窗把当前域名加入白名单，链接在新标签页中打开](store/screenshots/marketing/zh-CN/01-hero.png)

📖 **[官方网站](https://open-in-new-tab.vercel.app/)** | 🧩 **[Chrome Web Store](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo)** | 🎯 **[Greasy Fork 脚本](https://greasyfork.org/zh-CN/scripts/551033-open-in-new-tab)** | 🌟 **[在 GitHub 上点赞](https://github.com/shiroixw/OpenInNewTab)**

## 🎯 白名单模式的工作原理

基于白名单的方式意味着：

1. **默认情况下，不会影响任何网站** - 扩展/脚本在您添加域名之前不会执行任何操作
2. **您可以控制要修改的网站** - 添加特定的域名（例如：github.com、reddit.com）到您的白名单
3. **仅在白名单网站上的链接会在新标签页中打开** - 只有您添加的网站才会修改其链接行为
4. **易于管理** - 随时通过弹窗界面或菜单命令添加或删除域名
5. **部分页面不在管辖范围** - Chrome 禁止扩展在应用商店与浏览器内置页面上运行，这些页面扩展保持静默，弹窗会说明原因

**示例**：如果您将 `github.com` 添加到白名单，GitHub 上的所有链接都会在新标签页中打开。其他网站（如 Google、Twitter 等）将保持不变，除非您也将它们添加到白名单中。

一个 Monorepo，提供两种白名单实现，强制链接在新标签页打开。**Chrome 扩展是主产品**；油猴脚本仍可用，但与扩展不在同一条发布轨道上。

-   **Chrome 扩展**：原生弹窗、选项页与 content script
-   **油猴脚本**：Tampermonkey / Greasemonkey 菜单 + 设置模态框

## 项目结构

```
/OpenInNewTab/ (Monorepo 根目录)
├── userscript/              # Tampermonkey 用户脚本版本
│   ├── OpenInNewTab.user.js
│   ├── README.md
│   ├── README.zh-CN.md
│   └── LICENSE
├── extension/               # Chrome 扩展版本
│   ├── manifest.json
│   ├── background.js
│   ├── content.js
│   ├── popup.html
│   ├── popup.js
│   ├── popup.css
│   ├── icons/
│   ├── README.md
│   └── README.zh-CN.md
├── website/                 # 官方落地页
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   └── README.md
├── shared/icons/            # Lucide 来源的 SVG 图标（官网 + 扩展共用）
├── README.md                # 英文说明文档
├── README.zh-CN.md          # 本文件（中文说明文档）
└── LICENSE                  # MIT 许可证
```

## 快速开始

选择您喜欢的版本：

### 🚀 油猴脚本版本

-   **适合场景**：快速测试、开发环境或喜欢使用 Tampermonkey 的用户
-   **安装方式**：[Greasy Fork](https://greasyfork.org/zh-CN/scripts/551033-open-in-new-tab) | [查看 userscript/README.zh-CN.md](userscript/README.zh-CN.md#安装) ([English](userscript/README.md#installation))
-   **功能特性**：菜单管理、已访问链接标记、暗色模式、国际化

### 🌐 Chrome 扩展版本

-   **适合场景**：生产环境使用、更好的性能、原生浏览器集成
-   **安装方式**：[Chrome Web Store](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo) | [手动安装](extension/README.zh-CN.md#安装) ([English](extension/README.md#installation))
-   **功能特性**：弹窗界面、自动更新、Web Store 分发

## 文档

详细文档请参考您想要使用的具体版本：

-   **[油猴脚本版本](userscript/README.zh-CN.md)** ([English](userscript/README.md)) - 完整的 Tampermonkey/Greasemonkey 文档
-   **[Chrome 扩展版本](extension/README.zh-CN.md)** ([English](extension/README.md)) - 完整的 Chrome 扩展文档

两个版本共享相同的核心功能和特性，但具有不同的安装和使用说明。

## 功能特性

-   ✅ **白名单模式**：只在指定的域名上生效，更好的控制和性能
-   ✅ **动态内容支持**：处理现有和动态添加的链接
-   ✅ **安全性**：添加 `rel="noopener noreferrer"` 确保安全
-   ✅ **轻量级**：高效的 DOM 监控，对性能影响最小
-   ✅ **用户友好的管理**：便捷的白名单管理界面
-   ✅ **持久化存储**：保存用户偏好设置
-   ✅ **暗色模式支持**：自动适配系统暗色/亮色模式偏好
-   ✅ **现代化 UI**：简洁、响应式设计，流畅的动画和悬停效果
-   ✅ **国际化**：根据浏览器设置自动检测语言（English / 简体中文 / 繁體中文 / 日本語 / 한국어）

## 版本对比

| 特性       | 油猴脚本版本                   | Chrome 扩展版本            |
| ---------- | ------------------------------ | -------------------------- |
| 安装难度   | 需要先安装 Tampermonkey        | 直接从商店安装（即将上线） |
| 性能       | 稍慢（脚本注入）               | 更快（原生扩展）           |
| 管理界面   | 菜单命令 + 模态框              | 浏览器弹窗 + 选项页面      |
| 自动更新   | 通过 Greasy Fork               | 通过 Chrome Web Store      |
| 浏览器支持 | 所有支持 Tampermonkey 的浏览器 | Chromium 系浏览器          |
| 开发调试   | 更容易修改                     | 需要重新加载扩展           |

## 贡献

欢迎贡献！请遵循以下步骤：

1. Fork 本仓库
2. 在适当的目录（`userscript/` 或 `extension/`）中进行修改
3. 充分测试您的更改
4. 提交 Pull Request

## 许可证

MIT License - 详见 LICENSE 文件

## 问题反馈

如果您遇到任何问题或有建议，请在 GitHub 上创建 issue。

## 版本与发布号

扩展与脚本是**两个独立的产品，分别走各自的 SemVer 节奏**。不必锁版本、不必同步递增。后续开发以扩展为主。

| 产品 | 版本来源 | Bump 命令 |
| --- | --- | --- |
| Chrome 扩展 | `extension/manifest.json`；官网 `<meta name="app-version" />` 跟随该值 | `npm run version:bump:ext` |
| 油猴脚本 | `userscript/OpenInNewTab.user.js`：`// @version` 行与 `SCRIPT_VERSION` 常量必须一致 | `npm run version:bump:us` |

- `npm run version:verify` —— 当（a）官网 meta 与 manifest 不一致，或（b）脚本两处版本号自身不一致时报错退出。**不再**比较扩展与脚本的版本号。
- 只有在真正发布该产品时才升版本号。

**Git 钩子**：暂存区包含 `extension/`、`userscript/` 或 `website/` 下文件时，pre-commit 会跑 `version:verify`；暂存了 `extension/` 还会跑 `npm run pack:extension`。**钩子不再自动 bump 版本号**——major / minor / patch 由开发者手动设置或显式运行对应的 `version:bump:*` 命令。

### 发布扩展

发布由 CI 构建，不手工上传：

1. 在普通 PR 中升版本号并补 CHANGELOG，然后合并到 `main`。
2. 在最新的 `main` 上打并推送带命名空间的 tag：

    ```bash
    git checkout main && git pull
    npm run release:tag -- --dry-run   # 只做全部检查，不创建任何东西
    npm run release:tag                # 按 manifest 版本打 tag 并推送
    ```

    `release:tag` 读取 `extension/manifest.json` 得到 `extension-v<版本>`；在创建任何东西之前，只要 tag 已存在于本地或 origin、工作区不干净、当前分支不是 `main`、或本地 `main` 未推送 / 落后于 `origin/main`，它就会拒绝并说明下一步该怎么做。随后它执行 `npm run version:verify`，创建附注 tag 并只推送这一个 tag——绝不 force-push，也绝不删除 tag。

3. [`.github/workflows/release-extension.yml`](./.github/workflows/release-extension.yml) 会跑 `version:verify`、lint、类型检查与测试，打包 `release/OpenInNewTab-extension-<version>.zip`，并以该版本的 CHANGELOG 段落作为正文发布 GitHub Release。

当 tag 与 `extension/manifest.json` 不一致、tag 所在提交不在 `main` 上、CHANGELOG 没有对应段落，或该 tag 已有 Release 时，工作流会报错而不发布。tag 带命名空间（`extension-v…`，日后 `userscript-v…`）是因为两个产品的版本号互相独立——裸的 `v1.8.0` 会有歧义。

详见 [`CHANGELOG.md`](./CHANGELOG.md)（按产品分两栏维护）。

## 更新日志

详见仓库根目录的 [`CHANGELOG.md`](./CHANGELOG.md)。

## 致谢

感谢所有为本项目做出贡献的开发者和使用者。

---

**Star 和 Fork 本项目让更多人看到！** ⭐
