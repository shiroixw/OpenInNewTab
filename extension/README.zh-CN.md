# Open In New Tab - Chrome 扩展版本

[English](README.md) | [简体中文](README.zh-CN.md)

一个 Chrome 扩展程序，使用白名单模式强制所有链接在新标签页中打开，支持暗色模式和国际化。

📖 **[官方网站](https://open-in-new-tab.vercel.app/)** | 🎯 **[Greasy Fork 脚本](https://greasyfork.org/zh-CN/scripts/551033-open-in-new-tab)** | 🌟 **[GitHub 仓库](https://github.com/shiroixw/OpenInNewTab)**

## 🎯 快速入门指南

### 白名单模式的工作原理

本扩展使用**白名单模式**：

1. **安装扩展** - 默认情况下，不会影响任何网站
2. **添加域名到白名单** - 点击扩展图标，添加您想要修改的网站
3. **链接在新标签页中打开** - 仅在白名单网站上，所有链接将自动在新标签页中打开
4. **其他网站保持不变** - 未加入白名单的网站正常工作

### 分步使用示例

假设您想让 `github.com` 上的所有链接在新标签页中打开：

1. **访问 github.com**
2. **点击扩展图标**（在浏览器工具栏中）
3. **查看当前域名**（显示在顶部，例如："当前域名: github.com"）
4. **点击「添加」按钮**（在当前域名旁边）
5. **完成！** 现在 github.com 上的所有链接都会在新标签页中打开
6. **移除域名**：再次点击扩展图标，然后点击「移除」按钮

您也可以手动添加域名，只需在输入框中输入域名（例如：`stackoverflow.com`、`reddit.com`），然后点击"添加"。

## 功能特性

-   **白名单模式**：只在指定的域名上生效，更好的控制和性能
-   **动态内容支持**：处理现有和动态添加的链接
-   **安全性**：添加 `rel="noopener noreferrer"` 确保安全
-   **轻量级**：高效的 DOM 监控，对性能影响最小
-   **用户友好的管理**：基于弹窗的白名单管理
-   **白名单管理器**：完整的界面，可查看、添加、修改和删除域名
-   **持久化存储**：使用 Chrome 的 storage API 保存用户偏好
-   **暗色模式支持**：自动适配系统暗色/亮色模式偏好
-   **现代化 UI**：简洁、响应式设计，流畅的动画和悬停效果
-   **国际化**：根据浏览器设置自动检测语言（English / 简体中文 / 繁體中文 / 日本語 / 한국어 / Русский）
-   **后台打开**（可选）：新标签在后台打开，不抢走当前页焦点
-   **标记已打开的链接**（可选，默认关闭）：为本扩展打开过的链接着色，可改颜色，也可加下划线、斜体或粗体。只标记开启该选项之后打开的链接
-   **欢迎引导**：首次安装时自动打开欢迎页，介绍白名单模式并引导完成首次设置
-   **更新提示**：改变使用方式的版本会在弹窗底部显示一行可关闭的说明（`v1.8.0 · …` 加更新日志链接），不占用白名单区域；无感版本不打扰，不会自动打开任何标签页，可在 `设置 → 更新` 中关闭

## 安装

### 方式 1：从 Chrome Web Store 安装

[**在 Chrome Web Store 获取 Open In New Tab**](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo)

一键安装并自动更新，适用于 Chrome、Edge、Brave、Opera 等 Chromium 内核浏览器，无需开启开发者模式。

### 方式 2：开发者模式安装

1. **克隆或下载项目：**

    ```bash
    git clone https://github.com/shiroixw/OpenInNewTab.git
    cd OpenInNewTab/extension
    ```

2. **安装扩展：**
    - 打开 Chrome，访问 `chrome://extensions/`
    - 启用"开发者模式"（右上角的开关）
    - 点击"加载已解压的扩展程序"
    - 选择 `extension` 目录
    - 扩展将被安装并可以使用

### Web Store 分发

1. **打包扩展：**

    - 创建一个包含所有扩展文件的 ZIP 文件
    - 确保 `manifest.json` 位于根目录

2. **提交到 Chrome Web Store：**
    - 访问 [Chrome Web Store 开发者控制台](https://chrome.google.com/webstore/devconsole)
    - 创建新项目并上传您的包
    - 填写所需信息
    - 提交审核

商店列表截图（1280×800）位于 [`store/screenshots/`](../store/)。使用 `npm run store:screenshots` 生成后，在开发者控制台上传 PNG。详见 [`store/README.md`](../store/README.md)。

## 配置

### 初始设置

扩展默认带有空白的白名单。用户可以通过弹窗界面添加域名。

### 后台打开新标签

在弹窗 **设置**（齿轮）或 **选项页** 中开启 **在后台打开新标签**。白名单站点上普通左键点击链接会在后台开新标签，不切换焦点。Ctrl/Cmd/Shift 及中键点击不会被拦截。

### 标记已打开的链接

在 **选项页** 的 **链接行为** 中开启 **标记已打开的链接**。该开关默认关闭。开启后，本扩展打开过的链接会使用所选颜色（默认 `#8B008B`）。下划线、斜体和粗体默认关闭。已打开链接的 URL 只存在本地，最多 2000 条，不读取浏览器历史。关闭开关会立刻恢复网站原来的链接样式；再次开启后，会重新显示此前在开启期间记录过的链接。

### 更新提示

每个版本在 [`update-notices.js`](./update-notices.js) 里登记一次：`showUpdateNotice: false` 表示无感发布，`showUpdateNotice: true` 表示要在弹窗里说明一句，此时必须补齐五种语言的文案。无论哪种，设置页页脚都常驻更新日志入口。

`npm run release:check` 负责另一半约束——被打包的版本必须有登记、登记必须完整、且 `CHANGELOG.md` 里有对应条目。它挂在 `npm run pack:extension` 与发布流水线里，所以不会出现"发了版却没人解释"的情况。关闭弹窗内的提示会写入 `dismissedUpdateNotice`（只对该版本生效）；`updateNoticeEnabled: false` 则彻底关闭。

### 本地测试

1. 在仓库根目录运行 `npx http-server dev -p 8765`。
2. 打开 `http://127.0.0.1:8765/fixture.html`，将 `127.0.0.1` 加入白名单，切换该选项后点击示例链接验证。
3. 该 fixture 就是点击拦截的回归矩阵：普通链接、嵌套 / slot 分配 / SVG / 运行时挂载的 Shadow DOM 链接、不应拦截的目标，以及一个试图抢先吞掉点击的"敌对页面"。必须用 `http://` 打开——内容脚本不匹配 `file://`。

### 用户管理

#### 快速访问

点击浏览器工具栏中的扩展图标以打开弹窗界面。

#### 添加当前域名（快速添加）

-   弹窗会自动检测当前网站的域名
-   点击当前域名旁边的绿色"添加"按钮
-   域名将立即添加到您的白名单

#### 管理您的白名单

**通过扩展弹窗：**

1. 点击浏览器工具栏中的扩展图标
2. 弹窗显示您所有的白名单域名
3. **添加新域名**：在输入框中输入域名（例如：`example.com`），然后点击"添加"
4. **删除域名**：点击任何域名旁边的红色"移除"按钮
5. **查看所有域名**：在一个清晰、有组织的列表中查看您的所有白名单域名

**通过选项页面：**

1. 点击弹窗中的设置（齿轮）图标
2. 点击设置面板底部的"更多设置"
3. 访问完整的配置页面，包括：
    - 主题设置（亮色/暗色/自动）
    - 语言设置（English / 简体中文 / 繁體中文 / 日本語 / 한국어 / Русский）
    - 完整的白名单管理
    - 导入/导出白名单数据

### 域名匹配

扩展支持精确域名匹配和子域名匹配：

-   `example.com` 精确匹配 `example.com`
-   `example.com` 也匹配 `sub.example.com`、`deep.sub.example.com` 等

### 浏览器保护的页面

Chrome 会拒绝在部分页面上运行内容脚本（浏览器内置页、其他扩展的页面，以及它额外保护的页面），任何权限都无法改变这一点。弹窗通过两种方式判断：受保护的 URL scheme 与应用商店页面（`chromewebstore.google.com`、`chrome.google.com`、`microsoftedge.microsoft.com/addons`）走快速路径，因为浏览器在这些页面上永久禁止注入；其余情况靠一次短超时的 ping 判断。探测不到脚本时，快速添加会被禁用并内联说明原因，而不是存下一条永远不会生效的记录；已有的白名单条目不会被静默删除。

普通页面上探测不到内容脚本是另一回事——通常是标签页在安装或更新扩展之前就已打开，或该站点被设为"点击时"访问权限。这类情况下条目会在下次加载时生效，因此弹窗保持快速添加可用，只提示刷新页面。

这些页面上的链接会按网站原本的方式在当前标签页打开，其余网站不受影响。

## 工作原理

1. **初始化**：扩展加载并注册内容脚本
2. **白名单检查**：检查当前域名是否在您的个人白名单中
3. **链接修改**：如果在白名单中，修改所有现有链接以在新标签页中打开
4. **动态监控**：设置 MutationObserver 处理动态添加的内容
5. **安全增强**：添加安全属性（`rel="noopener noreferrer"`）以防止安全问题
6. **持久化存储**：使用 Chrome 的 storage API 保存您的白名单偏好

## 架构

### 扩展结构

```
/extension/
├── manifest.json          # 扩展清单 (Manifest V3)
├── background.js          # Service worker
├── content.js             # 内容脚本（链接修改逻辑）
├── update-notices.js      # 按版本登记的更新提示，弹窗读取
├── popup.html             # 弹窗界面
├── popup.js               # 弹窗功能
├── popup.css              # 弹窗样式（支持暗色模式）
├── options.html           # 选项页面
├── options.js             # 选项页面功能
├── options.css            # 选项页面样式
├── welcome.html           # 首次安装欢迎 / 引导页
├── welcome.js             # 欢迎页功能
├── welcome.css            # 欢迎页样式
└── icons/                 # 扩展图标 (16x16, 24x24, 32x32, 64x64, 128x128)
    ├── icon16.png
    ├── icon24.png
    ├── icon32.png
    ├── icon64.png
    └── icon128.png
```

### 组件职责

-   **manifest.json**：定义扩展元数据、权限和结构
-   **background.js**：Service worker，用于扩展生命周期管理
-   **content.js**：注入到网页中以修改链接行为
-   **update-notices.js**：弹窗顶部更新提示背后的版本登记表，打包前由 `npm run release:check` 校验
-   **popup.html/js/css**：白名单管理的用户界面
-   **options.html/js/css**：完整的设置和配置页面
-   **welcome.html/js/css**：首次安装后展示一次的欢迎引导页
-   **icons/**：不同尺寸的扩展图标

## 语言支持

扩展会自动检测您的浏览器语言，并以相应语言显示界面。你也可以在弹窗 / 选项页的语言选择器中手动指定。

-   **English**（默认）：当浏览器语言不属于已支持的语言时使用
-   **简体中文（zh-CN）**：当浏览器语言以 `zh` 开头（如 zh-CN）时使用
-   **繁體中文（zh-TW）**：用于 zh-TW / zh-HK / zh-MO / zh-Hant 等变体
-   **日本語（ja）**：用于 `ja` 及 `ja-*` 标签（如 ja-JP）
-   **한국어（ko）**：用于 `ko` 及 `ko-*` 标签（如 ko-KR）
-   **Русский（ru）**：用于 `ru` 及 `ru-*` 标签（如 ru-RU）

所有用户界面元素均已国际化，包括弹窗、通知和设置。Chrome 应用商店的元数据（`extension/_locales/{en,zh_CN,zh_TW,ja,ko,ru}/messages.json`）也已本地化。

翻译文案以 `shared/locales/ext/{en,zh-CN,zh-TW,ja,ko,ru}.json` 为唯一来源。修改后运行 `npm run i18n:sync` 重新生成 `extension/i18n-bundle.js`。`us` 命名空间仍是 3 种语言，见 `scripts/sync-locales.mjs`。

## 暗色模式支持

扩展弹窗会自动适配您的系统暗色/亮色模式偏好：

-   **亮色模式**：简洁的白色界面，带有微妙的阴影
-   **暗色模式**：暗色主题，具有适当的对比度以提高可读性
-   **平滑过渡**：无缝的主题切换，没有突兀的变化

您也可以在选项页面中手动设置主题偏好。

## 已知限制

拦截跟随链接本身而非站点，但以下几类形态在设计上无法覆盖：

-   **closed 模式的 Shadow Root**：`attachShadow({ mode: "closed" })` 内的链接对 `composedPath()` 不可见，无法拦截。开放模式（open）的 Shadow Root 支持任意嵌套层级，Lit / LWC / Stencil / FAST 等生成的导航都在覆盖范围内。
-   **不依赖 `<a href>` 的跳转**：`role="link"` 的元素、绑定前端路由的按钮、或在 `pointerdown` 时直接跳转的站点，没有可拦截的 URL。
-   **iframe 内的链接**：内容脚本只注入顶层文档，内嵌框架中的链接保持浏览器原生行为。
-   **Shadow Root 内不做预打补丁**：顶层文档中的动态链接会被加上 `target="_blank"` 并标记已访问；Shadow Root 内的链接点击时仍会被拦截（用过之后也会被标记），但不会提前打补丁。

收到"拦截失效"反馈时，先在 `dev/fixture.html` 里加一条用例——它就是这个功能的回归矩阵；在 fixture 里无法复现的，属于设计边界而不是 bug。

## 安全考虑

-   扩展仅在白名单域名上运行
-   使用 `rel="noopener noreferrer"` 防止新页面访问原始页面
-   避免修改下载链接（带有 `download` 属性的链接）
-   用户数据使用 Chrome 的安全存储 API 本地存储
-   遵循 Chrome 扩展安全最佳实践

## 浏览器兼容性

-   ✅ Chrome 88+（需要 Manifest V3 支持）
-   ✅ Edge 88+（基于 Chromium）
-   ✅ Opera 74+（基于 Chromium）
-   ✅ 其他支持 Manifest V3 的 Chromium 系浏览器

## API 映射

| Tampermonkey API           | Chrome 扩展 API             | 用途     |
| -------------------------- | --------------------------- | -------- |
| `GM_setValue()`            | `chrome.storage.sync.set()` | 数据存储 |
| `GM_getValue()`            | `chrome.storage.sync.get()` | 数据检索 |
| `GM_registerMenuCommand()` | 扩展弹窗                    | 用户界面 |
| 页面 DOM 操作              | 内容脚本                    | 链接修改 |

## 开发

### 从源码构建

1. **克隆仓库：**

    ```bash
    git clone https://github.com/shiroixw/OpenInNewTab.git
    cd OpenInNewTab/extension
    ```

2. **在开发者模式下加载：**

    - 打开 `chrome://extensions/`
    - 启用"开发者模式"
    - 点击"加载已解压的扩展程序"
    - 选择 `extension` 目录

3. **进行更改：**
    - 编辑 `extension` 目录中的文件
    - 重新加载扩展以查看更改
    - 在不同网站上测试功能

### 测试

-   在各种网站上测试白名单功能
-   验证暗色模式适配
-   测试语言切换
-   确保不与其他扩展冲突

## 许可证

MIT License - 详见 LICENSE 文件

## 贡献

1. Fork 本仓库
2. 在适当的目录（`userscript/` 或 `extension/`）中进行更改
3. 充分测试
4. 提交 Pull Request

## 问题反馈

如果您遇到任何问题或有建议，请在 GitHub 上创建 issue。

## 相关项目

-   [油猴脚本版本](../userscript/README.zh-CN.md) - 相同功能的 Tampermonkey 用户脚本
-   [项目根目录](../README.zh-CN.md) - 主项目文档
