# Individual operations and notebook format

Use with [records](records.md).

Claim before reading product files. For a standard local English or zh-TW main round use `require('<skill>/scripts/notebook.js').bind(physicalRoot, retainedSession, latestAsk)` after the marker and Git preflight. Retain a fresh UUID before first acquisition. Never derive it from a marker. Call intake(), retain revision(), then capture(revision, messages) on pre-redacted original strings and retain its returned revision. Supply only verified new messages. On interruption compare actual saved bytes before resuming. Never replay against a refreshed revision blindly.

On bare godev, gdd or devlog resume pending work. Keep one ordinary round for factual questions. Questions grant no approval. Before execution or recovery discover only latest actual Ask ID, e.g. `# → Ask / A-001`. Use `require('<skill>/scripts/rounds.js').roundHeadings(text)` for optional asker suffixes and historical locales outside fences. Check last heading's `label` and sequence. No tail Ask or interrupted delivery → [recovery](recovery.md). Set `claim.ask = last.ask`. Before creating any marker require `/^A-\d{3,}$/.test(last.ask) && JSON.parse(JSON.stringify(claim)).ask === last.ask`.

Exclusively create adjacent `.<notebook-basename>.owner` with `wx`, mode 0600 and JSON `{session,ask,claimed_at}` using actual session or fresh retained UUID, Ask ID and ISO time. Exact local Git exclude, never commit. Only a matching session and Ask independently retained permits reuse. Age, PID and marker contents prove no identity. Foreign, mismatched or malformed marker immediately blocks work. Preserve it and report path, valid fields or defect in chat, requesting explicit takeover of that notebook. No receipt.

Update STATUS, append Reply and next Ask together. STATUS fields in order are Project, Notebook path and kind, Checkout, Branch (detached tip or N/A), Current, Proven, Next, Archived eras. After Archived eras replace the previous report line with `rounds.js` output `reportLine(completedID, reports)`, omitting an empty result. Build reports from actual local Markdown reports created or updated this round, including designs and trackers, once per project-root-relative slash path. Exclude notebooks, ordinary links, code, documentation and private records. Validate each with reportReader before close. Keep unsafe, missing or unresolved sources explicit in Recovery. Link all unfinished work through Current or tracker Recovery. Keep technical evidence separate. Preserve historical rounds. English shape with actual IDs and local update time follows.

```text
# → Reply / A-001

* _YYYY-MM-DD HH:mm:ss ±HHMM_

1. Original question

   Substantive answer

## Questions (batched — each with a suggested default)

- None.

---

# → Ask / A-002
```

Number distinct questions, requests and corrections in order. Keep a short question and all its constraints together as one exact excerpt. Omit bare godev only from answer items. Flatten line breaks and adjacent indentation to single spaces for excerpts. Quote each item once. Use the whole short item or longest prefix ≤100 Unicode code points, never split graphemes or escape backticks. Back up before an unmatched backtick. Append `...` only for omitted text. Keep the full redacted input in Ask, protecting code and isolating pasted headings. Never repeat it below the excerpt, even for multiline or shortened questions. Indent the answer or precise report-section link directly below each excerpt. Address every clause through the final words and link all required reports. For professional work implementation results require [risk and limits](work.md) before Questions.

For new decisions replace None with unique `Q-001-1`, `Q-001-2` etc. derived from that Ask. Give context, choices, consequences, blocked work and resume point. Separate indented `Suggested default:` paragraph with reason or `none — owner decision required` and one empty `- ans:` each, blank-separated. While continuing use one `## Open questions` before Reply. Link earlier fields by ID, never duplicate. Record resolutions in receiving round with source. Defaults, empty fields and silence approve nothing. Close when yielding even for approval. Write each question so the owner can decide from its text alone. In everyday words, say what happens today and what each choice would change, keep and give up.

Every new Ask follows standalone `---` with blank lines around it. Leave empty except actual input. `omit-asker` defaults on. Off adds ` (identity)` from Git user.name then OS username when available, replacing parentheses/control characters with spaces and collapsing whitespace. For zh-TW use the [exact notebook labels](../docs/README.tw.md#筆記格式).

For a standard close keep its returned revision, never derive the expected hash by rereading. Unless record seal already verified it, from the physical root run `node <skill>/scripts/agf.js verify A-002 <closeRevision>` with the actual ID. Add --head only to require identical committed bytes, --released only after finish to require no active marker. Use a dedicated verifier when available. Importing a CLI alone does nothing. Require explicit success output and a successful exit. Exit 0 checks bytes and last round structure, not review, ownership or delivery. On false stop and reconcile privately. Do not release on uncertainty or retry an already finished round. Never print notebook diffs, saved text, questions or whole tool payloads, even on error. Use name-only Git status and scope product diffs to product paths. For other flows check in memory and return only flags. Read back silently. Use `require('<skill>/scripts/rounds.js').verifyRound(savedText, completedID, exactPlusPrefixedCapture, reports)` for the tail (use undefined for absent capture and [] for no reports). Also check actual saved content, including STATUS, actual Reply, no subsequent progress, Questions and next Ask. Above 750 lines, archive or rename request → [history](recovery.md). Hold claim through immediately possible [Git delivery](git.md). Settle operations, save pending authority, handles, blockers and next safe action. Rebind only own verified marker before further edits in next Ask. Release only own verified closed claim under owner deletion policy, even awaiting approval. Failed recovery save, open round, unsettled writer or unverified transition blocks release. Reclaim and reread on resume.
