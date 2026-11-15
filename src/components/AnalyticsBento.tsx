import { useMemo } from "react";
import { Award, Download, Sparkles } from "lucide-react";
import type { CoolDownReceipt, CurrencyCode, EmotionTag } from "@/types/regret";
import {
  convertCurrency,
  formatCurrency,
  formatHours,
} from "@/utils/regret-calculations";

interface AnalyticsBentoProps {
  receipts: CoolDownReceipt[];
  activeCurrency: CurrencyCode;
}

export function AnalyticsBento({ receipts, activeCurrency }: AnalyticsBentoProps) {
  const walkedAway = useMemo(
    () => receipts.filter((r) => r.status === "walked_away"),
    [receipts],
  );

  const totalSaved = useMemo(
    () =>
      walkedAway.reduce(
        (sum, r) => sum + convertCurrency(r.price, r.currency, activeCurrency),
        0,
      ),
    [walkedAway, activeCurrency],
  );

  const totalHoursReclaimed = useMemo(
    () => walkedAway.reduce((sum, r) => sum + r.lifeHoursAtCreation, 0),
    [walkedAway],
  );

  const topTriggers = useMemo(() => {
    const counts = new Map<EmotionTag, number>();
    receipts.forEach((r) => {
      counts.set(r.emotion, (counts.get(r.emotion) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [receipts]);

  const handleDownloadSummaryCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Warm Alabaster Canvas
    ctx.fillStyle = "#F6F4EF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle Editorial Glows
    const glowTop = ctx.createRadialGradient(1050, 90, 20, 1050, 90, 420);
    glowTop.addColorStop(0, "rgba(196, 109, 83, 0.16)");
    glowTop.addColorStop(1, "rgba(246, 244, 239, 0)");
    ctx.fillStyle = glowTop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const glowBottom = ctx.createRadialGradient(150, 580, 20, 150, 580, 420);
    glowBottom.addColorStop(0, "rgba(124, 144, 130, 0.18)");
    glowBottom.addColorStop(1, "rgba(246, 244, 239, 0)");
    ctx.fillStyle = glowBottom;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle Editorial Border
    ctx.strokeStyle = "#4A463B";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.fillStyle = "#4A463B";
    ctx.font = "600 20px sans-serif";
    ctx.fillText("REGRET CALCULATOR · DECISION COOLING LEDGER", 80, 105);

    ctx.fillStyle = "#1C1B18";
    ctx.font = "600 84px Georgia, serif";
    ctx.fillText(formatCurrency(totalSaved, activeCurrency), 80, 245);

    ctx.fillStyle = "#4A463B";
    ctx.font = "400 26px sans-serif";
    ctx.fillText("Regret-Avoided Wealth Saved", 80, 292);

    ctx.fillStyle = "#C46D53";
    ctx.font = "600 54px Georgia, serif";
    ctx.fillText(`${formatHours(totalHoursReclaimed)} Life Hours Reclaimed`, 80, 415);

    const topEmotionLabel = topTriggers[0]?.[0] ?? "Mindful Pausing";
    ctx.fillStyle = "#1C1B18";
    ctx.font = "500 22px sans-serif";
    ctx.fillText(
      `Impulses Intercepted: ${walkedAway.length}   ·   Primary Trigger: ${topEmotionLabel}`,
      80,
      540,
    );

    const link = document.createElement("a");
    link.download = `regret-avoided-summary-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <section className="liquid-glass flex h-full flex-col justify-between rounded-[2rem] p-6 sm:p-8">
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-moss">
            04 · Regret-Avoided Wealth
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Clarity Dividend
          </h2>
        </div>

        {/* Saved Metrics Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-moss/15 bg-white/75 p-4">
            <span className="text-xs text-moss">Money Saved</span>
            <div className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              {formatCurrency(totalSaved, activeCurrency, { compact: totalSaved >= 100000 })}
            </div>
            <span className="mt-1 block text-[11px] text-sage">
              {walkedAway.length} {walkedAway.length === 1 ? "impulse" : "impulses"} declined
            </span>
          </div>

          <div className="rounded-2xl border border-moss/15 bg-white/75 p-4">
            <span className="text-xs text-moss">Life Reclaimed</span>
            <div className="mt-1 font-display text-2xl font-semibold text-terracotta sm:text-3xl">
              {formatHours(totalHoursReclaimed)} hrs
            </div>
            <span className="mt-1 block text-[11px] text-moss">
              {(totalHoursReclaimed / 8).toFixed(1)} workdays freed
            </span>
          </div>
        </div>

        {/* Emotional Spending Triggers */}
        <div className="rounded-2xl border border-moss/15 bg-white/65 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-ink">
            <Sparkles className="h-3.5 w-3.5 text-terracotta" />
            Top Emotional Triggers
          </div>
          {topTriggers.length === 0 ? (
            <p className="mt-2 text-xs text-moss">
              Log cooling receipts to uncover emotional spending patterns.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {topTriggers.map(([emotion, count]) => {
                const pct = Math.round((count / Math.max(1, receipts.length)) * 100);
                return (
                  <div key={emotion}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-ink">{emotion}</span>
                      <span className="font-mono text-moss">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-moss/15">
                      <div
                        className="h-full rounded-full bg-ink"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownloadSummaryCard}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-ink/20 bg-white/80 px-5 py-3.5 text-xs font-semibold text-ink transition hover:bg-ink hover:text-alabaster"
      >
        <Award className="h-4 w-4 text-terracotta" />
        <span>Download Summary Card (PNG)</span>
        <Download className="h-3.5 w-3.5" />
      </button>
    </section>
  );
}
