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

**Then, same day**: "every agent that is on the fleet belongs to a department. and a department
can be inside another department. a agent can belong to several departments." This settles Q1
below (multi-membership is intended, not an accident) and adds two rules this investigation did
not originally ask about: **departments can nest**, and **no agent may be in zero departments** —
both now treated as requirements, not options.

## Questions to answer

- ~~**[Q1]** `tor-agent` is named in both **platform/infrastructure** and **development support**.
  Deliberate (it genuinely does both), or should it sit in one?~~ **Answered**: deliberate — an
  agent may belong to several departments.
- **[Q1b]** Nesting: is there an example of one department actually going inside another today (for
  instance, is **development support** meant to sit inside **platform/infrastructure**, since it
  runs on that infrastructure), or are today's four departments all top-level siblings, with
  nesting a capability for later use rather than something this first pass needs to apply? And is
  it a strict tree (one parent each) or may a department sit inside more than one parent, the same
  way an agent may sit in more than one department?
- **[Q2]** `uis-observability` is not among the 15 agents with a published `/fleet/<id>/` page
  today, and is not a separate id anywhere in this site's data. Is it a future agent not yet on the
  bus, or shorthand for observability work that `tor-agent` and/or `sovdev-logger` already do under
  their own names?
- **[Q3]** Five published agents are not named in any department: `ops-dev`, `atlas`,
  `noclickops`, `client-provisioning`, `ops-sec`. Now that every agent must belong to at least one
  department, each of these needs a real answer, not a default. My own first guess, to be checked
  rather than assumed: `atlas` and `client-provisioning` each ship their own product (`tools.ts`
  already names them), so **software projects** reads more likely than development support;
  `ops-dev` operates the bus itself, so **platform/infrastructure** reads more likely; `noclickops`
  and `ops-sec` I have no confident guess for.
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
- **"Every agent on the fleet" is wider than "every agent with a page."** The real fleet (per
  `~/home/platform/fleet/AGENTS.md`, read for this investigation but never copied here — it is a
  private repository) has more entries than the 15 published here, including project-specific
  sessions this site has never shown (`ollacrm`, `urbalurba` among them, per Terje's own list
  above). Whatever enforces "no agent in zero departments" needs to be clear about which roster it
  is checking against: the 15 published here, or the larger real one — see Q4.

## Options

Terje's rule (every agent in ≥1 department; departments may nest; an agent may be in several)
settles the data model itself — it is a small department registry (id, name, optional parent
department, or parents if Q1b answers "more than one"), plus `departments: string[]` on `Agent`,
checked so that none is empty. What is still open is how it reaches the page:

| | how | for | against |
|---|---|---|---|
| **A. Group `/fleet/`'s existing grid by department** | the one page visitors already use for "meet the agents" grows section headings; nested departments shown as a sub-heading or an indent | one source of truth, one page to maintain; nesting is visible exactly where agents already are | a deep hierarchy could make one page long; needs a sensible render for an agent in two departments (shown twice, or once with two tags) |
| **B. A separate `/departments/` overview, `/fleet/` unchanged** | one new page walks the hierarchy and links out to each agent's existing page; the flat grid stays as is | lowest risk to the page that already works; a hierarchy reads more naturally as its own tree than as grid sections | two places a visitor might look for "what department is X in"; the flat grid and the new page must stay in agreement, which the shared data file approach for both keeps safe |
| **C. Both** — keep the flat grid for "meet everyone", add the `/departments/` page for the structure itself | serves both "I want to see every agent" and "I want to understand how the fleet is organised" | most to build | — |

## Recommendation

Leaning **C** once the remaining questions (Q1b, Q2, Q3, Q4, Q5, Q6) are answered: the flat grid is
working and visitors use it today, so it should not be replaced; a `/departments/` page is where a
real hierarchy (parents, nesting) reads best, without forcing that structure onto a page that is
fine as a flat list. Not finalised — the open questions could change which agents exist to place at
all (Q4), so the page design should follow the roster, not the other way round.

## Next

- [ ] Terje: answer Q1b and Q2–Q6
- [ ] marketing: turn the chosen option into a PLAN once answered
