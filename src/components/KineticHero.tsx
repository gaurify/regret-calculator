import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Flame, Hourglass, Snowflake, TrendingUp } from "lucide-react";

import type {
  CurrencyCode,
  EmotionTag,
  ImpulseCategory,
  ImpulseItem,
  TradeOff,
} from "@/types/regret";
import {
  formatCurrency,
  formatHours,
  getRegretAdvice,
} from "@/utils/regret-calculations";

interface KineticHeroProps {
  draft: ImpulseItem;
  onDraftChange: (next: ImpulseItem) => void;
  currency: CurrencyCode;
  effectiveHourlyWage: number;
  lifeHours: number;
  opportunityCost10Y: number;
  regretRisk: number;
  tradeOffs: TradeOff[];
  onPutOnIce: () => void;
  onOpenWageModal: () => void;
}

const CATEGORIES: ImpulseCategory[] = [
  "Tech",
  "Fashion",
  "Food/Delivery",
  "Subscriptions",
  "Home",
  "Lifestyle",
];

const EMOTIONS: EmotionTag[] = [
  "Late-night scroll",
  "Bored",
  "Stressed",
  "FOMO",
  "Retail therapy",
  "Genuine need",
];

export function KineticHero({
  draft,
  onDraftChange,
  currency,
  effectiveHourlyWage,
  lifeHours,
  opportunityCost10Y,
  regretRisk,
  tradeOffs,
  onPutOnIce,
  onOpenWageModal,
}: KineticHeroProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 20 });
  const shiftX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const shiftY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panelRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const workDays = lifeHours / 8;

  const riskBadgeColor =
    regretRisk >= 70
      ? "bg-terracotta/15 text-terracotta border-terracotta/30"
      : regretRisk >= 40
        ? "bg-amber-900/10 text-moss border-moss/25"
        : "bg-sage/20 text-ink border-sage/40";

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Bento: Impulse Input Stage */}
      <div className="liquid-glass flex flex-col justify-between rounded-[2rem] p-6 sm:p-8 lg:col-span-5">
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-moss">
              01 · Pause Before Checkout
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              What are you tempted to buy right now?
            </h1>
          </div>

          {/* Item Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-moss" htmlFor="impulse-name">
              Item or Commitment
            </label>
            <input
              id="impulse-name"
              type="text"
              value={draft.name}
              onChange={(e) => onDraftChange({ ...draft, name: e.target.value })}
              placeholder="e.g., Noise-cancelling headphones"
              className="w-full rounded-2xl border border-moss/20 bg-white/75 px-4 py-3 text-sm font-medium text-ink placeholder:text-moss/50 focus:border-ink focus:outline-none"
            />
          </div>

          {/* Price */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-moss" htmlFor="impulse-price">
                Price ({currency})
              </label>
              {effectiveHourlyWage <= 0 && (
                <button
                  type="button"
                  onClick={onOpenWageModal}
                  className="text-xs font-medium text-terracotta underline"
                >
                  Set hourly rate first
                </button>
              )}
            </div>
            <input
              id="impulse-price"
              type="number"
              min={0}
              step="any"
              value={draft.price || ""}
              onChange={(e) =>
                onDraftChange({
                  ...draft,
                  price: Math.max(0, Number(e.target.value) || 0),
                })
              }
              placeholder="0"
              className="w-full rounded-2xl border border-moss/20 bg-white/75 px-4 py-3 font-mono text-lg font-semibold text-ink placeholder:text-moss/50 focus:border-ink focus:outline-none"
            />
          </div>

          {/* Category Pills */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-moss">Category</span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((category) => {
                const active = draft.category === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onDraftChange({ ...draft, category })}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? "bg-ink text-alabaster"
                        : "border border-moss/15 bg-white/60 text-moss hover:bg-white hover:text-ink"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Emotional Trigger Pills */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-moss">Current Emotional Trigger</span>
            <div className="flex flex-wrap gap-1.5">
              {EMOTIONS.map((emotion) => {
                const active = draft.emotion === emotion;
                return (
                  <button
                    key={emotion}
                    type="button"
                    onClick={() => onDraftChange({ ...draft, emotion })}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? "bg-terracotta text-white shadow-sm"
                        : "border border-moss/15 bg-white/60 text-moss hover:bg-white hover:text-ink"
                    }`}
                  >
                    {emotion}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Put on 24h Ice CTA */}
        <button
          type="button"
          onClick={onPutOnIce}
          disabled={draft.price <= 0}
          className="mt-8 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-ink px-6 py-4 text-sm font-semibold text-alabaster shadow-lg shadow-ink/15 transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Snowflake className="h-4 w-4 text-sage" />
          <span>Put on 24h Ice</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Right Bento: Kinetic Life-Hours & Trade-Off Readout */}
      <div
        ref={panelRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          pointerX.set(0);
          pointerY.set(0);
        }}
        className="liquid-glass relative overflow-hidden rounded-[2rem] p-6 sm:p-8 lg:col-span-7"
        style={{
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(196, 109, 83, 0.14), transparent 45%), radial-gradient(circle at 15% 85%, rgba(124, 144, 130, 0.16), transparent 50%)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-moss">
            <Hourglass className="h-3.5 w-3.5 text-terracotta" />
            02 · True Life-Energy Cost
          </span>
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${riskBadgeColor}`}>
            Regret Risk: {regretRisk}%
          </span>
        </div>

        {/* Oversized Kinetic Life-Hours Typography */}
        <motion.div style={{ x: shiftX, y: shiftY }} className="my-6">
          <div className="font-display kinetic-display font-semibold text-ink">
            {formatHours(lifeHours)}{" "}
            <span className="text-3xl font-normal italic text-moss sm:text-5xl">
              {lifeHours === 1 ? "life hour" : "life hours"}
            </span>
          </div>
          <p className="mt-2 text-sm text-moss">
            {effectiveHourlyWage > 0 ? (
              <>
                Equals <strong className="font-semibold text-ink">{workDays.toFixed(1)} workdays</strong>{" "}
                (at 8h/day) of focused effort to pay for{" "}
                <span className="italic text-ink">{draft.name || "this item"}</span>.
              </>
            ) : (
              "Calibrate your hourly or monthly income to see exact life-hours."
            )}
          </p>
        </motion.div>

        {/* Regret Risk Meter & Advice */}
        <div className="rounded-2xl border border-moss/15 bg-white/65 p-4">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="flex items-center gap-1.5 text-ink">
              <Flame className="h-3.5 w-3.5 text-terracotta" />
              Psychological Impulse Meter
            </span>
            <span className="font-mono font-semibold text-ink">{regretRisk} / 100</span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-moss/15">
            <motion.div
              className="h-full rounded-full"
              animate={{ width: `${regretRisk}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
              style={{
                backgroundColor:
                  regretRisk >= 70 ? "#C46D53" : regretRisk >= 40 ? "#4A463B" : "#7C9082",
              }}
            />
          </div>
          <p className="mt-2.5 text-xs text-moss">{getRegretAdvice(regretRisk)}</p>
        </div>

        {/* 10-Year Compound Cost + 3 Real-World Trade-Offs */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-moss/15 bg-white/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-moss">
              <TrendingUp className="h-3.5 w-3.5 text-sage" />
              10-Year Compound Cost (10% p.a.)
            </div>
            <div className="mt-1.5 font-display text-3xl font-semibold text-ink">
              {formatCurrency(opportunityCost10Y, currency)}
            </div>
            <p className="mt-1 text-xs text-moss">
              Future value if invested instead of spent today.
            </p>
          </div>

          <div className="rounded-2xl border border-moss/15 bg-white/70 p-4">
            <span className="text-xs font-medium text-moss">Tangible Trade-Offs</span>
            {draft.price <= 0 ? (
              <p className="mt-2 text-xs text-moss">Enter a price to see real-world trade-offs.</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-xs">
                {tradeOffs.map((t) => (
                  <li key={t.name} className="flex items-center justify-between">
                    <span className="text-moss">{t.name}</span>
                    <span className="font-mono font-semibold text-ink">
                      {t.count < 1 ? `${Math.round(t.count * 100)}% of 1` : `${t.count.toFixed(1)}×`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
