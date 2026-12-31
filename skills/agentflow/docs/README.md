# Agentflow

[繁體中文](README.tw.md)

Unzip the whole agentflow directory into an authorized skill discovery root. Keep its name and hidden assets. Use Node 20+ and Git. From the extracted folder run `npm test`. No dependency install is required. Invoke `node /absolute/path/to/agentflow/scripts/agf.js` or expose the package binary as `agf`. For shell directory handoff inspect `agf shell zsh`, bash or powershell and check for conflicts before sourcing. Keep ag intact. Verify any existing agf binding points to this version.

For a fresh project install the skill first under `.agents/skills/agentflow` (Codex) or `.claude/skills/agentflow` (Claude Code). From the project root in a terminal with a Git identity and Git write access, run `node .agents/skills/agentflow/scripts/agf.js init --lang en-us` once. Substitute `.claude` for `.agents` for Claude Code. This initializes Git if needed, prepares the exact local marker exclusion, adopts AGENTS.md and CLAUDE.md and commits setup files. Start a new session. Stop on conflicts or missing access; never fabricate a marker. Existing setups retain their configuration and instructions. Git local exclusions do not travel with clones. Use one workflow per session. To roll back, stop writers, preserve work and claims, then restore the prior skill and startup instructions.

- Start with the simplest change that meets current requirements. Check scope and safeguards during planning, implementation, recovery and review, even without a design or `simple-check`. Optional suggestions do not authorize work.

- Keep durable evidence in artifacts/A-NNN/ beside its notebook. Preserve legacy files.

- Direct reliance questions and material safety warnings get a short chat notice even with inline-reply off unless explicitly suppressed. Publishing records needs separate permission for the destination. For feature pushes use `--publish-records` only with that permission. Without it a local merge may finish with push pending.
- New projects default to `zh-tw`. Use `--lang en-us` for English. Start an owner request with `noag: <task>` to skip Agentflow for this session and its delegates. Other project rules remain in force. Unlike `nolog:`, this skips the workflow itself. Existing repositories retain their settings and startup files. For an authorized upgrade copy the scoped Agentflow block from a fresh init into both host files in place of the old block.
- `godev` resumes work. A question is captured in the active Ask. Read its saved Reply at the receipt path. Set inline-reply on to see it in chat. `nolog:` keeps the request off the record.

- To comment on a local Markdown report created or updated last round, start a new line with `+jx: Please add an example`.

  The next `godev` checks registered reports automatically and verifies who wrote each note before acting.

  For older reports, give the file path.

- Original creative work and consequential architecture use Opus/high first. Factual comparisons, verification reports and routine corrections stay local. Explicit model choices and required reviews still apply.

- Ask for `3ways` on a plan to have Claude and Codex draft independently and challenge each other. Verify selected model and effort controls first. Planning grants no implementation. `spec-out` produces a specification. `simple-check` inspects a plan. `deep-review` inspects a result.

- Use `append-rounds` to queue later work. `brownfield` follows existing behavior before changing it. `design-sync` asks before synchronizing each item. `eli5:` treats the rest as lesson material.

- Ask for [`full-explore`](../references/full-explore.md) in chat to get a local handover index, code and test references, diagrams and an offline interactive walkthrough. Resume with `godev`. For an unrecorded walkthrough use `nolog: full-explore` and supply the stopping context when resuming. The walkthrough does not edit the product, contact services, check releases, commit or push.

- `agf newft blue` creates a feature. `agf mergeft blue` integrates it, `agf dropft blue` abandons it subject to safety checks. Retain the worktree until verified cleanup. Terminal feature records support English and Traditional Chinese. Linux retains the checkout under the common Git directory.

- For GitHub Copilot CLI start with `copilot --deny-tool='read(ag.json)'` on a version supporting file rules. Allow the local Node probe. This prevents built-in file reads of the settings file. It cannot filter shell output. Keep secrets outside project settings. See [copilot.md lines 3–11](../references/copilot.md#L3). Standalone agf-looper owns parallel queues. It is optional.

Review [work and approvals](../references/work.md) and [Git delivery](../references/git.md) before rollout. Both automatic commit and push default on. Review the applicable destination and permissions before beginning. The design and tracker gates default off. Review and verification still apply. Omission switches only control recording. Disabled optional evidence never suppresses a required draft.

When you and the agent edit the same file for a task, the agent commits your changes together, including any uncommitted questions and replies in the devlog.

Files you alone create or edit stay out of automatic commits.

Unrelated edits and their staging stay intact.

If the agent cannot safely separate them, it leaves the affected changes in place and explains why.

A single unrelated or unverified outgoing commit blocks the entire push.

## Settings and recovery

switches.assist-mode defaults to mid. Low keeps records, delivery, binding policy and explicitly requested advanced actions. Off disables ag. Enforce independent policy in project instructions or CI. writing-guide defaults on. Off preserves locale, format and exact inputs. Missing keys need no migration. Settle claims first. With authorization replace only the generated unconditional project-rules sentence in old AGENTS with conditional skill routing. Preserve custom instructions and restart to clear context. Update interval is seven UTC days.

On macOS, standard notebook finish retains each verified closed owner marker under .ag-released/ next to the notebook. Keep this private, Git-ignored directory out of exports. It grows by one small file per closed round. Feature checkout cleanup still requires Trash.

On Linux read restore.json beside retained checkout. Run git worktree add --detach NEW REF and verify HEAD against expectedTip. Compare retained files and selectively restore dirty content excluding .git. Preserve private refs and backups. Never mirror push. On interruption inspect git worktree list, branch and ag-retained-* before an identity-checked retry.

Run `agf route` in the physical project root to inspect mode without reading the notebook. Only off, low and mid are supported. Low can invoke advanced commands once without changing the project default. On live changes stop at a safe boundary and preserve ownership and pending approvals. Use a fresh session after reducing assistance. See [records](../references/records.md) for notebook.js, [delivery](../references/git.md) for candidate inspection and [setup](../references/setup.md) for update reservation.

## Upgrading an existing v9 or v10 project

Keep the prior skill, stop writers, resolve outstanding claims and queues and back up the checkout. Run `agf migrate --check` from the physical root. Current settings need no rewrite. Check older startup instructions, hooks, roles, exact local marker exclusion and separate Looper compatibility even with schema 15. If migration-required, only after confirming authority, clean tracked settings and an idle main notebook, use `agf migrate --apply`. Backups in ~/.agf-backup-* are sensitive. No automatic commit or push. On blocked or interrupted work, keep all evidence and follow [migration](../references/migration.md). Never re-init, remove claims or replay queues. Check route, repeat the check and verify a fresh godev handoff. Restore only after stopping writers, verifying the expected hash and reconciling changes.

Use a new + entry in the last empty Ask before /clear and godev. Direct owner prefixes noop:, off: and skip: mean nolog: for that request only. Use noag: for the session. Host logs are independent. Specify interview cadence with spec-out.

For 9.2.5, stop writers and back up all installed skills outside the repo. Replace complete skills, never merge templates or re-init. Preserve project records. Reconcile old in-repo templates against originals. With ownerExclude true and settings false, authorized migrate --apply only adds a missing local Git owner exclusion. Recheck before resuming.
