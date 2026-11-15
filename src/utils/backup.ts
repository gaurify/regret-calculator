import type { AppBackupPayload, CoolDownReceipt, CurrencyCode, UserWageConfig } from "@/types/regret";

const VALID_CURRENCIES: CurrencyCode[] = ["INR", "USD", "EUR", "GBP"];
const VALID_STATUSES = ["pending", "walked_away", "bought"];

export function isValidBackup(payload: unknown): payload is AppBackupPayload {
  if (!payload || typeof payload !== "object") return false;
  const candidate = payload as Record<string, unknown>;
  if (candidate.version !== 1) return false;
  if (!candidate.wageConfig || typeof candidate.wageConfig !== "object") return false;
  if (!Array.isArray(candidate.receipts)) return false;

  const wage = candidate.wageConfig as Record<string, unknown>;
  if (!VALID_CURRENCIES.includes(wage.currency as CurrencyCode)) return false;
  if (typeof wage.monthlyIncome !== "number" || typeof wage.hourlyRate !== "number") return false;
  if (typeof wage.weeklyHours !== "number") return false;

  return candidate.receipts.every((item) => {
    if (!item || typeof item !== "object") return false;
    const r = item as Record<string, unknown>;
    return (
      typeof r.id === "string" &&
      typeof r.name === "string" &&
      typeof r.price === "number" &&
      VALID_CURRENCIES.includes(r.currency as CurrencyCode) &&
      typeof r.createdAt === "number" &&
      typeof r.readyAt === "number" &&
      VALID_STATUSES.includes(r.status as string)
    );
  });
}

export function downloadBackupFile(wageConfig: UserWageConfig, receipts: CoolDownReceipt[]) {
  const payload: AppBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    wageConfig,
    receipts,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `regret-calculator-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
