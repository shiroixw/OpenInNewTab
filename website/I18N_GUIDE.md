# Internationalization (i18n) Guide

The website supports **English**, **简体中文 (zh-CN)**, **繁體中文 (zh-TW)**, **日本語 (ja)**, **한국어 (ko)**, and **Русский (ru)** with the following features:

1.  **Language Detection**: Automatically detects browser language on first load (ja / ja-* → 日本語; ko / ko-* → 한국어; ru / ru-* → Русский; zh-TW / zh-HK / zh-MO / zh-Hant → 繁體中文; other zh* → 简体中文; everything else → English).
2.  **Persistent Storage**: Saves the user's language preference in `localStorage` (`user-language` key, BCP-47 value). Legacy stored `"zh"` canonicalizes to `"zh-CN"`.
3.  **Manual Switch**: The nav-bar language menu lists every locale in `SUPPORTED_LOCALES` order (built from `i18n.LOCALE_LABELS`), shows the active locale's native label on the trigger, and persists the pick to `user-language`.
4.  **Complete Coverage**: All user-facing text is translated.

## Single source of truth

Translation strings are authored in [`shared/locales/site/{en,zh-CN,zh-TW,ja,ko,ru}.json`](../shared/locales/site/) and the shared runtime in [`shared/i18n.js`](../shared/i18n.js). `website/i18n.js` is **generated** — do not edit it by hand.

```bash
npm run i18n:sync   # regenerates website/i18n.js (and the extension bundle)
```

The generated `website/i18n.js` exposes two globals:

-   `window.translations` — the raw `{ en, "zh-CN", "zh-TW", ja, ko, ru }` map, consumed by the `data-i18n` bulk-apply loop.
-   `window.i18n` — the `createI18n` runtime (detect / normalize / getText / greasyForkLangPrefix).

## Implementation

### Files

-   `i18n.js` — generated translations + runtime (loaded before `script.js`).
-   `index.html` / `privacy-policy.html` — HTML with `data-i18n` attributes.
-   `script.js` — language switching logic (`initLanguageSystem`).

### How it works

1.  **Initialization**: on load, `i18n.resolveStoredLocale(localStorage["user-language"])` resolves a concrete locale (falling back to browser detection), then `applyLanguage()` writes every `[data-i18n]` element's `textContent` from `translations[lang][key]`.
2.  **Language switching**: picking a locale in the menu re-applies the copy and persists the choice to `user-language`. The menu items are built from `i18n.LOCALE_LABELS`, so their order always follows `SUPPORTED_LOCALES`.
3.  **Complex elements**: `updateComplexElements()` also rewrites the Greasy Fork listing link prefix (`i18n.greasyForkLangPrefix(lang)`) and resets copy-button labels; `updateControlLabels()` localizes the accessible names of the language menu trigger and the mobile menu button.

### Language menu accessibility

The trigger is a `button` with `aria-haspopup="menu"` and `aria-expanded`; the
popover is `role="menu"` holding one `role="menuitemradio"` per locale with
`aria-checked`, and each item carries `lang="<id>"` so screen readers pronounce
the native label correctly.

| Key | Behaviour |
| --- | --- |
| `ArrowDown` / `ArrowUp` on the trigger | Open the menu on the checked item |
| `ArrowDown` / `ArrowUp` in the menu | Move focus, wrapping at both ends |
| `Home` / `End` | Jump to the first / last locale |
| `Enter` / `Space` on an item | Apply the locale, close, return focus to the trigger |
| `Escape` | Close and return focus to the trigger (does not close the drawer) |
| `Tab` | Close and let focus continue past the trigger |
| Click outside | Close without stealing focus |

There is no focus trap: focus simply moves back to the trigger on close, so it
can never be stranded on a hidden element.

## Adding a new language

Both the website and the extension read their locale list from
`scripts/sync-locales.mjs`, so one pass covers both:

1.  Create `shared/locales/site/<locale>.json` and `shared/locales/ext/<locale>.json`,
    each with every key from the matching `en.json`.
2.  Add the locale id to `LOCALES` in `scripts/sync-locales.mjs`. That one array
    feeds the `ext` and `site` namespaces; `NAMESPACE_LOCALES` pins `us` to the
    locales it ships, and it is deliberately frozen there — do not add the new
    locale to it.
3.  Add the id to `SUPPORTED_LOCALES` and `LOCALE_LABELS` in `shared/i18n.js`;
    the website menu and the extension `<select>` both read that list, so their
    order stays in sync automatically.
4.  Route the browser language in `normalizeLocale` (`shared/i18n.js`). Match an
    exact id or a `-` suffix (`lower === "ja" || lower.indexOf("ja-") === 0`); a
    bare prefix would swallow unrelated tags such as Kokani (`kok`).
5.  Add `extension/_locales/<code>/messages.json` for the store listing. The
    directory name is Chrome's format (`zh_CN`, not `zh-CN`) and the three keys
    (`extName` / `extDesc` / `actionTitle`) do not overlap with
    `shared/locales/ext/`. Add the directory to the loop in
    `tests/extension-quality.test.mjs` so an over-long `extDesc` fails the build.
6.  Run `npm run i18n:sync`, then bump the `i18n.js?v=` query string in
    `website/index.html` and `website/privacy-policy.html` (and `script.js?v=`
    if the JS changed). The bundle is strongly cached and no script maintains
    that key.
7.  Add the locale to `NOTICE_LOCALES` in `extension/update-notices.js` **and**
    fill the copy for every historical entry in the same commit; the release
    gate validates all of them.
8.  Add the locale to `LOCALES` in `scripts/render-store-marketing-shots.mjs` only after
    `store/_mock/shot-parts.js` has the matching `EXT` entry and captions —
    otherwise the renderer silently writes a blank PNG.

## Notes

-   Locale ids are BCP-47 (`en`, `zh-CN`, `zh-TW`, `ja`, `ko`, `ru`).
-   The `<html lang>` attribute is set to the resolved locale.
