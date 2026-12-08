# Clear answers and reports

Write for the reader’s role, prior knowledge and next need. Apply this guide to human-facing chat, questions, updates, Replies, reports and documentation. Owner language/style and answer destinations prevail. This guide grants no authority and requires no new document, workflow step or confirmation. Use [configured locale](configuration.md#discovery-and-validation) for new human text, including labels. Keep machine instructions and worker assignments in English with precise conditions, responsibilities, checks and failure behavior. Preserve original inputs, quotations and source. Specify the output language for worker deliverables. Compress machine prompts only when requirements, exceptions, safeguards, precision and correctness survive. When authoring or substantially revising them, prefer headings and short bullets, one separable rule per item. Apply each rule to its audience in mixed documents.

## Choose the reader’s path

- **Start where readers are.** Give each prerequisite when it first matters. Lead short answers with the answer and any material limit. In devlog Replies, give the [required excerpt first](delivery.md#notebook-and-delivery), then the answer or an exact report-section link. After any required overview, open a tutorial with a familiar case when it helps the first run, a decision with the recommendation and governing constraint, an incident update with impact and safe action, and troubleshooting with the observed symptom or exact error.

- **Open every `design.md` and report of any kind with a mental model.** Give a brief, conversational, plain-language overview of how the whole subject is organized and works. Skip implementation minutiae. A short paragraph or bullet suffices. Immediately follow a report overview with self-contained conclusions, key findings, applicable recommendations/decisions and material limits. Give postmortem/root-cause reports their causes and prevention recommendations there. Keep necessary opening content across short blocks. Lead with the conclusion or action after any required overview.

- **Guide readers through documents.** Near the top, tell readers what they will learn and why it matters. After any opening overview and key answer, before detail, give long or multi-audience documents compact linked contents and purpose-based paths. Say where to start, what each part helps with and what readers can skip. Short single-audience documents need only a clear opening and headings.

## Build each block

- **One point per block.** Start with its claim, finding or action. Use the next sentences to explain, show or qualify it. Use plain, concrete words for educated readers unfamiliar with the domain. Avoid jargon, vague qualifiers and compressed clauses. Define necessary terms where first used in each standalone answer, summary, chart or label. Give the established original term and abbreviation if a translation could obscure it. Use the same name and unambiguous units throughout. Carry a fact or term into the next block when it explains the connection. Usually use 1–3 short sentences and a blank line between blocks. Split dense bullets too. Use prose for connected explanations and short bullets for parallel points. Give each item in a long series its own bullet in every language. Group shared labels and multiple document references as blank-separated nested `-` items, one item or source per line. See the [grouped list example](#grouped-list-example).

- **Show who acts and what changes.** Explain reasons when readers need them to apply a rule. For unfamiliar behavior, start with a situation the reader can picture. Show the actor, action, sequence, expected result and any proceed/stop signal. Explain the mechanism when it changes the outcome. Name the command, working folder and exact setting keys when needed to act. Distinguish clearing one step from completing the whole operation. Explain who owns approval and what they inspect. For recommendations, give the best-supported direction, decisive reason and a concrete next step when useful. Use patient language for teaching, candid language for decisions and calm, specific language under pressure.

- **Explain consequential choices.** Describe the current/requested and alternative approaches, responsibilities, retained/changed/lost capabilities and consequences for the owner’s goal before asking. Include choices that change accepted outcomes, guarantees or owner-chosen designs. Name rule conflicts without silently changing the goal, explain your applicable recommendation and separate independent choices from option-dependent ones. Ask about unresolved consequences, honoring settled decisions and authority. First ensure an unfamiliar reader can retell the choice and its consequences.

- **Make examples and evidence earn their place.** Use a worked example to explain a mechanism or predict a result. Reuse it when the next appearance teaches something new. Use a tree for location, diagram for sequence or branching, and sample output for recognition. Keep the short path visible. Distinguish observed results, calculated values, inferences, assumptions, illustrations and untested behavior. Label hypothetical inputs and state what the check actually exercised. Put material limits beside the claim or step. Order decisions/results, reasons, evidence, then optional procedure when applicable. Include request-relevant failures and limits. Link existing support, keep routine execution and [round proof](session.md#round-evidence) outside Reply unless explicitly requested, and put reproducible commands and specialist details after the result. Keep what answers the request, affects a decision or supports assessment, including necessary safeguards, limits and next actions. Keep essential explanations at the authorized answer destination. Never trim authority or correctness conditions for brevity. Scale structure to the task without mandatory summaries, restatements or closing questions.

## Preserve formats

- **CJK spacing:** In new prose, put one space between adjacent CJK characters and English words or numbers, as in `檔內 Signoff 均不能 123 項比對`. Preserve quotations, code, identifiers, paths, fixed syntax and historical bytes.

- **Source link groups:** Put each standalone Markdown link on its own line with blank lines between links. Drop middle-dot separators between links in these groups. Preserve inline links inside prose, exact examples and historical records.

- **Editor links:** Saved Markdown line links use `path#<line-number>`, never `path:<line-number>`. Example source from `.agentflow/` uses `../skills/agentflow/references/features.md#31` as the link target. Resolve paths relative to the document; retain named section anchors. Chat follows host link requirements; otherwise use `#<line-number>` with verified checkout-root-relative paths, or absolute paths if the host cannot resolve them. Never use report-relative `../` in chat. Wrap targets containing spaces in `<...>`.

- **Question context in external answers:** Answer distinct questions separately beside recognizable excerpts. Directly below each answer heading in a report/file outside the devlog, quote at least the first 50 Unicode code points of each answered original question (whole if shorter). Preserve wording/graphemes, mark omissions `...` and redact credentials; quote grouped questions separately. Keep required document openings, Reply excerpts and historical bytes unchanged.

## Markdown formatting

With effective `pretty-print: on`, use the bundled zero-dependency formatter before delivering new or revised human-facing Markdown prose, including reports, plans, documentation, trackers and notebook Replies. With `off`, skip this step. Non-Markdown output, machine prompts, quoted inputs, examples requiring exact layout, approved formatting and historical bytes stay outside it.

With Node.js 20+, run `node "<resolved-skill>/scripts/format_report.js" -- "PATH.md"` on the editable draft. The script rewrites a regular UTF-8 Markdown file in place. For an existing mixed document, stage only the new or revised editable text with its Markdown context. For the devlog, stage only the newly authored Reply, preserving exact excerpts, answer fields and fixed labels; never pass the notebook or archive to the formatter. Follow [draft retention](session.md#evidence-storage) for both versions.

Read the diff and verify paragraph and list nesting, heading and link targets, and exact quotes, code and fixed records before insertion or delivery. A period in English prose normally needs following whitespace or paragraph end; protected syntax and ambiguous boundaries can leave sentences together. If Node.js 20+ is unavailable, the tool fails or its output changes meaning, preserve the draft and correct the formatting manually. Disclose unavailable automatic formatting and preserve the requested answer destination.

## Check before delivery

Read the opening and block leads in order. Repair missing context, buried conclusions and dense or disconnected blocks. Read each answer without following its links. Verify examples against the source and give numbers a meaningful baseline, unit and scope. Make headings and contents links match their destinations. Date or identify the decision when an older proposal could be mistaken for current behavior. Can they explain the result, why it matters, who acts and what decision, action or outcome to expect without guessing or opening links? Check required overviews, reading paths, source facts, consequential limits, complete scope and surrounding rules. Preserve authority, safeguards, locale/spacing, links, quotations, formats, notices, receipts, handoffs and answer destinations. Rewrite failures before delivery.


## Rehearse changed writing guidance

When an authorized change aims to improve agent writing across sessions, compare fresh drafts from the prior and revised guide using identical facts and questions. Include a model-selection case, a settings-file case, a language-stop case and an unrelated recovery case. Keep the guide variants hidden from the reader. Check whether the reader can predict each result, identify the decision, explain what each choice preserves and spot missing safeguards without opening the source. Record which examples required clarification and what remains unproved. Formatter results measure layout. A single improved draft measures that draft.

## Grouped list example

Use this shape for a long series under one label in any language.

```markdown
- **Tools**

  - Press C to open the panel.

  - Drag the title to move the panel.

  - Double-click the title to collapse the panel.
```

## Writing corrections from reader feedback

When the owner flags unclear, wordy, overly terse, or indirect writing in a devlog or report, fix that text. Add or refine a case here only when the owner has authorized edits to this guide. Record the failed wording or pattern, what the reader needed, and a better version. Merge repeats and preserve owner edits. Use generic examples with sensitive names, paths, identifiers, and project details removed. Cases may draw on material discussed in a devlog or report and illustrate past or fictional behavior.

### Answer the question first

- A report led with how tests ran. The reader wanted the verdict. **Better:** “The checks passed on this computer. Windows still needs testing.” Put commands to rerun the checks after the result.

- A browser recommendation started with “retain explicit local/headless startup.” The reader needed the proposal and its purpose. **Better:** “Write the shared browser test steps once, where agents can find them. Let each project choose its browser tool.”

- A plan changed across several replies. The reader could no longer tell what was proposed. **Better:** “I propose adding one rule to the skill and explaining it in both guides and the quick reference. The edits are still a proposal.”

- An explanation described an old interview process. The reader wanted to know what happens today if a request is unclear. **Better:** “Yes, the agent can ask several rounds of questions. It asks about choices that could change the result and continues once those choices are clear.”

- A report listed tradeoffs but left its recommendation implicit. **Better:** “Keep using the current tool for verification. Try the new tool on small examples. We haven’t compared them on this project yet.”

- A report on state models buried a yes-or-no answer. **Better:** “Yes. When an order can be paid, shipped, or cancelled, write down which moves are allowed before coding. A short list can cover a simple flow.”

- A tool guide listed examples but skipped how the agent would find them. **Better:** “Put the examples in the guide future agents read. The agent checks what the project already uses first. If those tools leave a gap, it checks which suggested tools are available.”

- A browser answer explained transferring comments before saying what the reader would see. **Better:** “Open the HTML file directly and there’s no Apply button. The browser saves what you type as a draft. Export creates a separate file.”

### Explain who acts and what happens next

- “A named material question” made the reader decode three words. **Better:** “Write down a question whose answer could change the work. For example, ‘If the app crashes during payment, can it safely try again?’”

- “The planning host derives the frozen assignment” hid the reader’s role. **Better:** “Tell the agent what you want done. It turns your list into jobs and checks, then saves the instructions the workers will follow.”

- A sample of what to tell the agent looked like a form the agent would fill out later. **Better:** Show a request a person would write. “Add a search box so I can find orders by customer name. Keep the existing filters.”

- An approval question used labels for three designs. The reader picked the wrong option. **Better:** “Should the agent finish one job before starting the next, or run unrelated jobs at the same time and combine their results one at a time?” Check that each option is available. Say who combines the results and what each option would give up.

- “One worker in the integration lane” obscured how parallel work gets combined. **Better:** “Several workers can finish together. Their changes wait in a queue. One worker combines one set at a time and fixes conflicts before taking the next set.”

- “First-use guidance was underdeveloped, and original-app closure remains unproved” mixed two gaps. **Better:** “The guide skips the first steps a new user needs. We also haven’t tested whether the run keeps going after you close the app that launched it.”

- A workflow comparison named handoffs and workers before giving the basic picture. **Better:** “Both approaches save a job list and give each job to a fresh worker. The manual approach leaves you in charge of starting jobs and carrying completed results forward.”

- A preview report jumped to batch IDs and client connections. **Better:** “While this chat is working, the agent can pick up comments you submit. After it finishes, send a message in the same chat to ask it to pick them up. In automatic mode, the preview handles comments on its own with less context.”

- “References define procedures” left the reader wondering when to use an advisor. **Better:** “A reference is a handbook that explains how to do a check. An advisor brief says which question to look into this time and points to the right page.”

- Two commands sounded like duplicate interviews. **Better:** “Use the interview to decide what you need. Use the specification to turn that into a plan someone can build. If you already settled a question, the next step uses that answer.”

### Make the result easy to find

- A tracker put progress history ahead of the jobs. **Better:** Start with the job list. Put the status first on each line, such as “Done — Send a test message.” Put dated updates below.

- A short answer repeated the full prompt. Another cut it to “What about each page?” **Better:** Quote enough for the reader to recognize the question. Put the quote beside the answer. If the answer is in a linked report, put the quote in the report too. Follow the quote rules for each format.

- A reply described every check and file comparison. The reader wanted to know whether anything was missing. **Better:** “The new setup still misses two rules from your project.” Keep checks that support the claim in their established records.

- A test kit crammed contents, launch steps, expected results, and limits into one paragraph. **Better:** Give starting and monitoring their own steps. Put the expected result and anything the trial leaves untested in separate short paragraphs.

- A reader had already unpacked a test kit. A long setup walkthrough hid the commands they needed. **Better:** “Ask the agent to prepare this folder. Run the start command in one terminal. Run the status command in a second terminal.” Show the actual commands when giving instructions.

- A guide packed several panel actions into one bullet. **Better:** Under “Comments,” give opening, moving, and collapsing the panel their own bullets. Apply the same layout in Traditional Chinese and English.

- A shorter audit dropped the details that made the old findings useful. **Better:** Keep each finding’s location, consequence, and example. Fold new findings into that format and trim repeated background.

- An incident report made the reader work through a diary of fixes. **Better:** Open with what broke, why it happened, what was fixed, and what remains unproved. Put the test sequence in supporting notes.

- A failure explanation listed checks added afterward. The reader asked why the original checks were missed. **Better:** “I treated the service’s acceptance as proof of delivery. That’s why I skipped checking the inbox. Next time, I’ll verify receipt before calling the test complete.”

### Name the exact result and its limits

- “The edits remain local” left the reader guessing about the files and the release. **Better:** “The browser guide still has uncommitted edits in your checkout. The public release used the previous version.”

- “The cover-note edit is still local” hid what the audience would see. **Better:** “The report calls this an alternate subtitle. The slide still shows it under the main title.”

- A mail report combined checks of send requests with delivery of one message. **Better:** “We checked that the app asked the mail service to send each type of message. We confirmed that one test email reached the inbox. We didn’t verify delivery for the other types.”

- A setup error printed a long list of paths without a next step. **Better:** “Setup stopped because it couldn’t tell which settings to use in this folder. If this is the parent folder, switch to your project folder and retry. If this is your project, ask the agent to check the listed settings.”

- A successful setup message explained internal setup rules. **Better:** “Created your project notebook at `notes.md`. Write your next request there.”

- “No required repository check” left the reader wondering why their merge stopped. **Better:** “The merge stopped because it couldn’t find a test command. Give it the project’s test command or ask your coding agent to continue.” State the behavior of the version the reader actually ran.

- “Risk is low” appeared without context. **Better:** “For human code review, I rate the risk of these changes as **low**. The edit changes the help text.” Say which behavior the rating covers.

### Start with a scene and keep the evidence boundary visible

- “The Looper accepts a fifth tier if a matching key exists in the selected catalog.” **Better:** “Suppose you set `pipeline-roles.implementation` to `fast`. The Looper looks up `fast` in the selected `model-family` group. With a valid entry it uses that model and effort. A model-selection check can verify the chosen pair. A worker launch needs its own check.”

- “Feature locale fallback is unreachable.” **Better:** “Set the project language to French and run a terminal feature command. It stops before changing a feature and tells you to continue through a chat agent that can write the notebook in French. The later English message is unreachable because the command has already stopped.”

- “Configuration discovery skips invalid candidates.” **Better:** “Suppose the project uses `.agentflow/ag.json` and `examples/demo/ag.json` contains a broken sample. The CLI can still find the project file. A broken `records/ag.json` outside the examples folder could be another settings file, so the command stops and names the path.”

- “Queue latency increased by 40%.” **Better:** “In this example the median queue wait rose from 5 to 7 seconds across 50 runs on the same machine. Those timings cover jobs that started. A separately reported group never started.”

- “Retry is safe after failure.” **Better:** “If the command stopped before saving a deployment ID, check the deployment service for the original request first. When it already accepted the request, reuse its result. The local timeout alone tells you when the CLI stopped waiting.”
