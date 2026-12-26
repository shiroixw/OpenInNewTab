# Open In New Tab（在新标签页中打开）

[English](README.md) | [简体中文](README.zh-CN.md)

[![扩展版本](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fshiroixw%2FOpenInNewTab%2Fmain%2Fextension%2Fmanifest.json&query=%24.version&label=extension&prefix=v&color=0d9488&style=flat-square)](https://github.com/shiroixw/OpenInNewTab/releases)
[![Chrome Web Store 用户数](https://img.shields.io/chrome-web-store/users/dncofijfkmdpjpidepjjicpmojdecgoo?label=Chrome%20Web%20Store&color=0d9488&style=flat-square)](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo)
[![Microsoft Edge 加载项](https://img.shields.io/badge/Edge_Add--ons-install-0d9488?style=flat-square)](https://microsoftedge.microsoft.com/addons/detail/gjknapeebejebkihdfdckdpngejfpoao)
[![许可证](https://img.shields.io/github/license/shiroixw/OpenInNewTab?color=0d9488&style=flat-square)](https://github.com/shiroixw/OpenInNewTab/blob/main/LICENSE)
[![GitHub Stars](https://img.shields.io/github/stars/shiroixw/OpenInNewTab?color=0d9488&style=flat-square)](https://github.com/shiroixw/OpenInNewTab)

只在你加入白名单的网站上，让链接在新标签页中打开，其他网站不受影响。

点开一个链接，正在读的页面就被替换掉了；Ctrl+点击只在你想起来的时候才有用。把真正会打断阅读的那几个站点——论坛、信息流、搜索结果页——加进白名单，它们的链接就在新标签页打开，其余网站保持原样。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="website/screenshots/popup-dark.png">
  <img src="website/screenshots/popup-light.png" width="430" alt="扩展弹窗：当前域名与添加按钮，下方是白名单列表">
</picture>

<img src="website/screenshots/whitelist-demo.gif" width="760" alt="一键把 news.ycombinator.com 加入白名单，随后 Hacker News 上的链接在新标签页打开，列表页仍在">

**[官方网站](https://open-in-new-tab.vercel.app/)** | **[Chrome Web Store](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo)** | **[Microsoft Edge 加载项](https://microsoftedge.microsoft.com/addons/detail/gjknapeebejebkihdfdckdpngejfpoao)** | **[Greasy Fork 脚本](https://greasyfork.org/zh-CN/scripts/551033-open-in-new-tab)** | **[在 GitHub 上 Star](https://github.com/shiroixw/OpenInNewTab)**

## 白名单模式的工作原理

基于白名单的方式意味着：

1. **默认情况下，不会影响任何网站** - 扩展/脚本在您添加域名之前不会执行任何操作
2. **您可以控制要修改的网站** - 添加特定的域名（例如：github.com、reddit.com）到您的白名单
3. **仅在白名单网站上的链接会在新标签页中打开** - 只有您添加的网站才会修改其链接行为
4. **易于管理** - 随时通过弹窗界面或菜单命令添加或删除域名
5. **部分页面不在管辖范围** - Chrome 禁止扩展在应用商店与浏览器内置页面上运行，这些页面扩展保持静默，弹窗会说明原因

**示例**：如果您将 `github.com` 添加到白名单，GitHub 上的所有链接都会在新标签页中打开。其他网站（如 Google、Twitter 等）将保持不变，除非您也将它们添加到白名单中。

一个 Monorepo，提供两种白名单实现，强制链接在新标签页打开。**Chrome 扩展是主产品**；油猴脚本按自己的节奏发布。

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

### 油猴脚本版本

-   **适合场景**：快速测试、开发环境或喜欢使用 Tampermonkey 的用户；也是 Firefox 与 Safari 上唯一的版本（这两个浏览器没有扩展包）
-   **安装方式**：[Greasy Fork](https://greasyfork.org/zh-CN/scripts/551033-open-in-new-tab) | [查看 userscript/README.zh-CN.md](userscript/README.zh-CN.md#安装) ([English](userscript/README.md#installation))
-   **功能特性**：菜单管理、已访问链接标记、暗色模式、国际化

### Chrome 扩展版本

-   **适合场景**：生产环境使用、更好的性能、在 Chrome、Edge 及其他 Chromium 浏览器中的原生集成
-   **安装方式**：[Chrome Web Store](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo) | [Microsoft Edge 加载项](https://microsoftedge.microsoft.com/addons/detail/gjknapeebejebkihdfdckdpngejfpoao) | [手动安装](extension/README.zh-CN.md#安装) ([English](extension/README.md#installation))
-   **功能特性**：弹窗界面、自动更新、Web Store 分发

## 功能特性

-   **白名单模式**：只影响您添加的域名，控制更精确、性能更好
-   **动态内容**：既处理已有链接，也处理后来插入的链接
-   **默认安全**：改写过的链接会带上 `rel="noopener noreferrer"`
-   **轻量**：DOM 监控按批处理，页面不会卡顿
-   **白名单管理**：弹窗处理当前域名，选项页管理列表，并支持 JSON 导入 / 导出
-   **偏好同步**：白名单与设置跟随浏览器配置文件
-   **暗色模式**：跟随系统亮 / 暗偏好，也可手动指定
-   **国际化**：English / 简体中文 / 繁體中文 / 日本語 / 한국어，按浏览器语言自动检测

## 油猴脚本与扩展

| | 油猴脚本 | Chrome 扩展 |
| --- | --- | --- |
| 安装 | 需要先装用户脚本管理器 | 直接从商店安装 |
| 性能 | 稍慢（脚本注入） | 更快（原生扩展） |
| 管理界面 | 菜单命令 + 模态框 | 浏览器弹窗 + 选项页 |
| 更新 | 通过 Greasy Fork | 通过商店 |
| 浏览器 | 任何支持用户脚本管理器的浏览器 | Chromium 系浏览器 |
| 调试 | 更容易就地修改 | 需要重新加载扩展 |

## 与同类扩展的对比

以下四个是最接近的同类扩展，事实均取自各自的 Chrome Web Store 页面；"—" 表示该页面没有说明，上架渠道一列也只记录本次对比所用的那个商店。

| | Open In New Tab | New Adjacent Tab | Open Links in New Tab | Force New Tab Links | Always Open in New Tab |
| --- | --- | --- | --- | --- | --- |
| 白名单 | 有——不加域名就完全不生效 | — | 无——所有网站生效 | 有——允许列表、排除列表与 CSS 选择器 | 无——所有网站生效 |
| 按域名控制 | 有——一键添加当前域名 | — | 无 | 有——按站点配置匹配规则 | 无 |
| 白名单域名内的范围 | 整个域名生效，站内标签页切换也算 | — | — | 有——通配规则与排除列表可以缩小范围 | — |
| 界面语言 | 5 种（English、简体中文、繁體中文、日本語、한국어） | 1 种（English） | 1 种（English） | 54 种 | 1 种（English） |
| 开源 | 是，MIT | — | — | — | 是，其商店页面如此说明 |
| 上架渠道 | Chrome Web Store、Edge 加载项 | Chrome Web Store | Chrome Web Store | Chrome Web Store | Chrome Web Store |

New Adjacent Tab 也出现在同一批搜索结果里，但它解决的是另一个问题：用快捷键在当前标签页旁边开一个新标签页，其商店页面明确说明不改变链接的打开方式。另外三个改变的是链接行为，也就是上表比较的内容。

## 路线图

- [ ] Firefox 扩展（目前 Firefox 由油猴脚本覆盖）
- [ ] 俄语界面
- [ ] 油猴脚本的已访问链接颜色可选（[#19](https://github.com/shiroixw/OpenInNewTab/issues/19)）
- [ ] 比整个域名更细的控制，例如临时暂停当前站点
- [ ] 官网的更新日志页与文档页
- [x] 日语 / 韩语界面（1.9.0）
- [x] Microsoft Edge 加载项上架（1.9.0）

## 贡献

Bug 与功能建议请通过 [issue 模板](https://github.com/shiroixw/OpenInNewTab/issues/new/choose) 提交。Bug 模板会询问产品、版本、出问题的域名，以及该域名是否已在白名单中——这四项正是大多数报告缺少的信息。[FAQ](https://open-in-new-tab.vercel.app/#faq) 回答了最常见的两点：未加入白名单的网站本来就该保持原样；任何扩展都无法在 `chrome://`、`edge://` 或应用商店页面上运行。

提交 Pull Request 前请先跑完这三项检查：

```bash
npm test
npm run lint
npm run lint:tsc
```

`npm run lint:fix` 会自动修复它能修复的问题。本地加载扩展的方法见
[`extension/README.zh-CN.md`](extension/README.zh-CN.md#安装)。感谢每一位反馈问题、提交 issue 或参与翻译的人。

### 发布扩展

1. 在普通 PR 中升 `extension/manifest.json` 的版本号并补 `CHANGELOG.md`，然后合并到 `main`。
2. 在最新的 `main` 上运行 `npm run release:tag`（加 `--dry-run` 只做检查、不创建任何东西）。工作区不干净、当前分支不是 `main`、tag 已存在、或本地 `main` 落后于 origin 时，它会拒绝执行。
3. [`.github/workflows/release-extension.yml`](./.github/workflows/release-extension.yml) 会跑完上述检查、打包 `release/OpenInNewTab-extension-<version>.zip`，并以该版本的 CHANGELOG 段落作为正文发布 GitHub Release。

Chrome Web Store 与 Microsoft Edge 加载项的上传仍是手工操作：在各自的开发者后台附上打包好的 zip，并同步更新 `store/`。Edge 的商店文案与权限说明见 [`store/edge-listing.md`](./store/edge-listing.md)。

## 文档

详细文档请参考您想要使用的具体版本：

-   **[油猴脚本版本](userscript/README.zh-CN.md)** ([English](userscript/README.md)) - 完整的 Tampermonkey/Greasemonkey 文档
-   **[Chrome 扩展版本](extension/README.zh-CN.md)** ([English](extension/README.md)) - 完整的 Chrome 扩展文档

两个版本共享相同的核心功能和特性，但具有不同的安装和使用说明。

## 版本与发布号

扩展与脚本是**两个独立的产品，分别走各自的 SemVer 节奏**，改动其中一个不需要给另一个升版本号。扩展的版本号在 [`extension/manifest.json`](./extension/manifest.json)，脚本的版本号在 [`userscript/OpenInNewTab.user.js`](./userscript/OpenInNewTab.user.js) 的 `// @version` 与 `SCRIPT_VERSION`，`npm run version:verify` 会检查每个产品自身是否一致。两个产品的发布说明都在 [`CHANGELOG.md`](./CHANGELOG.md)。

## 许可证

MIT License - 详见 LICENSE 文件
