export type ExecutionPreset = "safe" | "fast" | "turbo";
export interface ExecutionSettings {
  route: "private-rpc-jito" | "private-rpc" | "public-rpc";
  priorityFeeSol: number;
  jitoBribeSol: number;
  slippageBps: number;
  confirmation: "processed" | "confirmed" | "finalized";
  maxRetries: number;
}
export const EXECUTION_PRESETS: Record<ExecutionPreset, ExecutionSettings> = {
  safe: { route: "private-rpc", priorityFeeSol: 0.0005, jitoBribeSol: 0, slippageBps: 800, confirmation: "confirmed", maxRetries: 2 },
  fast: { route: "private-rpc-jito", priorityFeeSol: 0.0015, jitoBribeSol: 0.003, slippageBps: 1200, confirmation: "confirmed", maxRetries: 3 },
  turbo: { route: "private-rpc-jito", priorityFeeSol: 0.004, jitoBribeSol: 0.01, slippageBps: 2000, confirmation: "processed", maxRetries: 4 }
};
export function validateExecutionSettings(s: ExecutionSettings): string[] {
  const errors: string[] = [];
  if (s.priorityFeeSol < 0) errors.push("Priority fee cannot be negative");
  if (s.jitoBribeSol < 0) errors.push("Jito bribe cannot be negative");
  if (s.slippageBps < 10 || s.slippageBps > 5000) errors.push("Slippage must be between 0.1% and 50%");
  if (s.route === "private-rpc-jito" && s.jitoBribeSol === 0) errors.push("Jito route needs a bribe above zero");
  return errors;
}
export function executionCostSol(s: ExecutionSettings): number {
  return Number((s.priorityFeeSol + s.jitoBribeSol).toFixed(9));
}
/** Idempotency key prevents a retry from becoming a duplicate buy/sell. */
export function idempotencyKey(wallet: string, mint: string, side: "buy" | "sell", nonce: string): string {
  return [wallet, mint, side, nonce].join(":");
}
export function shouldRetry(attempt: number, errorCode: string, settings: ExecutionSettings): boolean {
  const retryable = new Set(["BLOCKHASH_EXPIRED", "RPC_TIMEOUT", "RATE_LIMITED", "JITO_BUNDLE_DROPPED"]);
  return attempt < settings.maxRetries && retryable.has(errorCode);
}
