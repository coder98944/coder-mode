# coder-mode

A lightweight, human-directed workflow for AI-assisted software development.

## Why coder-mode?

AI agents can write code quickly. The harder problem is choosing the right next step, keeping software easy to change, and establishing whether a proposed solution actually works.

coder-mode is an experimental set of portable agent skills designed to help developers reason about these decisions without replacing human judgment or imposing a fixed development methodology.

## What's included

| Skill | Purpose |
|---|---|
| `coder-mode` | Understand the problem and recommend the most practical next step. |
| `etc-audit` | Evaluate whether the design is easy to change and maintain. |
| `jit-sparring` | Challenge assumptions and scope before committing to a solution. |
| `diff-challenge` | Compare changes against their intended outcome and available evidence. |

The skills can be used independently. The project defines the workflow, roles, and tools; coder-mode does not define them for the project.

## Design principles

- Human judgment and explicit authority.
- Easier to Change (ETC), orthogonality, and simplicity.
- Just-in-time decisions instead of speculative complexity.
- Evidence-first verification, with independent review when appropriate.

## Getting started

The current development release supports initial, project-local installation in Codex and Antigravity. Follow the [installation guide](source/README.md) and [operational guide](source/docs/operational-guide.md) before invoking the skills.

## Build and verify

Requires Node.js >= 22.20.0.

    node scripts/build-dist.mjs
    node scripts/verify-dist.mjs

The distribution is generated from `source/` and includes an integrity manifest. Versioned packages are available through GitHub Releases.

## Status

`0.1.0-dev.8` is a development prerelease. Initial project-local installation has been tested. General behavioral effectiveness, global installation, upgrades, and removal are not established by this release.

## References

The operational knowledge base includes attributed references to public research and agent workflow practices in `source/docs/research/`.
