// @ts-check
/**
 * Pure host / click policy shared by content.js (module) and Node tests.
 * No DOM writes, no chrome APIs.
 */

/** Longest legal DNS name, in characters. */
const MAX_DOMAIN_LENGTH = 253

/** One DNS label: alphanumeric, inner hyphens, 1–63 chars. */
const DOMAIN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/

const SCHEME_RE = /^[a-z][a-z0-9+.-]*:\/\//i

/**
 * Canonicalize one whitelist entry into a bare lowercase hostname.
 *
 * Accepts what users actually paste — `https://GitHub.com/settings`, a host
 * with a port, a trailing dot — and returns `null` for anything that cannot be
 * a hostname, so callers can reject the entry instead of storing a value that
 * will never match. IDNs are punycoded by `URL`, matching `location.hostname`.
 * @param {unknown} raw
 * @returns {string|null}
 */
export function normalizeDomain(raw) {
    if (typeof raw !== "string") {
        return null
    }
    const trimmed = raw.trim()
    // Whitespace and wildcards have no meaning for our matcher.
    if (!trimmed || /\s/.test(trimmed) || trimmed.includes("*")) {
        return null
    }

    let hostname
    try {
        const url = new URL(
            SCHEME_RE.test(trimmed) ? trimmed : "http://" + trimmed
        )
        hostname = url.hostname
    } catch {
        return null
    }

    hostname = hostname.toLowerCase().replace(/\.$/, "")
    if (!hostname || hostname.length > MAX_DOMAIN_LENGTH) {
        return null
    }
    if (!hostname.split(".").every((label) => DOMAIN_LABEL_RE.test(label))) {
        return null
    }
    return hostname
}

/**
 * Whether one stored entry covers `hostname` (exact host or parent domain).
 * @param {string} host
 * @param {string} entry
 * @returns {boolean}
 */
function entryCovers(host, entry) {
    return host === entry || host.endsWith("." + entry)
}

/**
 * @param {string} hostname
 * @param {unknown} whitelist
 * @returns {boolean}
 */
export function isHostAllowed(hostname, whitelist) {
    if (!hostname || !Array.isArray(whitelist)) {
        return false
    }
    const host = String(hostname).toLowerCase()
    return whitelist.some((entry) => {
        if (typeof entry !== "string" || !entry) {
            return false
        }
        return entryCovers(host, entry.toLowerCase())
    })
}

/**
 * All-sites mode is opt-in. A missing key, or any value other than `true`,
 * keeps the historical whitelist behavior so upgraded installs do not change.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isAllSitesEnabled(value) {
    return value === true
}

/**
 * Whether links on `hostname` should open in a new tab.
 *
 * Chosen-sites mode (the default, including a missing mode key) is the
 * existing whitelist, with parent-domain coverage. All-sites mode enables
 * every host except those covered by the disabled-sites list, using the same
 * parent-domain matching.
 * @param {string} hostname
 * @param {{ allSitesEnabled?: unknown, whitelist?: unknown, disabledSites?: unknown }} [prefs]
 * @returns {boolean}
 */
export function isSiteEnabled(hostname, prefs = {}) {
    if (!hostname) {
        return false
    }
    if (isAllSitesEnabled(prefs.allSitesEnabled)) {
        return !isHostAllowed(hostname, prefs.disabledSites)
    }
    return isHostAllowed(hostname, prefs.whitelist)
}

/**
 * Schemes of documents the browser never lets an extension script: internal
 * pages, other extensions' pages, and the viewer wrappers it serves for them.
 * Kept as a synchronous fast path.
 */
const RESTRICTED_SCHEMES = new Set([
    "about:",
    "chrome:",
    "chrome-untrusted:",
    "chrome-extension:",
    "devtools:",
    "edge:",
    "view-source:",
])

/**
 * Extension-store galleries that are ordinary https pages yet still refuse
 * injection.
 *
 * Chrome and Edge hardcode a block on their own gallery: no extension may run
 * there, so a whitelist entry can never take effect and "refresh to activate"
 * would be a lie. These origins are the only hosts where an https URL is
 * treated as restricted — deliberately an explicit, measured list rather than
 * a general denylist, which rots as stores move. `pathPrefix` is omitted when
 * the whole host was measured to block (Chrome's gallery host also serves the
 * developer console and marketing pages, all blocked alike).
 * @type {Array<{ host: string, pathPrefix?: string }>}
 */
