import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, it } from "node:test"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const contentScript = readFileSync(join(root, "extension/content.js"), "utf8")
const optionsScript = readFileSync(join(root, "extension/options.js"), "utf8")
const optionsHtml = readFileSync(join(root, "extension/options.html"), "utf8")
const popupHtml = readFileSync(join(root, "extension/popup.html"), "utf8")
const backgroundScript = readFileSync(
    join(root, "extension/background.js"),
    "utf8"
)
const manifest = JSON.parse(
    readFileSync(join(root, "extension/manifest.json"), "utf8")
)
const locales = ["en", "zh-CN", "zh-TW", "ja", "ko", "ru"].map((locale) => ({
    locale,
    json: JSON.parse(
        readFileSync(join(root, "shared/locales/ext", `${locale}.json`), "utf8")
    ),
}))

const OPTION_KEYS = [
    "markVisitedLinksLabel",
    "markVisitedLinksDesc",
    "visitedLinkPreviewText",
    "visitedLinkColorLabel",
    "visitedLinkUnderlineLabel",
    "visitedLinkItalicLabel",
    "visitedLinkBoldLabel",
]

describe("extension opened-link marking", () => {
    it("defaults the preference off and never seeds it on install", () => {
        assert.match(contentScript, /isMarkVisitedEnabled/)
        assert.doesNotMatch(backgroundScript, /markVisitedLinks\s*=\s*true/)
        assert.doesNotMatch(
            backgroundScript,
            /updates\.markVisitedLinks/
        )
    })

    it("records and restyles only after this extension opens a link", () => {
        assert.match(contentScript, /function rememberOpenedLink\(/)
        assert.match(contentScript, /function handleLinkClick\(/)
        const handler = contentScript.match(
            /function handleLinkClick\(event\) \{([\s\S]*?)\n {4}\}/
        )?.[1]
        assert.ok(handler, "content.js defines handleLinkClick")
        assert.match(handler, /rememberOpenedLink\(/)
        assert.match(contentScript, /resolveHref\(\s*link\.getAttribute\("href"\)/)
        assert.doesNotMatch(contentScript, /:visited/)
        assert.doesNotMatch(contentScript, /VisitedText/)
        assert.doesNotMatch(manifest.permissions.join(","), /history/)
    })

    it("stores opened URLs locally with the shared cap", () => {
        assert.match(contentScript, /STORAGE_KEY_OPENED_LINKS/)
        assert.match(contentScript, /chrome\.storage\.local/)
        assert.match(contentScript, /rememberOpenedUrl/)
    })

    it("updates already open tabs when the list or style changes", () => {
        assert.match(
            contentScript,
            /area === "local" && changes\[STORAGE_KEY_OPENED_LINKS\]/
        )
        assert.match(contentScript, /STORAGE_KEY_VISITED_COLOR/)
        assert.match(contentScript, /STORAGE_KEY_MARK_VISITED/)
        assert.match(contentScript, /function syncOpenedMarks\(/)
        assert.match(contentScript, /function clearOpenedMarks\(/)
    })

    it("exposes the switch and style controls on the options page only", () => {
        assert.match(optionsHtml, /id="markVisitedLinksToggle"/)
        assert.match(optionsHtml, /id="visitedLinkOptions"/)
        assert.match(optionsHtml, /id="visitedLinkPreview"/)
        assert.match(optionsHtml, /id="visitedLinkColor"/)
        assert.match(optionsHtml, /id="visitedLinkUnderlineToggle"/)
        assert.match(optionsHtml, /id="visitedLinkItalicToggle"/)
        assert.match(optionsHtml, /id="visitedLinkBoldToggle"/)
        assert.doesNotMatch(popupHtml, /markVisitedLinksToggle/)
        assert.match(optionsScript, /markVisitedLinksToggle/)
        assert.match(optionsScript, /visitedLinkPreview/)
    })

    it("ships the options copy in every extension locale", () => {
        for (const { locale, json } of locales) {
            for (const key of OPTION_KEYS) {
                assert.equal(
                    typeof json[key],
                    "string",
                    `${locale} is missing ${key}`
                )
                assert.ok(json[key].trim() !== "", `${locale}.${key} is empty`)
            }
        }
        assert.equal(
            locales.find((entry) => entry.locale === "zh-CN")?.json
                .markVisitedLinksLabel,
            "标记已打开的链接"
        )
        assert.equal(
            locales.find((entry) => entry.locale === "zh-CN")?.json
                .visitedLinkPreviewText,
            "示例链接"
        )
    })

    it("keeps leftover always-on URLs from being reused", () => {
        assert.match(backgroundScript, /visitedLinks/)
        assert.doesNotMatch(backgroundScript, /openedLinks/)
    })

    it("loads the visited-link module from the content script", () => {
        assert.match(contentScript, /visited-links\.js/)
        const resources = manifest.web_accessible_resources?.[0]?.resources ?? []
        assert.ok(resources.includes("visited-links.js"))
        assert.ok(resources.includes("link-policy.js"))
    })
})
