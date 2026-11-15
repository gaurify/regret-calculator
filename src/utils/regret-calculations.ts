import type {
  CurrencyCode,
  EmotionTag,
  TradeOff,
  UserWageConfig,
} from "@/types/regret";

const emotionRiskAdjustment: Record<EmotionTag, number> = {
  Bored: 8,
  Stressed: 15,
  FOMO: 19,
  "Late-night scroll": 23,
  "Retail therapy": 20,
  "Genuine need": -18,
};

const currencyLocales: Record<CurrencyCode, string> = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "en-IE",
  GBP: "en-GB",
};

const usdExchangeRates: Record<CurrencyCode, number> = {
  INR: 84,
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
};

const tradeOffBenchmarks: Record<CurrencyCode, { name: string; price: number }[]> = {
  INR: [
    { name: "coffee & pastry stops", price: 450 },
    { name: "new books", price: 650 },
    { name: "weekend resets", price: 7000 },
  ],
  USD: [
    { name: "coffee & pastry stops", price: 14 },
    { name: "new books", price: 18 },
    { name: "weekend resets", price: 260 },
  ],
  EUR: [
    { name: "coffee & pastry stops", price: 13 },
    { name: "new books", price: 16 },
    { name: "weekend resets", price: 240 },
  ],
  GBP: [
    { name: "coffee & pastry stops", price: 11 },
    { name: "new books", price: 14 },
    { name: "weekend resets", price: 200 },
  ],
};

export function getEffectiveHourlyWage(config: UserWageConfig): number {
  if (config.mode === "hourly") return Math.max(0, config.hourlyRate);
  const averageMonthlyHours = (Math.max(0, config.weeklyHours) * 52) / 12;
  return averageMonthlyHours > 0 ? Math.max(0, config.monthlyIncome) / averageMonthlyHours : 0;
}

export function getMonthlyIncome(config: UserWageConfig): number {
  if (config.mode === "monthly") return Math.max(0, config.monthlyIncome);
  return Math.max(0, config.hourlyRate) * Math.max(0, config.weeklyHours) * (52 / 12);
}

export function calculateLifeHours(price: number, hourlyWage: number): number {
  if (price <= 0 || hourlyWage <= 0) return 0;
  return price / hourlyWage;
}

export function calculateOpportunityCost(
  price: number,
  years = 10,
  annualReturn = 0.1,
): number {
  if (price <= 0 || years < 0 || annualReturn <= -1) return 0;
  return price * (1 + annualReturn) ** years;
}

export function calculateRegretRisk(
  price: number,
  monthlyIncome: number,
  emotion: EmotionTag,
): number {
  if (price <= 0) return 0;
  const incomeRatio = monthlyIncome > 0 ? price / monthlyIncome : 0.75;
  const affordabilityPressure = Math.min(70, incomeRatio * 90);
  const score = 10 + affordabilityPressure + emotionRiskAdjustment[emotion];
  return Math.round(Math.max(0, Math.min(100, score)));
}

export function getRegretAdvice(score: number): string {
  if (score >= 70) return "This may be an emotional yes. Give tomorrow a vote.";
  if (score >= 40) return "A little distance could make this feel clearer.";
  return "This looks considered. A pause still costs nothing.";
}

export function getTradeOffs(price: number, currency: CurrencyCode): TradeOff[] {
  return tradeOffBenchmarks[currency].map(({ name, price: benchmarkPrice }) => ({
    name,
    count: benchmarkPrice > 0 ? price / benchmarkPrice : 0,
  }));
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  options: { compact?: boolean; maximumFractionDigits?: number } = {},
): string {
  return new Intl.NumberFormat(currencyLocales[currency], {
    style: "currency",
    currency,
    notation: options.compact ? "compact" : "standard",
    maximumFractionDigits: options.maximumFractionDigits ?? 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function convertCurrency(amount: number, from: CurrencyCode, to: CurrencyCode): number {
  if (from === to) return amount;
  return (amount / usdExchangeRates[from]) * usdExchangeRates[to];
}

export function getCountdownParts(readyAt: number, now: number) {
  const remainingSeconds = Math.max(0, Math.floor((readyAt - now) / 1000));
  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;
  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    isReady: remainingSeconds === 0,
  };
}

export function formatHours(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return "0";
  return new Intl.NumberFormat("en", { maximumFractionDigits: 1 }).format(hours);
}