const RESTRICTED_STORE_ORIGINS = [
    { host: "chromewebstore.google.com" },
    { host: "chrome.google.com" },
    // Edge blocks /addons/*. Chrome injects on that same path, but a store
    // gallery is not a page worth whitelisting, so one deterministic answer
    // beats a hint that is wrong in one of the two browsers.
    { host: "microsoftedge.microsoft.com", pathPrefix: "/addons" },
]

/**
 * @param {URL} url
 * @returns {boolean}
 */
function isRestrictedStoreOrigin(url) {
    const host = url.hostname.toLowerCase()
    const path = url.pathname
    return RESTRICTED_STORE_ORIGINS.some(({ host: entryHost, pathPrefix }) => {
        if (host !== entryHost) {
            return false
        }
        return (
            !pathPrefix ||
            path === pathPrefix ||
            path.startsWith(pathPrefix + "/")
        )
    })
}

/**
 * Message type the popup sends to ask whether the content script is alive on
 * the active tab. Kept in this shared module so the probe classifier and the
 * popup agree on the string; the content script registers the same literal
 * before its first `await` (classic scripts cannot sync-import this module).
 */
export const CONTENT_SCRIPT_PING = "OINT_PING"

/**
 * Whether the URL alone proves content scripts cannot run.
 *
 * Two fast paths, both synchronous: a protected scheme, and an extension-store
 * gallery. Everything else is decided at runtime by probing the content
 * script, so an ordinary https page — including a tab that was simply open
 * before install — is never declared unusable from its URL. Unparseable input
 * counts as unprotected: a false "restricted" verdict would disable the
 * extension on a real site, which is the worse mistake.
 * @param {string|URL|null|undefined} url
 * @returns {boolean}
 */
export function isRestrictedUrl(url) {
    if (!url) {
        return false
    }
    /** @type {URL} */
    let parsed
    try {
        parsed = url instanceof URL ? url : new URL(String(url))
    } catch {
        return false
    }
    return (
        RESTRICTED_SCHEMES.has(parsed.protocol) ||
        isRestrictedStoreOrigin(parsed)
    )
}

/**
 * Classify a `chrome.tabs.sendMessage` ping to the content script.
 *
 * - `alive` — the content script answered; whitelisting can take effect.
 * - `missing` — no receiving end; the browser did not inject us, so a
 *   whitelist entry would never apply.
 * - `uncertain` — timeout or an unfamiliar error; callers must fail open so a
 *   still-loading ordinary page is not locked out of quick-add.
 *
 * @param {{ response?: unknown, error?: unknown, timedOut?: boolean }} [outcome]
 * @returns {"alive"|"missing"|"uncertain"}
 */
export function classifyContentScriptProbe(outcome = {}) {
    const { response, error, timedOut } = outcome
    if (timedOut) {
        return "uncertain"
    }
    if (
        response &&
        typeof response === "object" &&
        /** @type {{ ok?: unknown }} */ (response).ok === true
    ) {
        return "alive"
    }
    if (error != null) {
        const message =
            typeof error === "string"
                ? error
                : error instanceof Error
                  ? error.message
                  : typeof error === "object" &&
                      error &&
                      "message" in error &&
                      typeof /** @type {{ message?: unknown }} */ (error)
                          .message === "string"
                    ? /** @type {{ message: string }} */ (error).message
                    : String(error)
        if (
            /Receiving end does not exist/i.test(message) ||
            /Could not establish connection/i.test(message)
        ) {
            return "missing"
        }
        return "uncertain"
    }
    return "uncertain"
}

/**
 * Whether quick-add must be disabled for the active tab.
 *
 * Only a URL that proves protection disables quick-add: a protected scheme or
 * an extension-store gallery. A "missing" probe on an ordinary page does not:
 * it just means the content script is not injected in *this* tab right now —
 * typically a tab that was open before the extension was installed or updated,
 * or one where the user set the extension's site access to "on click". The
 * whitelist entry applies on the next page load, so quick-add stays available
 * and the popup offers a refresh hint instead of declaring the page unusable.
 *
 * The one exception is a hidden URL with a missing probe: the URL cannot be
 * checked and such tabs (usually chrome://) can never run the content script.
 * Uncertainty otherwise fails open.
 *
 * @param {{ url?: string|URL|null, probe?: "alive"|"missing"|"uncertain" }} [input]
 * @returns {boolean}
 */
