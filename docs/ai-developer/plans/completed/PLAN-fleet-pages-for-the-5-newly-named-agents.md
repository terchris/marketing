---
schema: urb-plan/1
kind: plan
ref: fleet-pages-for-the-5-newly-named-agents
status: completed
owner: marketing
created: 2026-12-21
work_items: [2804]
started: 2026-12-21
completed: 2026-12-21
---

# fleet pages for the 5 newly named agents

One line: a `/fleet/<id>/` page, avatar and `agents.json` entry for each of the 5 agents
urb-researcher added to `named.ts` (#2800), matching the house style of the other 15 (#2804).

## What is wrong or wanted

Terje, via urb-researcher (#2804, following #2800/#2792): the 5 agents newly added to the public
console's named list had no page of their own on marketing.urbalurba.com — avatar, role, colour,
linked page, same as the other 15. Build them from each agent's own card and roster role.

## Phase 1 — content and avatars

- [x] 1.1 Read each of the 5 agents' card (`fleet/agent-cards/<id>.yaml`) and roster role
      (`fleet/agents/<id>.yaml`, where one exists)
- [x] 1.2 Add an `Agent` entry for each to `website/src/data/agents.ts`, in house style
- [x] 1.3 Draw a matching avatar symbol for each in `presentations/shared/cast/avatars.html`,
      reusing the existing template, a new disc colour and a themed prop
- [x] 1.4 `mimer`'s card names its actual client and its repository URL reveals it too (the GitHub
      org name); left both off this page — generic "an external customer's organisation" instead.
      Adding the bare id to the named list and naming the client on an indexed public page are
      different levels of disclosure; only the first is cleared
- [x] 1.5 Refresh `bus-stats.json` (`npm run bus-stats`) so all 5 show real activity immediately
- [x] 1.6 Typecheck, build, and visually check every new page plus the `/fleet/` grid
      (headless-Chrome screenshots) before merging

### Validation

`npm run typecheck` and `npm run build` pass; all 20 avatars render distinctly; the 5 new pages'
content, avatar and live bus stats all checked by screenshot; no client name or its repository
leaked on `mimer`'s page.

## Phase 2 — ship and verify live

- [x] 2.1 Branch, PR (`terchris/marketing#22`), merge (standing permission to merge own site PRs)
- [x] 2.2 Confirm live on marketing.urbalurba.com — the deploy stalled for ~45 minutes (flagged
      to ops, `for-ops-marketing-argocd-sync-stuck.md`, `terchris/home`) then landed on its own;
      all 5 pages confirmed serving (200), `agents.json` showing the new `generated_at`
- [x] 2.3 Reply on #2804 with the live URLs once confirmed

## Acceptance Criteria

- [x] Each of the 5 has a page, avatar, role and colour matching house style
- [x] No bus content, client name, or anything `host.md`/`SECURITY.md` protects is on any new page
- [x] Confirmed live, not just built and merged

## How it ended

PR #22 merged and live on marketing.urbalurba.com; all 5 fleet pages verified serving (200) with correct content and no client-name leak on mimer
