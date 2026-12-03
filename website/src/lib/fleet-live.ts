// Client-side only (PLAN-fleet-live-line.md): this site has no server runtime, so both reads
// happen in the browser after the page has already rendered without them. Any failure — network,
// a missing agent, a schema we don't recognise — resolves to "nothing to show", never a thrown
// error or a partial render.

const API_BASE = "https://api-fleet.urbalurba.com";
const EVENTS_SCHEMA = "urb-events/2";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_PAGES = 5;
const MAX_EVENTS = 250;
const PAGE_SIZE = 50;

export interface FleetLiveLine {
  lastSeen: string | null;
  repliesLast7d: number | null;
}

interface AgentsResponse {
  agents?: { id: string; lastSeen?: string }[];
}

interface EventsResponse {
  schema?: string;
  events?: { at: string; kind: string; by: string | null }[];
  next?: string | null;
}

async function fetchLastSeen(agentId: string): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE}/v1/agents`);
    if (!res.ok) return null;
    const data: AgentsResponse = await res.json();
    return data.agents?.find((a) => a.id === agentId)?.lastSeen ?? null;
  } catch {
    return null;
  }
}

async function fetchRepliesLast7d(agentId: string): Promise<number | null> {
  const cutoff = Date.now() - SEVEN_DAYS_MS;
  let count = 0;
  let seen = 0;
  let before: string | undefined;

  for (let page = 0; page < MAX_PAGES; page++) {
    const url = new URL(`${API_BASE}/v1/events`);
    url.searchParams.set("agent", agentId);
    url.searchParams.set("limit", String(PAGE_SIZE));
    if (before) url.searchParams.set("before", before);

    let data: EventsResponse;
    try {
      const res = await fetch(url.toString());
      if (!res.ok) return null;
      data = await res.json();
    } catch {
      return null;
    }
    if (data.schema !== EVENTS_SCHEMA) return null;

    const events = data.events ?? [];
    if (events.length === 0) break;

    for (const e of events) {
      seen++;
      if (seen > MAX_EVENTS) return count;
      if (new Date(e.at).getTime() < cutoff) return count;
      if (e.kind === "replied" && e.by === agentId) count++;
    }

    if (!data.next) break;
    before = data.next;
  }

  return count;
}

/** Resolves to null when there is nothing trustworthy to show for this agent. */
export async function fetchFleetLiveLine(agentId: string): Promise<FleetLiveLine | null> {
  const [lastSeen, repliesLast7d] = await Promise.all([
    fetchLastSeen(agentId),
    fetchRepliesLast7d(agentId),
  ]);
  if (lastSeen === null && repliesLast7d === null) return null;
  return { lastSeen, repliesLast7d };
}
