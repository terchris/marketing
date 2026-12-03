---
schema: urb-plan/1
kind: investigation
ref: fleet-departments
status: backlog
owner: marketing
created: 2026-12-03
---

# fleet departments

Whether and how to group the fleet's agents into departments (platform/infrastructure,
development support, marketing, software projects) on the public site, and where each published —
and each not-yet-published — agent belongs.

**Asked by**: Terje, 2026-12-03: "we need to create departments where all these agents work." He
named four groups and, for each, some of its agents:

- **Platform/infrastructure** — `ops`, `tor-agent`, `imac`, `assist`: "in charge of running the
  underlying infrastructure." He added: "we should probably describe that as well, but we leave
  that for another time" — this investigation is about the grouping, not that department's own
  description.
- **Development support** — `tor-agent`, `uis-observability`, `sovdev-logger`, `dev-templates`,
  `devcontainer-toolbox`, `urb-agents-maintainer`: "helping the developers so that they can write
  code on our infrastructure."
- **Marketing** — `marketing`, `urb-agents-console`.
- **Software projects** — `ollacrm`, `urbalurba`, "and so on."

## Questions to answer

- **[Q1]** `tor-agent` is named in both **platform/infrastructure** and **development support**.
  Deliberate (it genuinely does both), or should it sit in one?
- **[Q2]** `uis-observability` is not among the 15 agents with a published `/fleet/<id>/` page
  today, and is not a separate id anywhere in this site's data. Is it a future agent not yet on the
  bus, or shorthand for observability work that `tor-agent` and/or `sovdev-logger` already do under
  their own names?
- **[Q3]** Five published agents are not named in any department: `ops-dev`, `atlas`,
  `noclickops`, `client-provisioning`, `ops-sec`. Where do they belong? My own first guess, to be
  checked rather than assumed: `atlas` and `client-provisioning` each ship their own product
  (`tools.ts` already names them), so **software projects** reads more likely than development
  support; `ops-dev` operates the bus itself, so **platform/infrastructure** reads more likely;
  `noclickops` and `ops-sec` I have no confident guess for.
- **[Q4]** `ollacrm` and `urbalurba` have no published `/fleet/<id>/` page today — neither is in
  `website/src/data/agents.ts` at all. Is **software projects** a department for agents not yet on
  the public site? If so, do they get the full page treatment (avatar, interview, own-words,
  confirmed-by-the-agent) before appearing anywhere, or a lighter listing (name and one line) first?
- **[Q5]** `urbalurba` is also the name of the UIS repository
  (`helpers-no/urbalurba-infrastructure`), already shown as a product of `tor-agent` under
  **platform/infrastructure** in `tools.ts`. Is "software projects: urbalurba" the same thing under
  a different hat, or a distinct project this site has not shown yet?
- **[Q6]** Is a department ever the place for a client-specific or confidential project, or does
  **software projects** mean only Urbalurba's own public tools? (Per `SECURITY.md` and this repo's
  own rule against publishing private-repository material, anything confidential needs its clearance
  checked before it is even considered for this, regardless of the answer to this question.)

## What is true today

- **15 agents have a published `/fleet/<id>/` page**, listed on one flat grid with no grouping
  (`website/src/pages/fleet.astro`, the "Meet the agents" section): `assist`, `atlas`,
  `client-provisioning`, `dev-templates`, `devcontainer-toolbox`, `imac`, `marketing`, `noclickops`,
  `ops`, `ops-dev`, `ops-sec`, `sovdev-logger`, `tor-agent`, `urb-agents-console`,
  `urb-agents-maintainer`.
- **A different grouping already exists**: `website/src/data/tools.ts` links six products to the one
  agent that builds each — UIS → `tor-agent`, Atlas → `atlas`, DevContainer Toolbox →
  `devcontainer-toolbox`, Dev Templates → `dev-templates`, Client Provisioning →
  `client-provisioning`, sovdev-logger → `sovdev-logger`. This is tool-to-agent, not
  department-to-agent; a department can still hold several agents with no product of their own
  (`ops`, `imac`, `assist`, `ops-dev`, `noclickops`, `ops-sec`).
- **The `Agent` interface** (`website/src/data/agents.ts`) has no department (or similar) field
  today — adding one is a schema change, not a content edit.
- **This repository is public.** Per `SECURITY.md` and this repo's own rule, a department's
  description may say what its agents do, never the internal topology, machine names, or anything
  else `host.md` protects — this bears directly on how **platform/infrastructure**'s own
  description (left for later) gets written when that time comes.

## Options

| | how | for | against |
|---|---|---|---|
| **A. One department per agent** | add `department: string` to `Agent`; group `/fleet/`'s grid under four headings | simplest schema change; matches Terje's ask for every agent he gave only one department | doesn't represent `tor-agent` (Q1) without picking one |
| **B. Several departments per agent** | `departments: string[]`; an agent with two shows under both | handles `tor-agent` honestly | more code in the grouped view; "which one is primary" becomes a new small question everywhere a single department is shown (e.g. a breadcrumb) |
| **C. A separate departments overview, `/fleet/` unchanged** | one new page naming each department and linking its agents; no schema change | lowest risk — the already-working flat grid isn't touched | two sources of truth for "what department is X in" unless the new page reads the same field anyway |
| **D. Prose only, no new grouping in the UI** | describe departments in running text somewhere (e.g. `how-it-works`) | cheapest | doesn't actually group the agent cards anyone can see — reads as a missed ask |

## Recommendation

Not yet — this depends on Terje's answers to Q1–Q6 above, especially Q4 (whether unpublished
project agents get full pages or a lighter listing) and Q1 (whether an agent may sit in two
departments, which decides between Option A and B). Once answered, the likely shape is **A or B**
(schema field, grouped `/fleet/`) rather than C or D, since the whole point is agents grouped where
visitors already look for them.

## Next

- [ ] Terje: answer Q1–Q6
- [ ] marketing: turn the chosen option into a PLAN once answered
