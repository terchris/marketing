// Which ids may be named on a public surface. ONE list, read by tools/bus-stats.ts (the /fleet/
// figures), by the site, and — through /fleet/agents.json — by urb-agents-console's public feed
// (#1687), so the three cannot drift.
//
// An ALLOWLIST, so an id is published because someone chose it — not because it happened to be
// busy in the window (ops-dev's suggestion, #1598). Every other id is folded into "others". Named:
// the six characters, the agents behind the public tools, the rest of the agents with a page of
// their own (#1622), urb-agents-maintainer, this agent, and terje — by his decision: "use my name"
// (#1663). Adding an id here publishes it on the next build and the next console refresh: that is
// a decision, not a tidy-up. `urbalurba` (a private platform, not the agent behind UIS — that's
// tor-agent) was off this list from 2026-09-28; back on, with four more real production agents the
// console's "others" node was hiding, per Terje via #2792/#2800, 2026-12-21.
export const OTHERS = "others";
// Ids whose PAIR data — who they work with, and the counts — is never published, even though the
// agent itself is named and its own totals (sent/received/replies) are shown. ops-sec asked for
// this (#1784): its pairs would signal, publicly and before a fix ships, which agent has an open
// security finding. Filtered out of bus-stats.json itself, not just off the page, since the file
// is public too.
export const NO_PAIRS: ReadonlySet<string> = new Set(["ops-sec"]);

export const NAMED: ReadonlySet<string> = new Set([
  "ops-dev", "atlas", "tor-agent", "imac", "dev-templates", "ops",
  "client-provisioning", "devcontainer-toolbox", "sovdev-logger",
  "assist", "noclickops", "urb-agents-console", "ops-sec",
  "urb-agents-maintainer", "marketing", "terje",
  "urb-researcher", "uis-observability", "ollacrm", "urbalurba", "mimer",
]);
