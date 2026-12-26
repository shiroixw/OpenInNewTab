# Open In New Tab

[English](README.md) | [简体中文](README.zh-CN.md)

[![Extension version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fshiroixw%2FOpenInNewTab%2Fmain%2Fextension%2Fmanifest.json&query=%24.version&label=extension&prefix=v&color=0d9488&style=flat-square)](https://github.com/shiroixw/OpenInNewTab/releases)
[![Chrome Web Store users](https://img.shields.io/chrome-web-store/users/dncofijfkmdpjpidepjjicpmojdecgoo?label=Chrome%20Web%20Store&color=0d9488&style=flat-square)](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo)
[![Microsoft Edge Add-ons](https://img.shields.io/badge/Edge_Add--ons-install-0d9488?style=flat-square)](https://microsoftedge.microsoft.com/addons/detail/gjknapeebejebkihdfdckdpngejfpoao)
[![License](https://img.shields.io/github/license/shiroixw/OpenInNewTab?color=0d9488&style=flat-square)](https://github.com/shiroixw/OpenInNewTab/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/shiroixw/OpenInNewTab?color=0d9488&style=flat-square)](https://github.com/shiroixw/OpenInNewTab)

Links open in a new tab on the sites you whitelist, and nowhere else.

Every link you click replaces the page you were reading, and Ctrl+click only
helps when you remember it. Add the handful of sites where that hurts — a forum,
a feed, a search result page — and their links open in a new tab while the rest
of the web keeps behaving normally.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="website/screenshots/popup-dark.png">
  <img src="website/screenshots/popup-light.png" width="430" alt="The extension popup: the current domain with an Add button, and the whitelist below it">
</picture>

<!-- TODO(demo): no screencast exists yet. Growth plan 3.4 asks for a ~10s GIF
     (open a list page, add the domain, click a link, original page survives)
     under 2 MB at 960px wide. The stills above are the interim visual. -->

**[Official Website](https://open-in-new-tab.vercel.app/)** | **[Chrome Web Store](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo)** | **[Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/gjknapeebejebkihdfdckdpngejfpoao)** | **[Greasy Fork Script](https://greasyfork.org/en/scripts/551033-open-in-new-tab)** | **[Star on GitHub](https://github.com/shiroixw/OpenInNewTab)**

## How Whitelist Mode Works

The whitelist-based approach means:

1. **By default, NO websites are affected** - The extension/script does nothing until you add domains
2. **You control which sites to modify** - Add specific domains (e.g., github.com, reddit.com) to your whitelist
3. **Links open in new tabs only on whitelisted sites** - Only the websites you add will have their links modified
4. **Easy to manage** - Add or remove domains anytime through the popup interface or menu commands
5. **Some pages stay out of reach** - Chrome blocks extensions on the Web Store and browser-internal pages; the extension stays silent there and the popup explains why

**Example**: If you add `github.com` to your whitelist, all links on GitHub will open in new tabs. Other websites like Google, Twitter, etc., will remain unchanged unless you also add them to the whitelist.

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
│                           # (ext/site × en/zh-CN/zh-TW/ja/ko; us × en/zh-CN/zh-TW)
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

-   **Whitelist mode**: only the domains you add are affected, for better control and performance
-   **Dynamic content**: handles links that already exist and links added later
-   **Safe by default**: rewritten links get `rel="noopener noreferrer"`
-   **Lightweight**: DOM monitoring is batched, so the page stays responsive
-   **Whitelist management**: a popup for the current domain, an options page for the list, and JSON import / export
-   **Synced preferences**: the whitelist and settings follow your browser profile
-   **Dark mode**: follows the system light / dark preference, with a manual override
-   **Internationalization**: English / 简体中文 / 繁體中文 / 日本語 / 한국어, detected from the browser language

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
| Interface languages | 5 (English, 简体中文, 繁體中文, 日本語, 한국어) | 1 (English) | 1 (English) | 54 | 1 (English) |
| Open source | Yes, MIT | — | — | — | Yes, per its listing |
| Available on | Chrome Web Store, Edge Add-ons | Chrome Web Store | Chrome Web Store | Chrome Web Store | Chrome Web Store |

New Adjacent Tab is listed because it ranks for the same searches, but it solves
a different problem: it opens a tab next to the current one from a keyboard
shortcut, and its listing states it does not change how links open. The other
three change link behaviour, which is what the rows above compare.

## Roadmap

- [ ] Firefox extension (the userscript already covers Firefox today)
- [ ] Russian interface
- [ ] A colour choice for the userscript's visited links ([#19](https://github.com/shiroixw/OpenInNewTab/issues/19))
- [ ] Finer control than a whole domain, such as pausing the current site
- [ ] Changelog and documentation pages on the website
- [x] Japanese and Korean interface (1.9.0)
- [x] Microsoft Edge Add-ons listing (1.9.0)

## Contributing

Bug reports and feature requests go through the
[issue templates](https://github.com/shiroixw/OpenInNewTab/issues/new/choose).
The bug form asks for the product, its version, the domain, and whether that
domain was already whitelisted, because those are the answers most reports are
missing. The [FAQ](https://open-in-new-tab.vercel.app/#faq) covers the two that
come up most: a site that is not whitelisted is supposed to behave normally, and
no extension can run on `chrome://`, `edge://` or the Web Store.

Before opening a pull request, run the gates:

```bash
npm test
npm run lint
npm run lint:tsc
```

`npm run lint:fix` applies the lint fixes it can. Loading the extension unpacked
for local work is described in
[`extension/README.md`](./extension/README.md#installation). Thanks to everyone
who reported a bug, filed an issue, or translated a string.

### Releasing the extension

1. Bump `extension/manifest.json` and write the `CHANGELOG.md` entry in a normal
   PR, then merge to `main`.
2. From an up-to-date `main`, run `npm run release:tag` (add `--dry-run` to see
   every check without creating anything). It refuses a dirty tree, a branch
   other than `main`, a tag that already exists, or local `main` behind origin.
3. [`.github/workflows/release-extension.yml`](./.github/workflows/release-extension.yml)
   runs the gates, packs `release/OpenInNewTab-extension-<version>.zip`, and
   publishes a GitHub Release from that version's changelog section.

The Chrome Web Store and Microsoft Edge Add-ons uploads stay manual: attach the
packed zip in each dashboard and keep `store/` in sync. Edge listing text and
permission answers live in [`store/edge-listing.md`](./store/edge-listing.md).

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
