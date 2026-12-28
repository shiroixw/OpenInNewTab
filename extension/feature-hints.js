// @ts-check
/**
 * Reusable new-feature hint state. Each feature has its own id and seen
 * flags so later settings can reuse the same gear and option dots.
 * No DOM writes, no chrome APIs.
 */

export const FEATURE_HINTS_KEY = "featureHints"

export const ALL_SITES_MODE_HINT = "allSitesMode"

/** @type {readonly string[]} */
export const FEATURE_HINT_IDS = [ALL_SITES_MODE_HINT]

/**
 * @typedef {{ seen: boolean, settingsOpened: boolean }} FeatureHintState
 * @typedef {Record<string, FeatureHintState>} FeatureHints
 */

/**
 * @param {unknown} value
 * @returns {value is FeatureHintState}
 */
function isHintState(value) {
    if (!value || typeof value !== "object") {
        return false
    }
    const hint = /** @type {Record<string, unknown>} */ (value)
    return (
        typeof hint.seen === "boolean" &&
        typeof hint.settingsOpened === "boolean"
    )
}

/**
 * @param {unknown} raw
 * @returns {FeatureHints}
 */
export function normalizeFeatureHints(raw) {
    /** @type {FeatureHints} */
    const hints = {}
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        return hints
    }
    for (const [id, value] of Object.entries(raw)) {
        if (isHintState(value)) {
            hints[id] = {
                seen: value.seen,
                settingsOpened: value.settingsOpened,
            }
        }
    }
    return hints
}

/**
 * @param {boolean} seen
 * @returns {FeatureHintState}
 */
function hintState(seen) {
    return { seen, settingsOpened: seen }
}

/**
 * Seed missing feature ids. A fresh install marks them seen so new users
 * never get discovery dots. An upgrade leaves new ids pending.
 * Existing ids keep their stored state.
 * @param {unknown} raw
 * @param {"install"|"update"} reason
 * @param {readonly string[]} [featureIds]
 * @returns {FeatureHints}
 */
export function reconcileFeatureHints(
    raw,
    reason,
    featureIds = FEATURE_HINT_IDS
) {
    const hints = normalizeFeatureHints(raw)
    const seen = reason === "install"
    for (const id of featureIds) {
        if (!hints[id]) {
            hints[id] = hintState(seen)
        }
    }
    return hints
}

/**
 * When the install/update writer has not stored hints yet, existing
 * whitelist data means this profile already ran an older build.
 * @param {{ userWhitelist?: unknown }} stored
 * @returns {"install"|"update"}
 */
export function inferMissingFeatureHintReason(stored) {
    return Array.isArray(stored?.userWhitelist) ? "update" : "install"
}

/**
 * @param {string} id
 * @param {{ allSitesEnabled?: unknown }} [prefs]
 * @returns {boolean}
 */
export function isFeatureHintRelevant(id, prefs = {}) {
    if (id === ALL_SITES_MODE_HINT) {
        return prefs.allSitesEnabled !== true
    }
    return true
}

/**
 * @param {FeatureHints} hints
 * @param {{ allSitesEnabled?: unknown }} [prefs]
 * @param {readonly string[]} [featureIds]
 * @returns {boolean}
 */
export function shouldShowGearHint(
    hints,
    prefs = {},
    featureIds = FEATURE_HINT_IDS
) {
    return featureIds.some((id) => {
        const hint = hints[id]
        return Boolean(
            hint &&
                !hint.seen &&
                !hint.settingsOpened &&
                isFeatureHintRelevant(id, prefs)
        )
    })
}

/**
 * @param {FeatureHints} hints
 * @param {string} id
 * @param {{ allSitesEnabled?: unknown }} [prefs]
 * @param {readonly string[]} [featureIds]
 * @returns {boolean}
 */
export function shouldShowOptionHint(
    hints,
    id,
    prefs = {},
    featureIds = FEATURE_HINT_IDS
) {
    if (!featureIds.includes(id)) {
        return false
    }
    const hint = hints[id]
    return Boolean(hint && !hint.seen && isFeatureHintRelevant(id, prefs))
}

/**
 * @param {FeatureHints} hints
 * @param {{ allSitesEnabled?: unknown }} [prefs]
 * @param {readonly string[]} [featureIds]
 * @returns {string[]}
 */
export function pendingOptionHintIds(
    hints,
    prefs = {},
    featureIds = FEATURE_HINT_IDS
) {
    return featureIds.filter((id) =>
        shouldShowOptionHint(hints, id, prefs, featureIds)
    )
}

/**
 * Opening settings dismisses the gear for every currently pending hint.
 * @param {FeatureHints} hints
 * @param {readonly string[]} [featureIds]
 * @returns {FeatureHints}
 */
export function markSettingsOpened(hints, featureIds = FEATURE_HINT_IDS) {
    const next = normalizeFeatureHints(hints)
    for (const id of featureIds) {
        const hint = next[id]
        if (hint && !hint.seen) {
            next[id] = { seen: false, settingsOpened: true }
        }
    }
    return next
}

/**
 * @param {FeatureHints} hints
 * @param {readonly string[]} ids
 * @returns {FeatureHints}
 */
export function markFeatureHintsSeen(hints, ids) {
    const next = normalizeFeatureHints(hints)
    for (const id of ids) {
        if (next[id]) {
            next[id] = { seen: true, settingsOpened: true }
        }
    }
    return next
}

/**
 * @param {unknown} left
 * @param {unknown} right
 * @returns {boolean}
 */
export function featureHintsEqual(left, right) {
    return JSON.stringify(normalizeFeatureHints(left)) ===
        JSON.stringify(normalizeFeatureHints(right))
}
