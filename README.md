# Open In New Tab

[English](README.md) | [简体中文](README.zh-CN.md)

![The extension popup adding the current domain to the whitelist while a link opens in a second tab](store/screenshots/marketing/en/01-hero.png)

📖 **[Official Website](https://open-in-new-tab.vercel.app/)** | 🧩 **[Chrome Web Store](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo)** | 🎯 **[Greasy Fork Script](https://greasyfork.org/en/scripts/551033-open-in-new-tab)** | 🌟 **[Star on GitHub](https://github.com/shiroixw/OpenInNewTab)**

## 🎯 How Whitelist Mode Works

The whitelist-based approach means:

1. **By default, NO websites are affected** - The extension/script does nothing until you add domains
2. **You control which sites to modify** - Add specific domains (e.g., github.com, reddit.com) to your whitelist
3. **Links open in new tabs only on whitelisted sites** - Only the websites you add will have their links modified
4. **Easy to manage** - Add or remove domains anytime through the popup interface or menu commands
5. **Some pages stay out of reach** - Chrome blocks extensions on the Web Store and browser-internal pages; the extension stays silent there and the popup explains why

**Example**: If you add `github.com` to your whitelist, all links on GitHub will open in new tabs. Other websites like Google, Twitter, etc., will remain unchanged unless you also add them to the whitelist.

A monorepo with two whitelist-based implementations that force links to open
in a new tab. **The Chrome extension is the primary product**; the Tampermonkey
userscript remains available but is not on the same release track.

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

### 🚀 Userscript Version

-   **Best for**: Quick testing, development, or users who prefer Tampermonkey
-   **Install from**: [Greasy Fork](https://greasyfork.org/en/scripts/551033-open-in-new-tab) | [See userscript/README.md](userscript/README.md#installation) ([中文](userscript/README.zh-CN.md#安装))
-   **Features**: Menu-based management, visited-link marking, dark mode, internationalization

### 🌐 Chrome Extension Version

-   **Best for**: Production use, better performance, native browser integration
-   **Install from**: [Chrome Web Store](https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo) | [Manual install](extension/README.md#installation) ([中文](extension/README.zh-CN.md#安装))
-   **Features**: Popup interface, auto-updates, Web Store distribution

## Documentation

For detailed documentation, please refer to the specific version you want to use:

-   **[Userscript Version](userscript/README.md)** ([中文](userscript/README.zh-CN.md)) - Complete Tampermonkey/Greasemonkey documentation
-   **[Chrome Extension Version](extension/README.md)** ([中文](extension/README.zh-CN.md)) - Complete Chrome extension documentation

Both versions share the same core functionality and features, but have different installation and usage instructions.

## Versioning

The extension and the userscript are **independent products on independent
SemVer tracks**. They must not be kept in lockstep, and a change to one does
**not** require a version bump on the other. Active development focuses on the
extension.

| Product | Version source | Bump command |
| --- | --- | --- |
| Chrome extension | `extension/manifest.json`; the website's `<meta name="app-version" />` tags mirror it | `npm run version:bump:ext` |
| Tampermonkey userscript | `userscript/OpenInNewTab.user.js` — both the `// @version` metadata line and the `SCRIPT_VERSION` constant must agree | `npm run version:bump:us` |

- `npm run version:verify` — fails if (a) the website meta tags disagree with the manifest, or (b) the userscript's two version locations disagree with each other. The two products are **not** compared against each other.
- Do not bump a product's version unless that product is being released.

**Git hook**: pre-commit runs `version:verify` whenever `extension/`, `userscript/`, or `website/` files are staged, and runs `npm run pack:extension` whenever `extension/` files are staged. The hook no longer auto-bumps — set major / minor / patch manually in the relevant file or run the appropriate `version:bump:*` command, then commit.

See [`CHANGELOG.md`](./CHANGELOG.md) for release notes (split per product).

### Releasing the extension

Releases are built by CI, never by hand:

1. Bump the version and write the changelog entry in a normal PR (see above), then merge to `main`.
2. From an up-to-date `main`, cut and push the namespaced tag:

    ```bash
    git checkout main && git pull
    npm run release:tag -- --dry-run   # every check, nothing created
    npm run release:tag                # tag the manifest version, push it
    ```

    `release:tag` reads `extension/manifest.json`, derives `extension-v<version>`, and refuses before creating anything when the tag already exists locally or on origin, the working tree is dirty, the branch is not `main`, or local `main` has not been pushed / is behind `origin/main`. It then runs `npm run version:verify`, creates an annotated tag and pushes that one tag — it never force-pushes and never deletes a tag.

3. [`.github/workflows/release-extension.yml`](./.github/workflows/release-extension.yml) runs `version:verify`, lint, type-check and the test suite, packs `release/OpenInNewTab-extension-<version>.zip`, and publishes a GitHub Release whose body is the changelog section for that version.

The workflow fails instead of publishing when the tag disagrees with `extension/manifest.json`, when the tagged commit is not on `main`, when the changelog has no matching section, or when a release for that tag already exists. Tags are namespaced (`extension-v…`, later `userscript-v…`) because the two products have independent version numbers — a bare `v1.8.0` would be ambiguous.

`node scripts/changelog-section.mjs extension 1.7.5` prints the same notes locally. A dry run of the whole pipeline: tag a commit on a scratch branch and use **Actions → Release extension → Run workflow** with that tag; it will fail the "tag is on main" guard, which is the intended behaviour.

The Chrome Web Store upload stays manual: attach `release/OpenInNewTab-extension-<version>.zip` to the store listing, and keep the store assets in `store/` in sync.

To skip hooks (e.g. `git commit --amend`), use `HUSKY=0 git commit` on Unix shells, or disable Husky for that command per your environment.

#### Microsoft Edge Add-ons

The same zip ships to the Microsoft Edge Add-ons store: no separate build, no
manifest change. Submit it as part of the same release, after the Chrome
listing:

1. Check the two package fields against Edge's limits — name ≤ 45 characters
   per locale, manifest description ≤ 132. `npm test` asserts the 132-character
   summary; nothing asserts the 45 yet, so re-check
   `extension/_locales/*/messages.json` when a name changes.
2. Upload `release/OpenInNewTab-extension-<version>.zip` in Partner Center →
   the extension → **Packages** → new version.
3. Re-check the listing. Name and short description are read-only and come from
   the package, so a changed string only appears after the upload; long
   descriptions, tiles, and screenshots are per language and persist between
   versions, so update them only when the copy changed.
4. Publish and wait for certification (up to seven business days).

Copy-ready listing text, permission justifications, and the Privacy page
answers live in [`store/edge-listing.md`](./store/edge-listing.md). Keep
"Chrome" out of Edge listing fields: Edge's porting guide requires a Chrome
extension's name and description to be rebranded to Microsoft Edge, and the
shipped strings already avoid the word.

## License

MIT License - see LICENSE file for details