export function isPageRestrictedForQuickAdd(input = {}) {
    const { url, probe = "uncertain" } = input
    if (isRestrictedUrl(url)) {
        return true
    }
    return !url && probe === "missing"
}

/**
 * Most specific entry covering `hostname` — the one to name in a "already
 * covered by …" hint. `null` when the host is not whitelisted.
 * @param {string} hostname
 * @param {unknown} whitelist
 * @returns {string|null}
 */
export function findCoveringDomain(hostname, whitelist) {
    if (!hostname || !Array.isArray(whitelist)) {
        return null
    }
    const host = String(hostname).toLowerCase()
    /** @type {string|null} */
    let best = null
    for (const entry of whitelist) {
        if (typeof entry !== "string" || !entry) {
            continue
        }
        if (!entryCovers(host, entry.toLowerCase())) {
            continue
        }
        if (!best || entry.length > best.length) {
            best = entry
        }
    }
    return best
}

/**
 * Normalize and de-duplicate a stored list, preserving order.
 *
 * `changed` tells the caller whether the canonical form differs from what is
 * stored, so legacy entries (scheme, mixed case, duplicates, junk) can be
 * repaired once instead of silently never matching.
 * @param {unknown} value
 * @returns {{ domains: string[], changed: boolean }}
 */
export function sanitizeWhitelist(value) {
    const list = Array.isArray(value) ? value : []
    /** @type {string[]} */
    const domains = []
    const seen = new Set()
    let changed = !Array.isArray(value)

    for (const entry of list) {
        const domain = normalizeDomain(entry)
        if (!domain || seen.has(domain)) {
            changed = true
            continue
        }
        seen.add(domain)
        if (domain !== entry) {
            changed = true
        }
        domains.push(domain)
    }
    return { domains, changed }
}

/**
 * Add normalized entries to a list without creating duplicates or redundant
 * subdomains of an existing entry.
 * @param {string[]} domains Already-sanitized list.
 * @param {unknown} incoming Raw entries (e.g. an imported JSON array).
 * @returns {{ domains: string[], added: number, duplicate: number, invalid: number }}
 */
export function mergeWhitelist(domains, incoming) {
    const merged = [...domains]
    const seen = new Set(merged)
    let added = 0
    let duplicate = 0
    let invalid = 0

    for (const raw of Array.isArray(incoming) ? incoming : []) {
        const domain = normalizeDomain(raw)
        if (!domain) {
            invalid += 1
            continue
        }
        if (seen.has(domain) || findCoveringDomain(domain, merged)) {
            duplicate += 1
            continue
        }
        seen.add(domain)
        merged.push(domain)
        added += 1
    }

    return { domains: merged, added, duplicate, invalid }
}

/**
 * Extract the domain array from an imported payload, accepting all formats
 * this project exports or has exported:
 *   - Bare array: `[...]`
 *   - Extension format: `{ whitelist: [...] }`
 *   - Userscript format: `{ domains: [...] }`
 *   - Legacy storage-key format: `{ userWhitelist: [...] }`
 *
 * Returns `[]` when no recognizable shape is found.
 * @param {unknown} parsed
 * @returns {unknown[]}
 */
export function extractDomainsFromPayload(parsed) {
    if (Array.isArray(parsed)) {
        return parsed
    }
    if (parsed && typeof parsed === "object") {
        if (Array.isArray(/** @type {{ whitelist?: unknown }} */ (parsed).whitelist)) {
            return /** @type {{ whitelist: unknown[] }} */ (parsed).whitelist
        }
        if (Array.isArray(/** @type {{ domains?: unknown }} */ (parsed).domains)) {
            return /** @type {{ domains: unknown[] }} */ (parsed).domains
        }
        if (Array.isArray(/** @type {{ userWhitelist?: unknown }} */ (parsed).userWhitelist)) {
            return /** @type {{ userWhitelist: unknown[] }} */ (parsed).userWhitelist
        }
    }
    return []
}

