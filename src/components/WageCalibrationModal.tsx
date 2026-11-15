import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { UserWageConfig } from "@/types/regret";
import { formatCurrency, getEffectiveHourlyWage } from "@/utils/regret-calculations";

interface WageCalibrationModalProps {
  open: boolean;
  config: UserWageConfig;
  onClose: () => void;
  onSave: (next: UserWageConfig) => void;
}

export function WageCalibrationModal({
  open,
  config,
  onClose,
  onSave,
}: WageCalibrationModalProps) {
  const [draft, setDraft] = useState<UserWageConfig>(config);

  useEffect(() => {
    setDraft(config);
  }, [config, open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const previewHourly = getEffectiveHourlyWage(draft);

  const handleModeSwitch = (mode: "monthly" | "hourly") => {
    if (mode === draft.mode) return;
    if (mode === "hourly") {
      const derivedHourly = Math.round(getEffectiveHourlyWage(draft));
      setDraft((prev) => ({
        ...prev,
        mode,
        hourlyRate: derivedHourly > 0 ? derivedHourly : prev.hourlyRate,
      }));
    } else {
      setDraft((prev) => ({ ...prev, mode }));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Calibrate Life-Energy Rate"
    >
      <div
        className="liquid-glass w-full max-w-md rounded-3xl bg-alabaster p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold text-ink">
            Calibrate Life-Energy Rate
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-moss hover:bg-white hover:text-ink"
            aria-label="Close calibration modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1 text-xs text-moss">
          Stored strictly in your browser to translate prices into real work hours.
        </p>

        {/* Mode Switch */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-white/70 p-1">
          {(["monthly", "hourly"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => handleModeSwitch(mode)}
              className={`rounded-xl py-2 text-xs font-semibold capitalize transition ${
                draft.mode === mode ? "bg-ink text-alabaster" : "text-moss hover:text-ink"
              }`}
            >
              {mode} Income
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-4">
          {draft.mode === "monthly" ? (
            <div>
              <label className="text-xs font-medium text-moss" htmlFor="cal-monthly">
                Net Monthly Income ({draft.currency})
              </label>
              <input
                id="cal-monthly"
                type="number"
                min={0}
                value={draft.monthlyIncome || ""}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    monthlyIncome: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="mt-1 w-full rounded-xl border border-moss/20 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-ink"
              />
            </div>
          ) : (
            <div>
              <label className="text-xs font-medium text-moss" htmlFor="cal-hourly">
                Net Hourly Rate ({draft.currency})
              </label>
              <input
                id="cal-hourly"
                type="number"
                min={0}
                value={draft.hourlyRate || ""}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    hourlyRate: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="mt-1 w-full rounded-xl border border-moss/20 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-ink"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-moss" htmlFor="cal-hours">
              Weekly Working Hours
            </label>
            <input
              id="cal-hours"
              type="number"
              min={1}
              max={120}
              value={draft.weeklyHours || ""}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  weeklyHours: Math.max(1, Number(e.target.value) || 0),
                }))
              }
              className="mt-1 w-full rounded-xl border border-moss/20 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-ink"
            />
          </div>

          <div className="rounded-2xl bg-sand/70 px-4 py-3 text-xs text-ink">
            Effective Life-Hour Rate:{" "}
            <strong className="font-mono">
              {formatCurrency(previewHourly, draft.currency)}/hr
            </strong>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-2 text-xs font-medium text-moss hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave({ ...draft, isConfigured: true })}
            className="rounded-full bg-ink px-5 py-2 text-xs font-semibold text-alabaster hover:bg-ink/90"
          >
            Save Calibration
          </button>
        </div>
      </div>
    </div>
  );
}
