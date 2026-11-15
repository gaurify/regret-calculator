import type { CoolDownReceipt, CurrencyCode, UserWageConfig } from "@/types/regret";
import { convertCurrency } from "@/utils/regret-calculations";

export const DEFAULT_WAGE_CONFIG: UserWageConfig = {
  mode: "monthly",
  monthlyIncome: 120000,
  hourlyRate: 700,
  weeklyHours: 42,
  currency: "INR",
  isConfigured: true,
};

export function createSampleReceipts(currency: CurrencyCode): CoolDownReceipt[] {
  const now = Date.now();
  const convert = (inrAmount: number) =>
    Math.round(convertCurrency(inrAmount, "INR", currency));

  return [
    {
      id: "sample-1",
      name: "Noise-Cancelling Flagship Headphones",
      price: convert(24999),
      currency,
      category: "Tech",
      emotion: "Late-night scroll",
      createdAt: now - 25 * 3600 * 1000,
      readyAt: now - 3600 * 1000,
      status: "pending",
      lifeHoursAtCreation: 36.6,
      regretRiskAtCreation: 68,
    },
    {
      id: "sample-2",
      name: "Limited-Drop Oversized Trench Coat",
      price: convert(14500),
      currency,
      category: "Fashion",
      emotion: "FOMO",
      createdAt: now - 52 * 3600 * 1000,
      readyAt: now - 28 * 3600 * 1000,
      resolvedAt: now - 27 * 3600 * 1000,
      status: "walked_away",
      lifeHoursAtCreation: 21.2,
      regretRiskAtCreation: 54,
    },
    {
      id: "sample-3",
      name: "Artisanal Espresso Machine Upgrade",
      price: convert(38000),
      currency,
      category: "Home",
      emotion: "Retail therapy",
      createdAt: now - 80 * 3600 * 1000,
      readyAt: now - 56 * 3600 * 1000,
      resolvedAt: now - 55 * 3600 * 1000,
      status: "walked_away",
      lifeHoursAtCreation: 55.6,
      regretRiskAtCreation: 79,
    },
    {
      id: "sample-4",
      name: "Late-Night Gourmet Delivery Feast",
      price: convert(1650),
      currency,
      category: "Food/Delivery",
      emotion: "Stressed",
      createdAt: now - 96 * 3600 * 1000,
      readyAt: now - 72 * 3600 * 1000,
      resolvedAt: now - 71 * 3600 * 1000,
      status: "bought",
      lifeHoursAtCreation: 2.4,
      regretRiskAtCreation: 26,
    },
    {
      id: "sample-5",
      name: "Mechanical Tactile Keyboard Kit",
      price: convert(11200),
      currency,
      category: "Tech",
      emotion: "Bored",
      createdAt: now - 6 * 3600 * 1000,
      readyAt: now + 18 * 3600 * 1000,
      status: "pending",
      lifeHoursAtCreation: 16.4,
      regretRiskAtCreation: 35,
    },
  ];
}
