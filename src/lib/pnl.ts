export interface Position {
  mint: string;
  entryPriceSol: number;
  tokenAmount: number;
  entryCostSol: number;
  feesPaidSol: number;
  realisedProceedsSol: number;
  realisedTokenAmount: number;
}
export interface PnlResult {
  currentValueSol: number;
  unrealisedPnlSol: number;
  realisedPnlSol: number;
  totalPnlSol: number;
  totalPnlPercent: number;
}
export function calculatePnl(position: Position, currentPriceSol: number): PnlResult {
  const remainingTokens = Math.max(0, position.tokenAmount - position.realisedTokenAmount);
  const currentValueSol = remainingTokens * currentPriceSol;
  const costBasisRemaining = position.tokenAmount === 0 ? 0 : position.entryCostSol * (remainingTokens / position.tokenAmount);
  const costBasisRealised = position.entryCostSol - costBasisRemaining;
  const unrealisedPnlSol = currentValueSol - costBasisRemaining;
  const realisedPnlSol = position.realisedProceedsSol - costBasisRealised;
  const totalPnlSol = unrealisedPnlSol + realisedPnlSol - position.feesPaidSol;
  const totalPnlPercent = position.entryCostSol === 0 ? 0 : (totalPnlSol / position.entryCostSol) * 100;
  return { currentValueSol, unrealisedPnlSol, realisedPnlSol, totalPnlSol, totalPnlPercent };
}
export function quickSellAmount(position: Position, percent: 25 | 50 | 100): number {
  const remaining = Math.max(0, position.tokenAmount - position.realisedTokenAmount);
  return remaining * (percent / 100);
}
