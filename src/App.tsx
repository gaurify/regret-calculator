import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Download,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from "lucide-react";

import type {
  CoolDownReceipt,
  CurrencyCode,
  ImpulseItem,
  UserWageConfig,
} from "@/types/regret";
import {
  calculateLifeHours,
  calculateOpportunityCost,
  calculateRegretRisk,
  convertCurrency,
  formatCurrency,
  getEffectiveHourlyWage,
  getMonthlyIncome,
  getTradeOffs,
} from "@/utils/regret-calculations";
import { createSampleReceipts, DEFAULT_WAGE_CONFIG } from "@/utils/sample-data";
import { downloadBackupFile, isValidBackup } from "@/utils/backup";
import { useLocalStorageState } from "@/hooks/use-local-storage-state";
import { useCountdownTimers } from "@/hooks/use-countdown-timers";
import { KineticHero } from "@/components/KineticHero";
import { CoolDownVault } from "@/components/CoolDownVault";
import { AnalyticsBento } from "@/components/AnalyticsBento";
import { WageCalibrationModal } from "@/components/WageCalibrationModal";
import { ReceiptModal } from "@/components/ReceiptModal";

const CURRENCIES: { code: CurrencyCode; symbol: string }[] = [
  { code: "INR", symbol: "₹" },
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
];

