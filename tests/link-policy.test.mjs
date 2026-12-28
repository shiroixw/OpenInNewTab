import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
    CONTENT_SCRIPT_PING,
    classifyContentScriptProbe,
    extractAllSitesEnabledFromPayload,
    extractDisabledSitesFromPayload,
    extractDomainsFromPayload,
    findCoveringDomain,
    isAllSitesEnabled,
    isHostAllowed,
    isPageRestrictedForQuickAdd,
    isRestrictedUrl,
    isSiteEnabled,
    mergeWhitelist,
    normalizeDomain,
    removeHostFromWhitelist,
    resolveHref,
    sanitizeWhitelist,
    shouldSkipClick,
    shouldSkipHref,
} from "../extension/link-policy.js"

describe("isHostAllowed", () => {
    it("rejects empty hostname or non-array whitelist", () => {
        assert.equal(isHostAllowed("github.com", []), false)
        assert.equal(isHostAllowed("", ["github.com"]), false)
        assert.equal(isHostAllowed("github.com", null), false)
    })

    it("matches an exact host and subdomains, not a suffix sibling", () => {
        const list = ["github.com"]
        assert.equal(isHostAllowed("github.com", list), true)
        assert.equal(isHostAllowed("gist.github.com", list), true)
        assert.equal(isHostAllowed("notgithub.com", list), false)
    })
})

describe("isAllSitesEnabled", () => {
    it("treats a missing or non-true value as chosen-sites mode", () => {
        assert.equal(isAllSitesEnabled(undefined), false)
        assert.equal(isAllSitesEnabled(null), false)
        assert.equal(isAllSitesEnabled(false), false)
        assert.equal(isAllSitesEnabled("true"), false)
        assert.equal(isAllSitesEnabled(1), false)
    })

    it("enables all-sites mode only for a stored true", () => {
        assert.equal(isAllSitesEnabled(true), true)
    })
})

describe("isSiteEnabled", () => {
    const whitelist = ["github.com"]
    const disabledSites = ["ads.example.com", "tracker.test"]

    it("matches today's whitelist behavior when the mode is absent", () => {
        assert.equal(
            isSiteEnabled("github.com", { whitelist, disabledSites }),
            true
        )
        assert.equal(
            isSiteEnabled("gist.github.com", { whitelist, disabledSites }),
            true
        )
        assert.equal(
            isSiteEnabled("example.com", { whitelist, disabledSites }),
            false
        )
        assert.equal(
            isSiteEnabled("github.com", {
                allSitesEnabled: false,
                whitelist,
                disabledSites,
            }),
            true
        )
    })

    it("enables every host in all-sites mode unless a disabled entry covers it", () => {
        const prefs = {
            allSitesEnabled: true,
            whitelist,
            disabledSites,
        }
        assert.equal(isSiteEnabled("example.com", prefs), true)
        assert.equal(isSiteEnabled("github.com", prefs), true)
        assert.equal(isSiteEnabled("ads.example.com", prefs), false)
        assert.equal(isSiteEnabled("cdn.ads.example.com", prefs), false)
        assert.equal(isSiteEnabled("tracker.test", prefs), false)
        assert.equal(isSiteEnabled("notads.example.com", prefs), true)
    })

    it("rejects an empty hostname in either mode", () => {
        assert.equal(isSiteEnabled("", { whitelist }), false)
        assert.equal(
            isSiteEnabled("", { allSitesEnabled: true, disabledSites: [] }),
            false
        )
    })
})

