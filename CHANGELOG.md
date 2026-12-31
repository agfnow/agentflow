# Changelog

## 10.0.4

Agentflow 10.0.4 keeps requests, decisions and verification in a project notebook. Use `godev` to resume. Parallel task queues now use the optional, manually installed `agf-looper` skill.

Plugin or Git installs tracking `agfnow/agentflow` move to v10 when updated, including by auto-update if enabled. To stay on v9, disable auto-update, remove the original marketplace if present, then install from `agfnow/agentflow-v9` main. Do not install both together.

## 9.2.5 — 2026-12-15

- Agentflow now commits only files the agent changed for the task.

  If you both edited the same file, the commit includes the whole current file, including your edits.

  Other files keep their contents and staging.

- Automatic pushes include these task commits and stop if any outgoing commit falls outside the authorized task.

  An unpushed commit that an earlier version created separately for your edits will block automatic pushes.

## 9.2.4 — 2026-12-14

- Agents now reconsider optional work before starting, repeating or continuing it.

  They reuse existing results, stop redundant work safely and expand a focused investigation only when the evidence warrants it.

  Required checks, reviews and approvals still apply.

## 9.2.3 — 2026-12-14

- Use `full-explore` to trace a repository’s major workflows from one local index.

  Each chapter connects diagrams and an offline interactive example to the code and tests.

  The walkthrough skips product edits, external workers, commits and pushes.

- With `auto-commit` on, Agentflow commits verified task changes first, then saves other eligible changes in separate commits across the checkout.

  Edits by other contributors or of unknown origin stay local unless you authorize pushing them.

  If a push would include one of these local-only commits, Agentflow skips the entire push and tells you why.

- Read the result of each accepted phase in the notebook while longer work continues.

  The handoff includes the next checkpoint and, for continuing operations, the last observed activity and links to status and recovery.

- When creating or substantially revising HTML for readers, Agentflow prefers relevant guidance from the Impeccable skill.

  If the skill is unavailable, work continues and the host lets you know at delivery.

## 9.2.2 — 2026-12-09

- Rename the Markdown formatting switch to `pretty-print`.

  Formatting stays enabled by default.

  Set `pretty-print: off` to opt out.

- Upgrade project settings to schema 15.

  The host carries existing `auto-format` values to `pretty-print`, preserving opt-outs.

  Feature and Looper commands direct projects with the old key to the host for migration.

- Clarify how to replace a Claude Code marketplace source within the intended settings scope.

## 9.2.0 — 2026-12-08

- Format new and revised English and Chinese Markdown with the bundled Node.js 20+ formatter. Set `auto-format: off` to skip it. Quoted input, fixed Markdown and notebook history stay outside the formatting step. The port was verified on macOS. Native Windows and Linux execution remains unverified.

- Use the same project settings discovery rules in the Feature and Looper CLIs. Support custom worker labels across chat, Feature and Looper when the selected model catalog defines the label.

- Save Brownfield stage outcomes for recovery even with `save-evidence: off`. Mark fully resolved inline owner notes at their source after saving the Reply.

- Clarify writing and final-audit guidance with concrete examples, explicit conclusions and the limits of each check.

- Remove the dedicated `slide-guides` workflow. Standalone deck requests follow ordinary task routing.

## 9.1.19 — 2026-12-06

- Compare material changes with accepted requirements and check test diffs for lost behavioral coverage during ordinary result review.

- Prefer deterministic decision logic for consequential new or rewritten code. Verify core rules independently and test persistence, effects and recovery at their actual boundaries.

- Add opt-in protected-branch approval. High-risk changes need approval of the exact checked candidate before it advances a protected ref. Terminal feature merges and looper runs defer enabled targets to the host.

## 9.1.18 — 2026-12-02

- Organize writing guidance around what readers need to understand next. Lead each block with its point, make responsibilities and expected results explicit, and check that readers can follow the explanation and act on it.

- Update the English and Traditional Chinese guides and cheatsheets. Preserve the existing writing examples and devlog excerpt rules.
- Add before-and-after examples based on reader feedback. Adding new examples to the guide requires the owner’s authorization to edit it.

- Report advanced implementation or review techniques when used, including what each technique checked, the outcome and any material limit.

## 9.1.17 — 2026-12-02

- Clarify how to retry a headless site block once in headed Chrome. Switch modes after stopping the task’s own browser session. Use a small temporary window, prefer an external display, and minimize the window promptly for unattended retries.

- Link both cheatsheets directly to the headed Chrome retry instructions.

## 9.1.16 — 2026-12-01

- List allowed transitions before changing state-dependent behavior, even with planning off. Reconstruct actual transitions during reviews and compare them with accepted requirements.

- Start verification with project tools and name optional candidates for state models, generated tests and formal checks. Verify that tools fit and are available before use.

