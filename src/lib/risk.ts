export interface RugCheckLikeReport {
  mintAuthority?: string | null;
  freezeAuthority?: string | null;
  topHolders?: Array<{ pct?: number; percentage?: number }>;
  risks?: Array<{ name: string; level?: string }>;
}
export interface RiskBadge {
  level: "safe" | "caution" | "danger";
  mintAuthorityDisabled: boolean;
  freezeAuthorityDisabled: boolean;
  top10HolderPercent: number;
  label: string;
}
export function buildRiskBadge(report: RugCheckLikeReport): RiskBadge {
  const mintAuthorityDisabled = !report.mintAuthority;
  const freezeAuthorityDisabled = !report.freezeAuthority;
  const top10HolderPercent = (report.topHolders ?? []).slice(0, 10)
    .reduce((sum, h) => sum + (h.pct ?? h.percentage ?? 0), 0);
  let level: RiskBadge["level"] = "safe";
  if (!mintAuthorityDisabled || !freezeAuthorityDisabled || top10HolderPercent >= 40) level = "danger";
  else if (top10HolderPercent >= 25 || (report.risks?.length ?? 0) > 0) level = "caution";
  const label = level === "safe" ? "RugCheck safe" : level === "caution" ? "RugCheck caution" : "RugCheck danger";
  return { level, mintAuthorityDisabled, freezeAuthorityDisabled, top10HolderPercent: Number(top10HolderPercent.toFixed(2)), label };
}
export async function fetchRiskBadge(mint: string, fetcher: typeof fetch = fetch): Promise<RiskBadge> {
  const res = await fetcher(`https://api.rugcheck.xyz/v1/tokens/${mint}/report/summary`);
  if (!res.ok) throw new Error(`RugCheck request failed: ${res.status}`);
  return buildRiskBadge(await res.json());
}
