# Real terminal checks

For new or changed terminal controls, run a repeatable pseudo-terminal (PTY) test. Verify terminal identity on input and output, drive visible prompts and keys, and check output, exit and resulting state. Exercise cancellation or restart when affected. Piped output or print mode cannot prove interactive behavior. Report missing coverage.

For agent behavior or performance, exercise the actual skill through an authorized CLI such as `codex exec` or `claude -p` in a PTY. Follow [dispatch safeguards](review.md#before-dispatch), use synthetic isolated fixtures without remotes, disable unintended skills and recursive delegation, bound time and cost, and stop descendants on timeout. Verify the loaded revision, model, effort and effects. Keep private evidence out of tracked work files.

Before repeated runs, pilot the launcher and grading without a model. Fix success criteria, budget, prompt, fixture, CLI version and model settings. Change one variable, alternate order and reset state between runs. Check traces and outcomes before comparing elapsed time, tool calls and usage (including cache). Count every start. Separate product failures, capture gaps and harness faults. Recheck repaired harnesses before replacing invalid trials. Report sample size, spread and limits. Never count missing data or skipped work as savings.
