# `spec/` — Spec-driven development

Katha is built spec-first: the plan is written **before** the implementation, and the journal records what actually happened. This folder holds one numbered directory per unit of work.

## Sized to the work

| Unit of work                          | Required artifacts                       |
| :------------------------------------ | :--------------------------------------- |
| New service or cross-service contract | `spec.md` + `plan.md` + `journal.md`     |
| Ordinary feature inside one service   | short `spec.md` with acceptance criteria |
| Fix / chore                           | commit message only                      |

## Layout

```text
spec/
└── NNN-kebab-slug/
    ├── spec.md       # what and why — context, goals, non-goals, acceptance criteria
    ├── plan.md       # how — ordered implementation steps, decisions, verification
    └── journal.md    # what happened — execution log, deviations, lessons
```

- Numbers are sequential (`001`, `002`, …) and independent of roadmap step numbers, because some work (like the design system) lands between steps.
- A spec is written **before** implementation begins and approved by the owner. The journal is updated as work proceeds, not reconstructed afterwards.
- Roadmap steps live in [`docs/blueprint.md`](../blueprint.md) §10; background research lives in [`docs/research/`](../research/). This folder is for execution.