- Keep focused regressions for reproducible consequential fixes where feasible. In authorized subsystem audits, trace accepted guarantees to real-code checks or explicit proof gaps and look for serious or recurring bugs without regression coverage.

- Carry devlog Reply excerpts across line breaks when they belong to the same request. Keep distinct requests and corrections separate.

## 9.1.15 — 2026-11-30

- Define completion by verified outcomes and required delivery. Keep authorized work moving past checkpoints while tracking what remains.

- Route host-led visual and media production to a bounded native worker. Prefer Astra at medium effort and use Opus at medium effort when Astra is unavailable or cannot be verified. This also sets the authoring effort for `eli5:` HTML lessons to medium.

- Use a canonical outline for slide work and deliver offline HTML review builds with embedded annotation and JSON export. Create a separate audience playback build on explicit request.

## 9.1.14 — 2026-11-24

- Put each item in a long series on its own line in user-facing writing. Use nested bullets under a shared label in any language.

- Configure the looper's CLI worker timeout with `looper-limits.worker-timeout-minutes` (default 20), including time spent waiting for ordinary review.

- Pass standard HTTP, HTTPS and bypass proxy settings through to Copilot CLI workers. Keep credential-bearing proxy values out of shell tool environments.

- Clarify how devlog Replies excerpt owner requests and present risk assessments for human code review.

## 9.1.13 — 2026-11-22

- Pick up unresolved inline owner comments when resuming a notebook and recheck them before delivery.

- Retain work files and save drafts already needed for the task, including drafts exchanged in-session, even when optional evidence storage is off.

- Resolve opt-in `latest` model selectors at dispatch against the selected provider and exact effort. Keep resolved selections for retries and validate CLI resume and recovery boundaries.

- Add approval-based `design-sync` for shared design assets and shared UI design checks. Add opt-in `slide-guides` for slide outlines and decks. Update both guides and cheatsheets.

## 9.1.12 — 2026-11-17

- Require explicit `save-evidence: on|off` in configuration schema 14; migrate only missing values to `off`, preserve valid choices and reject invalid values in host, initializer, feature and looper paths.

- Share failure-driven adaptive verification across planning, implementation, ordinary/deep review, acceptance, final audit, brownfield and looper review prompts. Select checks for concrete consequential failures; scope state/formal claims to proved properties and implementation correspondence.

- Require implementation reviews to trace intent and consequential decisions to accepted requirements; disclose risk and proof limits. Keep machine-facing agent instructions in English while configured locale governs user-facing writing.

- Bound verification repairs by existing authority and keep acceptance claims tied to observed evidence. Update both guides and cheatsheets; align the public v8/v9 comparison with schema 14. Publication does not replace installations or establish measured model reliability, universal regression freedom or new platform/provider guarantees.

## 9.1.11 — 2026-11-15

- Add `spec-out` for staged specification work with a shared design template, readiness checks and bounded GitHub collaboration; replace the `grill-me` requirements interview command with `go-hunt`. Neither command grants implementation or publication authority.

- Unify authorized UX prototype work around isolated synthetic data, meaningful interactions, matching reports and optional review tours; preserve fidelity decisions, human acceptance and production boundaries.

- Add optional `save-evidence: on|off`, default `off`, to avoid separate routine proof records while retaining required checks, review, recovery and release operation identities. Schema remains 13.

- Close settled rounds and release their claims when awaiting owner answers, preserving pending approvals and task recovery. Align the setup template with `omit-wip: on`.

- Clarify standalone initialization receipts and validate evidence settings in feature and looper entry points, with regression tests and updated English/Traditional Chinese guides and cheatsheets. Publication does not replace existing installations or establish native Windows, provider-wide or measured model-quality guarantees.

## 9.1.10 — 2026-11-11

- Include the pending risk-routed `deep-review` command and adaptive mid/high checks, fresh-context inspection through existing review routes, and the renamed `brownfield` workflow.

- Keep new owner questions and approval fields in the devlog with stable IDs, linked recovery and preserved historical fields; retain off-record, lifecycle and looper exceptions.

- Make useful goal inference, reasoned recommendations and anticipation part of ordinary agentflow, scaled to the request without mandatory extra insights, templates or a new advisor.

- Preserve explicit requirements and execution scope: advice, inferred intent and agreement with an idea's merits grant no new authority. Existing workflow permissions and completion of authorized normal substeps remain intact.

- Align both guides and cheatsheets. Schema remains 13; publication does not replace existing installations or establish measured behavioral improvements.

## 9.1.9 — 2026-11-10

- Preserve original-question context in external answers: quote at least the first 50 Unicode code points directly below each answer heading, or the whole shorter question, retaining redaction, document openings and historical content.

