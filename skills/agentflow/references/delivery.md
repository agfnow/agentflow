# Delivery



Private implementation replies cover risk, callers and uncertainty. Recorded work defaults to notebook only. For receipt-only requests omit acknowledgments and routine progress. If the host requires progress, describe actions only. Never print saved content in tools or previews. Inline and explicit destinations apply only at final delivery.

## Required decision or safety notice

At verified final delivery even with inline-reply off, answer a direct question about whether to rely on, ship or use the result. A user asking how they can tell if your work is wrong also requires a chat answer even without a known defect. Give one concrete check they can perform and what would signal failure, without shifting responsibility for verification to them. Also warn without being asked if a known material hazard or unverified core outcome changes the user's safe next action. Lead with a short, independent verdict in chat: safe scope, concrete consequence and safe next step. When relevant distinguish the build tested from what the user actually has. No saved excerpts, private details, routine caveats or test summaries. Honor explicit silence and stricter confidentiality. Never expose pending questions. Keep the full answer in Reply and end with the unchanged receipt. Do not duplicate an inline answer.

Explicitly excluded commit or push means skip silently. If an expected action needs approval, even before an attempt, state the action, reason and decision request in one sentence before the final receipt. Earlier progress does not count. Omit routine updates, workspace status, review history and recaps. Preserve mandatory host and safety notices within confidentiality limits. Explicit receipt-only suppresses advice even if writing fails. Never move private answers to chat.

Append only a verified finish receipt, unchanged and last, even after a separate denial. No successful finish means no receipt.

## Format and deliver

Use the resolved ag.json `switches.use-lang` locale for all user-facing prose, including private chat, notices, reports and risk summaries. Localize template labels as specified in [records](records.md), keeping machine tokens unchanged. Preserve verbatim input, machine fields, exact receipts and required formatter output without applying these layout rules a second time.

Write all Agentflow instructions, prompts and worker briefs in concise English. Preserve safeguards, literal inputs, localized output strings and machine fields. 

Before saving or sending, apply `require('<skill>/scripts/format_report.js').formatReport(text)` once to new answer, Reply and report prose. Format answer paragraphs alone before assembling the numbered items. Preserve excerpts, original input, code, links, history and machine fields exactly. For chat/private use memory only, no scratch files or unauthorized tool disclosure. If unavailable report the gap without exposing the draft or bypassing formatting.

With inline off allow only required notices, blockers, pending IDs, explicit destinations and lifecycle or full-explore handoffs before the two-line receipt. Assemble after formatting. End line one with the path then LF and two spaces before (. No Markdown hard breaks, fences or trailing text.

```text
→ Updated: A-NNN | <notebook>
  (<working-directory>)
```
