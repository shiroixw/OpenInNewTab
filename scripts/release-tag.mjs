/**
 * release-tag.mjs — cut the extension release tag that CI turns into a GitHub
 * Release.
 *
 * Usage: npm run release:tag [-- --dry-run]
 *
 * `version:bump:ext` only bumps `extension/manifest.json` and the website meta
 * tags; the release workflow triggers on a pushed `extension-v*` tag, so a
 * version bump alone publishes nothing. This script is the missing step. It
 * refuses to tag from a state that would produce a bad release (duplicate tag,
 * dirty tree, side branch, stale `main`), runs `version:verify`, then creates
 * and pushes one annotated tag. It never force-pushes and never deletes a tag.
 *
 * The extension is the only track this script releases: the userscript is no
 * longer maintained, so `userscript-v*` tags are not generated here.
 */
import { execFileSync } from "node:child_process"
import { pathToFileURL } from "node:url"

import { ROOT, readExtensionVersion } from "./version-core.mjs"

const TAG_PREFIX = "extension-v"
const USAGE = "Usage: npm run release:tag [-- --dry-run]"

/**
 * Turn a manifest version into its release tag.
 *
 * The workflow accepts only `extension-v<major>.<minor>.<patch>`, so a version
 * with one, two or four segments would be tagged and then rejected by CI —
 * fail here instead, before anything is created.
 *
 * @param {string} version
 * @returns {string}
 */
export function releaseTagFor(version) {
    if (typeof version !== "string" || !/^\d+\.\d+\.\d+$/.test(version)) {
        throw new Error(
            `extension/manifest.json declares version "${version}", which cannot become a release tag: ` +
                "the release workflow only accepts extension-v<major>.<minor>.<patch>. " +
                "Fix the version in extension/manifest.json, then run this again."
        )
    }
    return `${TAG_PREFIX}${version}`
}

/**
 * @typedef {object} ReleaseState
 * @property {string} tag tag name derived from the manifest version
 * @property {boolean} localTagExists
 * @property {boolean} remoteTagExists
 * @property {string} branch current branch name, `HEAD` when detached
 * @property {boolean} dirty uncommitted or untracked changes in the tree
 * @property {number} ahead commits on local `main` that origin lacks
 * @property {number} behind commits on origin `main` that local lacks
 */

/**
 * Every reason this checkout must not be tagged, in the order the checks run.
 * An empty array means the tag is safe to create. Each message names the next
 * step, so the operator never has to work out what to do from the symptom.
 *
 * @param {ReleaseState} state
 * @returns {string[]}
 */
export function findBlockers(state) {
    /** @type {string[]} */
    const problems = []

    const where = [
        state.localTagExists ? "locally" : "",
        state.remoteTagExists ? "on origin" : "",
    ]
        .filter(Boolean)
        .join(" and ")
    if (where) {
        problems.push(
            `tag ${state.tag} already exists ${where}. A release tag is never moved or reused, ` +
                "so bump the version (npm run version:bump:ext), commit, merge to main, then run this again."
        )
    }

    if (state.dirty) {
        problems.push(
            "the working tree has uncommitted or untracked changes. " +
                "Commit, stash, or remove them first — the tag must point at a tree that already exists in history."
        )
    }

    if (state.branch !== "main") {
        problems.push(
            `you are on "${state.branch}", not "main". Releases are cut from main only: ` +
                "git checkout main, then run this again."
        )
    }

    if (state.ahead > 0 && state.behind > 0) {
        problems.push(
            `local main has diverged from origin/main (${state.ahead} ahead, ${state.behind} behind). ` +
                "Reconcile it (git pull --rebase origin main, or reset to origin/main if those local commits are not yours), then run this again."
        )
    } else if (state.ahead > 0) {
        problems.push(
            `local main is ${state.ahead} commit(s) ahead of origin/main. Push them first ` +
                "(git push origin main) — the tag must point at a commit CI can already see on main."
        )
    } else if (state.behind > 0) {
        problems.push(
            `local main is ${state.behind} commit(s) behind origin/main. ` +
                "Run git pull --ff-only origin main, then run this again."
        )
    }

    return problems
}

/**
 * `owner/repo` from a git remote URL, or null when it cannot be read.
 *
 * Handles `git@host:owner/repo.git`, `ssh://git@host/owner/repo.git` and
 * `https://user:token@host/owner/repo.git`. Only the slug is returned: remote
 * URLs can embed credentials and must never be printed.
 *
 * @param {string} remoteUrl
 * @returns {string|null}
 */
export function repoSlugFromRemote(remoteUrl) {
    if (typeof remoteUrl !== "string" || remoteUrl.trim() === "") {
        return null
    }
    const url = remoteUrl.trim()
    /** @type {string|null} */
    let pathname
    if (url.includes("://")) {
        try {
            pathname = new URL(url).pathname
        } catch {
            return null
        }
    } else {
        const scpLike = url.match(/^(?:[^@/]+@)?[^:/]+:(.+)$/)
        pathname = scpLike ? scpLike[1] : null
    }
    if (!pathname) {
        return null
    }
    const slug = pathname.replace(/^\/+/, "").replace(/\.git$/, "")
    return /^[^/]+\/[^/]+$/.test(slug) ? slug : null
}

