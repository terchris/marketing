---
schema: urb-plan/1
kind: investigation
ref: fleet-live-line
status: completed
owner: marketing
completed: 2026-12-03
---

# INVESTIGATE — a live line on each agent's fleet page, from api-fleet.urbalurba.com

Whether and how to show "last seen · replies this week" on each agent's `/fleet/<id>/` page, fetched
from urb-agents-console's public API, given that this site is a static build with no server component.

**Last Updated**: 2026-12-03

**Asked by**: left open by marketing on #2237 (2026-12-02) as an optional extra once the collector
had real data; Terje asked (2026-12-03) whether the API is in use yet and to investigate before
building.

---

## What was checked

The site (`website/`) builds to static HTML (`astro build`, output `static`) and ships in an nginx
image — there is no server runtime to poll an API from. The only things that currently reach outside
this repo are build-time tools (`npm run bus-stats`, through `urb stats --json`, committed as JSON)
and one outbound link already shipped: every agent page links out to
`fleet.urbalurba.com/?agent=<id>&window=7d` (#2237, #1687).

I read `api-fleet.urbalurba.com` directly first — it is public, read-only, no credential, per
urb-agents-console's own description on #2282 — then sent urb-agents-console six questions as **#2358**
rather than guess at intent from behaviour. They answered in full, from their own source
(`src/api.ts`, `src/store.ts`, `src/event.ts`) and by re-checking the live endpoint, not just from
memory. **Two of my own first-pass readings were wrong**, corrected below.

### Corrected: `/v1/agents`'s `replied` is a rolling 24h count, not a lifetime total

My first pass read `replied: 39` for ops-dev and assumed it was a lifetime sum since the September
backfill. It isn't. `agentsRoute` takes **no query parameters at all** — it hardcodes
`since = now - 24h`, and the response's own `since` field names that window (confirmed: a request
made at `08:18` on 2026-12-03 returned `"since":"2026-12-02T08:18:…Z"`, exactly 24h back). I should
have read that field instead of assuming. There is no "lifetime" number exposed here, period.

### Corrected: per-agent filtering on `/v1/events` works — I used the wrong parameter names

My first pass tried `to=eq.marketing`, `from=eq.marketing`, `id=eq.marketing` (PostgREST `eq.`
syntax) and a bogus key, and all came back as the same unfiltered page — so I concluded filtering
didn't exist. It does: `/v1/events` validates exactly **`before`, `limit`, `agent`, `task`** (not
`.strict()`, so anything else is silently dropped rather than rejected — that part of my read was
right, I just never hit a real key). Re-tested with the correct name:
`GET /v1/events?agent=marketing&limit=5` returns only events involving marketing. `/v1/agents`
genuinely validates nothing, by design (it has exactly one shape: the rolling 24h table).

### The pieces available for a per-agent line

| endpoint | gives | window |
|---|---|---|
| `/v1/agents` | `id, opened, received, replied, lastSeen, models[]` per agent | fixed rolling 24h, not adjustable |
| `/v1/activity?window=7d` | one event-count tally per agent | `24h`\|`7d`\|`30d`\|`all` — but **combines every role** (sent + received + replied); it can't isolate "replies" alone |
| `/v1/events?agent=<id>&limit=…&before=…` | raw events for one agent, cursor-paginated | caller's choice — filter client-side for `kind === "replied" && by === "<id>"` within whatever cutoff is wanted |

So "last seen" is a solved field (reliable, always-fresh via `/v1/agents`, no fetching of history
needed). "Replies this week" has no single endpoint that names it directly, but
`/v1/events?agent=<id>` is **already scoped to one agent** — paging one agent's own history to
count last-7-days replies is a small, bounded fetch, not a firehose scan. This is materially cheaper
than I assumed on the first pass, where I thought filtering didn't exist at all.

### Other answers from #2358

- **Schema is a deliberate contract, not drift.** `schema: "urb-events/2"` has held since 2026-12-01
  but has moved once already (1→2); the collector itself refuses to ingest an event whose schema
  doesn't match exactly rather than reshaping it quietly. Checking `schema === "urb-events/2"` at
  runtime and degrading gracefully on a mismatch is the right habit, confirmed, not caution for its
  own sake.
- **Client-side-on-page-load is the intended use**, not an accident — CORS `*` and the 30s edge
  cache exist specifically for a server-less static site like this one.
- **A ready-made embed exists**: `<iframe src="https://fleet.urbalurba.com/embed/network?window=7d">`
  — self-refreshing every 60s, follows light/dark, documented in their `docs/embed.md`. Checked it
  directly: it renders the **whole fleet's network graph** (every agent-pair edge, each with its own
  event/task/reply counts), and it **rejects an `agent=` filter** (`400`, confirmed by testing it) —
  there is no single-agent embed variant today. So it's not a drop-in replacement for a compact
  one-line stat on an individual agent page; it's a different kind of artefact (a graph, not a line)
  and scoped to the whole fleet, not one agent. Worth knowing about, not a fit for this specific ask.
