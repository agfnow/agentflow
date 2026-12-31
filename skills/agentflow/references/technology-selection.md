## Technology selection

Reuse a valid stack decision. Otherwise choose the simplest adequate stack counting build, test, repair, integration, deployment and upkeep.

- **Existing projects.** Follow the project's constraints and conventions. Reuse the current stack unless a concrete limitation justifies the cost of another language, runtime, or toolchain. Routine edits require no stack comparison.
- **Small, low-risk tasks and exploratory prototypes.** Prefer JavaScript or Python when they shorten the path to a useful result. Identify the question the prototype must answer. If feasibility depends on latency, memory, concurrency, or platform integration, test that part in the intended production stack from the start.
- **Long-lived components.** Favor strong static types and fast, actionable compiler and lint feedback when multiple agents share contracts or mistakes are costly. Prefer Rust when correctness depends on ownership or concurrency, or when execution speed and a small memory footprint matter. Consider Go for services where fast builds and simple deployment carry more weight. Favor native tools when platform APIs dominate.

### Make contracts executable

Define shared interfaces, valid states, and error semantics before splitting work across agents. Encode important invariants in types where practical. Validate external inputs and test behavior the compiler cannot check. Keep shared contracts consistent across worktrees and run integration tests after merging.

Use fast, targeted checks during iteration and run the project's full validation before delivery. In Rust, use `cargo check` and focused tests for quick feedback, then run formatting checks, Clippy, and the relevant test suites. Avoid weakening checks or adding catch-all branches merely to silence failures.

### Reassess before production

Keep and harden a prototype that meets production requirements. Port the smallest useful component when a measured bottleneck or a specific reliability risk justifies migration. Choose a full rewrite only when the limitation spans the system and the expected benefit outweighs migration and ongoing integration costs. Preserve acceptance tests and compare both implementations on representative inputs, including failure cases.

When the choice is close and consequential, benchmark a representative slice. Measure time from edit to validated change, including agent retries. Compare optimized builds on the same workload using relevant metrics such as latency, throughput, and peak resident memory.

For consequential decisions, briefly record the choice, decisive trade-off, and what would justify revisiting it in the existing design document. Distinguish measurements from assumptions. Reuse the decision across tasks until requirements or evidence change.
