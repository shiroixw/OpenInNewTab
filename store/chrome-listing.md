# Chrome Web Store listing

Copy-ready long descriptions for the [Developer
Dashboard](https://chrome.google.com/webstore/devconsole). Short name,
summary, and action title come from the uploaded package via
`extension/_locales/*/messages.json` — edit those files, repack, and
re-upload to change them.

`store/edge-listing.md` holds the same narratives for Microsoft Edge Add-ons
(with Edge-specific gallery wording). This file is the Chrome-side source for
long descriptions and support links.

## Long description (English)

Paste into **Store listing → Description**. Minimum 132 characters; the text
below is inside Chrome’s long-description range.

```text
Open In New Tab opens links in new tabs on the websites you choose, so the page you are reading stays where it is.

Nothing changes by default. Open a site, click the toolbar icon, and add the current domain. Only that site is affected; every other website keeps its normal behaviour. Remove a domain the same way, or manage the whole list on the settings page.

Features
- Whitelist only: the extension does nothing until you add a site.
- One-click add or remove of the current domain from the popup.
- Open new tabs in the foreground, or in background tabs.
- Import and export your domain list from the settings page.
- Light, dark, or follow the system theme.
- English, Simplified Chinese, Traditional Chinese, Japanese, Korean, and Russian interface.

Privacy
No analytics, no tracking, and no account. Your domain list and preferences are stored by Chrome, and Chrome may sync them across your signed-in devices. The developer has no access to that data.

Requirements and limits
Works in Google Chrome on Windows, macOS, Linux, and ChromeOS. It also works in other Chromium browsers that support Manifest V3. Browser-internal pages (chrome://) and the Chrome Web Store are protected by the browser itself, so no extension can run there; the popup says so instead of offering an add that would never take effect.

Source code and issue reports: https://github.com/shiroixw/OpenInNewTab?utm_source=chrome-web-store
```

## Support

| Field | Value |
| --- | --- |
| Support URL / contact | `https://github.com/shiroixw/OpenInNewTab/issues?utm_source=chrome-web-store` |

Localized long descriptions for `zh-CN`, `zh-TW`, `ja`, `ko`, and `ru` match the
Edge listing narratives fact-for-fact; substitute “Chrome” / “Chrome Web Store”
where those files say “Microsoft Edge”, and use the same `utm_source` values as
in this file for every GitHub link pasted into the Chrome dashboard.