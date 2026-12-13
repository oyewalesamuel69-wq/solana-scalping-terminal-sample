export type OrderStatus = "armed" | "triggered" | "submitted" | "confirmed" | "failed" | "cancelled";
export interface TpSlOrder {
  id: string;
  wallet: string;
  mint: string;
  entryPriceSol: number;
  takeProfitPercent: number;
  stopLossPercent: number;
  sellPercent: 25 | 50 | 100;
  status: OrderStatus;
  idempotencyKey: string;
}
export function evaluateTpSl(order: TpSlOrder, currentPriceSol: number): "take-profit" | "stop-loss" | null {
  if (order.status !== "armed") return null;
  const changePercent = ((currentPriceSol - order.entryPriceSol) / order.entryPriceSol) * 100;
  if (changePercent >= order.takeProfitPercent) return "take-profit";
  if (changePercent <= -Math.abs(order.stopLossPercent)) return "stop-loss";
  return null;
}
export interface SwapAdapter {
  name: "jupiter" | "pumpportal";
  sell(order: TpSlOrder, reason: "take-profit" | "stop-loss"): Promise<{ signature: string }>;
}
/**
 * Backend watcher: this runs server-side, so TP/SL still execute
 * after the user closes the browser tab.
 */
export class BackendTpSlWatcher {
  orders = new Map<string, TpSlOrder>();
  submittedKeys = new Set<string>();
  adapter: SwapAdapter;
  constructor(adapter: SwapAdapter) { this.adapter = adapter; }
  arm(order: TpSlOrder): TpSlOrder { this.orders.set(order.id, { ...order, status: "armed" }); return order; }
  async onPriceTick(mint: string, currentPriceSol: number): Promise<Array<{ orderId: string; reason: string; signature: string }>> {
    const results = [];
    for (const order of this.orders.values()) {
      if (order.mint !== mint) continue;
      const reason = evaluateTpSl(order, currentPriceSol);
      if (!reason || this.submittedKeys.has(order.idempotencyKey)) continue;
      this.submittedKeys.add(order.idempotencyKey);
      order.status = "triggered";
      try {
        const { signature } = await this.adapter.sell(order, reason);
        order.status = "confirmed";
        results.push({ orderId: order.id, reason, signature });
      } catch {
        order.status = "failed";
        this.submittedKeys.delete(order.idempotencyKey);
      }
    }
    return results;
  }
}