describe("isRestrictedUrl", () => {
    // Two synchronous fast paths: protected schemes, and the extension-store
    // galleries that block injection despite being ordinary https pages.
    // Everything else is decided by a live content-script probe.
    it("flags browser-internal and other-extension schemes", () => {
        for (const url of [
            "chrome://extensions/",
            "chrome://newtab/",
            "chrome-extension://kjhbpoaepnfmchijkgihciehjggpbech/options.html",
            "devtools://devtools/bundled/inspector.html",
            "view-source:https://example.com",
            "about:blank",
            "edge://settings/",
            "chrome-untrusted://new-tab-page/",
        ]) {
            assert.equal(isRestrictedUrl(url), true, `expected restricted: ${url}`)
        }
    })

    it("flags the Chrome Web Store gallery and developer console", () => {
        // Chrome hardcodes a block on its own gallery, so no whitelist entry can
        // ever apply there and the popup must say so instead of offering a
        // refresh that cannot help.
        for (const url of [
            "https://chromewebstore.google.com",
            "https://chromewebstore.google.com/",
            "https://chromewebstore.google.com/detail/open-in-new-tab/dncofijfkmdpjpidepjjicpmojdecgoo",
            "https://chromewebstore.google.com/category/extensions",
            "https://chrome.google.com/webstore",
            "https://chrome.google.com/webstore/",
            "https://chrome.google.com/webstore/category/extensions",
            "https://chrome.google.com/webstore/detail/open-in-new-tab/dncoifjf",
            "https://chrome.google.com/webstore/devconsole",
            "https://chrome.google.com/webstore/devconsole/f7f8a757/edit",
            // Measured: Chrome blocks its gallery host on every path, not just
            // /webstore — the console and the marketing pages are blocked too.
            "https://chrome.google.com/",
            "https://chrome.google.com/chrome/",
            "https://chrome.google.com/robots.txt",
        ]) {
            assert.equal(isRestrictedUrl(url), true, `expected restricted: ${url}`)
        }
    })

    it("flags the Edge Add-ons gallery only under /addons", () => {
        for (const url of [
            "https://microsoftedge.microsoft.com/addons",
            "https://microsoftedge.microsoft.com/addons/",
            "https://microsoftedge.microsoft.com/addons/Microsoft-Edge-Extensions-Home",
            "https://microsoftedge.microsoft.com/addons/detail/open-in-new-tab/abc",
        ]) {
            assert.equal(isRestrictedUrl(url), true, `expected restricted: ${url}`)
        }
        // Same host, other paths: not a gallery, so the probe decides.
        for (const url of [
            "https://microsoftedge.microsoft.com/",
            "https://microsoftedge.microsoft.com/addonsomething",
            "https://microsoftedge.microsoft.com/favicon.ico",
        ]) {
            assert.equal(isRestrictedUrl(url), false, `expected allowed: ${url}`)
        }
    })

    it("does not treat other https hosts as restricted by themselves", () => {
        for (const url of [
            "https://github.com/shiroixw/OpenInNewTab",
            // google.com subdomains that are not a gallery stay probe-decided.
            "https://www.google.com/",
            "https://www.google.com/webstore",
            "https://accounts.google.com/",
            // Suffix and prefix lookalikes must not match.
            "https://chrome.google.com.example.com/webstore",
            "https://chromewebstore.google.com.example.com/",
            "https://evilchromewebstore.google.com/",
            "http://localhost:8080/",
            "https://example.com/",
        ]) {
            assert.equal(isRestrictedUrl(url), false, `expected allowed: ${url}`)
        }
    })

    it("accepts a URL object and treats empty or unparseable input as allowed", () => {
        assert.equal(
            isRestrictedUrl(new URL("chrome://extensions/")),
            true
        )
        assert.equal(
            isRestrictedUrl(new URL("https://chromewebstore.google.com/")),
            true
        )
        for (const value of [null, undefined, "", "not a url"]) {
            assert.equal(isRestrictedUrl(value), false)
        }
    })
})

