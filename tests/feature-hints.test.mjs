import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
    ALL_SITES_MODE_HINT,
    FEATURE_HINT_IDS,
    FEATURE_HINTS_KEY,
    isFeatureHintRelevant,
    markFeatureHintsSeen,
    markSettingsOpened,
    pendingOptionHintIds,
    reconcileFeatureHints,
    shouldShowGearHint,
    shouldShowOptionHint,
} from "../extension/feature-hints.js"

const SECOND_HINT = "futureSetting"

describe("feature hint storage", () => {
    it("uses one reusable sync key", () => {
        assert.equal(FEATURE_HINTS_KEY, "featureHints")
        assert.deepEqual(FEATURE_HINT_IDS, [ALL_SITES_MODE_HINT])
    })

    it("marks every current feature seen on a fresh install", () => {
        const hints = reconcileFeatureHints(undefined, "install")
        assert.deepEqual(hints[ALL_SITES_MODE_HINT], {
            seen: true,
            settingsOpened: true,
        })
        assert.equal(shouldShowGearHint(hints, {}), false)
        assert.equal(shouldShowOptionHint(hints, ALL_SITES_MODE_HINT, {}), false)
    })

    it("leaves upgrade hints pending until the user opens settings", () => {
        const hints = reconcileFeatureHints(undefined, "update")
        assert.deepEqual(hints[ALL_SITES_MODE_HINT], {
            seen: false,
            settingsOpened: false,
        })
        assert.equal(shouldShowGearHint(hints, {}), true)
        assert.equal(shouldShowOptionHint(hints, ALL_SITES_MODE_HINT, {}), true)
    })

    it("does not reset a feature the user has already seen", () => {
        const previous = {
            [ALL_SITES_MODE_HINT]: { seen: true, settingsOpened: true },
        }
        const hints = reconcileFeatureHints(previous, "update")
        assert.deepEqual(
            hints[ALL_SITES_MODE_HINT],
            previous[ALL_SITES_MODE_HINT]
        )
        assert.equal(shouldShowGearHint(hints, {}), false)
    })
})

describe("feature hint dismissal", () => {
    it("hides the gear after settings open and keeps the option for that visit", () => {
        const pending = reconcileFeatureHints(undefined, "update")
        const opened = markSettingsOpened(pending)
        assert.equal(shouldShowGearHint(opened, {}), false)
        assert.equal(shouldShowOptionHint(opened, ALL_SITES_MODE_HINT, {}), true)
        assert.deepEqual(pendingOptionHintIds(opened, {}), [ALL_SITES_MODE_HINT])
    })

    it("hides the option after the settings view is left", () => {
        const opened = markSettingsOpened(
            reconcileFeatureHints(undefined, "update")
        )
        const seen = markFeatureHintsSeen(opened, [ALL_SITES_MODE_HINT])
        assert.equal(shouldShowGearHint(seen, {}), false)
        assert.equal(shouldShowOptionHint(seen, ALL_SITES_MODE_HINT, {}), false)
        assert.deepEqual(pendingOptionHintIds(seen, {}), [])
    })

    it("hides both dots when all-sites mode is already on", () => {
        const hints = reconcileFeatureHints(undefined, "update")
        const prefs = { allSitesEnabled: true }
        assert.equal(isFeatureHintRelevant(ALL_SITES_MODE_HINT, prefs), false)
        assert.equal(shouldShowGearHint(hints, prefs), false)
        assert.equal(
            shouldShowOptionHint(hints, ALL_SITES_MODE_HINT, prefs),
            false
        )
    })
})

describe("feature hint reuse", () => {
    const ids = [ALL_SITES_MODE_HINT, SECOND_HINT]

    it("adds a later feature without rewriting an earlier seen state", () => {
        const previous = reconcileFeatureHints(
            undefined,
            "install",
            ids.slice(0, 1)
        )
        const hints = reconcileFeatureHints(previous, "update", ids)
        assert.equal(hints[ALL_SITES_MODE_HINT].seen, true)
        assert.deepEqual(hints[SECOND_HINT], {
            seen: false,
            settingsOpened: false,
        })
        assert.equal(shouldShowGearHint(hints, {}, ids), true)
        assert.equal(shouldShowOptionHint(hints, SECOND_HINT, {}, ids), true)
        assert.equal(
            shouldShowOptionHint(hints, ALL_SITES_MODE_HINT, {}, ids),
            false
        )
    })

    it("shows the gear again when a new feature becomes pending", () => {
        const seenFirst = markFeatureHintsSeen(
            markSettingsOpened(
                reconcileFeatureHints(undefined, "update", ids.slice(0, 1)),
                ids.slice(0, 1)
            ),
            [ALL_SITES_MODE_HINT]
        )
        const withSecond = reconcileFeatureHints(seenFirst, "update", ids)
        assert.equal(shouldShowGearHint(withSecond, {}, ids), true)

        const opened = markSettingsOpened(withSecond, ids)
        assert.equal(shouldShowGearHint(opened, {}, ids), false)
        assert.equal(shouldShowOptionHint(opened, SECOND_HINT, {}, ids), true)
    })
})