/**
 * Extract the disabled-sites array from an imported payload.
 * Old whitelist-only files have no such key and yield `[]`.
 * @param {unknown} parsed
 * @returns {unknown[]}
 */
export function extractDisabledSitesFromPayload(parsed) {
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        if (
            Array.isArray(
                /** @type {{ disabledSites?: unknown }} */ (parsed).disabledSites
            )
        ) {
            return /** @type {{ disabledSites: unknown[] }} */ (parsed)
                .disabledSites
        }
        if (
            Array.isArray(
                /** @type {{ userDisabledSites?: unknown }} */ (parsed)
                    .userDisabledSites
            )
        ) {
            return /** @type {{ userDisabledSites: unknown[] }} */ (parsed)
                .userDisabledSites
        }
    }
    return []
}

/**
 * Read the all-sites flag from an imported payload.
 * `null` means the file did not specify a mode, so the current setting stays.
 * @param {unknown} parsed
 * @returns {boolean|null}
 */
export function extractAllSitesEnabledFromPayload(parsed) {
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return null
    }
    const payload =
        /** @type {{ allSitesEnabled?: unknown, mode?: unknown }} */ (parsed)
    if (payload.allSitesEnabled === true) {
        return true
    }
    if (payload.allSitesEnabled === false) {
        return false
    }
    if (payload.mode === "all") {
        return true
    }
    if (payload.mode === "whitelist") {
        return false
    }
    return null
}

/**
 * Drop every entry covering `hostname` — used by the popup's "remove current
 * domain" action, which must also undo a parent entry that covers this host.
 * @param {unknown} whitelist
 * @param {string} hostname
 * @returns {{ domains: string[], removed: string[] }}
 */
export function removeHostFromWhitelist(whitelist, hostname) {
    const list = Array.isArray(whitelist) ? whitelist : []
    const host = typeof hostname === "string" ? hostname.toLowerCase() : ""
    if (!host) {
        return { domains: [...list], removed: [] }
    }

    /** @type {string[]} */
    const domains = []
    /** @type {string[]} */
    const removed = []
    for (const entry of list) {
        const covered =
            typeof entry === "string" &&
            entry !== "" &&
            entryCovers(host, entry.toLowerCase())
        if (covered) {
            removed.push(entry)
        } else {
            domains.push(entry)
        }
    }
    return { domains, removed }
}

/** Schemes a new tab may be opened at on the extension's behalf. */
const INTERCEPTABLE_SCHEMES = new Set(["http:", "https:"])

/**
 * Absolute URL a link points at, or `null` when the click must be left to the
 * browser.
 *
 * `HTMLAnchorElement.href` already returns a string, but an SVG `<a>` exposes
 * an `SVGAnimatedString` instead — handing that to `chrome.tabs.create` opened
 * `…/[object SVGAnimatedString]/`. Resolving the raw attribute here keeps one
 * string-or-nothing contract for every element shape a site throws at us.
 * @param {string|null} href Raw `href` attribute (`getAttribute`), not `.href`.
 * @param {string} baseURI Document base URL, for relative hrefs.
 * @returns {string|null}
 */
export function resolveHref(href, baseURI) {
    if (typeof href !== "string" || !href.trim() || shouldSkipHref(href)) {
        return null
    }
    let url
    try {
        url = new URL(href, baseURI)
    } catch {
        return null
    }
    return INTERCEPTABLE_SCHEMES.has(url.protocol) ? url.href : null
}

/**
 * @param {string|null} href
 * @returns {boolean}
 */
export function shouldSkipHref(href) {
    if (!href) {
        return true
    }
    return (
        href.startsWith("javascript:") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("#")
    )
}

/**
 * @param {Pick<MouseEvent, "ctrlKey"|"metaKey"|"shiftKey"|"button">} event
 * @param {{ hasAttribute: (name: string) => boolean, getAttribute: (name: string) => string|null }} link
 * @returns {boolean}
 */
export function shouldSkipClick(event, link) {
    if (link.hasAttribute("download")) {
        return true
    }
    if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.button === 1
    ) {
        return true
    }
    return shouldSkipHref(link.getAttribute("href"))
}
