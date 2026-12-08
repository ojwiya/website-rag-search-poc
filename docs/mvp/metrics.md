# Metrics

| Event | Source | Ledger / store |
|---|---|---|
| Search query | `/api/search`, `/api/properties?q=` | Optional later |
| Detail view | Next page | Optional later |
| Outbound click | `GET /api/redirect` | JSONL locally; stdout (`homes.event`) on Vercel; optional `METRICS_WEBHOOK_URL` |
| Waitlist / intro lead | `POST /api/leads` | Same dual-write as redirects (`lib/event-log.ts`) |
| Golden query pass/fail | `scripts/agent/run_search_evals.py` | cron output |
| Link health | `scripts/agent/check_outbound_links.sh` | cron output |

Hermes daily log should summarize outbound CTR and lead counts when jobs run.

Production on Vercel cannot persist JSONL (read-only FS). `recordEvent` in `lib/event-log.ts` always writes a `homes.event` line to runtime logs, tries JSONL, and POSTs to `METRICS_WEBHOOK_URL` when that env is set. A warehouse/KV is still the right Phase-1 CTR store; the webhook is the bridge until one exists.

## `METRICS_WEBHOOK_URL` (not configured in production yet)

The app is **ready**: set the env var in Vercel (Production + Preview when you want parity). No code deploy is required beyond what is already on `mvp-1`. If the webhook POST fails, logging still succeeds and the API response is unchanged.

Payload: JSON body of one `CommercialEvent` — `{ kind: "redirect" | "lead", ts: ISO string, …fields }`.

### Recommended free options (owner turns on manually)

| Option | Cost | Durability | Trade-offs |
|---|---|---|---|
| **Google Apps Script web app → Google Sheet** | Free (personal Google account) | Rows append to a Sheet you own | ~5 min setup; 6M cells/Sheet limit; fine for MVP CTR/leads volume. No new SaaS billing. |
| **Cloudflare Worker + KV** | Free tier (100k reads/day, 1k writes/day) | KV keys or a small D1 DB | Stays in your Cloudflare account; you deploy a 20-line worker yourself. Slightly more ops than Sheets. |
| **Supabase Postgres (free project)** | Free tier | SQL table | Heavier than Sheets; good if you already use Supabase. Pauses after inactivity on free tier. |
| **Vercel log drain** | Depends on destination; many sinks are paid | Full `homes.event` stream | Easiest if you already pay for Datadog/etc.; not a good default for “free only”. |

**Simplest path for this MVP:** Google Sheet + Apps Script `doPost` that appends one row per event, then paste the script’s `/exec` URL into `METRICS_WEBHOOK_URL`.

**Until then:** Parse `homes.event` from Vercel **Runtime Logs** (manual or occasional export). That is not durable across retention limits but needs zero signup.

### Google Sheet sketch (do not commit secrets)

1. Create a Sheet with columns: `ts`, `kind`, `payload` (or flattened fields).
2. Extensions → Apps Script → `doPost(e)` parses `e.postData.contents` JSON and `appendRow`.
3. Deploy as web app: execute as **Me**, access **Anyone** (the URL is unlisted; rotate if leaked).
4. Set `METRICS_WEBHOOK_URL` to the deployment URL in Vercel only.

Do not enable drains, Airtable, or other services from the agent environment — the owner confirms free tiers and configures credentials.