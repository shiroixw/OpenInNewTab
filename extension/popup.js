/**
 * Popup Script - Open In New Tab Extension
 * Handles whitelist management in the extension popup
 */

;(function () {
    "use strict"

    /** Shared i18n runtime (loaded via i18n-bundle.js before popup.js). */
    const i18n = window.I18n
    let currentLanguage = i18n.DEFAULT_LOCALE

    /**
     * Whitelist policy — the exact module the content script matches with, so
     * adding/removing entries here can never disagree with what the page does.
     * Classic scripts cannot import statically; one shared promise keeps it to
     * a single fetch per popup.
     */
    const policyReady = import(chrome.runtime.getURL("link-policy.js"))
    /** @type {typeof import("./link-policy.js") | null} */
    let policy = null

    /**
     * @returns {Promise<typeof import("./link-policy.js")>}
     */
    async function getPolicy() {
        if (!policy) {
            policy = await policyReady
        }
        return policy
    }

    const featureHintsReady = import(chrome.runtime.getURL("feature-hints.js"))
    /** @type {typeof import("./feature-hints.js") | null} */
    let featureHintsApi = null
    /** @type {import("./feature-hints.js").FeatureHints} */
    let featureHintsState = {}
    let settingsHintVisitOpen = false
    /** @type {string[]} */
    let exposedFeatureHintIds = []

    /**
     * @returns {Promise<typeof import("./feature-hints.js")>}
     */
    async function getFeatureHintsApi() {
        if (!featureHintsApi) {
            featureHintsApi = await featureHintsReady
        }
        return featureHintsApi
    }

    function sleep(ms) {
        return new Promise((resolve) => {
            setTimeout(resolve, ms)
        })
    }

    async function readFeatureHintStorage() {
        return chrome.storage.sync.get([
            "featureHints",
            "userWhitelist",
            "allSitesEnabled",
        ])
    }

    async function saveFeatureHints(next) {
        const api = await getFeatureHintsApi()
        featureHintsState = next
        await chrome.storage.sync.set({ [api.FEATURE_HINTS_KEY]: next })
    }

    async function loadFeatureHints() {
        const api = await getFeatureHintsApi()
        let stored = await readFeatureHintStorage()
        if (!stored.featureHints) {
            await sleep(80)
            stored = await readFeatureHintStorage()
        }
        let next
        if (!stored.featureHints) {
            next = api.reconcileFeatureHints(
                undefined,
                api.inferMissingFeatureHintReason(stored)
            )
            await saveFeatureHints(next)
        } else {
            next = api.reconcileFeatureHints(stored.featureHints, "update")
            if (!api.featureHintsEqual(stored.featureHints, next)) {
                await saveFeatureHints(next)
            } else {
                featureHintsState = next
            }
        }
        return stored
    }

    async function renderFeatureHints() {
        const api = await getFeatureHintsApi()
        const prefs = { allSitesEnabled: await getAllSitesEnabled() }
        const gear = document.getElementById("settingsFeatureHint")
        if (gear) {
            gear.hidden = !api.shouldShowGearHint(featureHintsState, prefs)
        }
        for (const dot of document.querySelectorAll("[data-feature-hint]")) {
            const id = dot.getAttribute("data-feature-hint")
            const show =
                settingsHintVisitOpen &&
                Boolean(id) &&
                api.shouldShowOptionHint(featureHintsState, id, prefs)
            dot.hidden = !show
        }
    }

    async function openFeatureHintVisit() {
        const api = await getFeatureHintsApi()
        await loadFeatureHints()
        const prefs = { allSitesEnabled: await getAllSitesEnabled() }
        exposedFeatureHintIds = api.pendingOptionHintIds(
            featureHintsState,
            prefs
        )
        settingsHintVisitOpen = true
        await saveFeatureHints(api.markSettingsOpened(featureHintsState))
        await renderFeatureHints()
    }

    async function closeFeatureHintVisit() {
        if (!settingsHintVisitOpen) {
            return
        }
        const api = await getFeatureHintsApi()
        settingsHintVisitOpen = false
        if (exposedFeatureHintIds.length > 0) {
            await saveFeatureHints(
                api.markFeatureHintsSeen(
                    featureHintsState,
                    exposedFeatureHintIds
                )
            )
        }
        exposedFeatureHintIds = []
        await renderFeatureHints()
    }

    /** Host of the active tab — the quick-add decision keys off it. */
    let currentDomain = ""

    /**
     * Whether the content script can never run on the active tab (protected
     * scheme, or a hidden URL with no receiving content script). No whitelist
     * entry can make the extension run there, so the popup explains the limit
     * instead of storing a domain that would never take effect.
     */
    let currentPageRestricted = false

    /**
     * Whether the content script is simply not injected in the active tab yet
     * (probe found no receiver on an ordinary page — usually a tab opened
     * before the extension was installed or updated). Quick-add stays
     * available; the popup only hints that a refresh activates the entry.
     */
    let currentPageProbeMissing = false

    /** How long to wait for the content-script ping before failing open. */
    const CONTENT_SCRIPT_PROBE_TIMEOUT_MS = 200

    let currentTheme = "auto"

    /**
     * Get theme preference from storage
     * @returns {Promise<string>} Theme preference ('light', 'dark', or 'auto')
     */
    async function getThemePreference() {
        try {
            const result = await chrome.storage.sync.get(["userTheme"])
            return result.userTheme || "auto"
        } catch (error) {
            console.error("Error getting theme preference:", error)
            return "auto"
        }
    }

    /**
     * Set theme preference to storage
     * @param {string} theme Theme to save
     */
    async function setThemePreference(theme) {
        try {
            await chrome.storage.sync.set({ userTheme: theme })
            currentTheme = theme
        } catch (error) {
            console.error("Error saving theme preference:", error)
        }
    }

    /**
     * Apply theme to document
     * @param {string} theme Theme to apply ('light', 'dark', or 'auto')
     */
    function applyTheme(theme) {
        window.OINTTheme.apply(theme)

        // Update active state of theme buttons
        document.querySelectorAll(".theme-option").forEach((btn) => {
            if (btn.getAttribute("data-theme") === theme) {
                btn.classList.add("active")
            } else {
                btn.classList.remove("active")
            }
        })
    }

    /**
     * Get language preference from storage, falling back to browser language.
     * Legacy stored "zh" canonicalizes to "zh-CN".
     * @returns {Promise<string>} BCP-47 locale code
     */
    async function getLanguagePreference() {
        try {
            const result = await chrome.storage.sync.get(["userLanguage"])
            return i18n.resolveStoredLocale(result.userLanguage)
        } catch (error) {
            console.error("Error getting language preference:", error)
            return i18n.detectLocale()
        }
    }

    /**
     * Set language preference to storage
     * @param {string} lang Language to save
     */
    async function setLanguagePreference(lang) {
        try {
            await chrome.storage.sync.set({ userLanguage: lang })
        } catch (error) {
            console.error("Error saving language preference:", error)
        }
    }

    /**
     * Get open-in-background preference from storage
     * @returns {Promise<boolean>}
     */
    async function getOpenInBackgroundPreference() {
        try {
            const result = await chrome.storage.sync.get(["openInBackground"])
            return !!result.openInBackground
        } catch (error) {
            console.error("Error getting openInBackground:", error)
            return false
        }
    }

    /**
     * Set open-in-background preference to storage
     * @param {boolean} enabled
     */
    async function setOpenInBackgroundPreference(enabled) {
        try {
            await chrome.storage.sync.set({ openInBackground: enabled })
        } catch (error) {
            console.error("Error saving openInBackground:", error)
        }
    }

    /**
     * All-sites mode is opt-in. A missing key keeps whitelist behavior.
     * @returns {Promise<boolean>}
     */
    async function getAllSitesEnabled() {
        try {
            const result = await chrome.storage.sync.get(["allSitesEnabled"])
            return result.allSitesEnabled === true
        } catch (error) {
            console.error("Error getting allSitesEnabled:", error)
            return false
        }
    }

    /**
     * @param {boolean} enabled
     */
    async function setAllSitesEnabled(enabled) {
        try {
            await chrome.storage.sync.set({ allSitesEnabled: enabled === true })
        } catch (error) {
            console.error("Error saving allSitesEnabled:", error)
            throw error
        }
    }

    /**
     * @returns {Promise<string[]>}
     */
    async function getUserDisabledSites() {
        try {
            const result = await chrome.storage.sync.get(["userDisabledSites"])
            const stored = result.userDisabledSites
            return Array.isArray(stored) ? stored : []
        } catch (error) {
            console.error("Error getting disabled sites:", error)
            return []
        }
    }

    /**
     * @param {string[]} domains
     */
    async function saveUserDisabledSites(domains) {
        try {
            await chrome.storage.sync.set({ userDisabledSites: domains })
        } catch (error) {
            console.error("Error saving disabled sites:", error)
            throw error
        }
    }

    /**
     * The list the popup currently shows: whitelist in chosen-sites mode,
     * disabled sites in all-sites mode.
     * @returns {Promise<{ allSitesEnabled: boolean, domains: string[] }>}
     */
    async function getActiveSiteState() {
        const allSitesEnabled = await getAllSitesEnabled()
        const domains = allSitesEnabled
            ? await getUserDisabledSites()
            : await getUserWhitelist()
        return { allSitesEnabled, domains }
    }

    /**
     * Get text by language
     * @param {string} key Text key
     * @returns {string} Localized text
     */
    function getText(key) {
        return i18n.getText(key, currentLanguage)
    }

    /** Release note for the running version, when one is active. */
    let currentUpdateNotice = null

    /**
     * The namespace published by `update-notices.js`, loaded before this script.
     * @returns {Object|null}
     */
    function getUpdateNotices() {
        return window.OpenInNewTabUpdateNotices || null
    }

    /**
     * Render the footer line in the current language: `v1.8.0 · <title>` from
     * the notice, chrome strings from the locale pack. Runs on init and on every
     * language switch.
     */
    function syncUpdateNote() {
        const closeBtn = document.getElementById("updateNoteClose")
        closeBtn.title = getText("updateNoteDismiss")
        closeBtn.setAttribute("aria-label", getText("updateNoteDismiss"))
        document.getElementById("updateNoteLink").textContent =
            getText("updateNoteLink")

        if (!currentUpdateNotice) {
            return
        }
        const copy = getUpdateNotices().resolveNoticeCopy(
            currentUpdateNotice,
            currentLanguage
        )
        if (!copy) {
            return
        }
        document.getElementById("updateNoteText").textContent =
            `v${chrome.runtime.getManifest().version} · ${copy.title}`
    }

    /**
     * Show the release note for this version — unless the release is silent,
     * the user turned notices off, or they already dismissed this version.
     *
     * The footer line is the whole delivery mechanism: no tab is opened, no
     * badge is lit, nothing is taken from the user. Whoever never opens the
     * popup never sees it, which is the point.
     */
    async function initUpdateNote() {
        const notices = getUpdateNotices()
        if (!notices) {
            return
        }

        const version = chrome.runtime.getManifest().version
        const notice = notices.getUpdateNotice(version)
        if (!notices.shouldShowUpdateNotice(notice)) {
            return
        }

        try {
            const stored = await chrome.storage.sync.get([
                "updateNoticeEnabled",
                "dismissedUpdateNotice",
            ])
            if (
                stored.updateNoticeEnabled === false ||
                stored.dismissedUpdateNotice === version
            ) {
                return
            }
        } catch (error) {
            // Storage is the only gate that can fail here. Stay quiet rather
            // than showing a note the user may have opted out of.
            console.error("Error reading update notice preferences:", error)
            return
        }

        currentUpdateNotice = notice
        syncUpdateNote()
        document.getElementById("updateNote").hidden = false
    }

    /**
     * Hide the note and remember the dismissal for this version only, so the
     * next release gets a fresh chance instead of inheriting this decision.
     */
    async function dismissUpdateNote() {
        document.getElementById("updateNote").hidden = true
        try {
            await chrome.storage.sync.set({
                dismissedUpdateNotice: chrome.runtime.getManifest().version,
            })
        } catch (error) {
            console.error("Error saving update notice dismissal:", error)
        }
    }

    /**
     * Update UI language
     */
    async function updateLanguage(lang) {
        if (lang) {
            currentLanguage = lang
        } else {
            currentLanguage = await getLanguagePreference()
        }

        // Update main UI elements
        document.getElementById("modalTitle").textContent =
            getText("modalTitle")
        document.getElementById("currentDomainLabel").textContent =
            getText("currentDomainLabel")
        await syncSiteListHeading()

        // Update settings modal elements
        document.getElementById("settingsTitle").textContent =
            getText("settingsTitle")
        document.getElementById("settingsButton").title =
            getText("settingsButtonTitle")
        document.getElementById("modalCloseBtn").title =
            getText("closeSettingsButtonLabel")
        document.getElementById("modalCloseBtn").setAttribute(
            "aria-label",
            getText("closeSettingsButtonLabel")
        )
        document.getElementById("themeLabel").textContent =
            getText("themeLabel")
        document.getElementById("themeLightText").textContent =
            getText("themeLightText")
        document.getElementById("themeDarkText").textContent =
            getText("themeDarkText")
        document.getElementById("themeAutoText").textContent =
            getText("themeAutoText")
        document.getElementById("languageLabel").textContent =
            getText("languageLabel")
        document.getElementById("allSitesLabel").textContent =
            getText("allSitesLabel")
        document.getElementById("allSitesDesc").textContent =
            getText("allSitesDesc")
        const allSitesToggle = document.getElementById("allSitesToggle")
        allSitesToggle.setAttribute("aria-label", getText("allSitesLabel"))
        allSitesToggle.closest(".toggle-switch").title = getText("allSitesLabel")
        document.getElementById("openInBackgroundLabel").textContent =
            getText("openInBackgroundLabel")
        document.getElementById("openInBackgroundDesc").textContent =
            getText("openInBackgroundDesc")
        document
            .getElementById("openInBackgroundToggle")
            .closest(".toggle-switch").title = getText("openInBackgroundTitle")
        document.getElementById("openInBackgroundToggle").setAttribute(
            "aria-label",
            getText("openInBackgroundTitle")
        )
        document.getElementById("moreOptionsText").textContent =
            getText("moreSettings")
        syncUpdateNote()

        // Populate the language select from the shared locale labels
        i18n.fillLanguageSelect(
            document.getElementById("languageSelect"),
            currentLanguage
        )

        syncCurrentSiteToggleLabel()

        // Update existing remove buttons
        document.querySelectorAll(".remove-btn").forEach((btn) => {
            btn.textContent = getText("removeButton")
        })

        // When the whitelist is empty the placeholder text needs refreshing;
        // populated rows keep their existing DOM nodes (their labels were
        // updated above), so a language switch causes only one layout pass.
        const emptyState = document.querySelector("#domainsList .empty-state")
        if (emptyState) {
            emptyState.textContent = await getEmptyListText()
        }

        document.documentElement.lang = i18n.normalizeLocale(currentLanguage)
    }

    /**
     * Ask whether the content script is alive on `tabId`.
     * @param {number} tabId
     * @returns {Promise<"alive"|"missing"|"uncertain">}
     */
    async function probeContentScript(tabId) {
        const {
            CONTENT_SCRIPT_PING,
            classifyContentScriptProbe,
        } = await getPolicy()
        /** @type {ReturnType<typeof setTimeout> | undefined} */
        let timer
        try {
            const response = await Promise.race([
                chrome.tabs.sendMessage(tabId, {
                    type: CONTENT_SCRIPT_PING,
                }),
                new Promise((_, reject) => {
                    timer = setTimeout(() => {
                        reject(new Error("content-script probe timed out"))
                    }, CONTENT_SCRIPT_PROBE_TIMEOUT_MS)
                }),
            ])
            return classifyContentScriptProbe({ response })
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : String(error ?? "")
            return classifyContentScriptProbe({
                error,
                timedOut: message.includes("content-script probe timed out"),
            })
        } finally {
            if (timer !== undefined) {
                clearTimeout(timer)
            }
        }
    }

    /**
     * Resolve the active tab's host and whether quick-add should be blocked
     * because the content script can never run there, plus whether the content
     * script is merely not injected in this tab yet.
     * @returns {Promise<{ domain: string, restricted: boolean, probeMissing: boolean }>}
     */
    async function getActiveTabTarget() {
        try {
            const [tab] = await chrome.tabs.query({
                active: true,
                currentWindow: true,
            })
            if (!tab) {
                return { domain: "", restricted: false, probeMissing: false }
            }

            // `tab.url` is often omitted for chrome:// pages unless the user
            // invoked the action (activeTab) or the extension holds the "tabs"
            // permission. Missing URL must not skip the content-script probe —
            // a missing receiver is how we still detect those pages.
            const tabUrl = typeof tab.url === "string" ? tab.url : ""

            let domain = ""
            if (tabUrl) {
                try {
                    domain = new URL(tabUrl).hostname
                } catch {
                    // Hostname is cosmetic; restriction still uses the raw URL.
                }
            }

            const { isRestrictedUrl, isPageRestrictedForQuickAdd } =
                await getPolicy()

            // Protected schemes never get a content script — skip the ping.
            if (tabUrl && isRestrictedUrl(tabUrl)) {
                return { domain, restricted: true, probeMissing: false }
            }

            // No tab id (rare) or a probe that times out: fail open.
            if (typeof tab.id !== "number") {
                return { domain, restricted: false, probeMissing: false }
            }

            const probe = await probeContentScript(tab.id)
            const input = { url: tabUrl || null, probe }
            const restricted = isPageRestrictedForQuickAdd(input)
            return {
                domain,
                restricted,
                probeMissing: !restricted && probe === "missing",
            }
        } catch (error) {
            // A URL we cannot parse tells us nothing about protection; leaving
            // the flag off keeps the popup usable rather than silently inert.
            console.error("Error getting current tab:", error)
            return { domain: "", restricted: false, probeMissing: false }
        }
    }

    /**
     * Heading and empty copy follow the active mode.
     */
    async function syncSiteListHeading() {
        const allSitesEnabled = await getAllSitesEnabled()
        document.getElementById("siteListTitle").textContent = getText(
            allSitesEnabled ? "disabledSitesTitle" : "enabledSitesTitle"
        )
    }

    /**
     * @returns {Promise<string>}
     */
    async function getEmptyListText() {
        const allSitesEnabled = await getAllSitesEnabled()
        return getText(allSitesEnabled ? "noDisabledSites" : "noEnabledSites")
    }

    /**
     * Render the protected-page state: a disabled switch plus the reason below
     * it. A disabled control shows no tooltip and takes no focus, so the
     * explanation cannot live in `title` alone.
     */
    function renderRestrictedState() {
        const toggle = document.getElementById("currentSiteToggle")
        const wrap = document.getElementById("currentSiteToggleWrap")
        const hint = document.getElementById("restrictedHint")
        toggle.checked = false
        toggle.disabled = true
        wrap.title = getText("restrictedPageHint")
        toggle.setAttribute("aria-label", getText("restrictedPageHint"))
        hint.textContent = getText("restrictedPageHint")
        hint.hidden = false
    }

    /**
     * Keep the current-site switch label in the active language.
     */
    function syncCurrentSiteToggleLabel() {
        if (currentPageRestricted) {
            renderRestrictedState()
            return
        }

        const toggle = document.getElementById("currentSiteToggle")
        const wrap = document.getElementById("currentSiteToggleWrap")
        const label = getText("currentSiteToggleLabel")
        wrap.title = label
        toggle.setAttribute("aria-label", label)

        if (currentPageProbeMissing) {
            const hint = document.getElementById("restrictedHint")
            hint.textContent = getText("pendingReloadHint")
            hint.hidden = false
        }
    }

    /**
     * Update the current-site switch.
     *
     * On means this site opens links in a new tab. Parent-domain coverage is
     * the same matcher the content script uses, so a subdomain of an enabled
     * (or disabled) parent shows the same state as that parent.
     */
    async function updateCurrentSiteToggle() {
        if (currentPageRestricted) {
            renderRestrictedState()
            return
        }

        const toggle = document.getElementById("currentSiteToggle")
        const hint = document.getElementById("restrictedHint")
        const { isSiteEnabled } = await getPolicy()
        const { allSitesEnabled, domains } = await getActiveSiteState()
        const whitelist = allSitesEnabled
            ? await getUserWhitelist()
            : domains
        const disabledSites = allSitesEnabled
            ? domains
            : await getUserDisabledSites()

        hint.hidden = true
        hint.textContent = ""
        toggle.disabled = false
        toggle.checked = Boolean(
            currentDomain &&
                isSiteEnabled(currentDomain, {
                    allSitesEnabled,
                    whitelist,
                    disabledSites,
                })
        )
        syncCurrentSiteToggleLabel()

        // The switch stays usable; only explain that this tab needs a refresh
        // before the change takes effect here.
        if (currentPageProbeMissing) {
            hint.textContent = getText("pendingReloadHint")
            hint.hidden = false
        }
    }

    /**
     * Handle the current-site switch.
     */
    async function handleCurrentSiteToggle() {
        const toggle = document.getElementById("currentSiteToggle")
        if (currentPageRestricted) {
            toggle.checked = false
            showNotification(getText("restrictedPageHint"))
            return
        }

        if (!currentDomain) {
            toggle.checked = false
            showNotification(getText("cannotDetectCurrentDomain"))
            return
        }

        const enable = toggle.checked
        const allSitesEnabled = await getAllSitesEnabled()

        if (allSitesEnabled) {
            if (enable) {
                await enableCurrentSiteInAllMode()
            } else {
                await disableCurrentSiteInAllMode()
            }
        } else if (enable) {
            await addDomainToWhitelist(currentDomain)
        } else {
            await removeCurrentDomain()
        }

        await updateCurrentSiteToggle()
    }

    /**
     * Repair legacy entries (scheme, mixed case, duplicates, junk) in storage
     * once, so matching, the list and the quick-add state agree from then on.
     * @returns {Promise<string[]>} The canonical list.
     */
    async function sanitizeStoredWhitelist() {
        const { sanitizeWhitelist } = await getPolicy()
        const stored = await getUserWhitelist()
        const { domains, changed } = sanitizeWhitelist(stored)
        if (changed) {
            try {
                await saveUserWhitelist(domains)
            } catch (error) {
                console.error("Error repairing whitelist:", error)
            }
        }
        return domains
    }

    /**
     * Repair the disabled-sites list the same way as the whitelist.
     * @returns {Promise<string[]>}
     */
    async function sanitizeStoredDisabledSites() {
        const { sanitizeWhitelist } = await getPolicy()
        const stored = await getUserDisabledSites()
        const { domains, changed } = sanitizeWhitelist(stored)
        if (changed) {
            try {
                await saveUserDisabledSites(domains)
            } catch (error) {
                console.error("Error repairing disabled sites:", error)
            }
        }
        return domains
    }

    /**
     * Get user whitelist from chrome storage
     * @returns {Promise<Array>} Array of whitelisted domains
     */
    async function getUserWhitelist() {
        try {
            const result = await chrome.storage.sync.get(["userWhitelist"])
            const stored = result.userWhitelist
            return Array.isArray(stored) ? stored : []
        } catch (error) {
            console.error("Error getting whitelist:", error)
            return []
        }
    }

    /**
     * Save user whitelist to chrome storage
     * @param {Array} domains Array of domains to save
     */
    async function saveUserWhitelist(domains) {
        try {
            await chrome.storage.sync.set({ userWhitelist: domains })
        } catch (error) {
            console.error("Error saving whitelist:", error)
            throw error
        }
    }

    /**
     * Show notification message
     * @param {string} message Message to display
     */
    function showNotification(message) {
        // Remove existing notification
        const existingNotification = document.querySelector(".notification")
        if (existingNotification) {
            existingNotification.remove()
        }

        // Create notification element. Keep it below the header so the
        // message cannot cover the popup title.
        const notification = document.createElement("div")
        notification.className = "notification"
        notification.textContent = message
        const headerBottom =
            document.querySelector(".header")?.getBoundingClientRect().bottom ??
            64
        notification.style.cssText = `
            position: fixed;
            top: ${Math.round(headerBottom + 8)}px;
            right: 20px;
            background: var(--color-accent);
            color: var(--color-accent-fg);
            padding: 12px 20px;
            border-radius: 4px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            z-index: 10000;
            font-family: inherit;
            font-size: 14px;
            max-width: 300px;
            word-wrap: break-word;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
        `

        document.body.appendChild(notification)

        // Animate in
        setTimeout(() => {
            notification.style.opacity = "1"
            notification.style.transform = "translateX(0)"
        }, 10)

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.opacity = "0"
            notification.style.transform = "translateX(100%)"
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove()
                }
            }, 300)
        }, 3000)
    }

    /**
     * Add a domain to the whitelist.
     *
     * The entry is canonicalized first and rejected when it is not a hostname or
     * already covered by a parent entry — storing either would create a row that
     * never matches anything on its own.
     * @param {string} domain Domain to add
     */
    async function addDomainToWhitelist(domain) {
        try {
            const { normalizeDomain, findCoveringDomain, mergeWhitelist } =
                await getPolicy()
            const normalized = normalizeDomain(domain)

            if (!normalized) {
                showNotification(getText("invalidDomain", { domain }))
                return
            }

            const userWhitelist = await getUserWhitelist()
            const covering = findCoveringDomain(normalized, userWhitelist)

            if (covering) {
                showNotification(
                    getText("domainAlreadyCovered", {
                        domain: normalized,
                        parent: covering,
                    })
                )
                return
            }

            const { domains } = mergeWhitelist(userWhitelist, [normalized])
            await saveUserWhitelist(domains)
            showNotification(`${normalized} ${getText("siteEnabled")}`)
            await loadSiteList()
            await updateCurrentSiteToggle()
        } catch (error) {
            console.error("Error adding domain:", error)
            showNotification(getText("errorAddingDomain"))
        }
    }

    /**
     * Remove one whitelist row (the list's own Remove button).
     * @param {string} domain Domain to remove
     */
    async function removeDomainFromWhitelist(domain) {
        try {
            const { normalizeDomain } = await getPolicy()
            const target = normalizeDomain(domain) || domain
            const userWhitelist = await getUserWhitelist()
            const index = userWhitelist.findIndex(
                (entry) =>
                    typeof entry === "string" &&
                    (normalizeDomain(entry) || entry) === target
            )

            if (index === -1) {
                return
            }

            userWhitelist.splice(index, 1)
            await saveUserWhitelist(userWhitelist)
            showNotification(`${target} ${getText("siteDisabled")}`)
            await loadSiteList()
            await updateCurrentSiteToggle()
        } catch (error) {
            console.error("Error removing domain:", error)
            showNotification(getText("errorRemovingDomain"))
        }
    }

    /**
     * Remove the current host from the whitelist, including a parent entry that
     * covers it — otherwise "Remove" on `gist.github.com` would be a no-op while
     * `github.com` keeps intercepting the page.
     */
    async function removeCurrentDomain() {
        try {
            const { removeHostFromWhitelist } = await getPolicy()
            const userWhitelist = await getUserWhitelist()
            const { domains, removed } = removeHostFromWhitelist(
                userWhitelist,
                currentDomain
            )

            if (removed.length === 0) {
                await updateCurrentSiteToggle()
                return
            }

            await saveUserWhitelist(domains)
            showNotification(
                `${removed.join(", ")} ${getText("siteDisabled")}`
            )
            await loadSiteList()
            await updateCurrentSiteToggle()
        } catch (error) {
            console.error("Error removing current domain:", error)
            showNotification(getText("errorRemovingDomain"))
        }
    }

    /**
     * Render whitelist rows without HTML string interpolation.
     * @param {HTMLElement} container
     * @param {string[]} domains
     * @param {string} emptyText
     * @param {string} removeLabel
     * @param {(domain: string) => void} onRemove
     */
    function renderDomainList(
        container,
        domains,
        emptyText,
        removeLabel,
        onRemove
    ) {
        container.replaceChildren()
        if (domains.length === 0) {
            const empty = document.createElement("div")
            empty.className = "empty-state"
            empty.textContent = emptyText
            container.append(empty)
            return
        }
        const fragment = document.createDocumentFragment()
        for (const domain of domains) {
            const item = document.createElement("div")
            item.className = "domain-item"
            const name = document.createElement("span")
            name.className = "domain-name"
            name.textContent = domain
            const button = document.createElement("button")
            button.type = "button"
            button.className = "remove-btn"
            button.dataset.domain = domain
            button.textContent = removeLabel
            button.addEventListener("click", () => onRemove(domain))
            item.append(name, button)
            fragment.append(item)
        }
        container.append(fragment)
    }

    /**
     * Turn the current site off in all-sites mode by adding it to the
     * disabled-sites list.
     */
    async function disableCurrentSiteInAllMode() {
        try {
            const { normalizeDomain, findCoveringDomain, mergeWhitelist } =
                await getPolicy()
            const normalized = normalizeDomain(currentDomain)
            if (!normalized) {
                showNotification(getText("invalidDomain", { domain: currentDomain }))
                await updateCurrentSiteToggle()
                return
            }

            const disabledSites = await getUserDisabledSites()
            if (findCoveringDomain(normalized, disabledSites)) {
                await loadSiteList()
                await updateCurrentSiteToggle()
                return
            }

            const { domains } = mergeWhitelist(disabledSites, [normalized])
            await saveUserDisabledSites(domains)
            showNotification(`${normalized} ${getText("siteDisabled")}`)
            await loadSiteList()
            await updateCurrentSiteToggle()
        } catch (error) {
            console.error("Error disabling current site:", error)
            showNotification(getText("errorRemovingDomain"))
            await updateCurrentSiteToggle()
        }
    }

    /**
     * Turn the current site back on in all-sites mode, including a parent
     * disabled entry that covers it.
     */
    async function enableCurrentSiteInAllMode() {
        try {
            const { removeHostFromWhitelist } = await getPolicy()
            const disabledSites = await getUserDisabledSites()
            const { domains, removed } = removeHostFromWhitelist(
                disabledSites,
                currentDomain
            )

            if (removed.length === 0) {
                await updateCurrentSiteToggle()
                return
            }

            await saveUserDisabledSites(domains)
            showNotification(`${removed.join(", ")} ${getText("siteEnabled")}`)
            await loadSiteList()
            await updateCurrentSiteToggle()
        } catch (error) {
            console.error("Error enabling current site:", error)
            showNotification(getText("errorAddingDomain"))
            await updateCurrentSiteToggle()
        }
    }

    /**
     * Remove one row from the list currently on screen.
     * Chosen-sites mode: drop the whitelist entry (the site turns off).
     * All-sites mode: drop the disabled entry (the site turns back on).
     * @param {string} domain
     */
    async function removeDomainFromActiveList(domain) {
        const allSitesEnabled = await getAllSitesEnabled()
        if (!allSitesEnabled) {
            await removeDomainFromWhitelist(domain)
            return
        }

        try {
            const { normalizeDomain } = await getPolicy()
            const target = normalizeDomain(domain) || domain
            const disabledSites = await getUserDisabledSites()
            const index = disabledSites.findIndex(
                (entry) =>
                    typeof entry === "string" &&
                    (normalizeDomain(entry) || entry) === target
            )

            if (index === -1) {
                return
            }

            disabledSites.splice(index, 1)
            await saveUserDisabledSites(disabledSites)
            showNotification(`${target} ${getText("siteEnabled")}`)
            await loadSiteList()
            await updateCurrentSiteToggle()
        } catch (error) {
            console.error("Error removing disabled site:", error)
            showNotification(getText("errorRemovingDomain"))
        }
    }

    /**
     * Load and display the list for the active mode.
     */
    async function loadSiteList() {
        try {
            await syncSiteListHeading()
            const { domains } = await getActiveSiteState()
            const domainsList = document.getElementById("domainsList")

            renderDomainList(
                domainsList,
                domains,
                await getEmptyListText(),
                getText("removeButton"),
                removeDomainFromActiveList
            )
        } catch (error) {
            console.error("Error loading site list:", error)
        }
    }

    /**
     * Open settings modal
     */
    function openSettingsModal() {
        const modal = document.getElementById("settingsModal")
        modal.classList.add("show")
    }

    /**
     * Close settings modal
     */
    function closeSettingsModal() {
        const modal = document.getElementById("settingsModal")
        modal.classList.remove("show")
        closeFeatureHintVisit().catch((error) => {
            console.error("Error closing feature hints:", error)
        })
    }

    /**
     * Initialize settings modal
     */
    async function syncOpenInBackgroundToggle() {
        const toggle = document.getElementById("openInBackgroundToggle")
        toggle.checked = await getOpenInBackgroundPreference()
    }

    async function syncAllSitesToggle() {
        const toggle = document.getElementById("allSitesToggle")
        toggle.checked = await getAllSitesEnabled()
    }

    function initializeSettingsModal() {
        const settingsBtn = document.getElementById("settingsButton")
        const modalCloseBtn = document.getElementById("modalCloseBtn")
        const modal = document.getElementById("settingsModal")
        const themeButtons = document.querySelectorAll(".theme-option")
        const languageSelect = document.getElementById("languageSelect")
        const openInBackgroundToggle = document.getElementById(
            "openInBackgroundToggle"
        )
        const allSitesToggle = document.getElementById("allSitesToggle")

        // Open modal
        settingsBtn.addEventListener("click", async () => {
            await syncAllSitesToggle()
            await syncOpenInBackgroundToggle()
            await openFeatureHintVisit()
            openSettingsModal()
        })

        // Close modal
        modalCloseBtn.addEventListener("click", closeSettingsModal)

        // Close modal when clicking outside
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                closeSettingsModal()
            }
        })

        // Theme selection
        themeButtons.forEach((btn) => {
            btn.addEventListener("click", async () => {
                const theme = btn.getAttribute("data-theme")
                await setThemePreference(theme)
                applyTheme(theme)
            })
        })

        // Language selection
        languageSelect.addEventListener("change", async (e) => {
            const lang = e.target.value
            await setLanguagePreference(lang)
            await updateLanguage(lang)
        })

        openInBackgroundToggle.addEventListener("change", async () => {
            await setOpenInBackgroundPreference(openInBackgroundToggle.checked)
        })

        allSitesToggle.addEventListener("change", async () => {
            try {
                await setAllSitesEnabled(allSitesToggle.checked)
                await loadSiteList()
                await updateCurrentSiteToggle()
                await renderFeatureHints()
            } catch (error) {
                allSitesToggle.checked = await getAllSitesEnabled()
            }
        })

        // Open the full options page
        document
            .getElementById("moreOptionsBtn")
            .addEventListener("click", () => {
                chrome.runtime.openOptionsPage()
                window.close()
            })
    }

    /**
     * Initialize popup
     */
    async function initialize() {
        try {
            // Resolve the active tab once: the host labels the card, the
            // protection flag decides whether quick-add is offered at all,
            // and the probe gap drives the refresh hint.
            const target = await getActiveTabTarget()
            currentDomain = target.domain
            currentPageRestricted = target.restricted
            currentPageProbeMissing = target.probeMissing
            document.getElementById("currentDomainValue").textContent =
                currentDomain || "N/A"

            // Load and apply theme preference
            currentTheme = await getThemePreference()
            applyTheme(currentTheme)
            window.OINTTheme.watchSystem(() => {
                if (currentTheme === "auto") {
                    applyTheme("auto")
                }
            })

            // Load and apply language preference
            await updateLanguage()

            // Initialize settings modal
            initializeSettingsModal()

            // Release note for this version, if any
            document
                .getElementById("updateNoteClose")
                .addEventListener("click", dismissUpdateNote)
            await initUpdateNote()

            // Set up event listeners
            const currentSiteToggle = document.getElementById("currentSiteToggle")

            currentSiteToggle.addEventListener("change", handleCurrentSiteToggle)

            chrome.storage.onChanged.addListener((changes, area) => {
                if (area !== "sync") {
                    return
                }
                if (
                    changes.userWhitelist ||
                    changes.userDisabledSites ||
                    changes.allSitesEnabled
                ) {
                    loadSiteList()
                    updateCurrentSiteToggle()
                    syncAllSitesToggle()
                }
                if (changes.featureHints || changes.allSitesEnabled) {
                    if (changes.featureHints?.newValue) {
                        getFeatureHintsApi()
                            .then((api) => {
                                featureHintsState = api.normalizeFeatureHints(
                                    changes.featureHints.newValue
                                )
                                return renderFeatureHints()
                            })
                            .catch((error) => {
                                console.error(
                                    "Error refreshing feature hints:",
                                    error
                                )
                            })
                    } else {
                        renderFeatureHints().catch((error) => {
                            console.error(
                                "Error refreshing feature hints:",
                                error
                            )
                        })
                    }
                }
            })

            // Repair legacy entries before rendering, so the list and the
            // current-site switch reflect what the content script will match.
            await sanitizeStoredWhitelist()
            await sanitizeStoredDisabledSites()

            await loadSiteList()
            await updateCurrentSiteToggle()
            await loadFeatureHints()
            await renderFeatureHints()
            window.addEventListener("pagehide", () => {
                closeFeatureHintVisit().catch((error) => {
                    console.error("Error closing feature hints:", error)
                })
            })
        } catch (error) {
            console.error("Error initializing popup:", error)
        }
    }

    // Initialize when DOM is loaded
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize)
    } else {
        initialize()
    }
})()
