# Adaptive verification

Use within existing planning, implementation checks, result review and deep review; add no stage, worker, gate or authority. Apply task modes, selected routes, required independence, access controls and [evidence storage](session.md#evidence-storage). With storage off, assess in context without substitute proof records. Inline looper copies use the supplied constraints; links do not require outside access or grant nested dispatch.

## Choose a discriminating check

- Screen affected behavior for applicable guarantees, including registered invariants. For each consequential accepted outcome, AC or invariant still unproved, name a plausible violation and the cheapest discriminating check. Derive expectations from accepted requirements; resolve material unstated intent and challenge weak or self-confirming checks. Reuse matching proof when it closes the gap.

- Match method to failure mechanism, consequence and uncertainty, not file type, line count or available tools. Reviewers challenge implementation and test strength; host verification/acceptance remains required. Mid/high and explicit deep review retain their existing triggers/routes. Tool failures, flaky results, missing checks and inconclusive output are not passes.

- Prefer existing approved tools/fixtures; a safe manual equivalent may suffice. Review-only work remains read-only; request host probes when restricted. Mutation, crash or destructive probes require isolated disposable fixtures/copies without live effects. Persistent tests/fixes need implementation authority; installations, dependency changes, external access/uploads/sends and paid operations need applicable authority. Missing required tools/access leaves a named gap, never an invented pass.

## Tool discovery

- Check project manifests, lockfiles, test scripts and CI for suitable tools and versions. For a named gap, verify candidate fit, version and availability through local configuration and version-matched official docs when access is authorized. Use an adequate approved fallback or report the gap if unavailable or unauthorized.

- Consider XState for executable JS/TS models and generated test paths, Stately Studio for visual statecharts, the project's property-test library for generated inputs/events, and isolated targeted mutation to test detection of a plausible fault. Consider TLA+/TLC for consequential ordering/recovery gaps and supported deductive tools for precise proof obligations. Examples grant no dependency, installation or data-transfer authority.

## Subsystem audits

- In an authorized subsystem audit, screen scoped entries in the [canonical invariant registry](invariants.md#discover-and-reconcile) (default: sys-invariants.md) and infer candidate guarantees from requirements, code and tests. Confirm material unstated guarantees before treating them as requirements. For each accepted guarantee in scope, identify applicable behavior and give a real-code check, reproducible counterexample or explicit proof gap under evidence rules.

- In that audit, search relevant issue/fix history for serious or recurring bugs; map existing regressions and identify reproducible uncovered cases. Report bugs reproduced on current code as defects and fixed bugs without coverage as test gaps. If authorized to add a test for a fixed bug, confirm detection in an isolated copy of the pre-fix revision or with an isolated equivalent fault where feasible; otherwise disclose the limit. Apply the regression rule below. Read-only audits return findings or host probes. State the history searched and any unreproducible cases.

## Select by failure mechanism

These are alternatives, not mandatory stages. Use the smallest adequate check; deepen only for a named remaining gap.

- **Examples/static/regression:** ordinary assertions and existing static checks for concrete expected results, caller/API contracts and known regressions. Exercise the supported entry and retained/reloaded result when relevant; mocks alone cannot prove actual wiring or external receipt.

- **Properties:** general requirement-derived rules over meaningful inputs, such as round trips or preserved totals. Generate/reduce/replay failures when useful; assert the required value, not a weaker property satisfied by a wrong implementation.

- **Differential/metamorphic:** compare against a credible independent reference or a justified relationship between related inputs/results. Shared bugs or an unjustified relationship defeat the oracle.

- **Fuzzing:** malformed/unexpected input at parsers and trust boundaries, with meaningful assertions or fault detectors. Fuzzing does not discover business intent. Use existing [security](advisors/security-scan.md) guidance for implicated trust/data flow.

- **Targeted mutation:** when assertion strength is uncertain, deliberately inject a plausible consequential fault in isolation and check detection. Investigate survivors; equivalent mutants need no changed behavior. No universal score, mutation pass or refactor target.

- **Integration/faults:** real entry points, dependencies, persistence and user journeys; controlled scheduling, bounded load, duplicate delivery, lost responses, restart and crash injection for implicated non-atomic boundaries. Sequential tests do not prove races covered. Affected web journeys retain [browser testing](browser-testing.md).

## State and ordering

- Before changing state-dependent behavior, derive a small transition list from accepted requirements in the design or in context. In any review of in-scope state-dependent code, including standalone review, reconstruct actual transitions, guards, rejected events and effects from code. Compare permitted and actual transitions in both directions; check consequential differences and state material uncertainty about expected behavior. Use hierarchical/parallel statecharts only to clarify interactions. Make scattered transitions explicit in code when they cause defects and refactoring is authorized; no framework migration follows.

- Identify states, events, guards, side effects, in-flight operations, persisted versus in-memory state, terminal/rejected/ignored events and ownership generations where relevant. A missing transition can be an intended reject/ignore; missing material intent requires a decision, not an invented defect or requirement.

- Use stateful/model-based tests against actual code and a simpler independently justified model when sequence behavior needs proof. Exercise invalid actions as well as legal sequences; generators restricted to valid actions cannot prove rejection. Control relevant scheduling/crash points separately. Retain reduced failing sequences/replay inputs only under the applicable evidence rules or authorized regression tests.

## Functional core and imperative shell

- Prefer deterministic decision functions for new or substantially rewritten consequential logic: business rules, money, permissions, data integrity and consequential transitions. For lifecycles, use a shape such as `transition(state, event) -> { next_state, effects }`. Pass time, randomness, IDs and observations as data. Keep I/O, persistence and effect execution in the shell; feed effect results back as data.

- Run applicable architecture checks; add a focused boundary check only when authorized and useful. Review for I/O, hidden nondeterminism and business decisions crossing the boundary, including through allowed imports.

- Check the core with requirement-derived examples and mock-free properties, including relevant rejected inputs and sequences. For consequential money or permissions, prefer an independently derived model and targeted mutation when they expose a plausible missed violation; use cheaper proof covering the same risk. Reserve formal methods for precise remaining obligations.

- Check shell ordering, idempotency, duplicate results and crash/restart between saving and executing at relevant persistence/effect boundaries. Replay authorized recorded inputs when useful to recheck core invariants; replay covers observed sequences and grants no logging or retention authority.

## Formal methods

- Select only for a precise consequential guarantee whose remaining gap justifies the work over cheaper checks. Model checking (e.g. TLA+/TLC) suits coordination/interleavings; deductive verification (e.g. suitable Dafny code/contracts or TLAPS obligations) suits supported theorems/kernels. These do not automatically verify arbitrary repository code or require one tool before another.

- State the property, expected violation, assumptions, model/contract, relevant bounds and implementation-correspondence check before use. Safety forbids bad states; liveness promises eventual progress and needs explicit scheduling/delivery/recovery assumptions. Do not assume away the failure under review.

- For model checking, inspect actual enabled properties, configuration, bounds, search mode/completion and tool diagnostics. A completed finite exhaustive search supports only that explored model under its assumptions. Sampling/simulation, timeout, omitted properties or unjustified pruning cannot establish full configured coverage; justified reductions retain their stated proof limits. A diagram or counterexample-free partial run is not a pass.

- For deductive proof, require meaningful pre/postconditions, invariants, assumptions and discharged obligations. Report exactly the theorem established; unbounded/temporal claims require support for those claims. A weak contract proves only its weak statement. Failed verification can mean insufficient proof guidance, not a concrete code counterexample.

## Model and implementation

- Derive expected properties from accepted requirements independently of code extraction; then map modeled actions, guards, effects and atomicity/persistence boundaries to real implementation. Preserve interleavings that can cause failure. A copied buggy implementation is no independent reference.

- Check correspondence separately through appropriate implementation tests, model-based tests, mapped traces or supported refinement proof. Trace/sample conformance covers observed executions only. Translate model counterexamples into reproducible code tests where they correspond to actual behavior; separate abstraction errors from implementation defects.

- Without sufficient correspondence, report the scoped design/model result and leave affected implementation claims unproved. A verified model is not verified production code. A model/design conflict needs an authorized decision; never change accepted intent or safeguards to obtain proof.

## Repair and stopping

- Retain a focused regression for each reproducible consequential fix or reproducible uncovered fixed bug when test edits are authorized and feasible. Prefer a requirement-derived property when different inputs or event orders can break the same rule.

- A passing candidate needs no repair loop. For concrete failures: reproduce → identify violated requirement → bounded authorized repair → rerun affected checks and required review → accept only the checked final candidate. Reviewers return findings/host probes; repair authority stays with the authorized host/worker. Rebind proof and review to changed source; reuse unaffected matching proof.

- Preserve requirements, safeguards and meaningful assertions. Never skip checks, weaken tests/contracts or lower risk merely to pass. Correct a demonstrably wrong test only with requirement-based justification and applicable review. Distinguish product defects from flaky checks, infrastructure failures and missing proof; missing proof alone does not authorize product edits. Inspect external-operation identity before retrying an unknown effect.

- Before autonomous repair, honor existing attempt/time/cost limits (including looper max-repairs); absent an attempt limit, stop after two unsuccessful repairs of the same failure. Set finite task-appropriate time/resource bounds before repair; use observable limits and disclose unavailable monetary telemetry rather than claim an unenforced cost cap. These are host technical choices within existing authority, not new settings or routine owner gates.

- Stop dependent work at exhausted limits, unresolved consequential decisions, missing required safety-boundary proof or new authority needs. Preserve essential unfinished state/last failure/next safe action in existing recovery, without a substitute evidence sink; continue independent authorized work. No unchanged retry loop or implied background continuation.

## Acceptance and claims

- Accept only when required outcomes/checks/invariants and review/independence/gates are satisfied for the exact candidate. Agreement, test counts and persuasive explanations are not correctness proof, human approval, automatic-merge authority or a zero-regression guarantee. Surface decision-changing uncertainty and owner-only needs at the existing answer destination; keep required risk statements.

- In the owner-facing result, briefly name each advanced technique actually used in implementation or review, including design that informed the code (e.g. FSM/statecharts, model-based or property tests, targeted mutation, fuzzing or formal methods). State what it informed or checked, the observed outcome and material limits. Routine unit/E2E tests alone do not trigger this disclosure. Workers relay the same facts to the host in their existing result.

- No automatic experiment or measurement program follows. If reporting human-involvement rates, define the complete change/PR population, window, predeclared eligible subset/exclusions and blocked cases. Use matching denominators for rescue, required review/approval, audit and escalation; distinct total human-touch counts their union once. Pair rates with escaped-defect severity, reversions, false escalations, repair failures, elapsed time/cost and statistical uncertainty. Report all incoming changes separately from the eligible subset. Shadow estimates do not establish observed labor reduction; an unmeasured <5% or no-human-review claim is unsupported.
