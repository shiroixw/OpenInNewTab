# Open In New Tab

[English](README.md) | [简体中文](README.zh-CN.md)

[![CI](https://github.com/shiroixw/OpenInNewTab/actions/workflows/ci.yml/badge.svg)](https://github.com/shiroixw/OpenInNewTab/actions/workflows/ci.yml)
[![Extension version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fshiroixw%2FOpenInNewTab%2Fmain%2Fextension%2Fmanifest.json&query=%24.version&label=extension&prefix=v&color=0d9488&style=flat-square)](https://github.com/shiroixw/OpenInNewTab/releases)
[![Chrome Web Store users](https://img.shields.io/chrome-web-store/users/dncofijfkmdpjpidepjjicpmojdecgoo?label=Chrome%20Web%20Store&color=0d9488&style=flat-square)](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo)
[![Microsoft Edge Add-ons](https://img.shields.io/badge/Edge_Add--ons-install-0d9488?style=flat-square)](https://microsoftedge.microsoft.com/addons/detail/gjknapeebejebkihdfdckdpngejfpoao)
[![License](https://img.shields.io/github/license/shiroixw/OpenInNewTab?color=0d9488&style=flat-square)](https://github.com/shiroixw/OpenInNewTab/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/shiroixw/OpenInNewTab?color=0d9488&style=flat-square)](https://github.com/shiroixw/OpenInNewTab)

Links open in a new tab on the sites you enable, and nowhere else.

Every link you click replaces the page you were reading, and Ctrl+click only
helps when you remember it. Add the handful of sites where that hurts — a forum,
a feed, a search result page — and their links open in a new tab while the rest
of the web keeps behaving normally.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="website/screenshots/popup-dark.png">
  <img src="website/screenshots/popup-light.png" width="430" alt="The extension popup: the current domain with an Add button, and the whitelist below it">
</picture>

<img src="website/screenshots/whitelist-demo.gif" width="760" alt="Adding news.ycombinator.com to the whitelist with one click, then a Hacker News headline opening in a new tab while the list page stays">

**[Official Website](https://open-in-new-tab.vercel.app/)** | **[Chrome Web Store](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo)** | **[Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/gjknapeebejebkihdfdckdpngejfpoao)** | **[Greasy Fork Script](https://greasyfork.org/en/scripts/551033-open-in-new-tab)** | **[Star on GitHub](https://github.com/shiroixw/OpenInNewTab)**

## How site matching works

The default is still the whitelist:

1. **By default, NO websites are affected** - The extension/script does nothing until you enable a site
2. **You control which sites to modify** - Turn on specific domains (e.g., github.com, reddit.com)
3. **Links open in new tabs only on enabled sites** - Only the websites you turn on will have their links modified
4. **Optional all-sites mode** - In the extension settings, turn on **Enable on all sites**, then switch off the sites that should stay unchanged
5. **Easy to manage** - Flip the current-site switch in the popup, or edit the list on the options page
6. **Some pages stay out of reach** - Chrome blocks extensions on the Web Store and browser-internal pages; the extension stays silent there and the popup explains why

**Example**: If you turn on `github.com`, all links on GitHub will open in new tabs. Other websites like Google, Twitter, etc., will remain unchanged unless you also enable them. Existing whitelist entries keep working after an upgrade. After an upgrade, a small dot on the extension settings gear points to new settings until you open them.

A monorepo with two whitelist-based implementations that force links to open
in a new tab. **The Chrome extension is the primary product**; the Tampermonkey
userscript ships on its own release schedule.

-   **Chrome Extension**: native popup, options page, and content script
-   **Userscript**: Tampermonkey / Greasemonkey menu + settings modal

## Project Structure

```
/OpenInNewTab/ (Monorepo Root)
├── userscript/              # Tampermonkey userscript version
│   ├── OpenInNewTab.user.js
│   ├── README.md
│   └── LICENSE
├── extension/               # Chrome extension version
│   ├── manifest.json
│   ├── background.js
│   ├── content.js
│   ├── popup.html
│   ├── popup.js
│   ├── popup.css
│   ├── icons/
│   └── README.md
├── website/                 # Official landing page
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   └── README.md
├── shared/icons/            # Lucide-sourced SVG icons (website + extension)
├── shared/locales/         # i18n single source of truth
│                           # (ext/site × en/zh-CN/zh-TW/ja/ko/ru; us × en/zh-CN/zh-TW)
├── shared/i18n.js          # Shared i18n runtime (createI18n)
├── scripts/                 # Repo tooling (version sync, extension zip, i18n sync)
├── README.md                # This file
└── LICENSE                  # MIT License
```

## Quick Start

Choose your preferred version:

### Userscript Version

-   **Best for**: Quick testing, development, or users who prefer Tampermonkey; it also covers Firefox and Safari, where there is no extension build
-   **Install from**: [Greasy Fork](https://greasyfork.org/en/scripts/551033-open-in-new-tab) | [See userscript/README.md](userscript/README.md#installation) ([中文](userscript/README.zh-CN.md#安装))
-   **Features**: Menu-based management, visited-link marking, dark mode, internationalization

### Chrome Extension Version

-   **Best for**: Production use, better performance, native browser integration in Chrome, Edge and other Chromium browsers
-   **Install from**: [Chrome Web Store](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo) | [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/gjknapeebejebkihdfdckdpngejfpoao) | [Manual install](extension/README.md#installation) ([中文](extension/README.zh-CN.md#安装))
-   **Features**: Popup interface, auto-updates, Web Store distribution

## Features

-   **Whitelist mode by default**: only the domains you enable are affected, for better control and performance
-   **All-sites mode**: optional setting that enables every site except the ones you turn off
-   **Dynamic content**: handles links that already exist and links added later
-   **Safe by default**: rewritten links get `rel="noopener noreferrer"`
-   **Lightweight**: DOM monitoring is batched, so the page stays responsive
-   **Whitelist management**: a popup for the current domain, an options page for the list, and JSON import / export
-   **Synced preferences**: the whitelist and settings follow your browser profile
-   **Dark mode**: follows the system light / dark preference, with a manual override
-   **Internationalization**: English / 简体中文 / 繁體中文 / 日本語 / 한국어 / Русский, detected from the browser language

## Extension vs Userscript

| | Userscript | Chrome Extension |
| --- | --- | --- |
| Install | Needs a userscript manager first | Installs from the store |
| Performance | Slower (script injection) | Faster (native extension) |
| Management | Menu commands + modal | Browser popup + options page |
| Updates | Through Greasy Fork | Through the store |
| Browsers | Any browser with a userscript manager | Chromium browsers |
| Debugging | Easier to edit in place | Reload the extension |

## How It Compares

The four closest alternatives, described from their Chrome Web Store listings.
"—" means the listing does not state it, and the store row only records the
listing compared here, not every store a competitor may have shipped to.

| | Open In New Tab | New Adjacent Tab | Open Links in New Tab | Force New Tab Links | Always Open in New Tab |
| --- | --- | --- | --- | --- | --- |
| Whitelist | Yes — nothing changes until you add a domain | — | No — every site | Yes — allow list, exclude list and CSS selectors | No — every site |
| Per-domain control | Yes — one click adds the current domain | — | No | Yes — per-site patterns | No |
| Scope within a whitelisted domain | The whole domain, in-site tabs included | — | — | Yes — wildcard patterns and an exclude list narrow it | — |
| Interface languages | 6 (English, 简体中文, 繁體中文, 日本語, 한국어, Русский) | 1 (English) | 1 (English) | 54 | 1 (English) |
| Open source | Yes, MIT | — | — | — | Yes, per its listing |
| Available on | Chrome Web Store, Edge Add-ons | Chrome Web Store | Chrome Web Store | Chrome Web Store | Chrome Web Store |

New Adjacent Tab is listed because it ranks for the same searches, but it solves
a different problem: it opens a tab next to the current one from a keyboard
shortcut, and its listing states it does not change how links open. The other
three change link behaviour, which is what the rows above compare.

## Roadmap

- [ ] Firefox extension (the userscript already covers Firefox today)
- [x] Russian interface (1.10.0)
- [ ] A colour choice for the userscript's visited links ([#19](https://github.com/shiroixw/OpenInNewTab/issues/19))
- [ ] Finer control than a whole domain, such as pausing the current site
- [ ] Changelog and documentation pages on the website
- [x] Japanese and Korean interface (1.9.0)
- [x] Microsoft Edge Add-ons listing (1.9.0)

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for issue templates, local checks,
locale layout, and the extension release process. Loading the extension unpacked
for local work is described in
[`extension/README.md`](./extension/README.md#installation). Thanks to everyone
who reported a bug, filed an issue, or translated a string.

## Documentation

For detailed documentation, please refer to the specific version you want to use:

-   **[Userscript Version](userscript/README.md)** ([中文](userscript/README.zh-CN.md)) - Complete Tampermonkey/Greasemonkey documentation
-   **[Chrome Extension Version](extension/README.md)** ([中文](extension/README.zh-CN.md)) - Complete Chrome extension documentation

Both versions share the same core functionality and features, but have different installation and usage instructions.

## Versioning

The extension and the userscript are **independent products on independent
SemVer tracks**; a change to one does not require a version bump on the other.
The extension's version lives in [`extension/manifest.json`](./extension/manifest.json),
the userscript's in `// @version` and `SCRIPT_VERSION` in
[`userscript/OpenInNewTab.user.js`](./userscript/OpenInNewTab.user.js), and
`npm run version:verify` checks that each product agrees with itself. Release
notes for both are in [`CHANGELOG.md`](./CHANGELOG.md).

## License

MIT License - see LICENSE file for details
