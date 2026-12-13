# Agentflow cheatsheet

English · [繁體中文](CHEATSHEET.tw.md)

Startup reads only the instructions for the selected route. Ordinary on-record activation checks the latest delivered round for unanswered inline comments. After a complete Reply, fully resolved comments in editable sources get a `✅` before the initials. With no pending notes or work, activation creates no claim or records. The host claims the notebook before recovery or task work. The host reuses retained static rules, reads applicable sections with their prerequisites, and keeps mandatory full safety scans. [Loading rules (SKILL.md, line 30)](../SKILL.md#load-only-the-applicable-procedure).

Ordinary agentflow infers your likely goal as a hypothesis subordinate to explicit requirements, recommends a direction and briefly surfaces consequential next needs. Low-impact ambiguity can use a stated assumption; material decisions still need your input.

Suggestions do not authorize implementation. Once work is authorized, routine steps need no repeated approval.

The alphabetical chat commands below are owner instructions, not shell commands. Use unquoted. Feature operations have a [terminal CLI](#feature-cli--alphabetical); looper has a separate [shell CLI](#looper-cli--alphabetical). Details: [guide](AG-GUIDE.md), [configuration (configuration.md, line 1)](../references/configuration.md), [features (features.md, line 1)](../references/features.md).

Owner-input capture: prefix each prose paragraph with `+ `; related paragraphs may share one first prefix. Preserve code interiors, existing prefixes and history; blank lines separate groups, with no standalone `--`. [Capture rule (session.md, line 5)](../references/session.md#activate-and-recover).

Codex subagents: every `spawn_agent` explicitly sets `fork_turns: "none"`; supply all necessary context in the task message. [Delegation (review.md, line 40)](../references/review.md#give-one-bounded-assignment).

`save-evidence` defaults `off`: checks and reviews still run. Skip optional round evidence and its ordinary recovery reads. Keep every file produced to do the work, including drafts and revisions from 3ways or any review, on host, native and external routes. Save already-needed drafts and revisions verbatim, including session-only ones, and reuse retained files for handoff or recovery. Do not redirect proof into the devlog, tracker or another path; retain only essential pending state, authority, blockers, operation identities and next action in Current/existing tracker. Explicit inspection or named deliverable requests prevail for their scope. Existing evidence/history remains unchanged; enabling later does not backfill it.

If skipped old evidence contains essential recovery state, the host names the blocked link. Explicitly authorize inspection or have recovery re-proved before dependent actions. Approval still applies only to the same checked result; missing proof must be rechecked, and material changes need renewed approval.

Implementation reviews, including retrospective reviews, check **intent and decisions**: accepted design goals/criteria → code/tests; material mechanisms → accepted purpose. Assess tradeoffs, failures and simpler adequate choices; flag mismatches and missing proof.

Reviewers compare changed requirements, acceptance criteria, invariants and transitions with the accepted revision. They also compare changed or removed tests with replacement coverage, including assertions, rejected cases, failures and real boundaries.

Without a design, use accepted requirements and disclose missing context. No extra stage or product-goal revalidation. [Review checklist (review.md, line 106)](../references/review.md#inspect-the-finished-result).

[Adaptive verification (verification.md, line 5)](../references/verification.md#choose-a-discriminating-check) screens relevant guarantees and selects the cheapest check that can expose a plausible violation. Start with project tools or manual checks. Consider XState, Stately Studio, property tests, targeted mutation or TLA+/TLC when they fit a specific gap. Tool examples grant no permission to install dependencies or upload data. Formal results need explicit assumptions and bounds, plus a separate check against the implementation.

Before changing state-dependent behavior, list allowed transitions even when planning is off. Reviewers reconstruct actual transitions and compare them with the accepted rules. [State and ordering (verification.md, line 41)](../references/verification.md#state-and-ordering)

For new or substantially rewritten consequential logic, prefer deterministic decisions with I/O and effect execution kept separate. Test core rules with examples, properties and targeted models or mutations where useful. Check ordering, retries, idempotency and crash recovery at the real effect and persistence boundaries. Replay authorized inputs where useful. [Functional core and imperative shell](../references/verification.md#functional-core-and-imperative-shell).

Keep a focused regression test for each reproducible consequential fix when authorized and feasible. In an authorized subsystem audit, check accepted guarantees against real code or state the proof gap. Look for serious or recurring past bugs without regression coverage. Read-only audits return findings or probes for the host. [Audit rules (verification.md, line 19)](../references/verification.md#subsystem-audits)

Repairs retain requirements/assertions and existing limits; otherwise stop after two unsuccessful repairs of the same failure, with finite time/resource bounds chosen first. Missing proof is not a pass. Agreement cannot guarantee zero regressions, waive human decisions/approvals or establish an unmeasured <5% human-touch rate. No automatic experiment or new setting follows.

New feature designs, trackers and other round artifacts use `<ag-dir>/features/<name>/artifacts/A-NNN/`; main-session artifacts use `<ag-dir>/artifacts/A-NNN/`. Merge preserves these relative paths and links.

Existing records stay at their established locations. Retained feature records reserve the name; resume an exact open feature or choose a fresh name such as `search-v2`.

With `save-evidence: on`, new evidence uses **Scope → Checks → Findings → Resume**, omitting empty/inapplicable fields, routine output and repeated facts. Keep necessary source/operation identities, required results/review dispositions, limits and next safe actions.

Keep a few short bullets for ordinary work; retain only facts unsafe to reconstruct and the minimum check/review disposition needed for completion or reuse. Consolidate superseded active notes, omit copied drafts, setup narration and repeated model/control descriptions. No file when nothing needs retaining. This is independent of saving-mode; Brownfield gate records and mandatory lifecycle/looper/migration/release operational records remain, never alternate sinks for disabled evidence. [Compact fields (session.md, line 61)](../references/session.md#round-evidence).

When enabled, use `<ag-dir>/.tmp/A-NNN.md` for useful new proof, linked from Current and its producing Ask before Reply. Other notebooks use `<ag-dir>/.tmp/<notebook-basename>/A-NNN.md`; verify the notebook and Ask identity before reuse.

Existing explicit destinations remain authoritative. Check Git ignores before creating evidence, choose a safe unused nonignored location on collision, and include the evidence in authorized delivery.

Before interruption, link resume-critical evidence directly from Current or through a tracker's Recovery section. Name its purpose and the next safe action; STATUS Current keeps the canonical recovery link while work remains.

When enabled, resume reads those evidence links and verifies identity and live state before dependent work. Missing or mismatched proof remains unproved; filenames alone are not proof.

Honor permitted legacy links without copying them into new Asks; off skips old separate proof links and requires rechecks when needed. New Asks contain owner input, while Current and trackers carry recovery links.

Preserve linked evidence and history. There is no automatic deletion, ignore rule or required file for every round; keep each fact once.

Lifecycle recovery also retains the authorized operation/cleanup scope, exact retry-prevention references, last proven result, pending gates/path updates and next safe action. Multiple unfinished threads use one tracker, or labelled Current evidence links when tracker creation is waived.

Follow the complete [Round evidence (session.md, line 61)](../references/session.md#round-evidence) rules for recovery and proof placement.

Codex/Claude Code handoffs use `/cd <destination>` then `godev`; every Codex/Claude Code surface must show successful creation using the exact three numbered template steps in the selected language: created branch/worktree, continuation commands and an editor-open suggestion with the actual configured feature-notebook path.

Creation paths are relative to the verified source session directory (absolute fallback when needed), explicitly labelled for the notebook; other handoffs use absolute paths; incomplete authorized cleanup uses its exact recovery command.

Verify host directory context, Git/configuration and notebook ownership before destination work; shell `cd` does not switch the session. Other hosts reopen at the destination.

Merge/drop must give numbered result and next-action steps. Step 1 may contain short indented paragraphs or sub-items, preserving required facts and step order.

A successful validated merge’s editor suggestion points to main’s configured root notebook, verified by metadata without reading or changing it; drop’s appears only for a verified surviving feature notebook outside Trash.

Main-rooted sessions explicitly remain in main; partial cleanup uses its exact recovery command and failed merges stay in their checkout.

Never abbreviate to a bare command block. Other hosts keep the numbered template with restart instructions.

## Optional brownfield path

Use `brownfield <task>` or ask for the eight-step brownfield procedure when a feature needs structured discovery of unfamiliar existing code. The host may also select it for a named material discovery/regression-protection need; an existing repository alone does not activate it.

Once selected, the [bundled reference (brownfield.md, line 1)](../references/brownfield.md) supplies discovery, rule tracing, impact/risk ranking, baseline characterization, specification, implementation, verification and preservation. Existing agentflow modes, gates, records and review remain; advisor methods are reused only as needed. No separate skill installation or eight-advisor sequence.

## Commands — alphabetical

- **`3ways`** — Claude and Codex each finish a blind initial report/plan before seeing the other’s draft or hints; shared original evidence/accepted contracts are allowed.

  Exchange drafts and debate both ways; Codex makes the final synthesis/technical decisions with reasons. An exposed host needs a fresh clean participant or keeps provisional, non-blind work. After drafting, supply exact revisions and prior exchanges each round.

  Configured `plan-order: 3ways` runs the identical procedure for already-needed planning. No fixed cap/minimum.

  Codex may resolve technical dissent with reasons; retain both positions. Consensus requires both accepting identical final content; changed content needs reconfirmation.

  Missing required participation/valid blind drafts, authority/access/budget or owner-only choices leaves provisional work. Independent of review-order; no implementation approval or gate/proof bypass. [Planning routes (review.md, line 62)](../references/review.md#planning-routes).

- **`advisors: <names>`** — The host selects advice for named material questions needing structured investigation before dependent work; this command selects explicitly, e.g. `advisors: requirements, explore`. See [how advisor briefs use shared references](AG-GUIDE.md#advisors-and-references). Available roles:

  - `acceptance` — Apply the canonical final-review checklist; reuse a matching required review.

  - `codewalk` — Map unfamiliar affected code, flows, likely edit locations and checks; read-only. Flag verified local reimplementations of shared designs in the affected UI and cite replacements or gaps. [Compare with product-docs and see examples](AG-GUIDE.md#codewalk-or-product-docs).

  - `explore` — Compare alternatives/risks.

  - `final-audit` — Audit candidate readiness after ordinary checks/assembly, before external release: `advisors: final-audit` or a natural-language request to audit an identified release candidate; host selection needs a named gap within accepted release work. Reuse `acceptance` settings/review; no size/completion trigger.

    Focused advice returns gap findings/coverage/limits without a readiness verdict; missing required artifact rehearsal is unproved/NO-GO; GO grants no publication authority. [Prompt (final-audit.md, line 1)](../references/advisors/final-audit.md).

  - `learn` — Investigate lessons/failures.

  - `product-docs` — Resolve a named product-map, first-time suite, handover or substantial doc-drift gap; advice only, bundled `better`, missing role inherits. [Prompt (product-docs.md, line 1)](../references/advisors/product-docs.md). Expected output: a small document map, ownership guidance or recommendations with evidence/limits. [Selection and examples](AG-GUIDE.md#codewalk-or-product-docs).

  - `requirements` — Shared interview method for `go-hunt` and `spec-out`; clarify intent/success through evidence-informed connected rounds. Ordinary advice alone requires no extra report.

  - `security-scan` — Examine trust boundaries; select source/dependency/secret checks and record reproducible findings/coverage.

  - `spec` — Resolve a named contract gap in the existing design; no second specification.

  - `spike` — Experiment on one unknown.

- **`ag`** — Chat activation alias of `godev`.

- **`agf`** — Chat activation alias of `godev`; terminal `agf` invokes the separate CLI.

- **`append-rounds <work>`** — Start a message with this command to stage one later batch; multiple tasks stay one batch. Keep queued input and order in a Current-linked tracker under Pending batches, outside the active Ask. Create the current Ask’s tracker if needed, even with evidence saving off. Existing evidence-hosted queues finish in place.

  After current Reply, gates and delivery settle, execute each batch in its own Ask/Reply; ordinary messages steer current work. Bare command asks to resend with work; quoted examples do nothing.

  Off-record or lifecycle-containing batch requests are neither staged nor executed; resend ordinary work without an off-record marker, or resend remaining work without the lifecycle request and send the lifecycle command separately when ready. Staged commands/modes apply only when reached.

  Reached batches, even small/direct ones, prefer a fresh native implementation worker for separable work; fast-lane/explicit executor choices prevail. Host keeps queue, claims, acceptance and delivery. Worker settings, fallback and tracker rules remain in the linked batch rules.

  With no active work, pending batch or unsettled delivery and an empty trailing Ask, start there directly; otherwise stage in the same Current-linked pending section. Resume with `godev`; no host wake or reserved future IDs. [Batch rules (batches.md, line 1)](../references/batches.md#append-rounds).

- **`append-tasks <work>`** — Exact alias of `append-rounds`: all batch rules apply, and captured input keeps the spelling you typed. It adds later Ask/Reply batches, not tasks to a looper queue. [Batch rules (batches.md, line 1)](../references/batches.md#append-rounds).

- **`brownfield [task]`** — Select the optional eight-step brownfield path within agentflow for authorized features in unfamiliar existing code. Bare invocation uses a clear active task or asks which task; no persistent setting or invented work. Save gate outcomes even with `save-evidence: off`. [Procedure (brownfield.md, line 1)](../references/brownfield.md).

- **`deep-review [target]`** — Force adaptive verification for an identified change, diff or result, even at low risk. With no target, uses an unambiguous active or just-finished result. Review grants inspection and safe probes. Persistent tests and fixes require implementation authority.

  Ordinary result review assigns low, mid or high. Mid/high automatically get deep review. Substantial inspection normally uses a fresh-context worker, preferably within required separate review; return concise findings/proof for host verification, probes, integration and handoff.

  Host-only routes, `skip-review` and `fast-lane` retain direct host checks.

  Unavailable ordinary worker routes disclose host fallback/context limits; required independence still blocks.

  Looper retains its permitted fresh reviewer and route, with no nested reviewers.

  Reuse matching proof and run only checks that address remaining gaps. Every implementation-result review, including a retrospective review, gives the change’s risk level and a short reason. In a devlog Reply, a flush-left paragraph before Questions introduces this as an assessment for human code review. Answers also surface decision-changing blockers/uncertainty, sensitive actions needing attention and actual approval requests. Other routine route/approval accounting stays only in enabled evidence; off saves no substitute. Existing approval rules apply. [Procedure (deep-review.md, line 1)](../references/deep-review.md).

- **`design-sync [scope]`** — Inventory shared design assets read-only and list concrete changes to approve individually. Agentflow may also suggest synchronization at closeout when a change to a shared asset or its usage exposed a concrete discrepancy. Off-record proposals and approval stay in chat. [Design synchronization](../references/design-sync.md)

- **`devlog`** — Activate agentflow; prefer `godev` for start/resume.

- **`drop-feature <name>`** — Abandon feature; inspect local work, move checkout to verified Trash/Recycle Bin, delete branch. Run inside the target worktree (name optional there); remove it before handing off with `/cd <absolute-main-checkout>` then `godev`.

  Report in chat; no durable retirement record, root-notebook access or commit/push. A missing target notebook is allowed; target claims/Git locks still apply. No permanent-deletion fallback.

- **`eli5: <topic-or-command>`** — Request an interactive animated HTML lesson with a faithful visual model, meaningful interaction and reader-controlled progression.

  For example, `eli5: run-tasks` explains the command without running it; payload commands/markers activate nothing. Put a real off-record marker before `eli5:`.

  The [visual lesson guidance (eli5.md, line 1)](../references/eli5.md) also applies when `full-explore` builds its chapters. Ordinary startup and quoted examples do not load it.

  The [visual implementation rule](../references/work.md#visual-implementation) selects an HTML authoring subagent.

  Prefer task-appropriate Impeccable guidance when creating or materially editing HTML for people, including this lesson. If the skill is unavailable, continue and mention it at delivery. [Skill instructions (SKILL.md, line 32)](../SKILL.md#load-only-the-applicable-procedure)

  Prefer one self-contained HTML with embedded assets and no runtime network dependency; depart only for essential teaching needs that cannot be met that way, minimizing and explaining exceptions.

  Consider Three.js for useful spatial explanations under the same preference. Include required assets/package and opening instructions; disclose external dependencies/network needs and pin versions. Offline behavior requires testing.

  Preserve keyboard, reduced-motion and static/no-script access; disclose unperformed browser checks.

  Normal language, privacy, records and receipts still apply.

- **`fast-lane [task]`** — One task, direct host execution; skip advisors, ordinary delegation/separate review, new design/tracker and routine RUN/WIP. Pending-batch storage and [visual implementation routing](../references/work.md#visual-implementation) still apply.

- **`full-explore`** — [Walk through a repository](AG-GUIDE.md#walk-through-a-repository) from one local index.

  The host builds an inventory, diagrams and an offline interactive lesson for each major journey.

  Local documentation only.

  No product edits, external workers, commits or pushes.

  Chat includes the entry point and coverage limits.

  [Command rules (full-explore.md, line 1)](../references/full-explore.md)

- **`gdd`** — Activation alias; prefer `godev`.

- **`go-hunt [topic]`** — Explicit adaptive requirements interview: inspect evidence first, ask connected rounds with alternatives/recommendation, use answers for follow-ups and stop when ready. At least one owner round confirms/corrects the inferred outcome, key assumptions and strongest relevant challenge.

  Uses `requirements`. For feature discovery, start/reuse one DRAFT `design.md` when permitted; keep the [handoff](../references/advisors/requirements.md#interview-handoff) there across rounds. Include a faithful Source request summary with provenance/revision/date and unread-source gaps, separate from clarified requirements, decisions/rationale, evidence/assumptions, open choices, success and readiness. Link originals and devlog Q&A; no separate report on this path.

  Standalone/no-design cases reuse a requirements contract, otherwise `probe-report.md`; never disguise a design. Reuse existing reports; explicit destinations and off-record/no-file/read-only limits prevail.

  Bare command uses a clear active topic or asks without persisting a mode; quoted mentions do not trigger. Owner questions go in the devlog; no automatic specification or implementation. Continue explicitly: `spec-out Complete this feature in the same design.md and produce its tracker.md. Design only.`

- **`godev [request]`** — Start/resume; initialize eligible fresh folders, asking before non-Git setup whether to create a Git repository; ask for work when idle.

- **`handle-tasks <request>`** — Prepare groups with optional earlier-group dependencies, then execute their queue; combines `prepare-tasks` and `run-tasks`. [Contract (looper.md, line 31)](../references/looper.md#prepare-and-route).

- **`merge-feature <name>`** — Verify/merge with feature-specific records/claims only; exclude main root-notebook/archive/claim changes. Retain checkout/branch; `and cleanup` retires both after required gates. Main’s notebook/claim never blocks it; Git conflicts/locks still apply.

- **`new-feature <name>`** — Prepare `.wts/ft-<name>` on `feature/<name>` without accessing main’s root notebook/archive/claim, even this session’s; no main checkpoint/release or retirement ledger.

  Main without HEAD may receive only the [empty bootstrap](../references/setup.md#empty-bootstrap); prohibition/failure stops preparation. Preserve unrelated staged/untracked contents; no main notebook access or push.

  Record preparation in the feature notebook, then show the exact localized three-step creation handoff on every Codex/Claude Code surface (other hosts keep numbered steps with restart instructions). Git inventory replaces a ledger/index. No unspecified implementation.

- **`nolog: <request>`** — Execute/answer off-record; exclude this exchange from records and later summaries.

- **`noop: <request>`** — Same as `nolog:`; still executes.

- **`off: <request>`** — Same as `nolog:`.

- **`prepare-tasks <request>`** — Prepare Current-linked `planned/queue.json`, `planned/request.md` and `planned/group-NNN.md` under `<ag-dir>/artifacts/A-NNN-<name>/` (managed features: `<ag-dir>/features/<feature>/artifacts/A-NNN-<name>/`), then stop. Run-root is `planned/`.

  The preparation result saves both execution choices and shows them in the final visible reply before the receipt, even with `inline-reply: off`: from the shown checkout directory, terminal `agf looper status <run-root>` then `agf looper run <run-root>`, or chat `run-tasks`. Actual paths replace placeholders; if `agf` is unavailable, verified installed Node-entrypoint commands are shown. Printing does not start execution.

- **`run-tasks [run-root]`** — Start/resume the Current-linked prepared queue; an explicit root overrides it. Prefer CLI when choosing task routes; host launches the coordinator and handles owner answers or explicitly selected native dispatch.

- **`show-diff`** — Show verified file diffs with reasons; presentation only.

- **`simple-check [target]`** — Review a named existing plan, or the unambiguous active plan, with a fresh independent read-only worker. Checks original outcomes, scope and concrete simplifications; returns PASS, REVISE or BLOCKED for that revision. No host fallback or implementation authority; missing/ambiguous targets need clarification. [Command and checklist](../references/simple-check.md#command).

- **`skip-review [task]`** — Host review only for one task; keep planning and checks, waive ordinary separate review including its risk-boundary rule.

- **`skip: <request>`** — Same as `nolog:`.

- **`spec-out [request]`** — Explicitly create/revise one Product/Tech/Art contract in the existing design using the [bundled procedure](../references/spec-out.md) and [template](../references/spec-out-template.md). Bare invocation uses a clear active target or asks.

  Reuse the same feature draft and valid `go-hunt` interview/linked answers; reopen only remaining or changed gaps, without a question cap. Investigate relevant Product/Tech/Art evidence. Final delivery checks original-request/AC/INV coverage and material specification gaps; produce/reuse one linked tracker with unstarted execution TODO. Keep DRAFT for material gaps; readiness is neither implementation success nor approval. Planned implementation tests remain unrun.

  Authorized prototype work follows [UX prototypes](../references/ux-prototype.md): browser HTML/CSS/JS by default for interactive lo-fi/hi-fi, isolated mock state, a matching revision report and opt-in review guidance; lightweight task cards suffice, targeted tours only when useful. No automatic executable prototype or production authority.

  Preserve the Source request summary; existing reports become historical inputs with successor links only on authorized design transition. Direct spec-out needs no interim report. Stage limits, planning/task-mode exceptions and gates prevail; name prevented final deliverables. Pause text/meaning conflicts for humans. [GitHub collaboration](../references/spec-out-github.md) grants no external-write authority.

  Ordinary planning, the `spec` advisor, task size, quoted examples and `eli5:` payloads do not activate it. Existing planning modes, gates, devlog questions and review remain; no implementation authority.

`go-hunt` explicitly selects its interview despite fast-lane’s advisor skip and retains its handoff; artifact creation follows the handoff rule and applicable planning/task-mode exceptions. No persistent setting or mandatory worker. `fast-lane` and `skip-review` last until their task finishes, including resume; their bare invocation needs unfinished work. Neither changes settings.

Host checks, explicit plans/reviews, gates and feature rules remain. `skip-review` replaces earlier review requests; same-message/later explicit reviews prevail. Off-record aliases affect one exchange only.

## Project initialization CLI

- **`agf init [--lang <locale>]`** — Create Git and Agentflow settings/records in the physical cwd without model calls; requires Node 20+, Git and a working Git commit identity. Edit the empty Ask in the generated notebook, then use `godev` for actual work.

  `--lang` selects the invocation language and new configuration's locale; existing settings stay unchanged. English and Traditional Chinese are supported; bare `zh` is preserved and uses Traditional Chinese; other Chinese locale variants use Traditional Chinese and save `zh-tw`; other valid locales automatically use English and save `en-us` in new settings so subsequent work continues in English. Complete existing projects, including custom record directories/notebook names, skip unchanged; partial, legacy, conflicting or unsafe state stops for recovery. Run at an ordinary Git root or outside Git; existing instructions needing adoption must be clean and tracked, otherwise use host setup.

  Creates one empty bootstrap when HEAD is absent and commits only setup changes, preserving existing staged/worktree files. Git hooks are suppressed; projects requiring them use host setup. No remote, push, shell installation or task execution. Without an `agf` binding, use `node '<resolved-skill>/scripts/agf.js' init`.

  Configuration-discovery warnings show the checked directory, counts and at most three examples. Verify the target project directory; if correct, ask the AI host to inspect the listed entries before retrying.

  A retained `.init-pending.owner` requires host recovery before idle/claims, even when the notebook has a Reply/next Ask.

  Hosts use this command for supported fresh Git setup and retain Git choice, claims/input capture, shell checks and delivery. See [initialization rules (setup.md, line 51)](../references/setup.md#standalone-initialization).

## Feature CLI — alphabetical

The CLI writes feature notebooks: creation saves preparation, merge saves lifecycle progress/completion, and drop updates an existing feature notebook’s retirement/cleanup STATUS before removal. Drop creates no separate durable record.

These generated records support English and Traditional Chinese; unsupported locales stop before mutation for host rendering in the configured locale, with no English notebook fallback. Raw terminal diagnostics may be English.

Use the terminal feature CLI when you want to work directly in your shell. It needs Node.js 20+ and Git (2.38+ for merge using `merge-tree --write-tree`), plus one current canonical project configuration; migration or ambiguous configuration stops for the host. These commands do not access main's root notebook, archive or claim.

- `agf drop-feature [name] [--abandon]` (alias `dropft`) removes an already merged feature only when it has no tracked, untracked or ignored local data. Add `--abandon` to deliberately discard dirty or unmerged contents. Target claims and Git locks still block removal.

  For retained CLI merge bookkeeping, follow the `agf merge-feature <name> --cleanup` continuation; other local data still needs resolution.

- `agf merge-feature [name] [--cleanup] [--check '<JSON argv>'] [--include <checkout-relative-path>]` (alias `mergeft`) integrates feature work while preserving unrelated main files/staging and excluding root records. The checkout/branch stay unless `--cleanup` is supplied. Repeat `--check` for literal argv checks, for example `--check '["node","--test"]'`; no shell evaluates them. Without explicit checks, the CLI uses merged candidate’s root package.json test when available; without either, it merges and explicitly reports no repository checks configured. Selected checks run on candidate and integrated main; failures still block completion.

  Repeat `--include <checkout-relative-path>` to authorize committing only named dirty task files plus feature records. Dirty product files without this authority stop with an `--include` continuation; unrelated files/index entries remain untouched, with no all-files sweep.

- `agf new-feature <name> [--open]` (alias `newft`) creates the managed checkout and feature notebook from committed main, preserving main's uncommitted work. Exact open preparation can resume without duplicate history. `--open` opens that notebook; editor failure warns while retaining the successful feature.

  Set top-level `ag.json` `default-editor` (default `"vscode"`, launched as `code`). Set a nonempty executable name such as `"vim"` or a full path such as `"/opt/my editor/bin/edit"`; it receives the notebook as one argument with terminal IO inherited. The value is an executable, with no embedded arguments or shell parsing.

  Relative editor paths resolve from the feature checkout; review repository settings before using `--open`.

- `agf shell <zsh|bash|powershell>` prints a caller-directory function for review/copy; it never installs or upgrades a binding.

Merge/drop may omit the name only inside their own registered managed feature. Claims never transfer automatically because a process is dead or a marker is old. Retired features cannot resume development. Failed or uncertain effects retain recovery information; inspect it and follow the exact next action rather than repeating destructive steps.

Actual merge conflicts use Codex in a separate candidate checkout. `workspace-write` limits writes; it does not provide OS read isolation, and broader reads remain possible. Root records are excluded from the workspace and outside access is forbidden by instructions; main is not thereby unreadable.

The CLI independently checks changed paths, unresolved entries and required tests before integration. Missing approval gates or owner decisions stop for host continuation; process success alone proves no correct merge.

The operator chooses required checks. Candidate checks run in a separate checkout containing tracked files, without installed dependencies; where appropriate use `--check '["npm","ci"]' --check '["npm","test"]'` in that order. Each selected check and conflict resolution has a 10-minute limit; timeout blocks completion and retains recovery state. Changed Gitlinks stop before effects for host continuation.

`auto-commit` and `auto-push` default on: merge can commit and push MAIN. No remotes skips pushing; a sole remote works, while ambiguous remote selection stops. This grants no release authority.

A definite settled check/resolver failure before integration may be explicitly renewed after fixes. Unknown, unsettled or partial main effects require host reconciliation, with no implicit retry loop. On Windows, `--open` needs a directly executable editor; the default may warn because of `code.cmd` launch limits; the successfully created feature remains usable.

For automatic caller-directory switching, review the function printed by `agf shell <zsh|bash|powershell>`. Eligible first setup adds a missing binding; an existing binding requires an explicit upgrade request. See [shell setup](../references/setup.md#agf-command-setup). The function keeps ordinary output visible and reads only a separate successful destination file.

Creation and drop results have blank lines between output blocks. After successful creation and directory switching, the current generated function suggests opening your coding agent there; it omits the `cd` instruction. Existing bindings retain the continuation until explicitly upgraded.

Direct Node/package-bin use prints one quoted `cd` command and suggests opening the agent after switching; a terminal workflow needs no coding-agent `/cd`.

macOS is primary and cleanup uses verified recoverable Trash. Windows is best effort: explicit feature cleanup/drop may permanently delete the exact target; necessary feature CLI bookkeeping may also dispose of exact UUID-owned claims and destination files, never foreign claims or other files, and native behavior remains untested without Windows evidence.

Linux may refuse before any work when recoverable disposal of owned claims is unavailable, as well as refuse cleanup. These exceptions apply only to this feature CLI, not host chat or looper cleanup. See the [complete feature contract](../references/features.md#terminal-cli).

Main’s final files may exclude a root notebook while the original feature commits still retain it in history. Automatic push stops if unpublished feature history contains protected root records; the owner decides how to handle that history. The CLI preserves the original parents.

If a private inherited configuration differs from main, the CLI stops for a host decision and preserves main’s private copy.

## Looper CLI — alphabetical

First project setup [automatically adds a missing `agf` function](../references/setup.md#agf-command-setup) for your configured zsh/bash or PowerShell shell and visibly names changed startup files; open a new shell.

Existing bindings stay; missing Node 20+, unsupported shells or unsafe files are reported with a direct command. Explicit `npm install -g <resolved-skill>` is an alternative package-bin installation. [Execution contract (looper.md, line 1)](../references/looper.md).

- **`agf looper cleanup <run-root>`** — Recycle completed-run worktrees and all run-root extras except queue/request/group plans; root required. [Safety and retained files](../references/looper.md#explicit-cleanup).

- **`agf looper run [run-root] [--cleanup]`** — Start/resume the prepared queue; host launches it. `--cleanup` opts into the same cleanup only after success.

- **`agf looper status [run-root]`** — Read saved group/task totals, current tasks, completion/ready/integration state and questions without dispatch or mutation; also observe coordinator live/dead-or-uncertain/absent. From Execution state through the final command, each footer line has a following blank line.

`run` shows timestamped progress on stderr and a final result on stdout. Quiet periods get a 30-second heartbeat; this is not an ETA or proof that a worker is advancing. The result distinguishes completed tasks from groups checked and integrated, lists output/evidence locations and saved blocking reasons, and tells you what to resolve before resuming.

Latest results: `<run-root>/results.md` links the derived group/task report and evidence; immutable `evidence/run-*.txt` keeps invocation history.

Foreign/edited/unsafe/input/output collisions preserve files with a warning. Reports do not own execution, prove output existence or change exit codes. Cleanup recycles reports; status stays read-only.

For blocked groups, have the host diagnose, supply the exact question ID and actual owner answer or technical correction in `inbox/answers.json`, then resume the same queue; rerun alone does not unblock it. No general automatic retry/backoff or persistent host is provided. [Operator steps](AG-GUIDE.md#read-results-and-resume-a-failed-group).

Sections and progress events have blank lines. Timestamped progress has two columns: the timestamp, then the message. Wrapped text and reviewer details align in the message column; terminal wrapping follows its current width. Pipes keep full hanging logical lines; status and saved reports preserve complete commands and paths.

Opt in with `agf looper cleanup <run-root>` afterward, or add `--cleanup` to `agf looper run`.

Cleanup requires a completed, settled run. It keeps only `queue.json`, the queue-referenced request and group plans (six files for a four-group run).

All other run-root entries, including records, reports, answers, released claims and unknown ordinary files, move to recoverable Trash. Delivered outputs and branches stay.

Avoid cleanup to retain full history; `status` and completed-run repeats still work from the retained files, without recreating reports.

Cleanup currently requires macOS and accessible same-volume Trash. Task success plus cleanup failure exits 1; resolve the blocker and retry the manual command. Default, blocked and stopped runs retain scratch; see [cleanup safety](../references/looper.md#explicit-cleanup).

CLI tasks request their ordinary independent review through the coordinator, which launches the configured reviewer outside the task sandbox. This avoids nested CLI startup failures while preserving task write restrictions, reviewer independence and ordinary closeout. No additional review stage is added. Blocked results show worker evidence and exact attempt paths; execution/result failures also retain `failure.json` beside the transcript.

Final stdout groups tasks under each group, with checked successes, pending integration, blockers/failures, uncertain writers and unfinished work distinguished. Saved success summaries, declared paths and concise blocker reasons explain outcomes; dependency waits are not failures.

Exit codes are 0 (complete), 2 (blocked or stopped), and 1 (error). When saved state was observed, a unique `evidence/run-<time>-<UUID>.txt` report retains the result; an early validation error may have no report. Reports are historical snapshots; `queue.json` remains current execution state. `status` changes no files and also shows declared outputs, blockers, dependencies and report locations. A draft in a worktree is not yet an integrated result; listed output paths do not prove files exist.

If an old `agf` function treats captured ordinary output as a directory or executable input, explicitly request an upgrade and review the function generated by `agf shell <zsh|bash|powershell>` before safe replacement under [shell setup](../references/setup.md#agf-command-setup). Preserve current wrappers that use the separate destination file; they may change directory. Do not remove claims or bypass checks to resume a blocked run.

Shell root defaults to cwd; missing `queue.json` errors. Chat `run-tasks` resolves Current instead. Queue schema 2 is separate from `ag.json` schema 15.

`request` is a run-root-relative file path (normally `request.md`); required `request_sha256` preserves its exact preparation-time UTF-8 request. Commit the file with preparation. Missing/empty/unsafe/changed inputs block run/resume before claims; status reports input errors alongside progress. Schema 1 inline requests need explicit conversion, never silent adoption.

The owner-facing host reads top-level `ag.json` `next_update_date` (UTC `YYYY-MM-DD`; missing/null means due). Before that date it makes no release request; when due it checks only the [Agentflow stable feed](https://github.com/agfnow/agentflow/releases), then schedules the next check two calendar days later even if lookup fails.

Delegates, isolated looper sessions, off-record exchanges and `full-explore` skip both steps. Agentflow 9 is the stable successor to the aglite beta; Agentflow 8.x is never an upgrade for either. Replacement, including the 9+ transition, still requires approval and preserves source WIP. See [Release check schedule](../references/configuration.md#session-release-check).

Queue JSON alone owns scheduling/progress; `ag.json` alone owns editable settings.

Set transport/provider/catalog in `looper-routes.task`, `repair`, `acceptance`; task/repair reuse `implementation`, review/renewed acceptance reuse `acceptance`.

Set `looper-limits.max-workers` (default 3), `max-repairs` (default 2) and `worker-timeout-minutes` (whole minutes from 1 to 1440, default 20). [Settings (looper.md, line 5)](../references/looper.md#looper-settings).

New configuration detects supported Codex/Claude CLIs (lookup/help only), preferring Codex when both exist, and fills all three routes from the selected CLI/catalog. The Codex template is adapted at setup; existing settings stay unchanged. Neither CLI: use supported observed native controls with a live-host disclosure, otherwise report missing capability. Detection proves no authentication/model access. [Defaults](../references/setup.md#detected-worker-defaults).

Repaired results may use the available configured provider, including the repairer’s, through fresh separate review/acceptance attempts; preserve checks and explicit stricter restrictions.

The coordinator adopts and records compatible forward main changes under held claims; preserve original `base_commit`, request, started bases and completed work. No manual base refresh. A stale checked merge carries forward onto latest main and reruns checks; branch or history conflicts, foreign Git operations such as bisect or an active sequencer, and uncertain effects or authority require reconciliation. [Launch contract](../references/looper.md#prepare-and-route).

Configure missing routes before running; When selecting task routes for `handle-tasks`/`run-tasks`, prefer `cli`, including Codex CLI tasks launched by the coordinator through `codex exec` on a Codex host; preserve explicit native choices without silent fallback.

Each attempt saves its actual selection as evidence; resumed attempts keep it, while new attempts use the current invocation’s settings.

Groups use separate stable worktrees and sequential fresh ordinary task sessions, preserving workflow/review/executor settings. Optional `depends_on` lists unique earlier groups; wait without slots/worktrees until their checked integrations, then start from the latest adopted target containing checked predecessor outputs. Status names unmet IDs; started bases stay fixed.

Native dispatch needs the live host; CLI sessions support Codex/Claude/Copilot without silent substitution.

Each CLI task uses a new short-lived process with bounded context, no inherited conversation or session resume, and exits before the next task in its group's isolated worktree.

Codex task/repair commands keep workspace-write restrictions and permitted outbound network; `CODEX_SANDBOX_NETWORK_DISABLED=1` in the parent retains the network block. Codex task/repair/review sessions explicitly select live web search, or disabled search under that parent block; reviewers keep read-only shell restrictions.

Group records stay in `.aglite-records/`, excluded from product integration.

Ready groups merge FIFO through one target-wide lane. Unchanged-contract clean checked merges add no agents; repairs and changed acceptance retain independent review, acceptance and checks. Forward main movement rebuilds only integration; earlier attempts and repairs remain preserved.

Questions block their group; answer the host while independent groups continue.

Resume preserves unfinished work and first proves old writers stopped; unresolved native attempts require host stopped attestation before supersession. Unsettled writers retain claims/slots. The configured timeout covers each new CLI worker session, including ordinary review waits. On timeout, the looper stops the attempt and preserves/blocks unfinished work. No group gates, waves, final gate, promotion, implicit cleanup, push or release authority.

## Quick recipes

Advice, design/tracker creation, delegation and model choice are separate decisions in one workflow. Already-needed planning uses the proportionate host/complex-route decision below, including prepare-tasks grouping; this creates no extra plan or advisor stage. Mandatory contracts stay in [host rules (planning.md, line 1)](../references/planning.md), final-review checks in [review.md (review.md, line 106)](../references/review.md#inspect-the-finished-result); optional advisors add focused reasoning.

Planning: adequacy → accepted scope → minimality. Read and apply the [shared Check](../references/simple-check.md#check): preserve required outcomes/safeguards, reject unsupported scope and try concrete simpler replacements. Review compares total burden, including operation, host/human attention and recovery. [Host rules (planning.md, line 1)](../references/planning.md) cover architecture checks, separate responsibility decisions and optional technical intake; [review (review.md, line 106)](../references/review.md#inspect-the-finished-result) uses original inputs and explicit deltas. Run authorized checks; ask only unresolved authority/outcome/constraint choices.

The result briefly names advanced techniques actually used in implementation or review, such as statecharts, property tests, or targeted mutation. It explains what each method helped decide or check, the outcome, and important limits. Routine unit and end-to-end tests alone need no such note. [Reporting rule (verification.md, line 93)](../references/verification.md#acceptance-and-claims)

These checks add no document, mandatory alternative or review stage and do not reopen settled decisions without new conflicting evidence.

- **Small edit:** `fast-lane fix the README typo`.

- **Blind drafts, Codex final synthesis:** `3ways plan <topic>`.

- **Plan, then pause:** “Plan first and wait.”

- **Implementation PR:** In the project template or four bullets, cover what changed and why, consequential decisions and assumptions, reviewer focus, and acceptance criteria, guarantees, check results and remaining review. [PR guidance](../references/delivery.md#git-delivery).

- **Resume/answer:** `godev`; reply in chat or the saved question's `ans:` field.

  New questions go directly in the devlog. While work continues, gates/interviews/approvals may use one pre-Reply **Open questions** section; when yielding for answers, save recovery, close with Reply plus next Ask and release the settled claim.

  In cross-role `spec-out` work, label material devlog questions with the decision owner or responsible role. Actual mentions require notification authority. [Cross-role guidance](../references/spec-out.md).

  Current links the question ID, blocked gate and resume action, directly or through an existing tracker. Trackers/designs/reports have no new questions or answer fields.

  Answers resume in the next round under a new claim: read the original field and later resolutions, then record the resolution in that round. Keep historical fields in place; unanswered gates still block dependent work. Waiting alone retains no claim and grants no completion, approval or gated delivery. [Routing and exceptions](../references/delivery.md#questions-during-work).

  New questions keep `Suggested default:` and its value in a separate indented paragraph, blank-separated from the question and single `- ans:` field; preserve history. [Format rule](../references/delivery.md#notebook-and-delivery).

- **Future work:** Ask to review backlog; select before execution. For already-chosen later work, send `append-rounds <work>` as a separate message for each batch.

  Each Reply is saved as its batch completes; the final receipt names the latest completed Ask, or inline-on displays all newly completed Replies in order before that receipt; include required notices from every newly completed batch in order.

- **Rename/archive** — Above 750 lines or on request, append all eligible older completed rounds to one adjacent `<notebook-stem>.archive.md`. Keep unresolved work and the latest completed round live. Update maintained citations, including the invariant registry, and preserve historical links with verified forwarding entries outside STATUS where needed. STATUS shows one archive pointer. Explicit notebook rename includes the archive. [Archive rules](../references/delivery.md#notebook-and-delivery)

- **Fresh folder:** `godev`; Git is optional: before setup writes, ask in chat (even with `inline-reply: off`) unless already explicitly chosen. Yes initializes Git; no continues without Git; no answer waits. Failures require inspected recovery; approval excludes pre-existing unrelated files, remotes and publication.

  Proactive setup requires no selected notebook, configured ag-dir, history or retirement. [Setup (setup.md, line 9)](../references/setup.md#first-time-setup) creates missing main/root backlog/empty registry and `artifacts/`, `features/`, `.tmp/` placeholders; adapts root config/resolved notebook, preserves existing/custom records and rejects unsafe paths. Managed feature initialization reuses shared records and creates only config/notebook.

  Approved Git initialization or eligible setup in an existing repository without commits creates one empty bootstrap, preserving staged/untracked contents even with auto-commit off. Explicit prohibitions skip it; other refs, unsafe Git state or commit failure stop. Existing HEAD is reused. The first ordinary task follows normal auto-commit rules. Bootstrap alone grants no push. See [empty bootstrap](../references/setup.md#empty-bootstrap).

  Successful `agf init` output shows only confirmation, the notebook path and the next step: add your request under Ask / A-002, then run `godev` in your coding agent. Setup details and the empty-registry notice stay in the notebook; accepted-guarantee changes still require normal notices. Archives, round documents and actual worktrees remain on demand. Off-record/feature rules prevail; no automatic Git initialization or rules.md copy.

- **Registry comparison:** Retain each authoritative registry’s physical path and original exact-byte/SHA-256 baseline (or absence) at first task read; preserve across recovery, saving needed bytes/retrievable snapshot reference in existing evidence before interruption.

  Compare before shared-record writes and closeout; inspect all content/format diffs, retain original baseline and record accepted updates. Reconcile foreign changes without overwrite/silent adoption; missing baseline/bytes stays a disclosed proof limit. Content changes get the mandatory notice; path-only moves get relocation notice.

  Hash equality proves bytes only; no self-hash, sidecar or runtime. [Policy (invariants.md, line 5)](../references/invariants.md#discover-and-reconcile).

- **Project rules:** Read the [shared baseline (project-rules.md, line 1)](../references/project-rules.md) plus optional local rules before work/review; no workflow activation by reading.

  Before starting or continuing optional work, identify the need or risk and what could change.

  Reuse completed or ongoing work.

  Stop redundant work safely and keep required checks, reviews and approvals.

  Setup or an existing project’s next work session adds missing host-only default session-start use of the `agentflow` skill, discovered, loaded and followed through that agent's supported skill mechanism, without fixing a host, path or installation scope; if unavailable, report the missing skill without assuming a path or auto-installing.

  Preserve owner overrides; report broken existing project-relative skill targets with a proposed correction, never silently accept/rewrite them; delegated workers/reviewers never activate from this directive. Later owner sessions need no `godev` when the host honors activation.

  Baseline reading may use installed/verified checkout-local source or host-supplied text; generated activation names the skill and leaves discovery to the host. Preserve existing overrides/custom paths; missing baseline defers shared-record writes/invariant or review acceptance; report the gap, continue independent authorized work.

- **Tracker labels:** Use `TODO` (not started), `DOING` (in progress, including checks/review/delivery), `BLOCKED` (cannot proceed; name blocker) and `DONE` (proved complete), e.g. `- [DOING] T-1 — Update activation`. Keep task IDs ordered; put goal/progress, Tasks, Recovery, then evidence links/update details. [Tracker contract (planning.md, line 1)](../references/planning.md). Verify the requested outcome and finish required delivery before marking `DONE`. [Definition of Done](../references/planning.md#definition-of-done)

- **Ask rounds:** Prefix every new Ask heading with standalone `---`, one blank line before and after, including initial and feature notebooks; preserve existing history. See [notebook rules (delivery.md, line 5)](../references/delivery.md#notebook-and-delivery).

- **Replies/reports:** [Clear answers and reports (writing.md, line 1)](../references/writing.md): brevity/formatting/terminology serve understanding. Every `design.md` and report of any kind starts with a brief, conversational, plain-language overview of the whole subject’s structure and operation, giving an unfamiliar reader a high-level mental model. Conclusions follow in plain words. The opening overview may be a short paragraph or bullet. Put each item in a long series on its own line, with nested bullets under a shared label.

  Give each prerequisite when it first matters. Open each block with its main point, then explain or qualify it. For actions, say who acts, what they do and what to expect. Check that readers can follow the explanation and act on it. [Writing method (writing.md, line 5)](../references/writing.md#choose-the-readers-path)

  Explain what readers will learn and why it matters. In long or multi-audience documents, put compact linked contents and purpose-based reading paths after the opening overview and any key answer, before detail: where to start, what matters and what can be skipped. Explain how the main parts help; short documents serving one audience need only a clear opening and headings. See [reading guidance (writing.md, line 11)](../references/writing.md#11).

  If you flag a devlog or report as unclear, wordy, too terse, or indirect, the agent revises it. With owner authorization to edit the writing guide, the agent can add a generic before-and-after example there with sensitive details removed. See [Writing corrections](../references/writing.md#writing-corrections-from-reader-feedback).

  In new CJK prose, use one space between adjacent CJK characters and English words or numbers, e.g. `檔內 Signoff 均不能 123 項比對`. Preserve quotations, code, exact identifiers, paths, fixed syntax and historical content. See [CJK spacing (writing.md, line 25)](../references/writing.md#25).

  Before every delivery, check that the intended reader can explain the result, relevant responsibilities, significance and needed decision/action without guessing or opening links; clarify or rewrite gaps.

  Prefer short Markdown lists for separable findings, requirements, comparisons, options and steps; keep prose where connected explanation helps. Use one concept per paragraph/item, usually 1–3 short sentences, with blank lines; lead each with its main point. Split long/multi-concept blocks before delivery; a single dense bullet fails too.

  Machine-only documents/skill prompts may be aggressively compressed without losing requirements, exceptions, safeguards, precision or correctness. When authoring or substantially revising them, prefer headings and short bullets, one separable rule per item; mixed documents follow each audience’s rule.

  Saved Markdown line links use `path#<line-number>`, never `path:<line-number>`, with document-relative paths, e.g. `[features.md (features.md, line 31)](../references/features.md#31)`; section links keep named anchors. In chat, follow host link requirements; otherwise use `#<line-number>` with verified checkout-root-relative paths, or absolute paths when the host cannot resolve relative targets.

  Never use report-relative `../` in chat. Wrap targets containing spaces in `<...>`.

  Keep a short lead-in with its request. Use meaning and structure to keep separate requests, corrections and subrequests distinct. Redact credentials first. Within each quote, replace line breaks, blank lines and adjacent indentation with single spaces. Quote the whole request if it fits, or the longest safe prefix within 100 Unicode code points including spaces and punctuation. Keep graphemes intact and preserve literal backticks without backslash escapes. Cut before an unmatched backtick left by truncation, mark omitted text with `...`. Keep the full Ask input. Link directly to the source Ask when the excerpt leaves the request unclear.

  External report/file answers quote each original question directly below its answer heading: at least the first 50 Unicode code points, or the whole question if shorter. Preserve wording and combined characters, mark omissions `...`, redact credentials and quote grouped questions separately. Keep document openings, Reply excerpts and history unchanged. See [Question context](../references/writing.md#preserve-formats).

  Cut repetition; list several documents as nested `-` items with blank lines.

  Immediately after the mental-model overview, every report gives conclusions, key findings, applicable recommendations/decisions and material limits before detail; split rather than cut required content; keep the opening complete across short blocks. Postmortems/root-cause reports also give causes/prevention immediately after the overview.

  Pass writing guidance to delegated report authors.

  Before consequential choices (including any changing accepted outcomes, guarantees or owner-chosen designs), explain requested/current and alternative approaches, who does what, retained/changed/lost capabilities and effect on the goal; name conflicts and distinguish tested behavior from assumptions/examples.

  Rewrite before asking if an unfamiliar reader cannot retell the work and consequence; respect settled decisions.

- **Unfinished handoff:** Keep work/authorization/recovery in the tracker, or Current without one; link canonical recovery from STATUS Current, keeping new Asks empty apart from owner input and honoring legacy Ask links. [Git delivery (delivery.md, line 68)](../references/delivery.md#git-delivery) retains claim/retry/failure safeguards.

- **Long-running work** gets a Reply and the next Ask when a phase passes its acceptance checks, required review and any applicable approvals.

  The host carries the original authority in Current/tracker and continues an authorized next phase in the same session.

  A verified project service can keep writing its own outputs.

  The phase Reply and final handoff give its last observed activity and time, live status and recovery links, remaining checks and [next checkpoint](../references/delivery.md#long-running-work).

- **Closed-round claim release:** Verify Reply plus next Ask; settle task-owned workers/operations and save unfinished authority, exact identities and next action before yielding. Owner-answer pauses, including approval gates, close/release the round; a task-owned process that may still mutate, failed persistence or unverified closeout blocks release. Non-question feature-lifecycle exceptions retain their rules. Release grants neither completion nor approval. Reacquire/reread before continuing.

  See [ownership, identity and refusal rules (session.md, line 31)](../references/session.md#notebook-ownership) and [prior-delivery separation (delivery.md, line 68)](../references/delivery.md#git-delivery).

- **Windows:** [Platform/runtime guidance (windows.md, line 1)](../references/windows.md); native/explicit Node entrypoints and verified npm Node shims use literal argv, Copilot stdin handles long prompts, CRLF bytes stay intact and unknown process observations retain claims. Unsupported custom wrappers need an explicit entrypoint. Native Windows execution needs its own proof.

  Alternative cleanup needs same-volume recycle/restore proof and must refuse permanent deletion of the actual checkout.

- **Test-first development:** For executable behavior changes, use test-driven development (TDD): run a focused test that fails for the intended missing or wrong behavior, make the smallest passing change, then refactor while tests keep passing.

  Documentation, mechanical and test-only edits need relevant checks. If a meaningful pre-change test is infeasible, record the reason, alternative proof and remaining gap before implementation.

  Claim TDD only after observing the intended test fail before the change and pass afterward. See [Task checks](../references/work.md#execute-and-checkpoint).

- **Web checks:** Default to Stagehand automation code and Browserbase `browse` CLI Chrome operations ([official browser skill](https://github.com/browserbase/skills/blob/main/skills/browser/SKILL.md)); owner/project preferences override.

  Stagehand/`browse` control real browsers without plugins/connectors; missing plugin access does not block them. Read the rules before tool selection; check actual prerequisites/startup before reporting a blocker, respecting explicit higher-priority restrictions.

  [Browser testing (browser-testing.md, line 1)](../references/browser-testing.md) covers session ownership, access authority, and journey evidence. It grants no new permission or advisor.

  For an authorized [headed retry (browser-testing.md, line 15)](../references/browser-testing.md#headed-retry), retry a headless site block once if the site allows it. Use a small temporary window sized for the task and display, preferring the top-left of an external display. Minimize promptly for unattended retries.

## `ag.json` → `switches` — alphabetical

Below: **values → effect; missing-key default**. Edit named keys explicitly. Config lives at `<checkout>/<ag-dir>/ag.json` for existing/new projects; `.agentflow` is the default. Discovery matches the file parent to its declared ag-dir and stops on ambiguity.

Feature and Looper share discovery. A sole canonical `.agentflow/ag.json` allows broken samples under `examples/`. A broken potential project file, conflicting declarations or an unsafe config path stops discovery.

Omit `ag-dir` for the default. Explicit null is invalid. [Discovery rules](../references/configuration.md#discovery-and-validation).

Settings can contain private values. The host inspects them locally and reports needed nonsecret fields or hashes/status; it does not print whole configuration or hook files.

Supplied `schema-version` must be JSON integer `15`; future revisions increment it independently of the package version. Required `saving-mode` and `save-evidence` accept `on|off`; setup/migration adds `off` only when missing, preserves valid values and stops on invalid values. Other missing fields use defaults; complete current reads write nothing. The installed [bundled template](../assets/.agentflow/ag.json) defines the target; higher schemas stop, independently of remote releases.

Known predecessors migrate on owner-facing host reads, preserving valid choices and unknown/comment keys. Unknown/newer schemas and ambiguous or lossy changes require a decision.

A sole legacy config at the root or old default location can relocate safely to the configured ag-dir under owned migration. Multiple sources or candidates stop migration, even when identical.

Legacy fields also require mapping/reconciliation under supported current stamps; unknown/newer stamps still stop. Infer missing V8 defaults only with proven V8 provenance: absent `threeways` becomes `better`, explicit tiers survive. Originals stay in private backups outside Git/discovery; evidence holds safe references only.

Recognized Agentflow 8 configurations use the separate [legacy migration (legacy-migration.md, line 1)](../references/legacy-migration.md); only lossless, authorized cases proceed automatically. Unsupported old approval/restriction, ownership, queue or integration decisions pause the affected migration.

Compare [Agentflow 8 and 9](agv8-agv9-comparison.md) before changing installations. Schemas 9/10/11/12/13/14 and `aglite-5` migrate to 15 with required saving-mode and save-evidence; old omission keys retain their meaning.

Old `skip-plan: off` becomes `plan-mode: optional`; `on` becomes `off`, which permits needed trackers. Init, terminal feature commands and looper run require the host to handle recognized legacy settings even when the schema number is current. See [migration (upkeep.md, line 5)](../references/upkeep.md#automatic-migration).

- **`ag-dir`** — Safe checkout-relative directory → configuration and record location; default `.agentflow`. No `..`/symlink escape. Explicit edits relocate config safely; records need separate move authority.

- **`auto-commit`** — `on` (default) commits verified task work, then automatically commits eligible staged, unstaged and non-ignored untracked changes across the checkout separately, including pre-existing edits. The final status check accounts for any remaining paths. `off` disables automatic delivery commits. [Git delivery](../references/delivery.md#git-delivery)

  Eligible first setup or explicit main-rooted new-feature also authorizes one empty bootstrap in a verified repository without commits, even when off; explicit commit prohibitions prevail. Bootstrap alone grants no push.

- **`auto-push`** — `on` (default) pushes authorized commits to the verified remote and branch. Other contributors’ and unknown-origin edits need separate push authority. `off` disables automatic push. [Git delivery](../references/delivery.md#git-delivery)

  If a push would include one of these local-only commits, Agentflow skips the entire push and tells you why.

- **`gate-design`** — `on`: await design approval before implementation; `off`: no added gate. Default `off`; requires a design under optional/must; conflicts with `plan-mode: off` and stops dependent work for a choice.

- **`gate-risk`** — `off|high`, default `off`. In the target’s committed config, list exact branches in `protected-refs`. High-risk advancement requires owner approval of the checked candidate and action. Terminal feature merge and looper defer enabled targets to the host. Changed policy, candidate or target tip invalidates approval. [Approval procedure](../references/planning.md#protected-branch-approval)

- **`gate-tracker`** — `on`: await checked-result approval before final delivery; `off`: no added gate. Default `off`; the gate applies to task trackers, with an exception for trackers used only to store pending batches. Feature integration prerequisites remain.

- **`inline-reply`** — `on`: full saved answer in chat; `off`: short receipt. Default `off`; preparation execution choices still appear in the final visible reply before the receipt. Other answers require explicit chat/terminal display requests. “Show me”, output examples and future-output changes do not.

  `full-explore` explicitly requests the local entry path, first steps and coverage limits in chat even with `off`.

  Verify saved answers silently; explicit answer display and `on` still end with the two-line receipt. Notices, unfinished work, the pre-setup Git choice, taskless setup and actual feature handoffs retain their operational rules; hypothetical handoffs stay saved.

- **`notebook-name`** — Safe filename under ag-dir → notebook; default `<short-dirname>.devlog.md` from the physical checkout root/session folder: lowercase ASCII, non-alphanumeric runs → `-`, trim, cap stem at 32 characters, trim trailing `-`; empty → `devlog.md`. New configuration saves the generated name.

  No paths or `.owner` suffix; explicit/feature routing prevails.

- **`omit-asker`** — `on`: omit owner name from new Ask headings; `off`: include it. Default `on`.

- **`omit-run`** — `on`: omit RUN milestones; `off`: record them. Default `on`; follow save-evidence for proof storage.

- **`omit-wip`** — `on`: recovery elsewhere; `off`: WIP every ten active minutes, before context reset/unfinished handoff. Default `on`, including the setup template.

- **`plan-mode`** — `must`: design.md + tracker.md before actual task edits; `optional`: create when warranted (default); `off`: no new design, tracker when needed.

  Existing contracts/checks/review stay required; idle/off-record/setup/lifecycle/Q&A/staged batches create no records just from this setting.

  Explicit owner task instructions and fast-lane creation waivers prevail. Gate-design on + off stops for a settings choice.

- **`plan-order`** — Complex already-needed planning, including plan-writing advice and task grouping; default `external`. Simple understood low-risk plans use the host without probes. Judge uncertainty, consequential tradeoffs, coupling and risk, not task/group count or required records; record one reason and reassess new complexity.

  Explicit task planning routes/provider/independence requirements and configured `3ways` prevail; configured `host` stays direct. Retain required review, contracts and gates; reuse matching plans/review/checks and concise evidence. Interviews/evidence gathering keep ordinary advice rules. Fast-lane uses host unless you explicitly select another task planning route.

  Worker routes prefer Claude initial drafting, then Codex evidence-backed challenge/correction/final synthesis within the selected route’s controls. Disclose unavailable preferred roles; explicit requirements stay binding.

  Start at the selected value and record inspected failures: `3ways → external → native → host`, `external → native → host`, or `native → host`; `host` is terminal. `native` means internal fresh-context planning. Invalid settings and explicit constraints still block incompatible fallback:

  - `3ways` — Same as explicit `3ways`: blind Claude/Codex drafts → reciprocal comparison/debate → Codex final synthesis/technical decision. Retain dissent; only exact dual acceptance proves consensus. Missing required participation/valid blind drafts stays provisional.

  - `external` — Claude CLI draft, then Codex challenge/correction/final synthesis; Codex host participates directly. Missing Codex preserves the usable draft with a disclosed limitation unless explicitly required.

  - `native` — Fresh native drafter, prefer Claude then Codex challenge/synthesis using supported native/direct-host controls; label actual/missing roles, no silent CLI escalation.

  - `host` — Direct active host, no probes; disclose host authorship and missing preferred roles.

- **`pretty-print`** — Default `on` formats new or revised Chinese and English Markdown prose with the bundled Node.js 20+ tool. `off` skips formatting. If neither key is present, use the default. Migration renames `auto-format` and preserves its value. Conflicting values need a decision. Preserve quoted input, fixed formats and history. [Markdown formatting (writing.md)](../references/writing.md#markdown-formatting)

  Grouped standalone links go on separate lines.

- **`review-order`** — Ordinary order; [planner diversity (review.md, line 106)](../references/review.md#inspect-the-finished-result) prefers a different family from the known principal planner, then another supported configured model, for already-required separate review. The host may reselect ordinary defaults with disclosure; task-level hard constraints prevail, and repeated family/model remains allowed with a disclosed limit.

  - `external` — Counterpart CLI → fresh-context native → labelled host fallback; default.

  - `native` — Native → counterpart CLI → host fallback.

  - `host` — Host directly; no worker probes.

- **`save-evidence`** — Required `on|off`, default `off`; setup/migration adds missing `off`, preserving valid values; invalid values stop. Terminal commands require host migration for missing keys. `off`: skip optional round-evidence writes and recovery reads. Keep files produced to do the work, and save already-needed drafts verbatim across all operations and routes, including drafts produced only in-session. Avoid alternate proof sinks. `on` saves only useful minimal evidence. Existing files stay untouched; explicit inspection/deliverable requests prevail for their scope. Checks, review, approvals, essential pending state, Brownfield gate records and required lifecycle/looper/migration/release records remain. Missing proof requires rechecking, never assumed success. Enabling is prospective. [Storage policy](../references/session.md#evidence-storage).

- **`saving-mode`** — `on`: load [saving mode (saving-mode.md, line 1)](../references/saving-mode.md) for minimum sufficient prose/records, fewer optional documents and valid-proof reuse; `off`: normal behavior. Required; setup/migration default `off`, existing values preserved. Routine 100–200 words is a soft target; explicit detail, comprehension, safeguards, required records/checks/review, gates and deliverables prevail. No model/route changes or retroactive restoration. [Compare the four combinations with save-evidence](AG-GUIDE.md#save-evidence-and-saving-mode-together).

- **`use-lang`** — Locale tag, e.g. `en-us`, `zh-TW` → language for new user-facing text, including template/scaffold labels, notices and receipt `Updated`; default detected OS locale, then `en-us`. English prompts/assets supply meaning.

  For `zh-TW`, render `STATUS` as `狀態`, `Questions`/`None` as `問題`/`無`, WIP `Checkpoint` as `進度檢查`, and receipt `Updated` as `已更新`; `en-us` stays English. The initializer can reopen either heading without rewriting the notebook.

  STATUS field labels also follow the locale: `Checkout` becomes `工作目錄`, `Current` becomes `目前工作`. English field names are examples to translate, not fixed tokens. Reuse locale labels; preserve machine tokens, input/history and established artifact languages.

  Machine-facing instructions, repository agent directives and native/external worker prompts stay English regardless of OS/configured locale. Preserve quoted inputs/source; specify user-facing deliverable language separately, including worker reports. Mixed documents follow each reader’s rule. Explicit user-facing target language prevails; input language alone does not switch it. [Locale policy (configuration.md, line 5)](../references/configuration.md#discovery-and-validation).

Planning/review constraints and required independence prevail over routing. Unsupported selected model/effort needs a decision. Empty answers/defaults grant no approval. Git switches grant no publication authority.

Drafters use their selected advisor role, otherwise `threeways`; Codex blind drafting/challenge/synthesis uses the existing challenger binding and `threeways` tier. Result review/final-audit uses `acceptance`.

Missing native roles inherit host defaults; missing external roles use transport defaults; selected looper roles/routes must be configured; the bundled/root roles include `product-docs: better`. Worker model/tier choices: [worker settings (review.md, line 15)](../references/review.md#worker-settings).

To use a custom label such as `fast`, set it on the role under `pipeline-roles` and add its `model/effort` pair to the selected `model-family` group.

Validate the selected review route's ordinary settings before considering another model for planner diversity. Missing, invalid or unsupported selected settings need a decision; another model cannot bypass them.

For diversity, the principal planner is the final synthesizer making substantive planning choices/corrections, otherwise the initial drafter; record both. A cosmetic synthesis label cannot reassign authorship.

Another alias or effort value does not establish a different family/model; unknown or repeated identity remains allowed with a disclosed limitation.

Explicit task provider/model/effort, privacy, read-only and independence requirements prevail. Usable separate routes precede host fallback; host review does not prove independence, and required independent review under host order uses a fresh native context.

Looper routes and saved attempt selections keep their explicit settings. See [review selection (review.md, line 106)](../references/review.md#inspect-the-finished-result).

New configurations use `gpt-latest-<family>/<effort>` or `claude-latest-<family>/<effort>`. Example: `gpt-latest-sol/high` selects the newest discoverable stable Sol model supporting high effort. A literal pair pins both values. Lookup happens at dispatch, preserves settings and blocks if no match can be verified. Retries use the saved pair. Standalone looper supports selectors on Codex and Claude CLI routes. Use literal pairs for other looper routes. [Worker settings (review.md, line 15)](../references/review.md#worker-settings).

## Copilot selection

For a Copilot host or selected route, load [Copilot (copilot.md, line 1)](../references/copilot.md).

For host-led production of HTML lessons, standalone images or graphics, 2D or 3D assets, animation, audio or video, keep the host settings and delegate implementation to Astra at medium, then Opus at medium. [Visual implementation routing](../references/work.md#visual-implementation)

Optional `native-workers` binds `planner`, `challenger`, `implementation`, `acceptance` to `{ "model-family": "catalog", "agent": "optional-verified-preset" }`. Pairs stay in catalogs; roles select tiers; task overrides precede validation.

Absent bindings retain current resolution. Explicit looper routes and saved attempts prevail.

Selected external profiles and looper routes support `copilot`; default Codex↔Claude routing remains. Verified Copilot sessions may share transport with fresh independent contexts and observed-family/model diversity preference; unknown/repeated family is disclosed.

Pinned model/effort needs actual supported controls; native editor proof, CLI outcome and effective provider effort are separate observations. No CLI substitute for an absent native host. [Worker schema (review.md, line 15)](../references/review.md#worker-settings).

## Product documentation

Update affected maintained guidance with accepted behavior changes, including fast-lane/skip-review; no impact means no doc record. Reuse reader roles in existing pages, one owner per changing fact and checked summaries/examples/translations.

Optional multi-doc map: existing index or `<ag-dir>/doc-ledger.md`, default `.agentflow/doc-ledger.md`; private maps are not shipped dependencies. Check affected contradictions, links and necessary journeys/distribution; missing proof stays unproved. Ordinary host updates need no advisor/full audit; `advisors: product-docs` requests focused advice. [Maintenance (product-docs.md, line 1)](../references/product-docs.md).

Within authorized first-suite/new reader-role work, substantial page/journey rewrites or full passes/handovers, follow [authoring methods](../references/product-docs-authoring.md): reader gaps → durable answers/checks, first success, actor/artifact/trust explanations, complete in-scope references and labelled simulated reader checks. Advice uses the same scope trigger; ordinary changes cover affected facts and implicated confusion only, reusing task evidence.

CLI terminal reports highlight failures in bright red, concerns in yellow and next actions in cyan when the output stream is a TTY. `NO_COLOR` or `TERM=dumb` disables color; saved reports and piped output remain plain text. Failure summaries lead with blockers and next action before output details.