export default function App() {
  const [wageConfig, setWageConfig] = useLocalStorageState<UserWageConfig>(
    "regret-calc:wage-v1",
    DEFAULT_WAGE_CONFIG,
  );
  const [userReceipts, setUserReceipts] = useLocalStorageState<CoolDownReceipt[]>(
    "regret-calc:receipts-v1",
    [],
  );
  const [demoMode, setDemoMode] = useLocalStorageState<boolean>("regret-calc:demo-v1", true);
  const [demoReceipts, setDemoReceipts] = useState<CoolDownReceipt[]>(() =>
    createSampleReceipts(wageConfig.currency),
  );

  const [draft, setDraft] = useState<ImpulseItem>(() => ({
    name: "Minimalist Mechanical Watch",
    price: Math.round(convertCurrency(18500, "INR", wageConfig.currency)),
    category: "Lifestyle",
    emotion: "Late-night scroll",
  }));

  const [wageModalOpen, setWageModalOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<CoolDownReceipt | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const now = useCountdownTimers();

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  const effectiveHourlyWage = useMemo(() => getEffectiveHourlyWage(wageConfig), [wageConfig]);
  const monthlyIncome = useMemo(() => getMonthlyIncome(wageConfig), [wageConfig]);

  const lifeHours = useMemo(
    () => calculateLifeHours(draft.price, effectiveHourlyWage),
    [draft.price, effectiveHourlyWage],
  );
  const opportunityCost10Y = useMemo(
    () => calculateOpportunityCost(draft.price, 10, 0.1),
    [draft.price],
  );
  const regretRisk = useMemo(
    () => calculateRegretRisk(draft.price, monthlyIncome, draft.emotion),
    [draft.price, monthlyIncome, draft.emotion],
  );
  const tradeOffs = useMemo(
    () => getTradeOffs(draft.price, wageConfig.currency),
    [draft.price, wageConfig.currency],
  );

  const visibleReceipts = demoMode ? [...userReceipts, ...demoReceipts] : userReceipts;

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    if (nextCurrency === wageConfig.currency) return;
    const prevCurrency = wageConfig.currency;

    setWageConfig((prev) => ({
      ...prev,
      currency: nextCurrency,
      monthlyIncome: Math.round(convertCurrency(prev.monthlyIncome, prevCurrency, nextCurrency)),
      hourlyRate: Math.round(convertCurrency(prev.hourlyRate, prevCurrency, nextCurrency)),
    }));

    setDraft((prev) => ({
      ...prev,
      price: Math.round(convertCurrency(prev.price, prevCurrency, nextCurrency)),
    }));

    setDemoReceipts(createSampleReceipts(nextCurrency));
  };

  const handlePutOnIce = () => {
    if (draft.price <= 0) return;
    const timestamp = Date.now();
    const newReceipt: CoolDownReceipt = {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `rc-${timestamp}`,
      name: draft.name.trim() || "Untitled Impulse Item",
      price: draft.price,
      currency: wageConfig.currency,
      category: draft.category,
      emotion: draft.emotion,
      createdAt: timestamp,
      readyAt: timestamp + 24 * 3600 * 1000,
      status: "pending",
      lifeHoursAtCreation: lifeHours,
      regretRiskAtCreation: regretRisk,
    };

    setUserReceipts((prev) => [newReceipt, ...prev]);
    setActiveReceipt(newReceipt);
  };

  const updateReceiptById = (
    id: string,
    updater: (receipt: CoolDownReceipt) => CoolDownReceipt,
  ) => {
    setUserReceipts((prev) => prev.map((r) => (r.id === id ? updater(r) : r)));
    setDemoReceipts((prev) => prev.map((r) => (r.id === id ? updater(r) : r)));
    setActiveReceipt((prev) => (prev && prev.id === id ? updater(prev) : prev));
  };

  const handleSimulate24h = (id: string) => {
    updateReceiptById(id, (r) => ({
      ...r,
      readyAt: Date.now() - 1000,
    }));
  };

  const handleResolveReceipt = (id: string, decision: "walked_away" | "bought") => {
    updateReceiptById(id, (r) => ({
      ...r,
      status: decision,
      resolvedAt: Date.now(),
    }));
  };

  const handleDeleteReceipt = (id: string) => {
    setUserReceipts((prev) => prev.filter((r) => r.id !== id));
    setDemoReceipts((prev) => prev.filter((r) => r.id !== id));
    setActiveReceipt((prev) => (prev && prev.id === id ? null : prev));
  };

  const handleExportJson = () => {
    downloadBackupFile(wageConfig, userReceipts);
    setStatusNotice("JSON backup downloaded.");
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        if (!isValidBackup(parsed)) {
          setStatusNotice("Invalid backup format. Please select a valid Regret Calculator JSON file.");
          return;
        }
        setWageConfig(parsed.wageConfig);
        setUserReceipts(parsed.receipts);
        setDemoMode(false);
        setStatusNotice(`Restored ${parsed.receipts.length} saved vault items.`);
      } catch {
        setStatusNotice("Could not parse JSON file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Top Minimalist Utility Header */}
        <header className="liquid-glass flex flex-wrap items-center justify-between gap-4 rounded-3xl px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-alabaster">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-2xl font-semibold tracking-tight text-ink">
                Regret Calculator
              </span>
              <p className="text-xs text-moss">Decision Cooling Engine</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Currency Switcher */}
            <div
              className="flex items-center rounded-full border border-moss/15 bg-white/60 p-1"
              role="group"
              aria-label="Select currency"
            >
              {CURRENCIES.map(({ code, symbol }) => {
                const active = wageConfig.currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleCurrencyChange(code)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "bg-ink text-alabaster shadow-sm"
                        : "text-moss hover:text-ink"
                    }`}
                  >
                    {symbol} {code}
                  </button>
                );
              })}
            </div>

            {/* Wage Calibration Pill */}
            <button
              type="button"
              onClick={() => setWageModalOpen(true)}
              className="flex items-center gap-2 rounded-full border border-moss/20 bg-white/75 px-4 py-2 text-xs font-medium text-ink transition hover:border-ink/40 hover:bg-white"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-terracotta" />
              <span>
                {formatCurrency(effectiveHourlyWage, wageConfig.currency)}/hr · {wageConfig.weeklyHours}h/wk
              </span>
            </button>

            {/* Demo Data Toggle */}
            <button
              type="button"
              onClick={() => setDemoMode((prev) => !prev)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
                demoMode
                  ? "bg-sage/20 text-ink ring-1 ring-sage/40"
                  : "border border-moss/20 bg-white/60 text-moss hover:text-ink"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-sage" />
              <span>Demo Data: {demoMode ? "On" : "Off"}</span>
            </button>
          </div>
        </header>

        {/* Hero Impulse Stage + Kinetic Impact Readout */}
        <KineticHero
          draft={draft}
          onDraftChange={setDraft}
          currency={wageConfig.currency}
          effectiveHourlyWage={effectiveHourlyWage}
          lifeHours={lifeHours}
          opportunityCost10Y={opportunityCost10Y}
          regretRisk={regretRisk}
          tradeOffs={tradeOffs}
          onPutOnIce={handlePutOnIce}
          onOpenWageModal={() => setWageModalOpen(true)}
        />

        {/* 24-Hour Cool-Down Vault & Regret-Avoided Wealth Bento */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CoolDownVault
              receipts={visibleReceipts}
              now={now}
              onSimulate24h={handleSimulate24h}
              onResolve={handleResolveReceipt}
              onDelete={handleDeleteReceipt}
              onInspectReceipt={setActiveReceipt}
            />
          </div>

          <div className="lg:col-span-5">
            <AnalyticsBento
              receipts={visibleReceipts}
              activeCurrency={wageConfig.currency}
            />
          </div>
        </div>

        {/* Local-First Data Ownership Footer */}
        <footer className="liquid-glass flex flex-wrap items-center justify-between gap-4 rounded-3xl px-6 py-4 text-xs text-moss">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-sage" />
            <span>
              100% client-side storage in your browser. Zero tracking, zero accounts.
            </span>
            {statusNotice && (
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="ml-2 rounded-full bg-sage/20 px-2.5 py-0.5 font-medium text-ink"
              >
                {statusNotice}
              </motion.span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="flex items-center gap-1.5 rounded-full border border-moss/20 bg-white/70 px-3.5 py-1.5 font-medium text-ink transition hover:bg-white"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>

            <label className="flex cursor-pointer items-center gap-1.5 rounded-full border border-moss/20 bg-white/70 px-3.5 py-1.5 font-medium text-ink transition hover:bg-white">
              <Upload className="h-3.5 w-3.5" />
              Import JSON
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImportJson(file);
                  e.target.value = "";
                }}
              />
            </label>

            {userReceipts.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setUserReceipts([]);
                  setStatusNotice("Cleared custom user receipts.");
                }}
                className="flex items-center gap-1.5 rounded-full border border-terracotta/30 bg-terracotta/10 px-3.5 py-1.5 font-medium text-terracotta transition hover:bg-terracotta/20"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset Custom Data
              </button>
            )}
          </div>
        </footer>
      </div>

      {/* Wage Calibration Modal */}
      <WageCalibrationModal
        open={wageModalOpen}
        config={wageConfig}
        onClose={() => setWageModalOpen(false)}
        onSave={(updated) => {
          setWageConfig(updated);
          setWageModalOpen(false);
        }}
      />

      {/* Cool-Down Receipt Inspection Modal */}
      <ReceiptModal
        receipt={activeReceipt}
        now={now}
        onClose={() => setActiveReceipt(null)}
        onSimulate24h={handleSimulate24h}
        onResolve={handleResolveReceipt}
      />
    </div>
  );
}
