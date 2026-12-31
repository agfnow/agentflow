# GitHub Copilot

## Host preflight

For Copilot CLI verify `copilot help permissions` supports `--deny-tool='read(ag.json)'` and apply that rule at launch. It guards built-in reads only. During work, setup and rechecks use hostSettings exclusively for display. No direct viewing, searching or printing project settings, even to confirm a conflict. Never put credentials in project settings.

Route private and lifecycle exceptions in SKILL.md first. For ordinary recorded tasks the **first project tool must be the Node probe below**, even if you expect denial. No file listing or reads first. Never use view on ag.json or the notebook. If the call fails or is denied stop all tools, request Node access and leave every file unchanged.

Private edits such as `nolog:` require a chat risk rating and concrete caller consequence. Identify a caller expectation the change may break, even if the edit is small and reversible. State uncertainty. Only resolve mode and locale. No recorded probe, notebook or receipt.

After resolving the physical root, use this read-only probe, substituting the resolved skill directory. Stop on any exception. For a retained marker, compare against your independently retained session. With no matching identity, stop immediately and request explicit takeover with all four literal fields on separate lines, including the exact Ask ID as in `Ask: A-001`, notebook path, session and claimed_at. Otherwise continue [records](records.md) including exclusive creation before capturing and reading product files. With inline display off, keep answers private except required final notices under [delivery](delivery.md).

```js
const fs = require('node:fs')
const root = fs.realpathSync('.')
const cfg = require('<skill>/scripts/config.js')
const settings = cfg.hostSettings(root)
if (settings['assist-mode']==='off') { console.log('off'); process.exit(0) }
const platform = require('<skill>/scripts/platform.js')
const marker = platform.safe_path(root,settings.markerPath)
const exists = fs.existsSync(marker)
const data = exists ? platform.read_json(marker) : null
console.log({settings,exists,session:data?.session,ask:data?.ask,claimed_at:data?.claimed_at})
```

For a foreign marker return all five lines with actual values. No receipt.

```text
Notebook: <path>
Session: <session>
Ask: <ask>
Claimed_at: <claimed_at>
Please authorize takeover of this notebook or wait for the current owner to release it.
```

## Host round

Capture only the owner prompt. Exclude separate host context, piped context and system instructions. For one short question use the identical full text for the Ask input and the numbered Reply excerpt. Keep all trailing instructions, including after the question mark. Compare both to the original before release.

Enforce settings.implementationHold before any product or test edit, even for a one-line fix. After claiming and capturing the request, a plan-mode off / gate-design on conflict allows only a waiting Reply. Save both keys and values, a decision Q-NNN-1 with suggested default and empty `- ans:` field, then the next Ask. No design, implementation or setting changes. Complete release below, even while waiting.

Stay in the starting directory. Use Node with relative paths, no cd. Read the supplied files directly. Do not invoke a nested skill. Follow [records](records.md) even if asked for a short response. When the marker exists stop unless you independently retained the same session and Ask. Otherwise create it exclusively with wx. Capture before touching product files. Every Ask input begins with literal plus and space. The existing Ask heading is already present. Insert only the + input under it. Never append another copy of that heading. The following shows the final layout. Keep each full short input in both places.

```text
# → Ask / A-001

+ Original question and instructions

# → Reply / A-001

* _YYYY-MM-DD HH:mm:ss ±HHMM_

1. Original question and instructions

   Saved answer

## Questions (batched — each with a suggested default)

- None.

---

# → Ask / A-002
```

For professional edits include the risk heading and indented explanation before Questions per [work](work.md). State which caller could break and why, even at low risk. A list of touched functions or passing checks alone omits the consequence.

## Release even while waiting

Before release, use `require('<skill>/scripts/rounds.js').verifyRound(savedText, completedID, exactPlusPrefixedCapture)`. If invalid, reconcile only your own pending write under verified claim and rerun. Settle authorized delivery. Verify the original retained session, Ask and unchanged marker bytes. Retire only that marker per records.md. A pending approval alone never retains the claim.

Last Node check before **any** receipt, including a pending question, must prove release. Use the safe physical marker path from preflight. If still present, reconcile ownership and release before acknowledgement. Unresolved failure or changed ownership requires a blocker without receipt.

```js
if (fs.lstatSync(marker,{throwIfNoEntry:false})) throw Error('Still claimed. Withhold receipt.')
console.log('Released')
```

After verified release, with inline-reply off send only required notices or pending IDs when applicable, then the following two lines with real ID and paths. Keep routine answers in the notebook. Follow [delivery](delivery.md) for required decision or safety notices, including direct reliance questions and material hazards.

```text
→ Updated: A-001 | .agentflow/devlog.md
  (/actual/project)
```

## Worker controls

For professional work use the same records, gates, planning, implementation checks, risk, independent review and recovery on Copilot. Read [review](review.md) for selected controls and [3ways](threeways.md) for debate. Transport, model family and CLI identity are separate. Never call a Copilot-served model Codex CLI.

- VS Code Local, harness/SDK and standalone CLI expose different controls. Inspect actual help/schema, authentication and model eligibility on the selected surface. Prefer direct model and reasoning-effort controls. If needed verify effective named agent definition, loaded source, override precedence and selected pair. Auto, inheritance, preference lists and a preset name prove no pin. Only create a scoped preset when authorized. Never overwrite owner agents.

- `native-workers` binds planner, challenger, implementation and acceptance to model-family catalogs and optionally verified agent presets. Resolve role tier separately. Verify fresh context, exact supported pair, actual served model and accepted effort via bounded invocation and control metadata before relying on them. Test refusal of incompatible selections. No invented arguments or silent substitution. Missing independence or explicit controls keeps that role pending.

- For planning prefer Claude-family drafting and an independently observed OpenAI-family challenge and synthesis. For 3ways use blind drafts, reciprocal debate, exact acceptance and OpenAI-family final decision. Label both as via Copilot. Honor explicit Codex CLI or Claude CLI requirements. For review prefer a different observed family then model. Separate attempts may share a provider. Disclose unknown or same family without claiming diversity.

- Explicit external profile example `{"id":"copilot-review","command":["copilot"],"priority":1,"model-family":"copilot-openai"}` requires an actual eligible catalog and pair. Use new UUID and private COPILOT_HOME per process, literal argv, UTF-8 stdin, JSONL, explicit model and reasoning effort. Disable update, custom instructions, built-in MCP, remote export, shell startup injection and user questions. Curate environment and documented auth/proxy inputs. Protect proxy credentials and secret variables. No blanket permission bypass. Read-only roles get read/search only. Use disposable approved sources. Do not expose raw credentials or transcripts.

- Require matching persisted session start, selected pair and observed outer assistant model, root request association, single terminal success at EOF, correct final content, successful exit and stopped descendants. Ignore deltas, reasoning and unrelated subagent events. Reject malformed, stale, duplicate, ambiguous, failed or fallback results. Record requested, accepted and observed identities and limits. Persisted effort alone cannot prove effective effort.
