import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { EXECUTION_PRESETS, validateExecutionSettings } from "../lib/execution.ts";
import { calculatePnl, quickSellAmount } from "../lib/pnl.ts";
import { buildRiskBadge } from "../lib/risk.ts";
import { BackendTpSlWatcher } from "../lib/tpsl.ts";

const watcher = new BackendTpSlWatcher({
  name: "jupiter",
  async sell(order, reason) { return { signature: `mock-${reason}-${order.id}` }; }
});
watcher.arm({ id: "demo-1", wallet: "demo-wallet", mint: "MOONCAT", entryPriceSol: 0.000003894, takeProfitPercent: 60, stopLossPercent: 25, sellPercent: 100, status: "armed", idempotencyKey: "demo-wallet:MOONCAT:sell:demo-1" });

const position = { mint: "MOONCAT", entryPriceSol: 0.000003894, tokenAmount: 128400, entryCostSol: 0.5, feesPaidSol: 0.0045, realisedProceedsSol: 0, realisedTokenAmount: 0 };
let price = 0.00000482;
setInterval(() => { price = Math.max(0.0005, price * (1 + (Math.random() - 0.46) / 80)); watcher.onPriceTick("MOONCAT", price); }, 1200);

function json(res: any, data: unknown) { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify(data)); }
const server = createServer(async (req, res) => {
  if (req.url === "/api/state") {
    return json(res, {
      price, pnl: calculatePnl(position, price),
      quickSell: { "25": quickSellAmount(position, 25), "50": quickSellAmount(position, 50), "100": quickSellAmount(position, 100) },
      execution: EXECUTION_PRESETS.fast, executionErrors: validateExecutionSettings(EXECUTION_PRESETS.fast),
      risk: buildRiskBadge({ mintAuthority: null, freezeAuthority: null, topHolders: Array.from({length:10},()=>({pct:2.14})) }),
      orders: [...watcher.orders.values()]
    });
  }
  const file = req.url === "/" ? "index.html" : req.url!.slice(1);
  try {
    const body = await readFile(join(process.cwd(), "public", file));
    res.writeHead(200, { "content-type": extname(file) === ".html" ? "text/html" : "text/plain" }); res.end(body);
  } catch { res.writeHead(404); res.end("Not found"); }
});
server.listen(4173, () => console.log("Solana terminal sample running at http://localhost:4173"));
