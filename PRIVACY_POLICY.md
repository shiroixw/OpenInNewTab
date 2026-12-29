# Privacy Policy for Open In New Tab

Last updated: 2026-12-29

This policy applies to the Open In New Tab extension in Chrome and other Chromium browsers, including Microsoft Edge.

## Data Collection
Open In New Tab does not collect, store, or transmit any personal data to external servers.

## Sync Storage
The extension stores these fields in your browser's sync storage (`chrome.storage.sync`):
- `userWhitelist` — your whitelist of domain names
- `openInBackground` — whether new tabs open in the background
- `userTheme` — your theme preference (light, dark, or auto)
- `userLanguage` — your language preference
- `markVisitedLinks` — whether opened links are marked (off by default)
- `visitedLinkColor` — the colour used for marked links
- `visitedLinkUnderline` / `visitedLinkItalic` / `visitedLinkBold` — optional styles for marked links

This data stays in your browser's storage. When you are signed in to your browser, it may synchronize this data across your signed-in browsers; this is handled by the browser, not by any external service the extension controls. We do not have access to this data.

## Local Storage
When **Mark opened links** is on, the extension keeps up to 2000 URLs it opened itself in `chrome.storage.local` under `openedLinks`. The list stays on this device, is not read from browser history, and is not sent to any server. Turning the option off hides the marks and stops recording new URLs; the stored list is kept so the marks can return if you turn the option on again.

## Permissions
- **storage**: Used to save the fields listed above via `chrome.storage.sync` and `chrome.storage.local`
- **activeTab**: Used to read the current tab's domain for the quick-add feature in the popup
- **host_permissions** (`*://*/*`): Covers the manifest's matching web URLs. The static content scripts (`link-policy.js` and `content.js`) load on pages matching this pattern. Link changes and click interception occur only on domains in your whitelist; on other matching sites the scripts do not modify links or intercept clicks

## Third-Party Services
This extension does not use any third-party services, analytics, or tracking tools.

## Changes to This Policy
We may update this privacy policy from time to time. Changes will be posted on this page.

## Contact
For questions about this privacy policy, please visit: https://github.com/shiroixw/OpenInNewTab/issues