- Require a failing focused test before executable behavior changes, followed by the smallest passing change and refactoring while green. Documentation, mechanical and test-only edits use relevant checks; infeasible pre-change tests require a recorded reason, alternative proof and remaining gap.

- Align bilingual guides and cheatsheets. Schema remains 13; publication does not replace existing installations or establish measured quality improvements.

## 9.1.8 — 2026-11-05

- Place new managed-feature round artifacts beside their feature devlog under `<ag-dir>/features/<name>/artifacts/A-NNN/`, preserving relative paths and links after integration into main. Existing records and explicit destinations retain their locations.

- Reserve feature names while historical records remain; resume only the matching open feature, otherwise choose a fresh name. Retain main-session artifact routing.

- Align bilingual guides and cheatsheets with feature isolation and retained-name protection. Schema remains 13; publication does not replace existing installations.

## 9.1.7 — 2026-11-04

- Added purpose and reading guidance near document openings, with compact linked contents and purpose-based reading paths for long or multi-audience documents. Short single-audience documents keep a clear opening and headings.

- Required spaces between new CJK prose and adjacent English words or numbers, preserving quotations, code, identifiers, paths, fixed syntax and historical content.

- Aligned both cheatsheets with the writing guidance. Schema remains 13; publication does not replace existing installations or establish measured readability or model-compliance improvements.

## 9.1.6 — 2026-11-02

- Reworked `eli5:` into interactive animated HTML lessons with a faithful visual model, subject-specific art direction, meaningful learner actions and inspectable motion. HTML authoring and revisions require GPT Astra/high or Claude Opus/high; unavailable authoring routes are disclosed without silent substitution.

- Prefer a single self-contained HTML file with embedded assets and no runtime network dependency. Exceptions are allowed only when essential teaching needs cannot be met that way, must be minimized and explained, and retain dependency disclosure, pinned versions and tested opening instructions.

- Added optional Three.js 3D guidance when depth or spatial interaction helps explain the subject. Retained keyboard, reduced-motion, static/no-script and media fallbacks, privacy boundaries and honest browser-check limits.

- Aligned English/Traditional Chinese guides, cheatsheets and public README summaries. Schema remains 13; publication does not replace existing installations or establish comparative model-quality or cross-platform validation claims.

## 9.1.4 — 2026-11-02

- Added `eli5: <topic-or-command>` for a downloadable, offline HTML visual lesson. Large diagrams, short labels and purposeful interaction explain the subject; commands and markers inside the lesson request never execute or activate workflow modes.

- Retained plugin-independent browser checks through Stagehand and Browserbase `browse`, with prerequisite checks before reporting unavailable browser access.

- Made compact selective evidence the default: retain applicable Scope, Checks, Findings and Resume fields, omit routine output and duplicate facts, and preserve required proof and recovery. No new switch or historical-record deletion.

- Clarified initialization discovery warnings in English and Traditional Chinese: identify the checked directory, summarize counts, show at most three examples and explain the next action without assuming the directory is wrong.

- Conservatively shortened repeated prompt guidance while retaining all 36 prompt files and existing safeguards. Aligned both guides and cheatsheets; schema remains 13. Textual review and recorded scenarios do not establish measured token savings or universal host/platform behavior.

## 9.1.2 — 2026-10-31

- Restored essential reminders at existing planning and review checkpoints: read the shared Check, preserve required outcomes and safeguards, reject unsupported scope and try concrete simpler replacements. Review also compares total burden. Timing, routes, gates and the separate-command boundary remain unchanged; comparative compliance improvement is unproved.

- Added `simple-check [target]` for fresh independent read-only review of an existing plan, returning PASS, REVISE or BLOCKED without implementation authority or host fallback. Ordinary planning/review shares its checklist without adding stages or workers.

- Added standalone `agf init` for safe fresh Git setup and repeat initialization, with preserved owner files and bounded locale fallback. Hosts retain migration, binding and release duties; native Windows behavior remains best effort where unobserved.

- Required a plain-language overview at the start of every design and report, and localized new AGENTS adoption directives. Fresh host-driven setup uses the initializer’s locale fallback: other valid non-Chinese locales save `use-lang: en-us`; explicit owner target languages retain host-rendered setup.

- Aligned English/Traditional Chinese guides and cheatsheets, including separate suggested-default paragraphs in new Reply questions. Schema remains 13; existing installations are not replaced by publication.

## 9.1.0 — 2026-10-28

- Added terminal feature lifecycle commands through `agf new-feature`, `agf merge-feature`, `agf drop-feature` and their short aliases, with caller-shell directory switching, the optional `default-editor` setting, isolated feature records and checked merge/drop recovery. Feature merges can proceed when no project checks are configured; configured checks still apply.

