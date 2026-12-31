# Work

Use [records](records.md) throughout recorded work. Private work uses authorized context only. Never access the notebook or leave workflow files in private mode. Keep required checks, gates, review and chat risk disclosure. Stop conflicting obligations before effects.

## Decide before edits

Understand the outcome the user wants and what must remain unchanged. Distinguish their goal from a proposed solution. Resolve uncertainty from available evidence. Ask only when plausible interpretations would materially change the outcome and no safe, reversible choice is available.

For product changes, after required intake try the main user journey on the existing artifact first when feasible. Use authorized representative state, including existing users or data. Identify what success looks like and what must survive. Respect accepted constraints. If they defeat the outcome, surface the conflict instead of silently changing scope. When materially different designs remain plausible, compare cheap reversible trials on that journey before committing.

When plausible readings change acceptance, find one concrete case that separates them. Resolve from evidence or ask the smallest decisive question with a recommendation before committing to a business rule. Three labels can have one rollback, a one-line payment change can cross a sensitive boundary. Preserve all explicit planning triggers. A challenge calls for checking the evidence, not automatically changing course. For creative decisions follow [review](review.md#creative-routing). Use [3ways](threeways.md) when selected or requested.

Apply [shared rules](project-rules.md) before proposing a solution. Trace the latest request, corrections, non-goals and approvals to observable results. Inspect callers and failure paths. Resolve facts from authorized sources. Show consequences when asking for a necessary choice or approval. Apply [invariants](invariants.md) and [verification](verification.md) before choosing architecture.

Check scope before drafting or delivering plans, before edits, before expanding work or restrictions, and at delivery. Use the design’s Minimality check or reason in place even with planning off. No command or substitute document.

- Trace each behavior (including defaults and restrictions), significant cost, safeguard and acceptance criterion to the request, accepted decisions, contracts or required protections.
- For deterministic steps prefer a verified existing CLI or helper that covers the task and preserves safeguards. Check its outcome instead of reimplementing the steps. Investigate failures or uncovered cases before adding logic.
- Try omission and reuse first. Keep related logic together. For each added layer identify who would encounter which concrete failure without it. Count implementation, coordination, proof and upkeep. Preserve recovery.

When work drifts, revisit the first unsupported decision. Remove only your unnecessary changes, including derived tasks, tests and settings. Preserve history, foreign work and independent safeguards. Recheck affected behavior, reviews and approvals after material changes to scope, safeguards or tradeoffs. Investigate gaps and pause only dependent work. If a coupled fix lacks authority for any part, pause that fix, explain the consequence and request only missing permission. Continue independent work.

Compare actual behavior, actions and diff to the request both ways, including callers, defaults, writes, external calls and dependencies inside allowed files. Distinguish task checks, integration and release. Claim release only with authority and observed deployment.

Follow [review](review.md) routes and explicit executor/model/effort choices, including small original design choices. Keep trivial edits, simple questions and tightly coupled work local unless routing requires otherwise. Add optional roles only for distinct expertise or independence. Request concise evidence and unresolved risks. Host owns scope, decisions, integration and communication.

Prefer dispatching independent assignments in parallel when it saves time. Batch independent reads, searches and other tool calls where supported. Bound concurrency and output, inspect every result including failures, and parallelize writes only when safe and disjoint. Sequence dependencies, approvals and result-driven follow-ups.

- `plan-mode` optional by default. One understood reversible outcome may use devlog alone. Count independently acceptable or reversible results, not edited files. Multiple outcomes, delegation or interruption need tracker.md first. A single bounded append batch or brief read-only consultation alone does not trigger a tracker. Preserve all other triggers. Multi-part behavior changes need design.md. Login, permissions, private data, deletion, payments and external sends need both plus independent adversarial review of the changed boundary.

- `must` requires both before edits. `off` prohibits new designs including substitutes, permits needed trackers. Keep existing contracts. Explicit owner directions override settings only within scope. A plan-only request stops before implementation. Requesting both plan and work authorizes both subject to gates.

- `gate-design` and `gate-tracker` default off. Design gate on requires owner approval of the exact saved design before implementation. With `plan-mode: off` name both keys and values, stop dependent edits and ask whether to enable optional planning and retain approval or disable the design gate and proceed without a new design. No silent change.

- Tracker gate on with a task tracker pauses after passing checks and review, before completion Reply, delivery commit or push. Pending-batch storage alone never triggers it. Save the checked revision, question and recovery, close the waiting round and release settled claim. On explicit approval resume in receiving Ask. Renew affected checks, review and approvals after material change. Preserve separate [protected destination](git.md) and [merge](features.md) timing.

When planning, tracking or saving evidence, use [planning](planning.md) before the first dependent action.

## Execute and checkpoint

Use product toolchain and CI. Read [specialists](commands.md) before asset, visual or browser work. Update affected maintained product guidance. Run [verification](verification.md) and repair in scope.

Number RUN and WIP independently from 001 per Ask, continuing on resume. Before Reply only. Use actual local times and localized labels. Each omission defaults on independently.

- `omit-run: off` → `## [RUN-NNN] Event — YYYY-MM-DD HH:mm:ss ±HHMM (A-NNN)` at substantial completed milestones. Immediately record material blockers, decisions or recovery changes before dependent actions. Batch routine steps. Save remaining facts once before Reply. No technical proof or transcript.

- `omit-wip: off` → `## [WIP-NNN] Checkpoint — YYYY-MM-DD HH:mm:ss ±HHMM (A-NNN)` every ten active minutes and before reset or unfinished handoff unless Reply ready. Use `**Finished:**`, `**Running now:**` with observed handles, `**Still to do:**` including blockers, `**Next work action:**`. Inspect handles, records and scope first. Link tracker and enabled proof with failed/unverified `[ ]` or N/A reasons. On, refresh Current or tracker at those same boundaries.

Promptly close each independently deliverable accepted phase with refreshed STATUS, Reply and next Ask, even with omissions on. Preserve every remaining outcome, original authority, gates, last verified activity/time, live status and next checkpoint via Current/tracker. Settle writers, reconcile delivery, rebind own claim, reread receiving Ask and continue authorized foreground work. Phase delivery alone triggers no final commit. Before yield close the exchange or refresh Current if already covered. Never manufacture an empty round.

Report progress by usable outcomes and remaining blockers. Task counts are not product readiness. Use observed timestamps only. Link existing evidence instead of duplicating it.

## Accept

Apply [acceptance and result review](accept.md) in full before delivery.
