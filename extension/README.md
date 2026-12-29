# Open In New Tab - Chrome Extension Version

[English](README.md) | [简体中文](README.zh-CN.md)

A Chrome extension that forces all links to open in new tab using a whitelist-based approach with dark mode and internationalization support.

📖 **[Official Website](https://open-in-new-tab.vercel.app/)** | 🎯 **[Greasy Fork Script](https://greasyfork.org/en/scripts/551033-open-in-new-tab)** | 🌟 **[GitHub Repository](https://github.com/shiroixw/OpenInNewTab)**

## 🎯 Quick Start Guide

### How Whitelist Mode Works

This extension uses a **whitelist-based approach**:

1. **Install the extension** - By default, NO websites are affected
2. **Add domains to whitelist** - Click the extension icon and add websites you want to modify
3. **Links open in new tabs** - Only on whitelisted websites, all links will automatically open in new tabs
4. **Other websites remain unchanged** - Non-whitelisted websites work normally

### Step-by-Step Usage Example

Let's say you want all links on `github.com` to open in new tabs:

1. **Navigate to github.com** in your browser
2. **Click the extension icon** in your browser toolbar
3. **See the current domain** displayed at the top (e.g., "Current Domain: github.com")
4. **Click the "Add" button** next to the current domain
5. **Done!** All links on github.com now open in new tabs
6. **To remove**: Click the extension icon again and click the "Remove" button

You can also manually add domains by typing them in the input field (e.g., `stackoverflow.com`, `reddit.com`) and clicking "Add".

## Features

-   **Whitelist Mode**: Only applies to specified domains for better control and performance
-   **Dynamic Content Support**: Handles both existing and dynamically added links
-   **Security**: Adds `rel="noopener noreferrer"` for security
-   **Lightweight**: Minimal performance impact with efficient DOM monitoring
-   **User-Friendly Management**: Popup-based whitelist management
-   **Whitelist Manager**: Complete interface to view, add, modify, and remove domains
-   **Persistent Storage**: Uses Chrome's storage APIs to store user preferences
-   **Dark Mode Support**: Automatically adapts to system dark/light mode preferences
-   **Modern UI**: Clean, responsive design with smooth animations and hover effects
-   **Internationalization**: Automatic language detection (English / 简体中文 / 繁體中文 / 日本語 / 한국어 / Русский) based on browser settings
-   **Open in background** (optional): New tabs open without stealing focus from the current page
-   **Mark opened links** (optional, off by default): Recolours links this extension opened, with a colour picker and optional underline, italic, and bold. Only links opened after the option is turned on are marked
-   **Onboarding**: A welcome page opens on first install to explain whitelist mode and guide first-time setup
-   **Update notes**: A release that changes how the extension behaves says so in one dismissible line at the bottom of the popup (`v1.8.0 · …` plus a link to the full release notes), out of the way of the whitelist. Silent releases stay silent, nothing is opened automatically, and `Settings → Updates` turns the notes off

## Installation

### Option 1: Install from Chrome Web Store

[**Open In New Tab on the Chrome Web Store**](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo)

Installs in one click and updates automatically. Works in Chrome, Edge, Brave, Opera
and other Chromium-based browsers. No developer mode required.

### Option 2: Developer Mode Installation

1. **Clone or download the project:**

    ```bash
    git clone https://github.com/shiroixw/OpenInNewTab.git
    cd OpenInNewTab/extension
    ```

2. **Install the extension:**
    - Open Chrome and go to `chrome://extensions/`
    - Enable "Developer mode" (toggle in top right)
    - Click "Load unpacked"
    - Select the `extension` directory
    - The extension will be installed and ready to use

### Web Store Distribution

1. **Package the extension:**

    - Create a ZIP file containing all extension files
    - Ensure `manifest.json` is at the root level

2. **Submit to Chrome Web Store:**
    - Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
    - Create a new item and upload your package
    - Fill in the required information
    - Submit for review

Store listing screenshots (1280×800) live in [`store/screenshots/`](../store/). Generate with `npm run store:screenshots`, then upload the PNGs in the Developer Dashboard. See [`store/README.md`](../store/README.md).

## Configuration

### Initial Setup

The extension comes with an empty default whitelist. Users can add domains through the popup interface.

### Open in background

In the popup **Settings** (gear icon) or on the **Options** page, enable **Open in background**. On whitelisted sites, ordinary left-clicks on links open a new tab without switching focus. Modifier clicks (Ctrl/Cmd/Shift) and middle-click are not intercepted.

### Mark opened links

On the **Options** page, under **Link behavior**, enable **Mark opened links**. The switch is off by default. When it is on, links this extension opened take the chosen colour (default `#8B008B`). Underline, italic, and bold stay off unless you turn them on. The list of opened URLs is stored locally, capped at 2000, and is not taken from browser history. Turning the option off restores the site's original link styles immediately; turning it back on shows the URLs recorded while it was previously enabled.

### Update notes

Releases are classified once, in [`update-notices.js`](./update-notices.js): an entry with `showUpdateNotice: false` is silent, an entry with `showUpdateNotice: true` carries a one-line title in each shipped locale and shows up in the popup footer for that version only. Keep the title short: the line is ellipsised, not wrapped. The Settings footer always links to the release notes, whatever the classification.

`npm run release:check` enforces the other half of the contract — the version being packaged must have an entry, the entry must be complete, and `CHANGELOG.md` must document it. It runs as part of `npm run pack:extension` and in the release workflow, so a release cannot ship unexplained. Dismissing the line records `dismissedUpdateNotice` for that version; `updateNoticeEnabled: false` turns notices off entirely. A fresh install seeds `dismissedUpdateNotice` with the installed version in `background.js`, so a new user is not greeted by an update note for a release they never ran.

### Local testing

1. Serve the fixture page, e.g. `npx http-server dev -p 8765` from the repo root.
2. Open `http://127.0.0.1:8765/fixture.html`, add `127.0.0.1` to the whitelist, toggle the setting, and click the sample links.
3. The fixture is the regression matrix for click interception: plain, nested, slotted, SVG and late-mounted shadow-DOM links, non-interceptable targets, and a hostile page that tries to preempt the click. Serve it over `http://` — the content script does not match `file://`.

### User Management

#### Quick Access

Click the extension icon in the browser toolbar to open the popup interface.

#### Adding Current Domain (Quick Add)

-   The popup automatically detects the current website domain
-   Click the green "Add" button next to the current domain
-   The domain is instantly added to your whitelist

#### Managing Your Whitelist

**Via Extension Popup:**

1. Click the extension icon in the browser toolbar
2. The popup shows all your whitelisted domains
3. **Add new domains**: Type a domain (e.g., `example.com`) in the input field and click "Add"
4. **Remove domains**: Click the red "Remove" button next to any domain
5. **View all domains**: See all your whitelisted domains in a clean, organized list

**Via Options Page:**

1. Click the settings (gear) icon in the popup
2. Click "More settings" at the bottom of the settings panel
3. Access the full configuration page with:
    - Theme settings (Light/Dark/Auto)
    - Language settings (English / 简体中文 / 繁體中文 / 日本語 / 한국어 / Русский)
    - Complete whitelist management
    - Import/Export whitelist data

### Domain Matching

The extension supports both exact domain matching and subdomain matching:

-   `example.com` matches `example.com` exactly
-   `example.com` also matches `sub.example.com`, `deep.sub.example.com`, etc.

### Pages the browser protects

Chrome refuses to run content scripts on some pages (browser internals, other
extensions' pages, and anything else it protects), and no permission can change
that. The popup detects this two ways: protected URL schemes and the extension
store galleries (`chromewebstore.google.com`, `chrome.google.com`, and
`microsoftedge.microsoft.com/addons`) are a fast path, because the browser
blocks injection there permanently; everything else is decided by a short ping
to the content script. When the script is not there, quick-add is disabled and
the reason is shown inline instead of storing an entry that would never apply.
Existing whitelist rows are left alone.

A missing content script on an ordinary page is different — typically a tab
opened before the extension was installed or updated, or a site you set to
"on click" access. The entry applies on the next load, so the popup keeps
quick-add available and shows a refresh hint instead.

Links on those pages open exactly as the site intends, in the same tab. The
rest of the web is unaffected.

## How It Works

1. **Initialization**: Extension loads and registers content scripts
2. **Whitelist Check**: Checks if the current domain is in your personal whitelist
3. **Link Modification**: If whitelisted, modifies all existing links to open in new tabs
4. **Dynamic Monitoring**: Sets up a MutationObserver to handle dynamically added content
5. **Security Enhancement**: Adds security attributes (`rel="noopener noreferrer"`) to prevent security issues
6. **Persistent Storage**: Uses Chrome's storage APIs to save your whitelist preferences

## Architecture

### Extension Structure

```
/extension/
├── manifest.json          # Extension manifest (Manifest V3)
├── background.js          # Service worker
├── content.js             # Content script (link modification logic)
├── update-notices.js      # Per-release notice table, read by the popup
├── popup.html             # Popup interface
├── popup.js               # Popup functionality
├── popup.css              # Popup styling with dark mode support
├── options.html           # Options page
├── options.js             # Options functionality
├── options.css            # Options styling
├── welcome.html           # First-run welcome / onboarding page
├── welcome.js             # Welcome page functionality
├── welcome.css            # Welcome page styling
└── icons/                 # Extension icons (16x16, 24x24, 32x32, 64x64, 128x128)
    ├── icon16.png
    ├── icon24.png
    ├── icon32.png
    ├── icon64.png
    └── icon128.png
```

### Component Responsibilities

-   **manifest.json**: Defines extension metadata, permissions, and structure
-   **background.js**: Service worker for extension lifecycle management
-   **content.js**: Injected into web pages to modify link behavior
-   **update-notices.js**: The release table behind the popup banner; validated by `npm run release:check` before packaging
-   **popup.html/js/css**: User interface for whitelist management
-   **options.html/js/css**: Full settings and configuration page
-   **welcome.html/js/css**: First-run onboarding shown once after install
-   **icons/**: Extension icons for different sizes

## Language Support

The extension automatically detects your browser's language and displays the interface accordingly. You can also pick a language manually from the popup / options language selector.

-   **English** (default): used when the browser language is not one of the shipped locales
-   **简体中文 (zh-CN)**: used when the browser language starts with `zh` (e.g. zh-CN)
-   **繁體中文 (zh-TW)**: used for zh-TW / zh-HK / zh-MO / zh-Hant variants
-   **日本語 (ja)**: used for `ja` and any `ja-*` tag (e.g. ja-JP)
-   **한국어 (ko)**: used for `ko` and any `ko-*` tag (e.g. ko-KR)
-   **Русский (ru)**: used for `ru` and any `ru-*` tag (e.g. ru-RU)

All user interface elements are internationalized including the popup, notifications, and settings. Chrome Web Store listing metadata (`extension/_locales/{en,zh_CN,zh_TW,ja,ko,ru}/messages.json`) is localized too.

Translation strings live in `shared/locales/ext/{en,zh-CN,zh-TW,ja,ko,ru}.json` as the single source of truth. Run `npm run i18n:sync` to regenerate `extension/i18n-bundle.js` after editing them. The `us` namespace stays at its three locales — see `scripts/sync-locales.mjs`.

## Dark Mode Support

The extension popup automatically adapts to your system's dark/light mode preference:

-   **Light Mode**: Clean white interface with subtle shadows
-   **Dark Mode**: Dark theme with appropriate contrast for readability
-   **Smooth Transitions**: Seamless theme switching without jarring changes

## Known Limitations

Interception follows the link, not the site, but a handful of shapes stay out of reach by design:

-   **Closed shadow roots**: links rendered inside `attachShadow({ mode: "closed" })` are hidden from `composedPath()`, so they cannot be intercepted. Open shadow roots (Lit, LWC, Stencil, FAST, …) work at any nesting depth.
-   **Navigation without `<a href>`**: `role="link"` elements, buttons wired to a client-side router, or sites that navigate on `pointerdown` expose no URL, so there is nothing to intercept.
-   **Links inside iframes**: the content script runs in the top document only, so a link inside an embedded frame keeps native behaviour.
-   **No pre-patching inside shadow roots**: dynamic links are patched and visited-marked in the top document. A link that lives in a shadow root is still intercepted on click (and marked once used), but it does not get `target="_blank"` up front.

When an interception gap is reported, add a case to `dev/fixture.html` first — the fixture is the regression matrix, and a case that never fails there is a design limit rather than a bug.

## Security Considerations

-   The extension only runs on whitelisted domains
-   Uses `rel="noopener noreferrer"` to prevent the new page from accessing the original page
-   Avoids modifying download links (those with `download` attribute)
-   User data is stored locally using Chrome's secure storage APIs
-   Follows Chrome extension security best practices

## Browser Compatibility

-   ✅ Chrome 88+ (Manifest V3 support required)
-   ✅ Edge 88+ (Chromium-based)
-   ✅ Opera 74+ (Chromium-based)
-   ✅ Other Chromium-based browsers with Manifest V3 support

## API Mappings

| Tampermonkey API           | Chrome Extension API        | Purpose           |
| -------------------------- | --------------------------- | ----------------- |
| `GM_setValue()`            | `chrome.storage.sync.set()` | Data storage      |
| `GM_getValue()`            | `chrome.storage.sync.get()` | Data retrieval    |
| `GM_registerMenuCommand()` | Extension popup             | User interface    |
| Page DOM manipulation      | Content scripts             | Link modification |

## Development

### Building from Source

1. **Clone the repository:**

    ```bash
    git clone <repository-url>
    cd OpenInNewTab
    ```

2. **Load in developer mode:**

    - Open `chrome://extensions/`
    - Enable "Developer mode"
    - Click "Load unpacked"
    - Select the `extension` directory

3. **Make changes:**
    - Edit files in the `extension` directory
    - Reload the extension to see changes
    - Test functionality across different websites

### Testing

-   Test whitelist functionality on various websites
-   Verify dark mode adaptation
-   Test language switching
-   Ensure no conflicts with other extensions

## License

MIT License - see LICENSE file for details

## Contributing

1. Fork the repository
2. Make your changes in the appropriate directory (`userscript/` or `extension/`)
3. Test thoroughly
4. Submit a pull request

## Issues

If you encounter any issues or have suggestions, please create an issue on GitHub.

## Related Projects

-   [Userscript Version](../userscript/) - The same functionality as a Tampermonkey userscript
-   [Root README](../README.md) - Main project documentation