describe("classifyContentScriptProbe", () => {
    it("reports alive when the content script answers the ping", () => {
        assert.equal(
            classifyContentScriptProbe({ response: { ok: true } }),
            "alive"
        )
    })

    it("reports missing when there is no receiving end", () => {
        assert.equal(
            classifyContentScriptProbe({
                error: new Error(
                    "Could not establish connection. Receiving end does not exist."
                ),
            }),
            "missing"
        )
        assert.equal(
            classifyContentScriptProbe({
                error: "Could not establish connection. Receiving end does not exist.",
            }),
            "missing"
        )
    })

    it("reports uncertain on timeout or unfamiliar errors (fail open)", () => {
        assert.equal(
            classifyContentScriptProbe({ timedOut: true }),
            "uncertain"
        )
        assert.equal(
            classifyContentScriptProbe({
                error: Object.assign(new Error("content-script probe timed out"), {
                    timedOut: true,
                }),
                timedOut: true,
            }),
            "uncertain"
        )
        assert.equal(
            classifyContentScriptProbe({
                error: new Error("Extension context invalidated."),
            }),
            "uncertain"
        )
        assert.equal(classifyContentScriptProbe({ response: {} }), "uncertain")
        assert.equal(classifyContentScriptProbe({}), "uncertain")
    })
})

describe("isPageRestrictedForQuickAdd", () => {
    it("blocks on restricted schemes without needing a probe", () => {
        assert.equal(
            isPageRestrictedForQuickAdd({
                url: "chrome://extensions/",
                probe: "uncertain",
            }),
            true
        )
    })

    it("does not block when the content script is missing on an ordinary https page", () => {
        // A missing receiver only means the content script is not injected in
        // *this* tab right now (typically opened before install/update, or under
        // "on click" site access). The whitelist entry applies on the next load,
        // so quick-add must stay available and the popup shows a refresh hint
        // instead of blocking.
        for (const url of [
            "https://git.woa.com/xiaowuruan/OpenInNewTab",
            "https://example.com/",
            "https://www.google.com/",
            "https://accounts.google.com/",
        ]) {
            assert.equal(
                isPageRestrictedForQuickAdd({ url, probe: "missing" }),
                false,
                `expected quick-add to stay available: ${url}`
            )
        }
    })

    it("blocks store galleries even when the probe is missing", () => {
        // The reported misjudgment: a store page has no content script, but that
        // is permanent, not a stale tab. Refresh cannot help and an entry can
        // never apply, so the popup must show the restricted hint and keep
        // quick-add disabled.
        for (const url of [
            "https://chromewebstore.google.com/",
            "https://chromewebstore.google.com/detail/open-in-new-tab/dncoifjf",
            "https://chrome.google.com/webstore/devconsole",
            "https://chrome.google.com/webstore/devconsole/f7f8a757/edit",
            "https://chrome.google.com/",
            "https://microsoftedge.microsoft.com/addons/Microsoft-Edge-Extensions-Home",
        ]) {
            assert.equal(
                isPageRestrictedForQuickAdd({ url, probe: "missing" }),
                true,
                `expected quick-add to be disabled: ${url}`
            )
        }
    })

    it("leaves ordinary sites alone when the content script is alive", () => {        assert.equal(
            isPageRestrictedForQuickAdd({
                url: "https://example.com/",
                probe: "alive",
            }),
            false
        )
    })

    it("fails open on probe uncertainty so a still-loading page is not locked out", () => {
        assert.equal(
            isPageRestrictedForQuickAdd({
                url: "https://example.com/",
                probe: "uncertain",
            }),
            false
        )
    })

    it("blocks when the URL is hidden but the content script is missing", () => {
        // chrome:// tabs often omit tab.url without the "tabs" permission; the
        // probe is still authoritative.
        assert.equal(
            isPageRestrictedForQuickAdd({
                url: null,
                probe: "missing",
            }),
            true
        )
    })
})

describe("CONTENT_SCRIPT_PING", () => {
    it("exports a stable ping type for popup and content script", () => {
        assert.equal(CONTENT_SCRIPT_PING, "OINT_PING")
    })
})

describe("shouldSkipHref", () => {
    it("skips empty, javascript, mailto, tel, and in-page hashes", () => {
        assert.equal(shouldSkipHref(null), true)
        assert.equal(shouldSkipHref(""), true)
        assert.equal(shouldSkipHref("javascript:void(0)"), true)
        assert.equal(shouldSkipHref("mailto:a@b.c"), true)
        assert.equal(shouldSkipHref("tel:+15551212"), true)
        assert.equal(shouldSkipHref("#section"), true)
        assert.equal(shouldSkipHref("https://example.com/a"), false)
        assert.equal(shouldSkipHref("/relative"), false)
    })
})

