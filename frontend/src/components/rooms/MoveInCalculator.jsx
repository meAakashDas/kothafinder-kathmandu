import { useState } from "react";
import { formatNPR } from "../../utils/formatters.js";
import Card from "../ui/Card.jsx";

const STAY_OPTIONS = [1, 3, 6, 12];

export function MoveInCalculator({
  monthlyRent = 0,
  deposit = 0,
  estimatedUtilities = 0,
}) {
  const [months, setMonths] = useState(1);

  const rent = Math.max(0, Number(monthlyRent) || 0);
  const safeDeposit = Math.max(0, Number(deposit) || 0);
  const utilities = Math.max(0, Number(estimatedUtilities) || 0);

  const firstMonthTotal = rent + safeDeposit + utilities;
  const stayRentAndUtilities = (rent + utilities) * months;
  const stayTotalWithDeposit = stayRentAndUtilities + safeDeposit;

  return (
    <Card padding="md" className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-ink">
          NPR Move-in Cost Calculator
        </h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          Upfront move-in breakdown and stay estimate
        </p>
      </div>

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between text-ink-secondary">
          <span>Monthly Rent</span>
          <span className="font-medium text-ink">{formatNPR(rent)}</span>
        </div>
        <div className="flex items-center justify-between text-ink-secondary">
          <span>Security Deposit (Refundable)</span>
          <span className="font-medium text-ink">{formatNPR(safeDeposit)}</span>
        </div>
        <div className="flex items-center justify-between text-ink-secondary">
          <span>Estimated Monthly Utilities</span>
          <span className="font-medium text-ink">{formatNPR(utilities)}</span>
        </div>
      </div>

      <div className="rounded-xl bg-accent-soft border border-accent/20 px-4 py-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-accent">
          Estimated First Month Total
        </span>
        <span className="text-lg font-bold text-ink">
          {formatNPR(firstMonthTotal)}
        </span>
      </div>

      <div className="pt-2 border-t border-border space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-ink-secondary">
            Stay duration
          </span>
          <div className="flex items-center gap-1.5">
            {STAY_OPTIONS.map((option) => {
              const selected = months === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setMonths(option)}
                  className={[
                    "tactile-press rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors cursor-pointer",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                    selected
                      ? "bg-accent text-white border-accent"
                      : "bg-surface text-ink-secondary border-border-strong hover:bg-surface-muted",
                  ].join(" ")}
                >
                  {option}m
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 rounded-xl bg-surface-muted p-3 text-xs">
          <div className="flex items-center justify-between text-ink-secondary">
            <span>
              Rent + Utilities ({months} {months === 1 ? "month" : "months"})
            </span>
            <span className="font-semibold text-ink">
              {formatNPR(stayRentAndUtilities)}
            </span>
          </div>
          <div className="flex items-center justify-between text-ink-secondary">
            <span>Total incl. Refundable Deposit</span>
            <span className="font-bold text-ink">
              {formatNPR(stayTotalWithDeposit)}
            </span>
          </div>
        </div>
      </div>

      <p className="text-xs text-ink-muted leading-relaxed">
        Note: Meter-based utilities such as electricity, drinking water, or
        shared fiber internet may vary depending on household usage.
      </p>
    </Card>
  );
}

export default MoveInCalculator;