- Added explicit completed-run looper cleanup with recoverable macOS Trash, compact retained plans/queue, protected outputs and resumable cleanup identities. Ordinary runs keep their records; native Linux/Windows cleanup remains unsupported.

- Improved looper terminal reports and failure summaries, task-output limits, moving-target integration and completion/recovery checks.

- Updated planning to blind Claude/Codex drafts and reciprocal debate for `3ways`, with Codex final synthesis; simple work plans directly in the host. Added `ag`/`agf` activation aliases.

- New configurations detect supported Codex/Claude CLIs and fill looper routes; existing settings remain. Task preparation now shows terminal execution choices even with `inline-reply: off`.

- Added missing-binding setup guidance and aligned English/Traditional Chinese guides and cheatsheets with terminal features, shell refresh, cleanup and current schema 13 settings. Existing bindings require an explicit upgrade request.

- Preserved host-driven workflow, deliberate installation replacement and private/public packaging boundaries. Recorded checks cover packaged tests and representative macOS host journeys; native Windows, editor and provider behavior retain their stated limits.

## 9.0.0 — 2026-10-23

- Released stable Agentflow 9 under the `agentflow` skill/plugin/package identity at `agfnow/agentflow`, preserving v8 at `agfnow/agentflow-v8`. Existing beta/v8 installations require deliberate source/version selection; publication does not replace them.

- Shipped the public v8 comparison and aligned English/Traditional Chinese guides, cheatsheets and installation guidance with current prompts and schema 13.

- Required valid `saving-mode: on|off`, preserving existing values and adding off only when absent during setup/migration. Repaired private legacy-migration backups, residual v8-field detection and predecessor-effective planner tiers.

- Extended the empty-bootstrap contract to eligible existing repositories without commits and protected pre-existing owner contents through first delivery. Explicit prohibitions and safe retry boundaries remain.

- Applied the approved 440-byte planning-route consolidation without changing its requirements. Ordinary work remains host-driven; the optional dependency-free looper retains its bounded runtime and stored identifiers.

- Release evidence covers recorded package tests and representative macOS host journeys. Native Windows, editor and provider availability remain separately stated limits, not universal support claims.

## 9.0.0-beta.1 — 2026-10-21

- Reduced the default skill entrypoint and moved detailed procedures behind task-specific loading. Reviewed every machine prompt for conflicts, duplication and lost safeguards.

- Rewrote current English and Traditional Chinese user guidance in short passages. Added append-tasks as an exact append-rounds alias and made human template text follow use-lang.

- Added guarded, demand-loaded migration for recognized Agentflow8 projects, including configuration conversion, current STATUS and proven old project integration retirement. Existing schema9/10/11 mappings preserve real skip-wip values; ambiguous ownership or lost intent remains a decision.

- Expanded explicit worker routing with Copilot/native bindings and schema 12 settings. Preserved localized looper closeout and interrupted-work recovery; Windows and provider-specific limits remain explicit.

- Published as an Agentflow9 beta prerelease. The GitHub stable Latest release is retained.

## 0.3.1 — 2026-10-20

- Added optional looper task execution with `prepare-tasks`, `run-tasks`, `handle-tasks` and the dependency-free `agf loop run/status` launcher. Groups use fresh task sessions, checked serial integration, recoverable attempts and optional earlier-group dependencies. Native work requires the live host; configured CLI work can continue while the coordinator runs.

- Added Claude-first `plan-order` and planner/reviewer diversity preferences, with bounded fallback and preserved task constraints. Review routes are `external|native|host`; configuration uses integer schema 9 and migrates known predecessor settings without resetting valid choices.

- Added startup checks for eligible Agentflow successor releases. Projects with `ag.json` schedule checks two calendar days apart; installation replacement still requires owner approval and preserves source work.

- Added the optional `browfield` discovery path and aligned English/Traditional Chinese guides, public installation guidance and the command/settings cheatsheet. Platform/provider coverage remains limited to recorded checks; this release does not claim validation on every host.

## 0.3.0 — 2026-10-15

- Standardized the project and installed skill name as aglite in a separate private source repository.

- Added English and Traditional Chinese documentation, Claude plugin metadata and a host-driven public release procedure for agfnow/aglite.

- Current skill includes notebook ownership/recovery, configurable records/planning/review, feature worktrees, system invariants, one-task fast-lane and optional advisors including product-docs.

- Removed the persistent skip-review switch; review-order selects reviewers, with a one-task skip-review command for host review. Configuration schema is aglite-5; managed features use only .wts/ft-<name>, without compatibility handling.

- Documented switching Claude Code from the Agentflow plugin, including scope and separate-installation limits.

Earlier refactor experiments remain private historical evidence; this release does not claim new validation across all hosts or platforms.