describe("resolveHref", () => {
    const base = "https://site.example/a/b"

    it("resolves relative, absolute and SVG-style raw attributes to one string", () => {
        // The SVG <a> case: callers pass getAttribute("href"), never `.href`.
        assert.equal(resolveHref("/x", base), "https://site.example/x")
        assert.equal(resolveHref("x", base), "https://site.example/a/x")
        assert.equal(
            resolveHref("./x#frag", base),
            "https://site.example/a/x#frag"
        )
        assert.equal(
            resolveHref("https://other.example/y", base),
            "https://other.example/y"
        )
        assert.equal(
            resolveHref("  https://other.example/y  ", base),
            "https://other.example/y"
        )
    })

    it("returns null for anything a new tab must not be opened at", () => {
        for (const href of [
            null,
            "",
            "   ",
            "#frag",
            "javascript:void(0)",
            "JavaScript:void(0)",
            "MAILTO:a@b.c",
            "tel:+15551212",
            "data:text/html,<p>x",
            "ftp://example.com/x",
            "http://",
        ]) {
            assert.equal(resolveHref(href, base), null, `expected null for ${href}`)
        }
    })
})

function click(overrides = {}) {
    return {
        ctrlKey: false,
        metaKey: false,
        shiftKey: false,
        button: 0,
        ...overrides,
    }
}

function anchor(attrs = {}) {
    const href = "href" in attrs ? attrs.href : "https://example.com"
    return {
        hasAttribute: (name) => name === "download" && attrs.download === true,
        getAttribute: (name) => (name === "href" ? href : null),
    }
}

describe("shouldSkipClick", () => {
    it("skips download links and modified / middle clicks", () => {
        assert.equal(shouldSkipClick(click(), anchor({ download: true })), true)
        assert.equal(shouldSkipClick(click({ ctrlKey: true }), anchor()), true)
        assert.equal(shouldSkipClick(click({ metaKey: true }), anchor()), true)
        assert.equal(shouldSkipClick(click({ shiftKey: true }), anchor()), true)
        assert.equal(shouldSkipClick(click({ button: 1 }), anchor()), true)
        assert.equal(shouldSkipClick(click(), anchor()), false)
    })
})

describe("normalizeDomain", () => {
    it("reduces URLs, ports, trailing dots and case to a bare hostname", () => {
        assert.equal(normalizeDomain("https://GitHub.com/settings"), "github.com")
        assert.equal(normalizeDomain("http://github.com:8080/x"), "github.com")
        assert.equal(normalizeDomain("  GitHub.com.  "), "github.com")
        assert.equal(normalizeDomain("gist.github.com"), "gist.github.com")
    })

    it("keeps single-label hosts and IPs, punycodes IDNs", () => {
        assert.equal(normalizeDomain("localhost"), "localhost")
        assert.equal(normalizeDomain("192.168.1.10"), "192.168.1.10")
        assert.equal(normalizeDomain("例子.测试"), "xn--fsqu00a.xn--0zwm56d")
    })

    it("rejects values that can never match a hostname", () => {
        for (const raw of [
            "",
            "   ",
            null,
            42,
            "https://",
            "*.github.com",
            "exa mple.com",
            "-bad.com",
            "foo_bar.com",
            "a".repeat(64) + ".com",
        ]) {
            assert.equal(normalizeDomain(raw), null, `expected null for ${raw}`)
        }
    })
})