/**
 * @param {string} slug `owner/repo`
 * @param {string} tag
 * @returns {string}
 */
export function releaseUrlFor(slug, tag) {
    return `https://github.com/${slug}/releases/tag/${tag}`
}

/**
 * @param {string[]} argv
 * @returns {{ dryRun: boolean }}
 */
function parseArgs(argv) {
    const unknown = argv.filter((arg) => arg !== "--dry-run")
    if (unknown.length > 0) {
        throw new Error(`unknown argument "${unknown[0]}". ${USAGE}`)
    }
    return { dryRun: argv.includes("--dry-run") }
}

/**
 * @param {string[]} args
 * @returns {string}
 */
function git(args) {
    return execFileSync("git", args, {
        cwd: ROOT,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
    }).trim()
}

/**
 * @param {string[]} args
 * @returns {string|null} stdout, or null when git exits non-zero
 */
function gitOptional(args) {
    try {
        return git(args)
    } catch {
        return null
    }
}

/**
 * @param {string} tag
 * @returns {ReleaseState}
 */
function collectState(tag) {
    const branch = git(["rev-parse", "--abbrev-ref", "HEAD"])

    // Compare against the real remote, not a possibly stale local ref.
    try {
        git(["fetch", "--quiet", "--no-tags", "origin", "main"])
    } catch {
        throw new Error(
            "could not fetch origin/main, so the sync check would compare against a stale ref. " +
                "Check your network access and run git fetch origin main, then try again."
        )
    }

    // Only meaningful on main; off it, the branch check refuses anyway.
    const [ahead, behind] =
        branch === "main"
            ? git([
                  "rev-list",
                  "--left-right",
                  "--count",
                  "refs/heads/main...refs/remotes/origin/main",
              ])
                  .split(/\s+/)
                  .map(Number)
            : [0, 0]

    return {
        tag,
        localTagExists:
            gitOptional([
                "rev-parse",
                "--verify",
                "--quiet",
                `refs/tags/${tag}`,
            ]) !== null,
        remoteTagExists:
            git(["ls-remote", "--tags", "origin", `refs/tags/${tag}`]) !== "",
        branch,
        dirty: git(["status", "--porcelain"]) !== "",
        ahead,
        behind,
    }
}

function verifyVersions() {
    const npm = process.platform === "win32" ? "npm.cmd" : "npm"
    try {
        execFileSync(npm, ["run", "--silent", "version:verify"], {
            cwd: ROOT,
            stdio: "inherit",
        })
    } catch {
        throw new Error(
            "version:verify failed (see its output above). " +
                "Fix the version invariants before tagging — the release workflow runs the same check and would refuse the tag."
        )
    }
}

function main() {
    const { dryRun } = parseArgs(process.argv.slice(2))

    const version = readExtensionVersion()
    const tag = releaseTagFor(version)
    const message = `Extension ${version}`

    console.log(`release:tag — extension ${version} → ${tag}`)

    const state = collectState(tag)
    const blockers = findBlockers(state)
    if (blockers.length > 0) {
        console.error("\nrelease:tag — refused, nothing was created:\n")
        for (const blocker of blockers) {
            console.error(`- ${blocker}`)
        }
        process.exit(1)
    }

    const head = git(["rev-parse", "--short", "HEAD"])

    verifyVersions()

    console.log(
        [
            "",
            "checks passed:",
            `  - ${tag} is new (absent locally and on origin)`,
            "  - the working tree is clean",
            "  - the current branch is main",
            `  - main matches origin/main (${head})`,
            "  - version:verify is green",
        ].join("\n")
    )
    console.log("")

    const slug = repoSlugFromRemote(gitOptional(["remote", "get-url", "origin"]) ?? "")
    const releaseUrl = slug ? releaseUrlFor(slug, tag) : null

    if (dryRun) {
        console.log(
            [
                "dry run: no tag was created and nothing was pushed. Without --dry-run this would run:",
                `  git tag -a ${tag} -m "${message}"`,
                `  git push origin refs/tags/${tag}`,
                "",
            ].join("\n")
        )
        if (releaseUrl) {
            console.log(`release: ${releaseUrl}`)
        }
        return
    }

    git(["tag", "-a", tag, "-m", message])
    console.log(`created annotated tag ${tag} on ${head}`)

    git(["push", "origin", `refs/tags/${tag}`])
    console.log(`pushed ${tag} to origin`)

    console.log("")
    console.log("The release workflow is now building this tag.")
    console.log(
        releaseUrl
            ? `release: ${releaseUrl}`
            : `Watch it under Actions → Release extension (tag ${tag}).`
    )
}

if (
    process.argv[1] &&
    import.meta.url === pathToFileURL(process.argv[1]).href
) {
    try {
        main()
    } catch (error) {
        console.error(
            `\nrelease:tag — ${error instanceof Error ? error.message : error}`
        )
        process.exit(1)
    }
}
