/**
 * Render Chrome Web Store promo tiles and the website Open Graph image.
 *
 * Marquee / small tiles come from the committed HTML in `store/_mock/`.
 * `website/og-image.png` is a 1200×630 canvas with the English marquee scaled
 * to 1200×480 and centred, matching `website/README.md`.
 *
 * Usage: npm run store:promo
 */

import { spawn } from "node:child_process"
import { mkdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { findChrome } from "./find-browser.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")
const mockDir = path.join(root, "store", "_mock")
const promoDir = path.join(root, "store", "promo")
const VIRTUAL_TIME_BUDGET_MS = 2000

const TILES = [
    {
        source: "promo-small-en.html",
        destination: path.join(promoDir, "promo-small-en.png"),
        width: 440,
        height: 280,
        rgb: true,
    },
    {
        source: "promo-small-zh.html",
        destination: path.join(promoDir, "promo-small-zh.png"),
        width: 440,
        height: 280,
        rgb: true,
    },
    {
        source: "promo-marquee-en.html",
        destination: path.join(promoDir, "promo-marquee-en.png"),
        width: 1400,
        height: 560,
        rgb: true,
    },
    {
        source: "promo-marquee-zh.html",
        destination: path.join(promoDir, "promo-marquee-zh.png"),
        width: 1400,
        height: 560,
        rgb: true,
    },
]

const OG_IMAGE = {
    source: path.join(mockDir, "og-image.html"),
    destination: path.join(root, "website", "og-image.png"),
    width: 1200,
    height: 630,
}

function readPngHeader(file) {
    const header = readFileSync(file).subarray(0, 26)
    if (header.subarray(0, 8).toString("binary") !== "\x89PNG\r\n\x1a\n") {
        throw new Error(`${file} is not a PNG`)
    }
    return {
        width: header.readUInt32BE(16),
        height: header.readUInt32BE(20),
        colorType: header[25],
    }
}

function render(chrome, url, destination, width, height) {
    return new Promise((resolve, reject) => {
        const child = spawn(
            chrome,
            [
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--no-first-run",
                `--window-size=${width},${height}`,
                `--virtual-time-budget=${VIRTUAL_TIME_BUDGET_MS}`,
                `--screenshot=${destination}`,
                url,
            ],
            { stdio: "ignore" }
        )
        child.on("error", reject)
        child.on("exit", (code) => {
            if (code === 0) {
                resolve()
            } else {
                reject(new Error(`browser exited with code ${code} for ${url}`))
            }
        })
    })
}

function assertPng(file, width, height, rgb) {
    const header = readPngHeader(file)
    if (header.width !== width || header.height !== height) {
        throw new Error(
            `${path.relative(root, file)} is ${header.width}x${header.height}, expected ${width}x${height}`
        )
    }
    if (rgb && header.colorType !== 2) {
        throw new Error(
            `${path.relative(root, file)} is PNG color type ${header.colorType}; the store requires 24-bit RGB with no alpha`
        )
    }
    return header
}

async function main() {
    const chrome = findChrome()
    mkdirSync(promoDir, { recursive: true })

    for (const tile of TILES) {
        const source = path.join(mockDir, tile.source)
        await render(
            chrome,
            pathToFileURL(source).href,
            tile.destination,
            tile.width,
            tile.height
        )
        const header = assertPng(
            tile.destination,
            tile.width,
            tile.height,
            tile.rgb
        )
        console.log(
            `wrote ${path.relative(root, tile.destination)}  ${header.width}x${header.height} RGB`
        )
    }

    await render(
        chrome,
        pathToFileURL(OG_IMAGE.source).href,
        OG_IMAGE.destination,
        OG_IMAGE.width,
        OG_IMAGE.height
    )
    const og = assertPng(
        OG_IMAGE.destination,
        OG_IMAGE.width,
        OG_IMAGE.height,
        false
    )
    console.log(
        `wrote ${path.relative(root, OG_IMAGE.destination)}  ${og.width}x${og.height}`
    )
}

main().catch((error) => {
    console.error(`generate-store-promo: ${error.message}`)
    process.exitCode = 1
})