describe("sanitizeWhitelist", () => {
    it("canonicalizes, de-duplicates and reports whether it changed", () => {
        const { domains, changed } = sanitizeWhitelist([
            "HTTPS://GitHub.com/a",
            "github.com",
            "",
            42,
            "example.com",
        ])
        assert.deepEqual(domains, ["github.com", "example.com"])
        assert.equal(changed, true)
    })

    it("leaves an already-canonical list untouched", () => {
        const { domains, changed } = sanitizeWhitelist(["github.com", "a.io"])
        assert.deepEqual(domains, ["github.com", "a.io"])
        assert.equal(changed, false)
    })

    it("treats a non-array value as an empty list", () => {
        assert.deepEqual(sanitizeWhitelist(undefined), {
            domains: [],
            changed: true,
        })
    })
})

describe("mergeWhitelist", () => {
    it("adds only new, valid, non-covered entries", () => {
        const { domains, added, duplicate, invalid } = mergeWhitelist(
            ["github.com"],
            ["https://GitHub.com/x", "gist.github.com", "example.com", "bad host"]
        )
        assert.deepEqual(domains, ["github.com", "example.com"])
        assert.equal(added, 1)
        assert.equal(duplicate, 2)
        assert.equal(invalid, 1)
    })

    it("does not mutate the input list", () => {
        const existing = ["github.com"]
        mergeWhitelist(existing, ["example.com"])
        assert.deepEqual(existing, ["github.com"])
    })
})

describe("findCoveringDomain", () => {
    it("returns the most specific entry covering the host", () => {
        const list = ["github.com", "gist.github.com"]
        assert.equal(findCoveringDomain("gist.github.com", list), "gist.github.com")
        assert.equal(findCoveringDomain("github.com", list), "github.com")
        assert.equal(findCoveringDomain("example.com", list), null)
    })
})

describe("removeHostFromWhitelist", () => {
    it("removes a parent entry that covers the host", () => {
        const { domains, removed } = removeHostFromWhitelist(
            ["github.com", "example.com"],
            "gist.github.com"
        )
        assert.deepEqual(removed, ["github.com"])
        assert.deepEqual(domains, ["example.com"])
    })

    it("reports nothing removed when the host is not whitelisted", () => {
        const { domains, removed } = removeHostFromWhitelist(
            ["example.com"],
            "github.com"
        )
        assert.deepEqual(removed, [])
        assert.deepEqual(domains, ["example.com"])
    })
})

describe("extractDomainsFromPayload", () => {
    it("returns the array when the payload is a bare array", () => {
        assert.deepEqual(
            extractDomainsFromPayload(["github.com", "example.com"]),
            ["github.com", "example.com"]
        )
        assert.deepEqual(extractDomainsFromPayload([]), [])
    })

    it("extracts from extension format { whitelist: [...] }", () => {
        const payload = {
            version: "1.8.0",
            exportDate: "2026-11-24T00:00:00.000Z",
            whitelist: ["github.com", "example.com"],
        }
        assert.deepEqual(
            extractDomainsFromPayload(payload),
            ["github.com", "example.com"]
        )
    })

    it("extracts from userscript format { domains: [...] }", () => {
        const payload = {
            version: 1,
            exportedAt: "2026-11-24T00:00:00.000Z",
            domains: ["github.com", "example.com"],
        }
        assert.deepEqual(
            extractDomainsFromPayload(payload),
            ["github.com", "example.com"]
        )
    })

    it("extracts from legacy storage-key format { userWhitelist: [...] }", () => {
        const payload = { userWhitelist: ["github.com", "example.com"] }
        assert.deepEqual(
            extractDomainsFromPayload(payload),
            ["github.com", "example.com"]
        )
    })

    it("prefers whitelist over domains over userWhitelist when multiple exist", () => {
        assert.deepEqual(
            extractDomainsFromPayload({
                whitelist: ["w.com"],
                domains: ["d.com"],
                userWhitelist: ["u.com"],
            }),
            ["w.com"]
        )
        assert.deepEqual(
            extractDomainsFromPayload({
                domains: ["d.com"],
                userWhitelist: ["u.com"],
            }),
            ["d.com"]
        )
    })

    it("returns [] for null, undefined, non-object, or missing keys", () => {
        assert.deepEqual(extractDomainsFromPayload(null), [])
        assert.deepEqual(extractDomainsFromPayload(undefined), [])
        assert.deepEqual(extractDomainsFromPayload("string"), [])
        assert.deepEqual(extractDomainsFromPayload(42), [])
        assert.deepEqual(extractDomainsFromPayload({}), [])
        assert.deepEqual(extractDomainsFromPayload({ other: ["x.com"] }), [])
    })

    it("returns [] when whitelist/domains/userWhitelist is not an array", () => {
        assert.deepEqual(extractDomainsFromPayload({ whitelist: "github.com" }), [])
        assert.deepEqual(extractDomainsFromPayload({ domains: { 0: "x.com" } }), [])
        assert.deepEqual(extractDomainsFromPayload({ userWhitelist: null }), [])
    })
})

