import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, it } from "node:test"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const mockDir = join(root, "store", "_mock")

function read(relative) {
    return readFileSync(join(root, relative), "utf8")
}

function mockTemplates() {
    return readdirSync(mockDir)
        .filter((name) => /\.(html|js|css)$/.test(name))
        .map((name) => ({
            name,
            source: readFileSync(join(mockDir, name), "utf8"),
        }))
}

function parseStringArray(source, constName) {
    const match = source.match(
        new RegExp(
            `(?:const ${constName}|window\\.${constName}) = \\[([\\s\\S]*?)\\]`
        )
    )
    assert.ok(match, `missing ${constName} = [...]`)
    return [...match[1].matchAll(/"([^"]+)"/g)].map((item) => item[1])
}

function parseObjectKeys(source, constName) {
    const match = source.match(
        new RegExp(`const ${constName} = \\{([\\s\\S]*?)\\n\\t\\};`)
    )
    assert.ok(match, `missing const ${constName} = { ... }`)
    return [...match[1].matchAll(/^\t\t(?:"([^"]+)"|([A-Za-z]+)):/gm)].map(
        (item) => item[1] || item[2]
    )
}

const STALE_LANGUAGE_COUNTS = [
    /\b[1-5] languages\b/,
    /\b[1-5] つの言語/,
    /\b[1-5]개 언어/,
    /\b[1-5] язык/,
    /and 3 languages/,
    /English &amp; 中文/,
    /English & 中文/,
    /简体 · 繁體 · English/,
]

describe("store mock templates", () => {
    it("does not hardcode an extension version, stale language count, or old repo URL", () => {
        for (const { name, source } of mockTemplates()) {
            assert.doesNotMatch(
                source,
                /v\d+\.\d+\.\d+/,
                `${name} still hardcodes an extension version`
            )
            assert.doesNotMatch(
                source,
                /xiaowulang/i,
                `${name} still mentions the old GitHub account`
            )
            for (const pattern of STALE_LANGUAGE_COUNTS) {
                assert.doesNotMatch(
                    source,
                    pattern,
                    `${name} still hardcodes a stale language count or list`
                )
            }
        }
    })

    it("keeps render-store-marketing-shots locales in sync with shot-parts.js", () => {
        const scriptLocales = parseStringArray(
            read("scripts/render-store-marketing-shots.mjs"),
            "LOCALES"
        )
        const shotParts = read("store/_mock/shot-parts.js")
        const extLocales = parseObjectKeys(shotParts, "EXT")
        const sceneSource = shotParts.slice(shotParts.indexOf("const SCENES"))
        const captionLocales = [
            ...new Set(
                [...sceneSource.matchAll(/^\t\t\t\t(?:"([^"]+)"|([A-Za-z]+)): \{/gm)].map(
                    (item) => item[1] || item[2]
                )
            ),
        ]

        assert.deepEqual(
            [...scriptLocales].sort(),
            [...extLocales].sort(),
            "LOCALES in render-store-marketing-shots.mjs must match EXT keys in shot-parts.js"
        )
        assert.deepEqual(
            [...scriptLocales].sort(),
            [...captionLocales].sort(),
            "LOCALES in render-store-marketing-shots.mjs must match caption locales in shot-parts.js"
        )
    })

    it("derives screenshot language copy from LANGUAGE_OPTIONS", () => {
        const shotParts = read("store/_mock/shot-parts.js")
        const options = parseStringArray(
            read("store/_mock/language-options.js"),
            "LANGUAGE_OPTIONS"
        )
        const localeFiles = readdirSync(join(root, "shared", "locales", "ext")).filter(
            (name) => name.endsWith(".json")
        )

        assert.equal(
            options.length,
            localeFiles.length,
            "LANGUAGE_OPTIONS must list every shared/locales/ext locale"
        )
        assert.match(shotParts, /\{version\}/)
        assert.match(shotParts, /\{count\}/)
        assert.match(shotParts, /\{languages\}/)
        assert.match(
            read("scripts/render-store-marketing-shots.mjs"),
            /[?&]version=/
        )
    })
})
