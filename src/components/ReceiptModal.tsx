import { useEffect } from "react";
import { CheckCircle2, Clock, FastForward, ShoppingBag, X } from "lucide-react";
import type { CoolDownReceipt } from "@/types/regret";
import {
  formatCurrency,
  formatHours,
  getCountdownParts,
} from "@/utils/regret-calculations";

interface ReceiptModalProps {
  receipt: CoolDownReceipt | null;
  now: number;
  onClose: () => void;
  onSimulate24h: (id: string) => void;
  onResolve: (id: string, decision: "walked_away" | "bought") => void;
}

export function ReceiptModal({
  receipt,
  now,
  onClose,
  onSimulate24h,
  onResolve,
}: ReceiptModalProps) {
  useEffect(() => {
    if (!receipt) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [receipt, onClose]);

  if (!receipt) return null;

  const countdown = getCountdownParts(receipt.readyAt, now);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="24-Hour Cooling Slip"
    >
      <div
        className="relative w-full max-w-sm rounded-3xl border border-moss/20 bg-white/95 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-moss hover:bg-alabaster hover:text-ink"
          aria-label="Close receipt slip"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="border-b border-dashed border-moss/30 pb-4 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-moss">
            24-Hour Cooling Slip
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold text-ink">
            Regret Calculator
          </h3>
          <p className="mt-1 font-mono text-[11px] text-moss">
            {new Date(receipt.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="space-y-3 border-b border-dashed border-moss/30 py-4 font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-moss">ITEM</span>
            <span className="max-w-[190px] truncate font-semibold text-ink">{receipt.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-moss">PRICE</span>
            <span className="font-semibold text-ink">
              {formatCurrency(receipt.price, receipt.currency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-moss">LIFE COST</span>
            <span className="font-semibold text-ink">
              {formatHours(receipt.lifeHoursAtCreation)} hrs
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-moss">TRIGGER</span>
            <span className="text-terracotta">{receipt.emotion}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-moss">REGRET RISK</span>
            <span className="font-semibold text-ink">{receipt.regretRiskAtCreation}%</span>
          </div>
        </div>

        <div className="py-4 text-center">
          {receipt.status !== "pending" ? (
            <p className="font-mono text-xs font-semibold uppercase text-sage">
              Resolved: {receipt.status === "walked_away" ? "Walked Away" : "Bought It"}
            </p>
          ) : countdown.isReady ? (
            <p className="font-mono text-xs font-semibold text-sage">
              24H PAUSE COMPLETE · READY TO DECIDE
            </p>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 font-mono text-sm font-semibold text-alabaster">
              <Clock className="h-3.5 w-3.5 text-terracotta" />
              {countdown.hours}:{countdown.minutes}:{countdown.seconds}
            </div>
          )}

          {/* Barcode Aesthetic */}
          <div
            className="mx-auto mt-4 h-8 w-48 opacity-75"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, #1C1B18 0px, #1C1B18 2px, transparent 2px, transparent 5px, #1C1B18 5px, #1C1B18 6px, transparent 6px, transparent 9px)",
            }}
          />
        </div>

        {receipt.status === "pending" && (
          <div className="space-y-2 pt-2">
            {!countdown.isReady && (
              <button
                type="button"
                onClick={() => onSimulate24h(receipt.id)}
                className="flex w-full items-center justify-center gap-1.5 rounded-full border border-moss/25 py-2 text-xs font-medium text-moss hover:text-ink"
              >
                <FastForward className="h-3.5 w-3.5 text-terracotta" />
                Simulate 24h Passed
              </button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onResolve(receipt.id, "walked_away")}
                className="flex items-center justify-center gap-1 rounded-full bg-sage py-2.5 text-xs font-semibold text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Walked Away
              </button>
              <button
                type="button"
                onClick={() => onResolve(receipt.id, "bought")}
                className="flex items-center justify-center gap-1 rounded-full border border-moss/25 py-2.5 text-xs font-medium text-ink"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Bought It
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
