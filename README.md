# Solana Scalping Terminal Sample

Working sample prepared for Billy Perkins' Solana memecoin scalping terminal brief.

This is a sample with mock market data. It is not presented as past client work. The point is to show the exact approach for the problems in the brief, with runnable logic and tests.

## What it demonstrates

- Private RPC + Jito execution presets
- Configurable Priority Fee and Jito Bribe settings
- Retry rules with idempotency protection against duplicate sends
- Backend TP/SL watcher logic for Jupiter / PumpPortal adapters
- TP/SL orders that remain armed server-side after the browser tab closes
- Quick-sell controls for 25%, 50% and 100% exits
- Corrected live PnL including fees, priority costs and realised exits
- RugCheck risk badge parsing for mint authority, freeze authority and top-10 holder concentration
- Live terminal UI with token feed, chart, execution panel, position PnL and automation status

## Run it

```bash
npm test
npm run demo
npm start
```

Then open `http://localhost:4173`.

## How this maps to the production job

Production work would integrate these modules into the existing React/Next.js and Node.js/TypeScript codebase, wire the private RPC and Jito route to the real wallet flow, connect Jupiter / PumpPortal sell execution to the backend watcher, fetch live RugCheck reports, and preserve existing swaps, wallet connection and live token feed.

Delivery order proposed for the full job:

1. Codebase review, confirm RPC/Jito route, reproduce execution delays and drops
2. Private RPC integration, Priority Fee and Jito Bribe settings, confirmation handling
3. Backend TP/SL watcher, armed order state, retries and failure logging
4. Quick-sell controls and corrected live PnL
5. RugCheck badges and feed performance fixes
6. Testing under rapid feed updates, clean Git delivery and handover notes

Proposed full-job terms already discussed: US$600, 5 to 7 days after codebase review, full payment before commencement once scope and price are agreed, flexible phasing if budget is fixed.

## Supplementary prototypes

- `supplementary/expansionary-earth-poc.html`: interactive 3D live-data visualisation prototype
- `supplementary/vsl-prototype.html`: responsive VSL interface prototype

These are supplementary interactive front-end examples, not Solana work.
