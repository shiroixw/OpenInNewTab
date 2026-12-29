// @ts-check
/**
 * Pure opened-link marking policy shared by the content script, the options
 * page, and Node tests. No DOM writes, no chrome APIs.
 *
 * Intercepted clicks never give the source page a reliable :visited state, so
 * the extension keeps its own list of URLs it opened while the feature was on.
 */

export const STORAGE_KEY_MARK_VISITED = "markVisitedLinks"
export const STORAGE_KEY_VISITED_COLOR = "visitedLinkColor"
export const STORAGE_KEY_VISITED_UNDERLINE = "visitedLinkUnderline"
export const STORAGE_KEY_VISITED_ITALIC = "visitedLinkItalic"
export const STORAGE_KEY_VISITED_BOLD = "visitedLinkBold"
export const STORAGE_KEY_OPENED_LINKS = "openedLinks"

/** Classic browser visited purple; used only after the user opts in. */
export const DEFAULT_VISITED_COLOR = "#8B008B"

/** Same ceiling the previous always-on list used. */
export const OPENED_LINKS_LIMIT = 2000

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/

/**
 * The feature is opt-in: a missing or unexpected value stays off so existing
 * installs keep their current link colours.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isMarkVisitedEnabled(value) {
    return value === true
}

/**
 * Native colour inputs emit `#rrggbb`. Anything else falls back to the default
 * so a corrupt stored value cannot paint an invalid colour onto the page.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeVisitedColor(value) {
    if (typeof value !== "string" || !HEX_COLOR_RE.test(value.trim())) {
        return DEFAULT_VISITED_COLOR
    }
    return value.trim().toUpperCase()
}

/**
 * @param {Record<string, unknown>|null|undefined} stored
 * @returns {{ underline: boolean, italic: boolean, bold: boolean }}
 */
export function readVisitedStyle(stored) {
    const source = stored && typeof stored === "object" ? stored : {}
    return {
        underline: source[STORAGE_KEY_VISITED_UNDERLINE] === true,
        italic: source[STORAGE_KEY_VISITED_ITALIC] === true,
        bold: source[STORAGE_KEY_VISITED_BOLD] === true,
    }
}

/**
 * Keep only unique http(s) URL strings, preserving the stored order.
 * @param {unknown} value
 * @returns {string[]}
 */
export function sanitizeOpenedLinks(value) {
    if (!Array.isArray(value)) {
        return []
    }
    /** @type {string[]} */
    const urls = []
    const seen = new Set()
    for (const entry of value) {
        if (typeof entry !== "string" || !entry || seen.has(entry)) {
            continue
        }
        seen.add(entry)
        urls.push(entry)
    }
    return urls
}

/**
 * Record one URL the extension itself opened. A repeat moves to the end so the
 * cap drops the oldest entries first.
 * @param {unknown} current
 * @param {unknown} url
 * @param {number} [limit]
 * @returns {string[]}
 */
export function rememberOpenedUrl(current, url, limit = OPENED_LINKS_LIMIT) {
    const urls = sanitizeOpenedLinks(current)
    if (typeof url !== "string" || !url) {
        return urls
    }
    const next = urls.filter((entry) => entry !== url)
    next.push(url)
    const cap = Number.isInteger(limit) && limit > 0 ? limit : OPENED_LINKS_LIMIT
    return next.length > cap ? next.slice(next.length - cap) : next
}
