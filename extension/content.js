/**
 * Content script: whitelist-gated click intercept and target=_blank patch.
 *
 * Chrome injects content scripts as classic scripts (the manifest has no
 * module support), so the pure policy in link-policy.js is pulled in with a
 * dynamic import() of its extension URL — see web_accessible_resources in
 * manifest.json. Click handling stays synchronous (cached prefs + sendMessage)
 * so the service worker can open the tab without a lost user-activation race.
 */

;(async () => {
    "use strict"

    // Must match link-policy.js `CONTENT_SCRIPT_PING`. Registered before the
    // first `await` so the popup can detect us even while the policy module is
    // still loading — a missing receiver is how we know a page cannot be
    // whitelisted, so the listener has to exist as soon as the script runs.
    const MSG_PING = "OINT_PING"
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
        if (message?.type === MSG_PING) {
            sendResponse({ ok: true })
        }
    })

    /**
     * Set once the policy module has loaded. The click listener below is bound
     * before that and has to tolerate the gap.
     * @type {((event: MouseEvent) => void)|null}
     */
    let dispatchClick = null

    // Bound synchronously, before the page has parsed its first script, to claim
    // the earliest capture slot on the outermost node: capture runs
    // outermost-first, and a page that stops propagation in its own window
    // handler cannot be beaten from document. The policy import below is async,
    // so the listener has to be a thin forwarder — binding it after the import
    // resolves would put it behind every handler the page registered meanwhile.
    window.addEventListener(
        "click",
        (event) => {
            if (dispatchClick) {
                dispatchClick(event)
            }
        },
        true
    )

    const { isHostAllowed, resolveHref, shouldSkipClick } = await import(
        chrome.runtime.getURL("link-policy.js")
    )
    const {
        STORAGE_KEY_MARK_VISITED,
        STORAGE_KEY_OPENED_LINKS,
        STORAGE_KEY_VISITED_BOLD,
        STORAGE_KEY_VISITED_COLOR,
        STORAGE_KEY_VISITED_ITALIC,
        STORAGE_KEY_VISITED_UNDERLINE,
        isMarkVisitedEnabled,
        normalizeVisitedColor,
        readVisitedStyle,
        rememberOpenedUrl,
        sanitizeOpenedLinks,
    } = await import(chrome.runtime.getURL("visited-links.js"))

    const MSG_OPEN_TAB = "OPEN_TAB"
    const PATCHED_ATTR = "data-oint-patched"
    const OPENED_ATTR = "data-oint-opened"
    const OPENED_STYLE_PROPS = [
        "color",
        "font-weight",
        "font-style",
        "text-decoration-line",
    ]

    const state = {
        whitelist: [],
        openInBackground: false,
        intercepting: false,
        observer: null,
        pending: [],
        scheduled: false,
        markVisited: false,
        visitedColor: normalizeVisitedColor(undefined),
        visitedStyle: readVisitedStyle({}),
        openedLinks: new Set(),
    }

    /** @type {WeakMap<Element, Record<string, string>>} */
    const originalInlineStyles = new WeakMap()

    /**
     * Whether this content script still has a live extension runtime. Reading
     * `chrome.runtime` throws ("Extension context invalidated") once the
     * extension has been reloaded or updated behind an open tab, so the probe
     * itself has to be guarded.
     * @returns {boolean}
     */
    function hasLiveRuntime() {
        try {
            return Boolean(chrome.runtime?.id)
        } catch {
            // Extension context invalidated — no usable runtime.
            return false
        }
    }

    /**
     * Last resort when the extension can no longer open the tab itself (stale
     * runtime, or a service worker that cannot be reached): open it here so the
     * user's click is never silently swallowed.
     * @param {string} href
     */
    function openLinkFallback(href) {
        const opened = window.open(href, "_blank")
        if (opened) {
            opened.opener = null
        } else {
            location.href = href
        }
    }

    /**
     * Absolute URL a link points at, or `null` when the click is not ours to
     * intercept. Every link read goes through here rather than `.href`: an SVG
     * `<a>` exposes an `SVGAnimatedString` there, which used to open
     * `…/[object SVGAnimatedString]/`.
     * @param {Element} link
     * @returns {string|null}
     */
    function linkUrl(link) {
        return resolveHref(link.getAttribute("href"), document.baseURI)
    }

    /**
     * Resolve the anchor a click landed on.
     *
     * `event.target` is retargeted to the outermost shadow host when the click
     * starts inside a shadow tree, so `closest()` on it finds nothing and the
     * click was never intercepted — web-component navigation (the Salesforce
     * global nav, for example) slipped through. The composed path still lists
     * the real anchor, innermost first.
     * @param {MouseEvent} event
     * @returns {HTMLAnchorElement|null}
     */
    function findClickedLink(event) {
        if (typeof event.composedPath === "function") {
            for (const node of event.composedPath()) {
                if (
                    node.nodeType === Node.ELEMENT_NODE &&
                    node.matches?.("a[href]")
                ) {
                    return node
                }
            }
            return null
        }
        const target = event.target
        if (!target || typeof target.closest !== "function") {
            return null
        }
        return target.closest("a[href]")
    }

    function handleLinkClick(event) {
        if (!state.intercepting) {
            return
        }
        const link = findClickedLink(event)
        if (!link || shouldSkipClick(event, link)) {
            return
        }
        const url = linkUrl(link)
        if (!url) {
            return
        }
        // A stale content script — the extension was reloaded or updated while
        // this tab stayed open — has no usable runtime. Bail out before
        // preventDefault() so the click falls through to the browser instead of
        // being swallowed.
        if (!hasLiveRuntime()) {
            return
        }

        event.preventDefault()
        event.stopPropagation()
        event.stopImmediatePropagation()

        rememberOpenedLink(url)

        chrome.runtime
            .sendMessage({
                type: MSG_OPEN_TAB,
                url,
                active: !state.openInBackground,
            })
            .catch((error) => {
                console.error("Error opening tab:", error)
                // The default was already prevented above, so falling through is
                // no longer an option — open the link ourselves instead.
                openLinkFallback(url)
            })
    }

    dispatchClick = handleLinkClick

    function patchLinkTarget(link) {
        if (
            link.target ||
            link.hasAttribute("download") ||
            link.hasAttribute(PATCHED_ATTR) ||
            !linkUrl(link)
        ) {
            return
        }
        link.target = "_blank"
        link.rel = "noopener noreferrer"
        link.setAttribute(PATCHED_ATTR, "1")
    }

    function processLink(link) {
        if (!state.openInBackground) {
            patchLinkTarget(link)
        }
        syncOpenedMark(link)
    }

    /**
     * Walk anchors in `root` and any open shadow trees under it. Closed roots
     * stay unreachable, matching click interception.
     * @param {ParentNode|Element|ShadowRoot|null|undefined} root
     * @param {(link: Element) => void} visit
     */
    function forEachAnchor(root, visit) {
        if (!root || typeof root.querySelectorAll !== "function") {
            return
        }
        if (
            root.nodeType === Node.ELEMENT_NODE &&
            /** @type {Element} */ (root).matches?.("a[href]")
        ) {
            visit(/** @type {Element} */ (root))
        }
        root.querySelectorAll("a[href]").forEach(visit)
        root.querySelectorAll("*").forEach((element) => {
            if (element.shadowRoot) {
                forEachAnchor(element.shadowRoot, visit)
            }
        })
    }

    function patchLinksUnder(root) {
        if (!root || root.nodeType !== Node.ELEMENT_NODE) {
            return
        }
        if (root.matches?.("a[href]")) {
            processLink(root)
        }
        root.querySelectorAll?.("a[href]").forEach(processLink)
        if (state.markVisited && state.intercepting) {
            forEachAnchor(root, syncOpenedMark)
        }
    }

    /**
     * Snapshot the inline values we are about to override so turning the
     * feature off can put the site's own declarations back.
     * @param {Element} link
     */
    function rememberInlineStyles(link) {
        if (originalInlineStyles.has(link)) {
            return
        }
        /** @type {Record<string, string>} */
        const snapshot = {}
        for (const prop of OPENED_STYLE_PROPS) {
            snapshot[prop] = link.style.getPropertyValue(prop)
            snapshot[`${prop}:priority`] = link.style.getPropertyPriority(prop)
        }
        originalInlineStyles.set(link, snapshot)
    }

    /**
     * @param {Element} link
     */
    function restoreInlineStyles(link) {
        const snapshot = originalInlineStyles.get(link)
        if (!snapshot) {
            for (const prop of OPENED_STYLE_PROPS) {
                link.style.removeProperty(prop)
            }
            return
        }
        for (const prop of OPENED_STYLE_PROPS) {
            const value = snapshot[prop]
            if (value) {
                link.style.setProperty(
                    prop,
                    value,
                    snapshot[`${prop}:priority`] || ""
                )
            } else {
                link.style.removeProperty(prop)
            }
        }
        originalInlineStyles.delete(link)
    }

    /**
     * Paint one recorded link. Colour always applies; underline, italic and
     * bold stay off unless the user turned that compact toggle on, because
     * those three change text width.
     * @param {Element} link
     */
    function applyOpenedStyles(link) {
        rememberInlineStyles(link)
        link.setAttribute(OPENED_ATTR, "1")
        link.style.setProperty("color", state.visitedColor, "important")
        if (state.visitedStyle.bold) {
            link.style.setProperty("font-weight", "700", "important")
        } else {
            restoreOneStyle(link, "font-weight")
        }
        if (state.visitedStyle.italic) {
            link.style.setProperty("font-style", "italic", "important")
        } else {
            restoreOneStyle(link, "font-style")
        }
        if (state.visitedStyle.underline) {
            link.style.setProperty("text-decoration-line", "underline", "important")
        } else {
            restoreOneStyle(link, "text-decoration-line")
        }
    }

    /**
     * @param {Element} link
     * @param {string} prop
     */
    function restoreOneStyle(link, prop) {
        const snapshot = originalInlineStyles.get(link)
        const value = snapshot?.[prop]
        if (value) {
            link.style.setProperty(
                prop,
                value,
                snapshot?.[`${prop}:priority`] || ""
            )
        } else {
            link.style.removeProperty(prop)
        }
    }

    /**
     * @param {Element} link
     */
    function unmarkOpenedLink(link) {
        if (!link.hasAttribute(OPENED_ATTR)) {
            return
        }
        restoreInlineStyles(link)
        link.removeAttribute(OPENED_ATTR)
    }

    /**
     * @param {Element} link
     */
    function syncOpenedMark(link) {
        if (!state.markVisited || !state.intercepting) {
            unmarkOpenedLink(link)
            return
        }
        const url = linkUrl(link)
        if (url && state.openedLinks.has(url)) {
            applyOpenedStyles(link)
        } else {
            unmarkOpenedLink(link)
        }
    }

    function syncOpenedMarks() {
        if (!document.documentElement) {
            return
        }
        forEachAnchor(document, syncOpenedMark)
    }

    function clearOpenedMarks() {
        if (!document.documentElement) {
            return
        }
        forEachAnchor(document, unmarkOpenedLink)
    }

    /**
     * Record a URL this extension just opened, then mark every matching link
     * on this page. Other tabs pick the same URL up through storage.
     * @param {string} url
     */
    function rememberOpenedLink(url) {
        if (!state.markVisited || !url) {
            return
        }
        const next = rememberOpenedUrl([...state.openedLinks], url)
        state.openedLinks = new Set(next)
        syncOpenedMarks()
        if (!hasLiveRuntime()) {
            return
        }
        chrome.storage.local
            .set({ [STORAGE_KEY_OPENED_LINKS]: next })
            .catch((error) => {
                console.error("Error saving opened links:", error)
            })
    }

    function removePatchedTargets() {
        document.querySelectorAll(`a[${PATCHED_ATTR}]`).forEach((link) => {
            link.removeAttribute("target")
            link.removeAttribute("rel")
            link.removeAttribute(PATCHED_ATTR)
        })
    }

    function flushPendingPatches() {
        state.scheduled = false
        const batch = state.pending
        state.pending = []
        for (const node of batch) {
            patchLinksUnder(node)
        }
    }

    function schedulePatchFlush() {
        if (state.scheduled) {
            return
        }
        state.scheduled = true
        if (typeof requestIdleCallback === "function") {
            requestIdleCallback(flushPendingPatches, { timeout: 200 })
        } else {
            setTimeout(flushPendingPatches, 0)
        }
    }

    function startObserver() {
        if (state.observer || !document.body) {
            return
        }
        state.observer = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                if (mutation.type === "childList") {
                    mutation.addedNodes.forEach((node) =>
                        state.pending.push(node)
                    )
                } else if (
                    mutation.type === "attributes" &&
                    mutation.target.nodeType === Node.ELEMENT_NODE &&
                    mutation.target.matches?.("a[href]")
                ) {
                    state.pending.push(mutation.target)
                }
            }
            schedulePatchFlush()
        })
        state.observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["href"],
        })
    }

    function stopObserver() {
        if (state.observer) {
            state.observer.disconnect()
            state.observer = null
        }
        state.pending = []
        state.scheduled = false
    }

    function startPatching() {
        const onReady = () => {
            if (!state.intercepting || state.openInBackground) {
                return
            }
            patchLinksUnder(document.body)
            startObserver()
        }
        if (document.body) {
            onReady()
        } else {
            document.addEventListener("DOMContentLoaded", onReady, {
                once: true,
            })
        }
    }

    function startMarkObserver() {
        const onReady = () => {
            if (!state.intercepting || !state.markVisited) {
                return
            }
            syncOpenedMarks()
            startObserver()
        }
        if (document.body) {
            onReady()
        } else {
            document.addEventListener("DOMContentLoaded", onReady, {
                once: true,
            })
        }
    }

    function teardownPatching() {
        stopObserver()
        removePatchedTargets()
    }

    function syncPatching() {
        if (!state.intercepting) {
            teardownPatching()
            stopObserver()
            clearOpenedMarks()
            return
        }
        if (state.openInBackground) {
            removePatchedTargets()
        } else {
            startPatching()
        }
        if (state.markVisited) {
            startMarkObserver()
        } else {
            clearOpenedMarks()
            if (state.openInBackground) {
                stopObserver()
            }
        }
    }

    function applyToPage() {
        // The click listener is bound once, on `window`, before the policy
        // module loads (see the top of this file); `intercepting` gates it.
        state.intercepting = isHostAllowed(location.hostname, state.whitelist)
        syncPatching()
    }

    function applyVisitedPrefs(result) {
        state.markVisited = isMarkVisitedEnabled(result[STORAGE_KEY_MARK_VISITED])
        state.visitedColor = normalizeVisitedColor(
            result[STORAGE_KEY_VISITED_COLOR]
        )
        state.visitedStyle = readVisitedStyle(result)
    }

    function applyStorage(result) {
        state.whitelist = Array.isArray(result.userWhitelist)
            ? result.userWhitelist
            : []
        state.openInBackground = !!result.openInBackground
        applyVisitedPrefs(result)
        state.openedLinks = new Set(
            sanitizeOpenedLinks(result[STORAGE_KEY_OPENED_LINKS])
        )
        applyToPage()
    }

    Promise.all([
        chrome.storage.sync.get([
            "userWhitelist",
            "openInBackground",
            STORAGE_KEY_MARK_VISITED,
            STORAGE_KEY_VISITED_COLOR,
            STORAGE_KEY_VISITED_UNDERLINE,
            STORAGE_KEY_VISITED_ITALIC,
            STORAGE_KEY_VISITED_BOLD,
        ]),
        chrome.storage.local.get([STORAGE_KEY_OPENED_LINKS]),
    ])
        .then(([syncResult, localResult]) =>
            applyStorage({ ...syncResult, ...localResult })
        )
        .catch((error) => {
            console.error("Error loading intercept state:", error)
        })

    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === "local" && changes[STORAGE_KEY_OPENED_LINKS]) {
            state.openedLinks = new Set(
                sanitizeOpenedLinks(changes[STORAGE_KEY_OPENED_LINKS].newValue)
            )
            syncOpenedMarks()
            return
        }
        if (area !== "sync") {
            return
        }
        if (changes.userWhitelist) {
            const next = changes.userWhitelist.newValue
            state.whitelist = Array.isArray(next) ? next : []
        }
        if (changes.openInBackground) {
            state.openInBackground = !!changes.openInBackground.newValue
        }
        if (
            changes[STORAGE_KEY_MARK_VISITED] ||
            changes[STORAGE_KEY_VISITED_COLOR] ||
            changes[STORAGE_KEY_VISITED_UNDERLINE] ||
            changes[STORAGE_KEY_VISITED_ITALIC] ||
            changes[STORAGE_KEY_VISITED_BOLD]
        ) {
            applyVisitedPrefs({
                [STORAGE_KEY_MARK_VISITED]: changes[STORAGE_KEY_MARK_VISITED]
                    ? changes[STORAGE_KEY_MARK_VISITED].newValue
                    : state.markVisited,
                [STORAGE_KEY_VISITED_COLOR]: changes[STORAGE_KEY_VISITED_COLOR]
                    ? changes[STORAGE_KEY_VISITED_COLOR].newValue
                    : state.visitedColor,
                [STORAGE_KEY_VISITED_UNDERLINE]: changes[
                    STORAGE_KEY_VISITED_UNDERLINE
                ]
                    ? changes[STORAGE_KEY_VISITED_UNDERLINE].newValue
                    : state.visitedStyle.underline,
                [STORAGE_KEY_VISITED_ITALIC]: changes[STORAGE_KEY_VISITED_ITALIC]
                    ? changes[STORAGE_KEY_VISITED_ITALIC].newValue
                    : state.visitedStyle.italic,
                [STORAGE_KEY_VISITED_BOLD]: changes[STORAGE_KEY_VISITED_BOLD]
                    ? changes[STORAGE_KEY_VISITED_BOLD].newValue
                    : state.visitedStyle.bold,
            })
        }
        if (
            changes.userWhitelist ||
            changes.openInBackground ||
            changes[STORAGE_KEY_MARK_VISITED] ||
            changes[STORAGE_KEY_VISITED_COLOR] ||
            changes[STORAGE_KEY_VISITED_UNDERLINE] ||
            changes[STORAGE_KEY_VISITED_ITALIC] ||
            changes[STORAGE_KEY_VISITED_BOLD]
        ) {
            applyToPage()
        }
    })
})().catch((error) => {
    console.error("Error starting content script:", error)
})
