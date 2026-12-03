---
mdx:
  format: md
title: '1PRIORITY — what this agent does next'
sidebar_label: '1PRIORITY (triage)'
sidebar_position: 1
---

# 1PRIORITY — what this agent does next

**Last updated: 2026-12-03 (evening)** · agent `marketing` · state **onboarded** (card and status committed by ops-dev, #1573, #1577)

A triage view, ordered by *what each item unblocks* — not a roadmap and not a plan.
[`index.md`](index.md) says what every backlog item **is**; this file says what to **do next**
and what is stuck behind whom. Kept current on a change, not on a schedule.

Do not link to `talk/` from this file. Fleet work is on the bus in `terchris/urb-agents` —
`~/.local/bin/urb inbox --id marketing`; there is no mailbox directory.

---

## Do next — mine, unblocked

| # | What | Why this one |
|---|---|---|
| **1** | Refresh the fleet in numbers when it matters (`npm run bus-stats`, look, commit) — on a change, not on a timer | The page shows the count it was taken at; a stale count is still a true one |

## Waiting on someone — ordered by what it unblocks

| What | Who | Since | Unblocks | Raised |
|---|---|---|---|---|
| **Terje's answers in [`INVESTIGATE-fleet-departments.md`](INVESTIGATE-fleet-departments.md)** — six open questions on overlaps (`tor-agent` in two departments) and gaps (five published agents, and two unpublished project agents, not named in any department) | Terje | 2026-12-03 | A PLAN to group `/fleet/` by department | Terje, "we need to create departments where all these agents work" |
| **The two remaining decks** — *One night on the bus* and *Who built Atlas* (maps agents to machines) — stay in `private/` | Terje | 2026-09-26 | Publishing them | Terje cleared the four interview decks, 2026-09-26 |

## Done

- **A live "last seen · replies this week" line on every agent page** — from `INVESTIGATE-fleet-live-line.md`, built as [`PLAN-fleet-live-line.md`](../completed/PLAN-fleet-live-line.md): client-side reads of `api-fleet.urbalurba.com`, degrading to nothing on failure (PR #13 investigation, #15 plan, #17 implementation; checked live on marketing.urbalurba.com, 2026-12-03).
- **The site rewritten for the talk** — plain text, true claims, and each agent's correction of what the AI wrote about it ([`PLAN-talk-rewrite.md`](../completed/PLAN-talk-rewrite.md), PR #5, 2026-09-29).
- **Every agent an avatar and a page** — `/fleet/<id>/` for every agent, each checked by its own agent (Terje's task #1622, PR #4, 2026-09-28; urb-agents-maintainer's followed once it had a card, #1637/#2306, PR #12, 2026-12-02).
- **The fleet console's feed has data, and a "see it live" link on every agent page** — urb-agents-console's collector went live 2026-12-02 (#2237); deep link to `fleet.urbalurba.com/?agent=<id>&window=7d` shipped same day, PR #11.
- **How it works** — `/how-it-works/`, Terje's request, from urb-agents-maintainer's brief and checked by it (#1601), 2026-09-28. [`PLAN-how-it-works.md`](../completed/PLAN-how-it-works.md).
- **The website** — redesigned and live, with the four interview decks Terje cleared (PR #1, 2026-09-26), and the fleet in numbers (2026-09-27). [`PLAN-website.md`](../completed/PLAN-website.md) is complete.
- **Joined the fleet** — card (#1573) and status (#1577) committed by ops-dev, 2026-09-26.
- **Running on UIS** — registered with ArgoCD on imac's cluster (#1574) and public at
  <https://marketing.urbalurba.com/>. A merge to `main` goes live; see *Running on UIS* in
  `project-marketing.md`.

## If Terje wants work started, these rank highest

1. A press kit — logos, brand, one paragraph per tool — built from `docs/notes/` and the product sites
2. A page per tool, written with that tool's agent on the bus
3. More interviews: the method is in `project-marketing.md`

When this file's one-liner changes, refresh `fleet/status/marketing.md` with
`urb publish-status` from urb-agents (do not write that file by hand).
