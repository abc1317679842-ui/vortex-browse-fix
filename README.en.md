# Vortex Browse Fix

[中文说明](README.md)

> A small standalone extension **for Vortex 2.12.0 only**. It fixes the Browse -> Mods tab sometimes showing "Mod browsing is coming soon", or Browse opening Collections instead.

**Also known as**: "Mod browsing is coming soon", "Mods tab missing", "Browse opens Collections", "Browse Mods not loading in Vortex 2.12.0", "Mods tab stuck in Browse".

This is independent of any Chinese localization extension. Install it on its own if needed - it works without the localization extension and does not conflict with it.

## Who needs it

**Only install this if you actually hit the problem below. If you don't see it, you don't need this extension:**

- You are on Vortex 2.12.0 and the Mods tab under Browse **sometimes loads and sometimes shows "Mod browsing is coming soon"**, or clicking Browse lands you on Collections.
- Or the Mods list **never loads** in this version and only "coming soon" / Collections appears.
- If the Mods tab is empty because the flag described below was never delivered, this extension re-sends it at startup and on a Mods-tab click, which brings the list back.
- Anything else (Browse works fine, or the page shows a network/account error rather than "coming soon") does **not** need this extension - it is not a general speed-up tool and does not touch networking. It does nothing when the host snapshot lacks the flag or has it disabled.

## Why it happens

In Vortex 2.12.0, the main process can push the feature flags before the renderer has registered its listener. That push is lost. A later retry carries the same flag set, which the de-duplication logic treats as unchanged, so it is never sent again. The renderer's in-memory flag list stays empty, `useFlag("laz-vortex-browse-mods")` returns `undefined`, Browse falls back to Collections, and the Mods tab shows "Mod browsing is coming soon".

## What it does

- On startup it checks whether the Mods tab already has content (`#tablist-browse-sections-mods .nxm-tab-button-count`).
- If not, it reads the host's current feature-flag snapshot and re-sends the same snapshot once, after the renderer-side `flags:synchronize` listener is ready.
- Empty snapshots are retried on a delay, up to 9 checks (from 350ms to 15s). If it still has not recovered, clicking the Mods tab above the Browse page triggers another retry (at most once per 3 seconds).
- If the host snapshot does not contain the relevant flag (or it is disabled), it does nothing. If the host does not match the expected interface, the extension stays inactive and does nothing.
- Everything happens in memory.

## Compatibility and future updates

- **Vortex 2.12.0 only**: the extension reads `appVersion` at startup and stays inactive on any other version (the log shows `inactive: requires 2.12.0`).
- If an official fix lands, just disable or remove this extension.
- If the problem still exists in a newer Vortex version, we will re-test and update the extension.

## Safety

- No network access, no downloads, no file writes.
- Does not change settings, cache, mods, downloads or game files.
- Does not touch other extensions and does not read your personal data.
- Only re-sends the host's existing flag snapshot inside the renderer's memory.
- Disabling or removing the extension and restarting Vortex stops it completely.

## Install

1. Download `vortex-browse-fix-1.0.0.zip` from [Releases](../../releases).
2. Open Vortex -> Extensions, drag the ZIP onto the page (or click Install and pick it).
3. Restart Vortex. No configuration needed.
4. If the Mods tab still says "coming soon", click the Mods tab once to retry.

## Uninstall

Remove `Vortex Browse Fix · 模组浏览修复` on the Extensions page and restart Vortex.

## Test record

- 8 real starts: 5 replayed the snapshot and the Mods list was populated, 3 were already populated at startup, 0 failures.
- Isolated test: when the flag was missing, replay restored the list; Mods count 2,264, Collections 26, 20 results and detail page body rendered normally.
- 9/9 boundary checks passed: empty snapshot retry, flag off/disabled, version mismatch does nothing, already-populated does not re-send, click recovery, unload cleanup, etc.

## Source

`index.js` and `info.json` are the two files inside the ZIP. `version` in `info.json` is `1.0.0`.

## License

[MIT](LICENSE)
