import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
    findBlockers,
    releaseTagFor,
    releaseUrlFor,
    repoSlugFromRemote,
} from "../scripts/release-tag.mjs"

/** A checkout that is ready to tag: clean, on main, in sync, tag unused. */
const READY = {
    tag: "extension-v1.8.1",
    localTagExists: false,
    remoteTagExists: false,
    branch: "main",
    dirty: false,
    ahead: 0,
    behind: 0,
}

describe("releaseTagFor", () => {
    it("namespaces the manifest version with the extension prefix", () => {
        assert.equal(releaseTagFor("1.8.1"), "extension-v1.8.1")
        assert.equal(releaseTagFor("2.0.0"), "extension-v2.0.0")
    })

    it("rejects versions the release workflow would refuse", () => {
        // One, two and four segments all pass `version:bump:ext`, but the
        // workflow matches only ^extension-v<major>.<minor>.<patch>$.
        for (const version of ["1.8", "1", "1.8.1.2", "", "1.8.1-beta", "v1.8.1"]) {
            assert.throws(
                () => releaseTagFor(version),
                /extension-v<major>\.<minor>\.<patch>/,
                `"${version}" must not produce a tag`
            )
        }
    })

    it("rejects non-strings", () => {
        for (const version of [undefined, null, 1.8, {}]) {
            assert.throws(() => releaseTagFor(version), /cannot become a release tag/)
        }
    })
})

describe("findBlockers", () => {
    it("allows a clean, synced main with an unused tag", () => {
        assert.deepEqual(findBlockers(READY), [])
    })

    it("refuses a tag that exists locally", () => {
        const blockers = findBlockers({ ...READY, localTagExists: true })
        assert.equal(blockers.length, 1)
        assert.match(blockers[0], /already exists locally/)
        assert.match(blockers[0], /version:bump:ext/)
    })

    it("refuses a tag that exists on origin", () => {
        const blockers = findBlockers({ ...READY, remoteTagExists: true })
        assert.equal(blockers.length, 1)
        assert.match(blockers[0], /already exists on origin/)
    })

    it("names both locations when the tag exists in both", () => {
        const blockers = findBlockers({
            ...READY,
            localTagExists: true,
            remoteTagExists: true,
        })
        assert.equal(blockers.length, 1)
        assert.match(blockers[0], /already exists locally and on origin/)
    })

    it("refuses a dirty working tree", () => {
        const blockers = findBlockers({ ...READY, dirty: true })
        assert.equal(blockers.length, 1)
        assert.match(blockers[0], /uncommitted or untracked changes/)
        assert.match(blockers[0], /[Cc]ommit, stash/)
    })

    it("refuses any branch other than main", () => {
        const blockers = findBlockers({ ...READY, branch: "feature/x" })
        assert.equal(blockers.length, 1)
        assert.match(blockers[0], /"feature\/x", not "main"/)
        assert.match(blockers[0], /git checkout main/)
    })

    it("refuses a detached HEAD", () => {
        const blockers = findBlockers({ ...READY, branch: "HEAD" })
        assert.equal(blockers.length, 1)
        assert.match(blockers[0], /not "main"/)
    })

    it("refuses a main that is ahead of origin", () => {
        const blockers = findBlockers({ ...READY, ahead: 2 })
        assert.equal(blockers.length, 1)
        assert.match(blockers[0], /2 commit\(s\) ahead/)
        assert.match(blockers[0], /git push origin main/)
    })

    it("refuses a main that is behind origin", () => {
        const blockers = findBlockers({ ...READY, behind: 3 })
        assert.equal(blockers.length, 1)
        assert.match(blockers[0], /3 commit\(s\) behind/)
        assert.match(blockers[0], /git pull --ff-only origin main/)
    })

    it("refuses a main that has diverged from origin", () => {
        const blockers = findBlockers({ ...READY, ahead: 1, behind: 4 })
        assert.equal(blockers.length, 1)
        assert.match(blockers[0], /diverged/)
        assert.match(blockers[0], /1 ahead, 4 behind/)
    })

    it("reports every problem at once, in check order", () => {
        const blockers = findBlockers({
            tag: "extension-v1.8.1",
            localTagExists: true,
            remoteTagExists: true,
            branch: "release/next",
            dirty: true,
            ahead: 1,
            behind: 1,
        })
        assert.equal(blockers.length, 4)
        assert.match(blockers[0], /already exists/)
        assert.match(blockers[1], /uncommitted or untracked changes/)
        assert.match(blockers[2], /not "main"/)
        assert.match(blockers[3], /diverged/)
    })

    it("does not mention the userscript track", () => {
        const blockers = findBlockers({
            ...READY,
            localTagExists: true,
            dirty: true,
        })
        for (const blocker of blockers) {
            assert.doesNotMatch(blocker, /userscript/i)
        }
    })
})

describe("repoSlugFromRemote", () => {
    it("reads https, ssh and scp-style remotes", () => {
        for (const url of [
            "https://github.com/shiroixw/OpenInNewTab.git",
            "https://x-access-token:secret@github.com/shiroixw/OpenInNewTab.git",
            "git@github.com:shiroixw/OpenInNewTab.git",
            "ssh://git@github.com/shiroixw/OpenInNewTab.git",
        ]) {
            assert.equal(repoSlugFromRemote(url), "shiroixw/OpenInNewTab", url)
        }
    })

    it("returns null for anything it cannot parse", () => {
        for (const url of ["", "   ", "not a url", "https://github.com/only-owner", null]) {
            assert.equal(repoSlugFromRemote(url), null)
        }
    })
})

describe("releaseUrlFor", () => {
    it("points at the GitHub Release page for the tag", () => {
        assert.equal(
            releaseUrlFor("shiroixw/OpenInNewTab", "extension-v1.8.1"),
            "https://github.com/shiroixw/OpenInNewTab/releases/tag/extension-v1.8.1"
        )
    })
})
