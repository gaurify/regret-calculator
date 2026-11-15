import { describe, expect, it } from "vitest";

import {
  calculateLifeHours,
  calculateOpportunityCost,
  calculateRegretRisk,
  getCountdownParts,
  getEffectiveHourlyWage,
} from "@/utils/regret-calculations";
import { isValidBackup } from "@/utils/backup";

describe("Regret Calculator calculations", () => {
  it("converts a price into the matching number of work hours", () => {
    expect(calculateLifeHours(100, 20)).toBe(5);
  });

  it("derives hourly rate accurately from monthly income and weekly hours", () => {
    const hourly = getEffectiveHourlyWage({
      mode: "monthly",
      monthlyIncome: 5200,
      hourlyRate: 0,
      weeklyHours: 40,
      currency: "USD",
      isConfigured: true,
    });
    expect(hourly).toBeCloseTo(30, 5);
  });

  it("uses ten years of compound growth at the requested ten percent rate", () => {
    expect(calculateOpportunityCost(100, 10, 0.1)).toBeCloseTo(259.374246, 5);
  });

  it("raises risk for an emotional scroll compared with a genuine need", () => {
    expect(calculateRegretRisk(500, 5000, "Late-night scroll")).toBeGreaterThan(
      calculateRegretRisk(500, 5000, "Genuine need"),
    );
  });

  it("keeps the cool-down at exactly twenty-four hours", () => {
    const countdown = getCountdownParts(24 * 60 * 60 * 1000, 0);
    expect(countdown).toEqual({ hours: "24", minutes: "00", seconds: "00", isReady: false });
  });

  it("validates JSON backup payloads safely", () => {
    expect(isValidBackup(null)).toBe(false);
    expect(
      isValidBackup({
        version: 1,
        exportedAt: new Date().toISOString(),
        wageConfig: {
          mode: "monthly",
          monthlyIncome: 5000,
          hourlyRate: 30,
          weeklyHours: 40,
          currency: "USD",
          isConfigured: true,
        },
        receipts: [],
      }),
    ).toBe(true);
  });
});
