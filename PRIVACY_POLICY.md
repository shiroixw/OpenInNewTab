# Privacy Policy for Open In New Tab

Last updated: 2026-08-24

This policy applies to the Open In New Tab extension in Chrome and other Chromium browsers, including Microsoft Edge.

## Data Collection
Open In New Tab does not collect, store, or transmit any personal data to external servers.

## Sync Storage
The extension stores these fields in your browser's sync storage (`chrome.storage.sync`):
- `userWhitelist` — your whitelist of domain names
- `userDisabledSites` — sites you turned off while all-sites mode is on
- `allSitesEnabled` — whether links open in a new tab on every site except the disabled list
- `featureHints` — which new-feature indicators you have already seen
- `openInBackground` — whether new tabs open in the background
- `userTheme` — your theme preference (light, dark, or auto)
- `userLanguage` — your language preference

This data stays in your browser's storage. When you are signed in to your browser, it may synchronize this data across your signed-in browsers; this is handled by the browser, not by any external service the extension controls. We do not have access to this data.

## Permissions
- **storage**: Used to save the fields listed above via `chrome.storage.sync`
- **activeTab**: Used to read the current tab's domain for the current-site switch in the popup
- **host_permissions** (`*://*/*`): Covers the manifest's matching web URLs. The static content scripts (`link-policy.js` and `content.js`) load on pages matching this pattern. Link changes and click interception occur only on enabled sites: whitelist entries by default, or every site except the disabled list when all-sites mode is on

## Third-Party Services
This extension does not use any third-party services, analytics, or tracking tools.

## Changes to This Policy
We may update this privacy policy from time to time. Changes will be posted on this page.

## Contact
For questions about this privacy policy, please visit: https://github.com/shiroixw/OpenInNewTab/issues
