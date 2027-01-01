# CLAUDE.md

This repo (`marketing`) is the marketing and press repository for Urbalurba and SovereignSky: the Astro website, the presentations, and the stories told about the tools and the agent fleet that builds them.

The repo uses the URB AI-developer workflow. **Before doing anything else, read the docs in
[`docs/ai-developer/`](docs/ai-developer/).**

## Start here (in order)

1. **[`docs/ai-developer/project.md`](docs/ai-developer/project.md)** —
   the authoritative description of *this* repo: what it is, where code lives, which commands to
   run, which framework docs apply, and the non-negotiable contracts. **Read this first.**
2. **[`docs/ai-developer/URB-README.md`](docs/ai-developer/URB-README.md)** — how the AI-developer
   system works and the full reading order.
3. **[`docs/ai-developer/URB-WORKFLOW.md`](docs/ai-developer/URB-WORKFLOW.md), "The rules, in half
   a page"** — nine rules; everything else on that page and in `URB-PLANS.md` explains them.
4. Reference these as needed:
   - `URB-WORKFLOW.md` — idea → plan → implementation
   - `URB-PLANS.md` — plan/investigation structure
   - `URB-GIT.md` — git safety; GitHub `gh` (this repo has no Azure DevOps origin)
   - `URB-SECURITY.md` — before writing anything sensitive into a published site
   - `URB-VERIFICATION.md` — before reporting that something works, or acting on another agent's
     report that it does

**Fleet coordination is not in this repo.** The protocol lives in `terchris/urb-agents`
(`protocol/communication.md`), read remotely — do not clone urb-agents and do not copy `protocol/`
here. This agent's inbox is a **query, not a directory**: `urb inbox --id marketing`, which
is open issues labelled `to:marketing`. See [`docs/ai-developer/URB-COORDINATION.md`](docs/ai-developer/URB-COORDINATION.md)
for where `gh` applies and where `urb` does.

**There is no file bus.** `talk/`, `TALK.md` and `mailboxes/` were all retired; nothing reads them.
If you find one in your project repo, delete it — unless it is a **product** document that happens
to be called `TALK.md` (for example under `website/docs/` or `docs/`), which is yours to keep.

Plans live in [`docs/ai-developer/plans/`](docs/ai-developer/) (`backlog/`, `active/`,
`completed/`). Current triage is ``docs/ai-developer/plans/backlog/1PRIORITY.md``.
Keep it true on a change, not on a timer.

## Never — the rules that survive a restart

These are in full in [`docs/ai-developer/project.md`](docs/ai-developer/project.md).
They are here too because this repository is **public**: a push is a publication.

- **Never publish bus content without Terje.** The bus (`terchris/urb-agents`) is private.
  Quotes, issue text, figures and interview answers from it go into this repository only after
  Terje has said that specific material may be public.
- **Never merge website work unchecked.** Terje decided on 2026-09-26 that this agent opens *and
  merges* its own website PRs ("i give you free range to do the pr"). A merge to `main` is live on
  marketing.urbalurba.com within minutes, so build it and read the pages before merging, and check
  the live site after. His permission covers merging, not clearing bus material — that stays his.
- **Never commit what `host.md` protects** — tokens, IP addresses, the roster, internal hostnames,
  machine specifications — nor anything from a private repository.
- **Never reword a quote.** Cut with "…", never paraphrase inside quotation marks, never insert
  words in brackets. Run `npm run check-quotes` against the source before a deck ships.
- **Never type a number from memory** — count it from the record, and check an agent's own count
  before repeating it. Agents miscount their own work; three did in one week.
- **Credit the decision to whoever made it.** An agent writing down a rule is not the author of
  the rule.
