import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
    DEFAULT_VISITED_COLOR,
    OPENED_LINKS_LIMIT,
    STORAGE_KEY_OPENED_LINKS,
    STORAGE_KEY_VISITED_BOLD,
    STORAGE_KEY_VISITED_COLOR,
    STORAGE_KEY_VISITED_ITALIC,
    STORAGE_KEY_VISITED_UNDERLINE,
    STORAGE_KEY_MARK_VISITED,
    isMarkVisitedEnabled,
    normalizeVisitedColor,
    readVisitedStyle,
    rememberOpenedUrl,
    sanitizeOpenedLinks,
} from "../extension/visited-links.js"

describe("visited-link defaults", () => {
    it("keeps the feature off until the stored flag is exactly true", () => {
        assert.equal(isMarkVisitedEnabled(undefined), false)
        assert.equal(isMarkVisitedEnabled(false), false)
        assert.equal(isMarkVisitedEnabled("true"), false)
        assert.equal(isMarkVisitedEnabled(true), true)
    })

    it("falls back to the default purple when the stored colour is unusable", () => {
        assert.equal(DEFAULT_VISITED_COLOR, "#8B008B")
        assert.equal(normalizeVisitedColor(undefined), "#8B008B")
        assert.equal(normalizeVisitedColor(""), "#8B008B")
        assert.equal(normalizeVisitedColor("purple"), "#8B008B")
        assert.equal(normalizeVisitedColor("#8b008b"), "#8B008B")
        assert.equal(normalizeVisitedColor("#336699"), "#336699")
    })

    it("treats missing style flags as off so enabling the feature only changes colour", () => {
        assert.deepEqual(readVisitedStyle({}), {
            underline: false,
            italic: false,
            bold: false,
        })
        assert.deepEqual(
            readVisitedStyle({
                [STORAGE_KEY_VISITED_UNDERLINE]: true,
                [STORAGE_KEY_VISITED_ITALIC]: true,
                [STORAGE_KEY_VISITED_BOLD]: true,
            }),
            { underline: true, italic: true, bold: true }
        )
    })
})

describe("opened-link list", () => {
    it("drops junk, duplicates, and keeps insertion order", () => {
        assert.deepEqual(
            sanitizeOpenedLinks([
                "https://example.com/a",
                "",
                12,
                "https://example.com/a",
                "https://example.com/b",
            ]),
            ["https://example.com/a", "https://example.com/b"]
        )
        assert.deepEqual(sanitizeOpenedLinks(null), [])
    })

    it("moves a repeated URL to the end and caps the list", () => {
        const first = rememberOpenedUrl(
            ["https://example.com/a", "https://example.com/b"],
            "https://example.com/a"
        )
        assert.deepEqual(first, [
            "https://example.com/b",
            "https://example.com/a",
        ])

        const filled = Array.from(
            { length: OPENED_LINKS_LIMIT },
            (_, index) => `https://example.com/${index}`
        )
        const capped = rememberOpenedUrl(filled, "https://example.com/new")
        assert.equal(capped.length, OPENED_LINKS_LIMIT)
        assert.equal(capped[0], "https://example.com/1")
        assert.equal(capped.at(-1), "https://example.com/new")
    })

    it("ignores a URL that cannot be stored", () => {
        assert.deepEqual(
            rememberOpenedUrl(["https://example.com/a"], ""),
            ["https://example.com/a"]
        )
    })
})

describe("storage keys", () => {
    it("keeps the preference in sync storage and the URL list in local storage", () => {
        assert.equal(STORAGE_KEY_MARK_VISITED, "markVisitedLinks")
        assert.equal(STORAGE_KEY_VISITED_COLOR, "visitedLinkColor")
        assert.equal(STORAGE_KEY_VISITED_UNDERLINE, "visitedLinkUnderline")
        assert.equal(STORAGE_KEY_VISITED_ITALIC, "visitedLinkItalic")
        assert.equal(STORAGE_KEY_VISITED_BOLD, "visitedLinkBold")
        assert.equal(STORAGE_KEY_OPENED_LINKS, "openedLinks")
        assert.equal(OPENED_LINKS_LIMIT, 2000)
    })
})
