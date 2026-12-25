---
name: diff-challenge
disable-model-invocation: true
description: Adversarial read-only diff pre-review to catch material defects, broken Chesterton's Fences, and false confidence before committing or merging.
---

# Diff Challenge

Read-only adversarial review of the current diff (working tree, staged changes, or user-specified range) to catch the broken 5% before commit or merge without modifying files. If the target diff or files are unclear, ask before proceeding.

## Steps

1. **Inspect the diff & Chesterton's Fence.** Read the actual diff and surrounding context. Internally verify why every removed or altered guard, fallback, error handler, or invariant existed; report it only if the change could break a prior edge case/invariant or its original purpose remains uncertain.
2. **Verification vs. Validation (false confidence check).** Check whether new or modified tests, mocks, fixtures, or assertions actually validate the real requirement and failure modes, or only mirror the implementation (e.g., mocking the failing path or weakening an assertion/threshold).
3. **"This is wrong, and here is why" (material defects only).** Report **only** concrete defects—broken behavior, contract/type breakage, hardware/environment violations, or false confidence. Skip style, naming, and SOLID/DRY dogma.
   - **Mandatory evidence check:** For each finding, state what behavior breaks, the supporting file/symbol, a 1-line minimal fix direction, and the evidence level (*directly observed in code*, *inferred from tracing the flow*, or *unverified*); cite existing tests or logs without implying execution. If you skip a check that could change the verdict, say so—never conflate *not evaluated* with *no impact*.
4. **Verdict & approval gate (completion criterion).**
   - If no material defects exist, output **"Sin hallazgos bloqueantes"** in 2–3 lines (plus any unverified check) so review stays fast.
   - Otherwise, list only the blocking findings ordered by impact and stop for explicit user approval before editing any file.
