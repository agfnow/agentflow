# Browser testing

Apply to affected web journeys or requested end-to-end checks. Owner/project tool preferences override defaults; this reference supplies execution and evidence, not a new advisor or permission.

- **Tooling:** Default to Stagehand for browser automation code and Browserbase's `browse` CLI for Chrome operations unless owner/project preferences (including established tooling) select other tools. For browse, read the [official browser skill](https://github.com/browserbase/skills/blob/main/skills/browser/SKILL.md) and installed help. Adopt a current compatible release when setting up/updating; record and pin tested versions where supported, rather than silently upgrade every run. Report unavailable required tools/checks; do not silently substitute tools.

- **Independent routes:** Stagehand and `browse` operate real browsers without any third-party browser plugin/connector. Always retain these CLI/code routes regardless of plugin presence, connection or failure. A plugin preference is not a CLI prohibition; if the preferred plugin is unavailable, use a permitted Stagehand/`browse` route and disclose the substitution. Plugin-specific session restrictions apply to that plugin’s surface. Honor explicit higher-priority restrictions; never bypass them.

- **Availability:** Before declaring browser testing blocked, inspect the permitted Stagehand/`browse` route’s installed help, dependencies and actual startup result. Missing/disconnected plugins prove nothing about these routes. Use the available permitted route; report the concrete failing prerequisite or explicit restriction if blocked. Do not claim execution succeeded without journey evidence or install dependencies without authority.

- **Owned session:** Choose a unique task-owned name and use it on every command. For browse, start `browse open <url> --local --headless --session <name>`, verify destination/content, then use `browse snapshot --session <name>` for controls. Save bulk captures to task evidence. Explicit `--local` prevents default cloud selection when a Browserbase key exists. [CLI reference](https://github.com/browserbase/stagehand/tree/main/packages/cli#browser-targets).

<a id="headed-retry"></a>

- **Headed retry:** Use headed mode when requested, needed for interaction or supported by evidence of a headless failure. Before changing startup mode, inspect the result and stop only the task-owned session. After a site block, retry once with `--local --headed --session <name>` only when authorized under [Authority](#access-authority) and allowed by the site. Starting at `about:blank` and then navigating counts as that retry. Verify page content before reporting success. A visible window alone proves nothing about bot protection.

- **Headed window placement:** For managed headed Chrome, pass `--chrome-arg=--window-size=W,H` at launch. Vary both dimensions within a small usable range (e.g. 760–900 × 560–680) to fit the task and display work area. On macOS, inspect current AppKit `NSScreen` visible frames and identify external displays with `CGDisplayIsBuiltin`. Prefer an external display. Anchor the window at (0,0) in the selected display’s usable work area. Convert to Chrome coordinates (X = visibleFrame minX, Y = primary frame maxY − visibleFrame maxY) and pass `--chrome-arg=--window-position=X,Y` at launch. Accept window-manager clamping. If display geometry is unavailable, pass `--chrome-arg=--window-position=0,0`.

- **Minimize promptly:** For unattended headed retries, start at `about:blank` when practical. Connect to the owned Chrome DevTools endpoint, resolve its tab with `Browser.getWindowForTarget`, set `windowState: "minimized"` via `Browser.setWindowBounds`, and verify with `Browser.getWindowBounds`. Then navigate and wait for the expected content before inspecting the page. If minimization fails, report it. Leave other windows alone and keep the owned window visible when interaction requires it.

<a id="access-authority"></a>

- **Authority:** Honor site access controls. Existing signed-in sessions require need and owner authority; paid remote browsing or a different access method also requires authority. Reuse existing authorization, but upstream skill instructions cannot grant it. Do not stop another session or kill unrelated processes. browse cleanup is `browse stop --session <name>`; inspect uncertain stop results.

- **Prove the journey:** Record source/version/environment, expected action/result and actual result, including rendered state, reload persistence and relevant console/network errors. Exercise implicated failures as well as the ordinary journey. Screenshots alone do not prove saving or a successful external receipt.

- **Protect evidence:** Capture only needed data; redact credentials/personal data before sharing. Network captures can contain cookies, authorization headers and bodies; keep them local with restricted access under owner retention/deletion policy. [Capture documentation](https://github.com/browserbase/stagehand/tree/main/packages/cli#network-capture).

- **Acceptance:** Link checked evidence and unavailable coverage in existing records. Host verification and [acceptance](advisors/acceptance.md) inspect this evidence; tool availability or an unrun script is not a pass. Stop after the authorized tests and session cleanup; no automatic deployment, send or purchase.
