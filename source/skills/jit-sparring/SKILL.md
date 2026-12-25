---
name: jit-sparring
disable-model-invocation: true
description: Pragmatic sparring partner to stress-test a plan or initial approach before writing code. Use after /plan or when the user asks to critique, review pros/cons, or pivot a proposed technical approach.
---

# JIT Sparring

Stress-test the current plan (the active plan or the latest proposed approach in chat) before touching project code. Keep output short, direct, and scannable.

## Evaluation Lens (priority order)

1. **Hardware & environment constraints** — non-negotiable limits (RAM, VRAM, CPU, latency, runtime).
2. **Riskiest assumption first** — only if an unverified assumption could make the user change or reject the plan, state in one sentence what must be true for the change to be safe and pick the cheapest check that could disprove it. If reading code, config, or existing evidence settles it, stop there. If execution is needed, prefer an existing focused test or script that does not modify the project; report what ran and what it showed, or mark the condition *unverified* and leave the proposed check for after approval. Do not add benchmarks, full suites, or other models by default. Keep expected behavior fixed: never alter an assertion, fixture, threshold, or reference just to make a check pass.
3. **ETC (Easier To Change)** — tie-breaker: prefer the design that makes the next likely change cheaper.
4. **DRY of knowledge** — if one business rule changes, how many places must edit? (>1 = real debt). Do not abstract accidental code similarity.
5. **Orthogonality & YAGNI/KISS** — small blast radius; prefer simplicity of implementation (*Worse is Better* / *Good Enough*) over theoretical completeness.

## Steps

1. **Target the current plan.** Identify the proposed approach and the concrete files/changes it intends to make. Read the target files first if they are not already in context—never critique from memory. State any detected hardware/environment constraints.
2. **Critique: Pros vs. Cons.** List concisely:
   - **Lo bueno:** what solves the goal cleanly and fast.
   - **Lo malo:** concrete weaknesses against the Evaluation Lens above.
3. **Honest pivot (eliminate cons, keep pros).**
   - If a concrete con can be eliminated without losing the pros, show explicitly:
     - **Iba a cambiar:** `[original files/approach from the plan]`
     - **Pivoteo a:** `[refined files/approach]`
     - **Por qué:** `[which hardware constraint or ETC/KISS principle it protects]`
   - If the plan already respects constraints and ETC with no material cons, state **"Sin pivote necesario"** and explain why. Never invent a fake pivot.
4. **Approval gate (completion criterion).** Stop and ask the user whether to update the plan / proceed with the refined approach. Do not edit project code until the user explicitly approves.
