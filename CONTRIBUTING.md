# Contributing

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
[`extension/README.md`](./extension/README.md#installation).

Commit messages should be in English and describe the change in plain language.

## Locale files

User-facing copy for the extension and website lives under
`shared/locales/{ext,site}/` as JSON, keyed by BCP-47 locale id (`en`, `zh-CN`,
`zh-TW`, `ja`, `ko`, `ru`). The Tampermonkey userscript keeps a smaller set in
`shared/locales/us/`; it is not updated for every new extension locale.

After editing locale JSON, run `npm run i18n:sync` to regenerate
`extension/i18n-bundle.js`, `website/i18n.js`, and the userscript’s inlined
`languageResources` block. Chrome Web Store listing names and short descriptions
are separate: `extension/_locales/<chrome_locale>/messages.json` (underscore
form, e.g. `zh_CN`). See [`website/I18N_GUIDE.md`](./website/I18N_GUIDE.md) for
the full checklist when adding a language.

## Releasing the extension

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
permission answers live in [`store/edge-listing.md`](./store/edge-listing.md);
Chrome long-description copy lives in [`store/chrome-listing.md`](./store/chrome-listing.md).

Thanks to everyone who reported a bug, filed an issue, or translated a string.