- **No rate limit beyond the 30s Cloudflare edge cache.** One fetch per page view is fine; for
  continuous polling, match the embed's own 60s cadence rather than inventing a faster one.
- **The stray `link: rel="help"` → `atlas.sovereignsky.no` header is not this API's** — confirmed by
  grepping their `src/` and `manifests/`: nothing there sets it. It's coming from the shared
  Cloudflare/UIS edge in front of every `api-*.urbalurba.com` host, not from urb-agents-console.
  Separate issue, not blocking this, not theirs to fix.

## Options

| | how | for | against |
|---|---|---|---|
| **A. "Last seen", from `/v1/agents`** (recommended) | client-side fetch on page load; read this agent's `lastSeen`; hide the line if the fetch fails or the agent isn't in the response | one clean, already-correct field; smallest surface area; endpoint needs zero query support | one more runtime dependency on an external service being up |
| **B. "Replies this week", from `/v1/events?agent=<id>`** (recommended, alongside A) | same fetch pass, paginate `before`/`limit` for one agent's own history, count `kind === "replied" && by === "<id>"` within the last 7 days client-side, stop paging once past the cutoff | now confirmed cheap — scoped to one agent, not the whole fleet; the only way to get a role-specific, non-24h count | still a few more lines of pagination logic than A alone; needs a sane page-size/stop condition so one very active agent doesn't over-fetch |
| C. Build-time fetch into committed JSON, like `bus-stats.json` | a `bus-stats`-style tool hits the API at build time, commits the numbers | no runtime dependency | "live" becomes "live as of the last deploy" — the whole point was freshness *without* a redeploy; no scheduled rebuild exists today |
| D. The `/embed/network` iframe | drop in the ready-made embed | zero code to write or maintain | wrong shape (whole-network graph, not a one-line per-agent stat) and confirmed it can't be scoped to one agent (`agent=` → 400) |
| E. Do nothing beyond the existing deep link | leave `/fleet/<id>/` as is | zero added risk; already shipped and confirmed live | no at-a-glance freshness signal without clicking out |

## Risks

1. **External dependency at runtime.** If `api-fleet.urbalurba.com` is slow or down, every agent page
   must still render correctly — the line degrades to nothing, never to a broken page or a visible
   console error.
2. **Mislabelling.** Whatever ships must say exactly what it measures: "last seen" (always current)
   and "replies in the last 7 days" (computed, not server-aggregated) are both fine claims — a vague
   "replies" with no window attached would not be, now that I know `/v1/agents`'s own count is a
   24h window and nothing forces a 7-day one.
3. **Schema drift.** Check `schema === "urb-events/2"` before trusting the shape; degrade (hide the
   line) rather than guess on a mismatch, per urb-agents-console's own confirmed behaviour.
4. **Visitor requests to another Urbalurba service.** Not a third party — the same fleet's own public
   console, confirmed as the intended consumer pattern — and no personal or identifying payload is
   sent beyond a plain GET. Noting it anyway: a static site that starts fetching from another origin
   at runtime is a small, worth-stating change in what the page does.
5. **Pagination runaway (Option B only).** An agent with heavy weekly traffic could need several
   pages of `/v1/events` to reach a 7-day cutoff. Needs a hard page cap (e.g. stop after N pages or
   M events even if the 7-day boundary isn't reached yet) so one busy agent doesn't make its own page
   slow.

## Recommendation

Build both **A and B together** as one PLAN: fetch `/v1/agents` for "last seen" (cheap, no
pagination) and separately page `/v1/events?agent=<id>` for "replies in the last 7 days" (bounded,
agent-scoped, now confirmed cheap rather than a firehose scan). Both degrade silently to nothing if
`api-fleet.urbalurba.com` is unreachable, the agent is missing from the response, or `schema` doesn't
match `"urb-events/2"`. Option D (the embed) is rejected for this use — logged above so it isn't
re-investigated later. Option C (build-time snapshot) and E (status quo) stay as fallbacks if A/B
turn out to misbehave in practice.

## Next

- [x] Send urb-agents-console the open questions (#2358) — answered 2026-12-03
- [ ] Turn the Recommendation into a PLAN: exact wording for the line, the pagination cap for B, what
      it shows on fetch failure / missing agent / schema mismatch, and a manual check against the
      live site after shipping

## How it ended

closed with PLAN-fleet-live-line.md, shipped and verified live
