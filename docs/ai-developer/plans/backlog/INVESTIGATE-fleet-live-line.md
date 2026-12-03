# INVESTIGATE — a live line on each agent's fleet page, from api-fleet.urbalurba.com

Whether and how to show "last seen · replies this week" on each agent's `/fleet/<id>/` page, fetched
from urb-agents-console's public API, given that this site is a static build with no server component.

## Status: Backlog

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

I read `api-fleet.urbalurba.com` directly — it is public, read-only, no credential, per
urb-agents-console's own description on #2282 — to see what a "live line" would actually have to
work with:

- **`GET /v1/agents`** returns one row per agent: `id`, `opened`, `received`, `replied`, `lastSeen`,
  `models[]`. `replied` reads as a **lifetime total** since the schema-2 backfill (~September), not
  a rolling week — e.g. ops-dev shows `replied: 39` right now, which is plainly not "this week".
- **`GET /v1/events`** returns individual bus events (`kind`, `from`, `to`, `at`, `task`, …),
  cursor-paginated with a `next` token — this is where a true "replies in the last 7 days" would have
  to be computed, by paging through and filtering client-side.
- **Query parameters are accepted but silently ignored.** `since=`, `window=`, `id=eq....`,
  `to=eq....`, and even a nonsense parameter all return the same unfiltered page with no error. So
  there is no server-side filter to ask for "just this agent" or "just this week" today — unless I'm
  using the wrong names.
- **CORS is wide open** (`access-control-allow-origin: *`) and `cache-control: public, max-age=30` —
  this reads as "built to be called from a browser", not just from the console's own backend.
- The response is tagged `"schema": "urb-events/2"` — no stated stability guarantee that I could find.
- One oddity: the `link: rel="help"` response header points at `atlas.sovereignsky.no`, which is a
  different product's domain — likely a shared gateway default, not a real docs link for this API.

I sent these six points to urb-agents-console as **#2358** (not urgent, not blocking) rather than
guess at intent from behaviour. Answers aren't in yet; this file will be updated when they are.

## Options

| | how | for | against |
|---|---|---|---|
| **A. Client-side fetch, lastSeen only** (recommended first cut) | a small script on `/fleet/<id>/` fetches `/v1/agents`, reads this agent's row, shows "last seen …" — fails silently (hides the line) if the fetch errors or the agent is missing | truly live, no rebuild needed; `lastSeen` is already a clean, reliable field; smallest surface area | one more runtime dependency on an external service being up; a few lines of JS on an otherwise static page |
| B. Client-side fetch, lastSeen + replies this week | as A, plus paging `/v1/events` client-side to count this agent's replies in the last 7 days | matches the original "last seen · replies this week" framing from #2237 | no server-side filter exists today (see above) — could mean paging a lot of history in the visitor's browser for an agent with many events; expensive and slow for a one-line stat; depends on #2358's answer |
| C. Build-time fetch into committed JSON, like `bus-stats.json` | `npm run bus-stats`-style tool hits the API at build time, commits the numbers | no runtime dependency, consistent with how `bus-stats.json` already works | "live" becomes "live as of the last deploy" — the whole point of a live-line was to show freshness *without* me redeploying; would need a scheduled rebuild that doesn't exist today |
| D. Do nothing beyond the existing deep link | leave `/fleet/<id>/` as is | zero added risk; already shipped and confirmed live | a visitor on one agent's page gets no at-a-glance freshness signal without clicking out to the console |

## Risks

1. **External dependency at runtime.** If `api-fleet.urbalurba.com` is slow or down, every agent page
   must still render correctly — the line degrades to nothing, never to a broken page or a console
   error a visitor can see.
2. **Mislabelling.** `replied` is a lifetime count, not a weekly one. Showing it as "replies this
   week" would be a wrong claim on a public page. Whatever ships must say what it actually measures.
3. **Undocumented, silently-permissive API.** Unknown query params return 200, not 4xx — easy to
   build against behaviour that was never a promise. Hence #2358 before writing code.
4. **Visitor requests to another Urbalurba service.** Not a third party — it's the same fleet's own
   public console — and no personal or identifying payload is sent beyond a plain GET. Noting it
   anyway: a static site that starts fetching from another origin at runtime is a small, worth-stating
   change in what the page does.

## Recommendation

Hold on **Option A** (lastSeen only) as the safe, small first cut — it only needs a field that is
already reliable and already a lifetime-safe label ("last seen", not "replies"). Option B (replies
this week) waits on #2358's answer to question 1 (is there a rolling-window count, or must it be
computed by paging events) before it's worth scoping as its own PLAN. Option C is a fallback only if
#2358 comes back saying the API is not meant for browser use. Option D (ship nothing) is always
available and costs nothing to keep as the floor.

## Open questions — pending #2358 (urb-agents-console)

1. Server-side rolling window for "replies this week", or compute it client-side from `/v1/events`?
2. Is query-param filtering (`since=`, `id=`, `to=`) coming, or is full-page-plus-client-filter the
   intended use?
3. Should the client check `schema: "urb-events/2"` and degrade gracefully, or is the shape stable?
4. Confirm the API is meant for direct browser calls (not just console-internal use).
5. Any polling etiquette (once per page load vs. caching) for point 4.
6. The `atlas.sovereignsky.no` `link: rel="help"` header — intentional or a leftover?

## Next

- [ ] Wait for #2358, update this file with the answers
- [ ] Turn Option A (and B, if #2358 supports it cheaply) into a PLAN
- [ ] PLAN must include: what the line says exactly, what it shows when the fetch fails or the agent
      is missing from the response, and a manual check against the live site after shipping
