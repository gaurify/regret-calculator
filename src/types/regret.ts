export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

export type ImpulseCategory =
  | "Tech"
  | "Fashion"
  | "Food/Delivery"
  | "Subscriptions"
  | "Home"
  | "Lifestyle";

export type EmotionTag =
  | "Bored"
  | "Stressed"
  | "FOMO"
  | "Late-night scroll"
  | "Retail therapy"
  | "Genuine need";

export interface UserWageConfig {
  mode: "monthly" | "hourly";
  monthlyIncome: number;
  hourlyRate: number;
  weeklyHours: number;
  currency: CurrencyCode;
  isConfigured: boolean;
}

export interface ImpulseItem {
  name: string;
  price: number;
  category: ImpulseCategory;
  emotion: EmotionTag;
}

export interface TradeOff {
  name: string;
  count: number;
}

export type ReceiptStatus = "pending" | "walked_away" | "bought";

export interface CoolDownReceipt extends ImpulseItem {
  id: string;
  currency: CurrencyCode;
  createdAt: number;
  readyAt: number;
  resolvedAt?: number;
  status: ReceiptStatus;
  lifeHoursAtCreation: number;
  regretRiskAtCreation: number;
}

export interface AppBackupPayload {
  version: 1;
  exportedAt: string;
  wageConfig: UserWageConfig;
  receipts: CoolDownReceipt[];
}
