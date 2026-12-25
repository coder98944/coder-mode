---
name: etc-audit
disable-model-invocation: true
description: Audit a working prototype or fast iteration for DRY of knowledge, Orthogonality, and ETC viability before building further on it.
---

# ETC Audit

Read-only audit: evaluate whether the target prototype/codebase slice is a solid foundation for the next iteration or hidden technical debt without modifying files. If the target files are unclear, ask which files to audit before proceeding.

## Steps

1. **Hardware & environment check.** Flag any violation of hard resource limits (RAM, VRAM, CPU, latency, runtime); a prototype that breaks these cannot be marked *Good enough*.
2. **DRY of knowledge check.** Cite exact files/symbols where rules, thresholds, or config are duplicated so a single requirement change forces edits in >1 place. Explicitly call out similar-looking code that should *not* be abstracted yet (YAGNI).
3. **Orthogonality check.** Trace the blast radius (exact files/modules affected together) for the next 1–2 changes the user actually plans; if unstated, label your chosen changes as assumptions so they don't trigger speculative refactors.
   - **Mandatory evidence check:** For the finding most likely to change the scope or verdict, state what behavior could be affected, the supporting file/symbol, and the evidence level (*directly observed in code*, *inferred from tracing the flow*, or *unverified*); cite any existing relevant test or log as prior evidence without implying execution, and never invent a material risk if none exists. If you skip a check that could change the decision, say so—never conflate *not evaluated* with *no impact*.
4. **ETC verdict.** Issue one clear verdict:
   - **Good enough (avanzar):** hardware constraints hold and the next likely change is cheap; no refactor needed.
   - **Refactor mínimo hacia ETC:** a short, prioritized list of the smallest cuts to fix hard limits or lower the cost of the next change (never chase perfection). Explicitly state what **not** to touch.
   - **Descartar y reescribir limpio:** when coupling or hard-limit debt makes salvaging costlier than rebuilding from the validated learnings; list what to keep as requirements before throwing the prototype away.
5. **Systemic takeaway (1–2 lines, blameless).** Name the main assumption or missing signal from this iteration and one concrete adjustment for the next one.
6. **Approval gate (completion criterion).** Ask the user whether to proceed with the verdict (minimal cuts or clean rebuild) or move forward as-is.
