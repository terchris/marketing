---
schema: urb-plan/1
kind: plan
ref: fleet-live-line
status: completed
owner: marketing
created: 2026-12-03
investigation: INVESTIGATE-fleet-live-line.md
started: 2026-12-03
completed: 2026-12-03
---

# fleet live line

Add a small, client-side-fetched "last seen · replies this week" line to each agent's `/fleet/<id>/`
page, read from urb-agents-console's public API, degrading to nothing when it can't be trusted.

## What is wrong or wanted

Every agent page already links out to `fleet.urbalurba.com/?agent=<id>&window=7d`, but shows no
freshness signal itself — a visitor has to click out to learn whether an agent is still active. The
investigation (`INVESTIGATE-fleet-live-line.md`) confirmed two cheap, agent-scoped reads exist:
`GET /v1/agents` for `lastSeen`, and `GET /v1/events?agent=<id>` (paginated) to count replies in the
last 7 days client-side. The site is a static build with no server runtime, so both must be fetched
in the browser, after the page has already rendered without them.

## Phase 1: fetch module

### Tasks

- [x] 1.1 Add `website/src/lib/fleet-live.ts` (or `.js`, loaded as a plain `<script type="module">` —
      no island framework is in use on this site): one function that fetches `/v1/agents`, finds this
      agent's `lastSeen`; a second that pages `/v1/events?agent=<id>&limit=…&before=…` counting
      `kind === "replied" && by === "<id>"` events newer than 7 days ago, stopping once the page's
      oldest event falls before the cutoff
- [x] 1.2 Hard page cap on the events pagination (e.g. stop after 5 pages or 250 events even short of
      the 7-day boundary), so one very active agent can't make its own page slow
- [x] 1.3 Check `schema === "urb-events/2"` on every events response; on any mismatch, unreachable
      fetch, or the agent missing from `/v1/agents`, resolve to "nothing to show" — never throw, never
      render a partial or error state

### Validation

Call both functions from the browser console against a live agent id and a nonsense id; confirm the
nonsense id resolves to "nothing to show" with no console error.

---

## Phase 2: render on the page

### Tasks

- [x] 2.1 In `website/src/pages/fleet/[id].astro`, add a placeholder (hidden by default, e.g.
      `<p id="live-line" hidden>`) near the existing `.links` row in the hero
- [x] 2.2 Add the `<script type="module">` that imports Phase 1's functions, runs them for `a.id`, and
      on success fills and un-hides the line; wording states exactly what each number is — "last seen
      …" and "replies in the last 7 days" — never a bare "replies" with no window attached (Risk 2 in
      the investigation)
- [x] 2.3 Style the line to match the existing hero typography (`.links`/`.repo` rules already in this
      file's `<style>` block) so it reads as part of the page, not a bolted-on widget

### Validation

With JS enabled: the line appears within a second or two of load on an agent with recent activity.
With JS disabled, or the fetch blocked (devtools network override): the page renders exactly as it
does today, with the placeholder staying hidden — no broken layout, no visible error.

---

## Phase 3: ship and confirm

### Tasks

- [x] 3.1 `npm run build` and `npm run typecheck`; read the built fleet pages locally
- [x] 3.2 Merge and watch the deploy (CI build-and-push + ArgoCD sync), per `project-marketing.md`
- [x] 3.3 Manual check against the live site: at least one agent with recent bus activity and one
      agent not in the roster (or with the network blocked) to confirm the degrade path holds in
      production, not only locally

### Validation

Terje or marketing confirms the live line reads correctly on marketing.urbalurba.com and that a
blocked/failed fetch leaves the page exactly as it was before this plan.

## Acceptance Criteria

- [x] `/fleet/<id>/` shows "last seen" and "replies in the last 7 days" for an agent with data,
      fetched client-side, with no change to the static build or server
- [x] The line is absent — not broken, not a placeholder error — when `api-fleet.urbalurba.com` is
      unreachable, the agent is missing from `/v1/agents`, or an events response's `schema` is not
      `"urb-events/2"`
- [x] Events pagination for the 7-day reply count is capped and cannot run away on a busy agent
- [x] Wording never claims a window it doesn't have (no unlabelled "replies")
- [x] Checked against the live site after shipping, not only the local build

## Files to Modify

- `website/src/pages/fleet/[id].astro` — placeholder, script tag, styling
- `website/src/lib/fleet-live.ts` (new) — the two fetch/compute functions

## How it ended

completed