describe("extractDisabledSitesFromPayload", () => {
    it("reads disabledSites or the storage-key form", () => {
        assert.deepEqual(
            extractDisabledSitesFromPayload({
                disabledSites: ["ads.example.com"],
            }),
            ["ads.example.com"]
        )
        assert.deepEqual(
            extractDisabledSitesFromPayload({
                userDisabledSites: ["tracker.test"],
            }),
            ["tracker.test"]
        )
    })

    it("returns [] for old whitelist-only files", () => {
        assert.deepEqual(
            extractDisabledSitesFromPayload({
                whitelist: ["github.com"],
            }),
            []
        )
        assert.deepEqual(extractDisabledSitesFromPayload(["github.com"]), [])
        assert.deepEqual(extractDisabledSitesFromPayload(null), [])
    })
})

describe("extractAllSitesEnabledFromPayload", () => {
    it("returns null when an old file has no mode", () => {
        assert.equal(
            extractAllSitesEnabledFromPayload({ whitelist: ["github.com"] }),
            null
        )
        assert.equal(extractAllSitesEnabledFromPayload(["github.com"]), null)
    })

    it("reads a boolean flag or a mode string", () => {
        assert.equal(
            extractAllSitesEnabledFromPayload({ allSitesEnabled: true }),
            true
        )
        assert.equal(
            extractAllSitesEnabledFromPayload({ allSitesEnabled: false }),
            false
        )
        assert.equal(extractAllSitesEnabledFromPayload({ mode: "all" }), true)
        assert.equal(
            extractAllSitesEnabledFromPayload({ mode: "whitelist" }),
            false
        )
    })
})

describe("extractDomainsFromPayload round-trip", () => {
    it("userscript export → extension import works", () => {
        const userscriptExport = {
            version: 1,
            exportedAt: new Date().toISOString(),
            domains: ["github.com", "example.com"],
        }
        const extracted = extractDomainsFromPayload(userscriptExport)
        const { domains, added } = mergeWhitelist([], extracted)
        assert.deepEqual(domains, ["github.com", "example.com"])
        assert.equal(added, 2)
    })

    it("extension export → extension import works", () => {
        const extensionExport = {
            version: "1.8.0",
            exportDate: new Date().toISOString(),
            whitelist: ["github.com", "example.com"],
        }
        const extracted = extractDomainsFromPayload(extensionExport)
        const { domains, added } = mergeWhitelist([], extracted)
        assert.deepEqual(domains, ["github.com", "example.com"])
        assert.equal(added, 2)
    })

    it("import merges and deduplicates correctly", () => {
        const userscriptExport = {
            version: 1,
            exportedAt: new Date().toISOString(),
            domains: ["https://GitHub.com/x", "example.com", "bad host"],
        }
        const existing = ["example.com"]
        const extracted = extractDomainsFromPayload(userscriptExport)
        const { domains, added, duplicate, invalid } = mergeWhitelist(
            existing,
            extracted
        )
        assert.deepEqual(domains, ["example.com", "github.com"])
        assert.equal(added, 1)
        assert.equal(duplicate, 1)
        assert.equal(invalid, 1)
    })
})
