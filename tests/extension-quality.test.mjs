import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, it } from "node:test"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const popupScript = readFileSync(join(root, "extension/popup.js"), "utf8")
const optionsScript = readFileSync(join(root, "extension/options.js"), "utf8")
const contentScript = readFileSync(join(root, "extension/content.js"), "utf8")
const backgroundScript = readFileSync(
    join(root, "extension/background.js"),
    "utf8"
)
const welcomeScript = readFileSync(join(root, "extension/welcome.js"), "utf8")
const userscript = readFileSync(
    join(root, "userscript/OpenInNewTab.user.js"),
    "utf8"
)
const popupCss = readFileSync(join(root, "extension/popup.css"), "utf8")
const popupHtml = readFileSync(join(root, "extension/popup.html"), "utf8")
const optionsHtml = readFileSync(join(root, "extension/options.html"), "utf8")
const welcomeHtml = readFileSync(join(root, "extension/welcome.html"), "utf8")
const privacyPolicy = readFileSync(join(root, "PRIVACY_POLICY.md"), "utf8")
const websitePrivacyPolicy = readFileSync(
    join(root, "website/privacy-policy.html"),
    "utf8"
)
const websiteI18n = readFileSync(join(root, "website/i18n.js"), "utf8")

const documentLangAssignment = /document\.documentElement\.lang\s*=/
const hardcodedErrorNotification =
    /showNotification\s*\(\s*(["'`])Error /

/**
 * The store locale directories `extension/_locales/` must contain, in Chrome's
 * underscore form. This is the declaration the directory listing is checked
 * against — add a locale here when adding one to the package.
 */
const STORE_LOCALES = ["en", "zh_CN", "zh_TW", "ja", "ko", "ru"]

describe("extension quality contracts", () => {
    it("store summary stays within the 132-character listing limit", () => {
        // `extDesc` is the manifest description, which is what the Chrome Web
        // Store shows as the summary in search results. The store rejects a
        // longer one, and the edit happens by hand in five JSON files, so the
        // limit is asserted here instead of being rediscovered at upload time.
        // One messages.json per `STORE_LOCALES` entry.
        for (const locale of STORE_LOCALES) {
            const messages = JSON.parse(
                readFileSync(
                    join(root, "extension/_locales", locale, "messages.json"),
                    "utf8"
                )
            )
            const length = [...messages.extDesc.message].length
            assert.ok(
                length <= 132,
                `${locale} extDesc is ${length} characters (limit 132)`
            )
        }
    })

    it("ships a complete messages.json for every declared store locale", () => {
        // The directory set drives the store language rows: a locale present in
        // the manifest but missing here, or a directory nobody declared, is a
        // listing that silently loses or gains a row. Neither is caught by
        // anything else, because `sync-locales.mjs` never touches `_locales`.
        const declared = [...STORE_LOCALES].sort()
        const onDisk = readdirSync(join(root, "extension/_locales")).sort()
        assert.deepEqual(onDisk, declared)

        for (const locale of declared) {
            const messages = JSON.parse(
                readFileSync(
                    join(root, "extension/_locales", locale, "messages.json"),
                    "utf8"
                )
            )
            assert.deepEqual(
                Object.keys(messages).sort(),
                ["actionTitle", "extDesc", "extName"],
                `${locale} messages.json keys`
            )
            for (const [key, entry] of Object.entries(messages)) {
                assert.equal(
                    typeof entry.message,
                    "string",
                    `${locale}.${key}.message must be a string`
                )
                assert.ok(
                    entry.message.trim() !== "",
                    `${locale}.${key}.message must not be empty`
                )
            }
        }
    })

    it("popup and options update the document language", () => {
        assert.match(popupScript, documentLangAssignment)
        assert.match(optionsScript, documentLangAssignment)
    })

    it("localized error messages are not hardcoded", () => {
        assert.doesNotMatch(popupScript, hardcodedErrorNotification)
        assert.doesNotMatch(optionsScript, hardcodedErrorNotification)
    })

    it("popup modal close button has an accessible name", () => {
        assert.match(popupHtml, /id="modalCloseBtn"[^>]*aria-label=/s)
    })

    it("privacy policy omits scripting permission and explains sync storage", () => {
        assert.doesNotMatch(privacyPolicy, /scripting/)
        assert.match(privacyPolicy, /chrome\.storage\.sync[\s\S]*synchron/i)
    })

    it("website privacy policy omits scripting permission and documents host pattern", () => {
        assert.doesNotMatch(websitePrivacyPolicy, /<strong>scripting<\/strong>/)
        assert.match(websitePrivacyPolicy, /\*:\/\/\*\//)
        assert.match(websitePrivacyPolicy, /chrome\.storage\.sync/)
    })

    it("website i18n omits unused privacyPermScripting key", () => {
        assert.doesNotMatch(websiteI18n, /privacyPermScripting/)
    })

    it("feature hint dots stay decorative and token-colored", () => {
        assert.match(popupHtml, /id="settingsFeatureHint"/)
        assert.match(popupHtml, /data-feature-hint="allSitesMode"/)
        assert.match(optionsHtml, /data-feature-hint="allSitesMode"/)
        const dotRule = popupCss.match(/\.feature-hint-dot \{[\s\S]*?\}/)
        assert.ok(dotRule, "popup.css must define .feature-hint-dot")
        assert.match(dotRule[0], /background:\s*var\(--color-accent\)/)
        assert.match(dotRule[0], /var\(--feature-hint-ring\)/)
        assert.doesNotMatch(dotRule[0], /#[0-9a-fA-F]{3,8}/)
        assert.match(popupCss, /--feature-hint-ring:/)
        assert.match(popupScript, /feature-hints\.js/)
        assert.match(optionsScript, /feature-hints\.js/)
        assert.match(backgroundScript, /from "\.\/feature-hints\.js"/)
        assert.match(
            readFileSync(join(root, "extension/manifest.json"), "utf8"),
            /"type": "module"/
        )
        assert.match(privacyPolicy, /featureHints/)
        assert.match(websitePrivacyPolicy, /featureHints/)
    })

    it("popup current-site and all-sites toggles have accessible names", () => {
        assert.match(popupHtml, /id="currentSiteToggle"[^>]*aria-label=/s)
        assert.match(popupHtml, /id="allSitesToggle"[^>]*aria-label=/s)
        assert.match(optionsHtml, /id="allSitesToggle"[^>]*aria-label=/s)
    })

    it("popup background toggle has a programmatic accessible name", () => {
        const hasAriaLabel = /id="openInBackgroundToggle"[^>]*aria-label=/.test(
            popupHtml
        )
        const hasExplicitLabel =
            /<label[^>]*\sfor="openInBackgroundToggle"/.test(popupHtml)
        assert.ok(
            hasAriaLabel || hasExplicitLabel,
            "openInBackgroundToggle requires aria-label or label[for]"
        )
    })

    it("options background toggle has a programmatic accessible name", () => {
        const hasAriaLabel =
            /id="openInBackgroundToggle"[^>]*aria-label=/.test(optionsHtml)
        const hasExplicitLabel =
            /<label[^>]*\sfor="openInBackgroundToggle"/.test(optionsHtml)
        assert.ok(
            hasAriaLabel || hasExplicitLabel,
            "options openInBackgroundToggle requires aria-label or label[for]"
        )
    })

    it("popup and options propagate saveUserWhitelist storage errors", () => {
        for (const [label, source] of [
            ["popup.js", popupScript],
            ["options.js", optionsScript],
        ]) {
            const fnBody = source.match(
                /async\s+function\s+saveUserWhitelist\(domains\)\s+\{([\s\S]*?\n[ \t]{4}\})/
            )?.[1]
            assert.ok(fnBody, `${label} defines saveUserWhitelist`)
            assert.match(
                fnBody,
                /catch[\s\S]*?throw/,
                `${label} saveUserWhitelist must rethrow storage errors`
            )
        }
    })

    it("whitelist writes go through the shared host policy", () => {
        // The UI used to push raw input and compare with `Array.includes`, which
        // disagreed with the content script's subdomain matching. Both pages must
        // canonicalize before writing and ask the policy whether a host is
        // already covered.
        for (const [label, source] of [
            ["popup.js", popupScript],
            ["options.js", optionsScript],
        ]) {
            assert.match(
                source,
                /normalizeDomain/,
                `${label} must canonicalize user input`
            )
            assert.doesNotMatch(
                source,
                /whitelist\.push\(/,
                `${label} must merge through the policy, not push raw entries`
            )
        }
        assert.match(
            popupScript,
            /isSiteEnabled/,
            "popup.js must use the shared host policy for the current-site switch"
        )
        assert.match(
            contentScript,
            /isSiteEnabled/,
            "content.js must use the shared host policy for intercepting"
        )
    })

    it("theme is driven by a data attribute, not an inline style match", () => {
        assert.match(popupCss, /body\[data-color-scheme="dark"\]/)
        assert.match(popupCss, /body\[data-color-scheme="light"\]/)
        assert.doesNotMatch(
            popupCss,
            /body\[style\*=/,
            "popup.css must not select on the inline style string"
        )
    })

    it("extension pages delegate theme application to theme.js", () => {
        for (const [label, source] of [
            ["popup.js", popupScript],
            ["options.js", optionsScript],
            ["welcome.js", welcomeScript],
        ]) {
            assert.match(
                source,
                /OINTTheme\.apply\(/,
                `${label} must apply the theme through the shared runtime`
            )
            assert.doesNotMatch(
                source,
                /body\.style\.colorScheme\s*=/,
                `${label} must not write the scheme directly`
            )
            assert.match(
                source,
                /OINTTheme\.watchSystem\(/,
                `${label} must follow OS changes while the preference is auto`
            )
        }
    })

    it("every extension page loads theme.js before its own script", () => {
        for (const [label, html, script] of [
            ["popup.html", popupHtml, "popup.js"],
            ["options.html", optionsHtml, "options.js"],
            ["welcome.html", welcomeHtml, "welcome.js"],
        ]) {
            const themeTag = html.indexOf('src="theme.js"')
            const scriptTag = html.indexOf(`src="${script}"`)
            assert.ok(themeTag !== -1, `${label} must load theme.js`)
            assert.ok(
                themeTag < scriptTag,
                `${label} must load theme.js before ${script}`
            )
        }
    })

    it("popup loads the release table before its own script", () => {
        const noticesTag = popupHtml.indexOf('src="update-notices.js"')
        const popupTag = popupHtml.indexOf('src="popup.js"')
        assert.ok(noticesTag !== -1, "popup.html must load update-notices.js")
        assert.ok(
            noticesTag < popupTag,
            "popup.html must load update-notices.js before popup.js"
        )
    })

    it("update notes are passive, opt-out and per-version", () => {
        // The service worker must never greet an update with a tab or the
        // welcome page. The note is passive and lives entirely in the popup,
        // which is the opposite of how this feature was first designed (PR #7)
        // and why that version never shipped. UPDATE may seed feature-hint
        // state, but it still must not open UI.
        const updateStart = backgroundScript.indexOf("OnInstalledReason.UPDATE")
        const updateHandler = backgroundScript.slice(
            updateStart,
            backgroundScript.indexOf("chrome.runtime.onMessage")
        )
        assert.notEqual(updateStart, -1)
        assert.doesNotMatch(updateHandler, /tabs\.create|welcome\.html/)
        assert.doesNotMatch(backgroundScript, /update-notices\.js/)
        assert.match(popupScript, /shouldShowUpdateNotice/)
        assert.match(popupScript, /updateNoticeEnabled === false/)
        // Dismissal is keyed by version, so the next release gets a fresh chance.
        assert.match(popupScript, /dismissedUpdateNotice:\s*chrome\.runtime/)
        assert.match(optionsScript, /updateNoticeEnabled/)
    })

    it("every extension page links to the release notes", () => {
        for (const [label, html] of [
            ["popup.html", popupHtml],
            ["options.html", optionsHtml],
        ]) {
            assert.match(
                html,
                /href="https:\/\/github\.com\/shiroixw\/OpenInNewTab\/releases"/,
                `${label} must link to the release notes`
            )
        }
    })

    it("content script resolves clicks that start inside a shadow tree", () => {
        // `event.target` is retargeted to the shadow host, so `closest("a[href]")`
        // on it returns null and nav links rendered by web components (Salesforce
        // hgf-c360nav) were never intercepted. The composed path keeps the anchor.
        assert.match(contentScript, /function findClickedLink\(event\)/)
        assert.match(contentScript, /event\.composedPath\(\)/)
        const handler = contentScript.match(
            /function handleLinkClick\(event\) \{([\s\S]*?)\n {4}\}/
        )?.[1]
        assert.ok(handler, "content.js defines handleLinkClick")
        assert.match(handler, /findClickedLink\(event\)/)
    })

    it("claims the earliest capture slot synchronously", () => {
        // Capture runs outermost-first: a page that stops propagation in its own
        // window handler must not be able to swallow the click first. The policy
        // module arrives through an async import, so the listener registered
        // before it has to be a forwarder — binding after the import resolves
        // would place it behind every page handler registered meanwhile.
        const bind = contentScript.indexOf("window.addEventListener(")
        const importAt = contentScript.indexOf("await import(")
        assert.ok(bind !== -1, "content.js binds a click listener on window")
        assert.ok(importAt !== -1, "content.js still imports the policy module")
        assert.ok(
            bind < importAt,
            "the click binding must precede the async policy import"
        )
        assert.match(contentScript, /dispatchClick = handleLinkClick/)
        assert.doesNotMatch(
            contentScript,
            /document\.(add|remove)EventListener\("click"/
        )
        assert.doesNotMatch(contentScript, /removeEventListener\("click"/)
    })

    it("reads link URLs through resolveHref, never through .href", () => {
        // An <a> inside SVG exposes SVGAnimatedString at `.href`, which used to
        // open `…/[object SVGAnimatedString]/`.
        assert.doesNotMatch(contentScript, /link\.href/)
        assert.match(
            contentScript,
            /resolveHref\(\s*link\.getAttribute\("href"\),\s*document\.baseURI\s*\)/
        )
    })

    it("userscript mirrors the click-resolution hardening", () => {
        for (const name of ["findClickedLink", "linkUrl"]) {
            assert.match(
                userscript,
                new RegExp(`function ${name}\\(`),
                `userscript must mirror ${name}`
            )
        }
        assert.match(
            userscript,
            /window\.addEventListener\("click", handleLinkClick, true\)/
        )
        assert.match(userscript, /if \(!state\.isApplied\) return/)
        assert.doesNotMatch(userscript, /link\.href/)
    })

    it("detects store galleries without a general host denylist", () => {
        // Store galleries are the one host-level block a URL can prove: the
        // browser refuses injection there, so the popup must not promise that a
        // refresh will activate an entry. This stays a short, explicit list —
        // every other https page is still decided by probing the content
        // script, which is why a general denylist is forbidden here.
        const policy = readFileSync(
            join(root, "extension/link-policy.js"),
            "utf8"
        )
        assert.doesNotMatch(policy, /RESTRICTED_HOSTS/)
        assert.match(policy, /RESTRICTED_STORE_ORIGINS/)
        assert.match(
            policy,
            /chromewebstore\.google\.com/,
            "link-policy must name the Chrome Web Store gallery"
        )
        assert.match(
            policy,
            /microsoftedge\.microsoft\.com/,
            "link-policy must name the Edge Add-ons gallery"
        )
        // A hand-written suffix match would swallow lookalike hosts such as
        // `chromewebstore.google.com.example.com`; the gallery check must
        // compare hostnames exactly.
        const storeCheck = policy.match(
            /function isRestrictedStoreOrigin\(url\) \{([\s\S]*?)\n\}/
        )?.[1]
        assert.ok(storeCheck, "link-policy defines isRestrictedStoreOrigin")
        assert.doesNotMatch(storeCheck, /endsWith\(/)
        assert.match(storeCheck, /host !== entryHost/)
        assert.match(policy, /CONTENT_SCRIPT_PING/)
        assert.match(policy, /classifyContentScriptProbe/)
        assert.match(policy, /isPageRestrictedForQuickAdd/)
        assert.match(
            popupScript,
            /probeContentScript/,
            "popup must ping the content script before offering quick-add"
        )
        assert.match(
            popupScript,
            /isPageRestrictedForQuickAdd/,
            "popup must combine scheme + probe via the shared policy"
        )
    })

    it("content script answers the popup ping before any await", () => {
        // A missing receiver is how we know a page cannot be whitelisted. The
        // listener therefore has to exist before the async policy import, or a
        // still-loading ordinary page would look identical to a protected one.
        const ping = contentScript.indexOf('MSG_PING = "OINT_PING"')
        const listener = contentScript.indexOf(
            "chrome.runtime.onMessage.addListener"
        )
        const importAt = contentScript.indexOf("await import(")
        assert.ok(ping !== -1, "content.js must define the OINT_PING constant")
        assert.ok(listener !== -1, "content.js must listen for the popup ping")
        assert.ok(importAt !== -1, "content.js still imports the policy module")
        assert.ok(
            ping < listener && listener < importAt,
            "the ping listener must register before the first await import"
        )
    })

    it("content script probes the runtime before preventing the default", () => {
        // A content script outlives an extension reload/update. Once its context
        // is invalidated, chrome.runtime throws and the service worker is gone —
        // so the probe has to happen *before* preventDefault(), otherwise the
        // click is swallowed and the link does nothing at all.
        // Scoped to the handler body so the probe in the doc comment above and
        // the hasLiveRuntime() definition cannot satisfy the assertion.
        const handler = contentScript.match(
            /function handleLinkClick\(event\) \{([\s\S]*?)\n {4}\}/
        )?.[1]
        assert.ok(handler, "content.js defines handleLinkClick")
        const guard = handler.indexOf("hasLiveRuntime()")
        const preventDefault = handler.indexOf("event.preventDefault()")
        assert.ok(guard !== -1, "handleLinkClick must probe for a live runtime")
        assert.ok(
            preventDefault !== -1,
            "handleLinkClick must still call event.preventDefault()"
        )
        assert.ok(
            guard < preventDefault,
            "the runtime probe must run before preventDefault()"
        )
    })
})
