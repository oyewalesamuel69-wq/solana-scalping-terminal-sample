import test from "node:test";
import assert from "node:assert/strict";
import { EXECUTION_PRESETS, executionCostSol, shouldRetry, validateExecutionSettings } from "../src/lib/execution.ts";
import { calculatePnl, quickSellAmount } from "../src/lib/pnl.ts";
import { buildRiskBadge } from "../src/lib/risk.ts";
import { BackendTpSlWatcher, evaluateTpSl } from "../src/lib/tpsl.ts";

test("fast execution preset is valid and costs are explicit", () => {
  assert.deepEqual(validateExecutionSettings(EXECUTION_PRESETS.fast), []);
  assert.equal(executionCostSol(EXECUTION_PRESETS.fast), 0.0045);
  assert.equal(shouldRetry(1, "JITO_BUNDLE_DROPPED", EXECUTION_PRESETS.fast), true);
  assert.equal(shouldRetry(3, "JITO_BUNDLE_DROPPED", EXECUTION_PRESETS.fast), false);
});
test("PnL includes fees and realised exits", () => {
  const p = { mint: "MOONCAT", entryPriceSol: 0.000003894, tokenAmount: 128400, entryCostSol: 0.5, feesPaidSol: 0.0045, realisedProceedsSol: 0.16, realisedTokenAmount: 32100 };
  const pnl = calculatePnl(p, 0.00000482);
  assert.ok(pnl.totalPnlSol > 0);
  assert.equal(quickSellAmount(p, 50), 48150);
});
test("RugCheck badge flags freeze authority and holder concentration", () => {
  assert.equal(buildRiskBadge({ mintAuthority: null, freezeAuthority: null, topHolders: [{pct:2}] }).level, "safe");
  assert.equal(buildRiskBadge({ mintAuthority: null, freezeAuthority: "abc", topHolders: [{pct:2}] }).level, "danger");
  assert.equal(buildRiskBadge({ mintAuthority: null, freezeAuthority: null, topHolders: Array.from({length:10},()=>({pct:3})) }).level, "caution");
});
test("backend TP/SL watcher triggers once only", async () => {
  let calls = 0;
  const watcher = new BackendTpSlWatcher({ name: "jupiter", async sell() { calls++; return { signature: "sig" }; } });
  const order = { id: "1", wallet: "w", mint: "MOONCAT", entryPriceSol: 1, takeProfitPercent: 60, stopLossPercent: 25, sellPercent: 100 as const, status: "armed" as const, idempotencyKey: "w:MOONCAT:sell:1" };
  watcher.arm(order);
  assert.equal(evaluateTpSl(order, 1.61), "take-profit");
  await watcher.onPriceTick("MOONCAT", 1.61);
  await watcher.onPriceTick("MOONCAT", 1.70);
  assert.equal(calls, 1);
});
