import { CheckCircle2, Clock, FastForward, Receipt, ShoppingBag, Trash2 } from "lucide-react";
import type { CoolDownReceipt } from "@/types/regret";
import {
  formatCurrency,
  formatHours,
  getCountdownParts,
} from "@/utils/regret-calculations";

interface CoolDownVaultProps {
  receipts: CoolDownReceipt[];
  now: number;
  onSimulate24h: (id: string) => void;
  onResolve: (id: string, decision: "walked_away" | "bought") => void;
  onDelete: (id: string) => void;
  onInspectReceipt: (receipt: CoolDownReceipt) => void;
}

export function CoolDownVault({
  receipts,
  now,
  onSimulate24h,
  onResolve,
  onDelete,
  onInspectReceipt,
}: CoolDownVaultProps) {
  const pendingReceipts = receipts.filter((r) => r.status === "pending");
  const resolvedReceipts = receipts.filter((r) => r.status !== "pending");

  return (
    <section className="liquid-glass flex h-full flex-col justify-between rounded-[2rem] p-6 sm:p-8">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-moss">
              03 · 24-Hour Cool-Down Vault
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Active Cooling Receipts ({pendingReceipts.length})
            </h2>
          </div>
        </div>

        {pendingReceipts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-moss/25 bg-white/45 p-8 text-center">
            <p className="font-display text-xl text-ink">Your vault is clear.</p>
            <p className="mt-1 text-xs text-moss">
              Put an impulse purchase on 24-hour ice to create a cooling receipt.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3.5">
            {pendingReceipts.map((item) => {
              const countdown = getCountdownParts(item.readyAt, now);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-moss/15 bg-white/80 p-4 shadow-sm transition hover:border-moss/30"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-ink">{item.name}</h3>
                        <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-medium text-moss">
                          {item.emotion}
                        </span>
                        <span className="rounded-full bg-alabaster px-2.5 py-0.5 text-[11px] text-moss">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-xs text-moss">
                        {formatCurrency(item.price, item.currency)} ·{" "}
                        {formatHours(item.lifeHoursAtCreation)}h life energy · Risk{" "}
                        {item.regretRiskAtCreation}%
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectReceipt(item)}
                        className="rounded-full border border-moss/20 bg-alabaster px-2.5 py-1 text-[11px] font-medium text-ink hover:bg-sand"
                        title="View Thermal Receipt"
                      >
                        <Receipt className="mr-1 inline h-3 w-3" />
                        Slip
                      </button>

                      {countdown.isReady ? (
                        <span className="rounded-full bg-sage/25 px-3 py-1 font-mono text-xs font-semibold text-ink">
                          Ready to Decide
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 rounded-full bg-ink px-3 py-1 font-mono text-xs font-medium text-alabaster">
                          <Clock className="h-3 w-3 text-terracotta" />
                          {countdown.hours}:{countdown.minutes}:{countdown.seconds}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="rounded-full p-1 text-moss/60 transition hover:bg-terracotta/10 hover:text-terracotta"
                        title="Remove from vault"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-moss/10 pt-3">
                    {!countdown.isReady ? (
                      <button
                        type="button"
                        onClick={() => onSimulate24h(item.id)}
                        className="flex items-center gap-1.5 rounded-full border border-moss/20 bg-white px-3 py-1.5 text-xs font-medium text-moss transition hover:border-ink hover:text-ink"
                      >
                        <FastForward className="h-3.5 w-3.5 text-terracotta" />
                        Simulate 24h Passed
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-sage">
                        24h cooling window complete — clarity unlocked.
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onResolve(item.id, "walked_away")}
                        className="flex items-center gap-1.5 rounded-full bg-sage px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-sage/90"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        I Walked Away
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolve(item.id, "bought")}
                        className="flex items-center gap-1.5 rounded-full border border-moss/20 bg-white px-3.5 py-1.5 text-xs font-medium text-moss transition hover:border-terracotta hover:text-terracotta"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        I Bought It
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Resolution History */}
      {resolvedReceipts.length > 0 && (
        <div className="mt-6 border-t border-moss/15 pt-4">
          <p className="text-xs font-medium text-moss">Recent Decisions</p>
          <div className="mt-2.5 space-y-2">
            {resolvedReceipts.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl bg-white/50 px-3.5 py-2 text-xs"
              >
                <span className="truncate font-medium text-ink">{item.name}</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-moss">
                    {formatCurrency(item.price, item.currency)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-medium ${
                      item.status === "walked_away"
                        ? "bg-sage/20 text-ink"
                        : "bg-terracotta/15 text-terracotta"
                    }`}
                  >
                    {item.status === "walked_away" ? "Walked Away" : "Bought It"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
