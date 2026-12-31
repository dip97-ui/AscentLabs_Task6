import { AlertTriangle, Check } from 'lucide-react';
import type { ScorecardWarning } from '../shared/types.ts';

interface WarningsPanelProps {
  warnings: ScorecardWarning[];
  deliveriesParsed: number;
}

export function WarningsPanel({ warnings, deliveriesParsed }: WarningsPanelProps) {
  const count = warnings.length;

  if (count === 0) {
    return (
      <section
        aria-labelledby="warnings-heading"
        className="bg-turf-soft border border-line rounded-md p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <Check
            className="h-5 w-5 text-turf shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h2
              id="warnings-heading"
              className="font-display text-lg font-semibold text-ink"
            >
              Warnings — None
            </h2>
            <p className="mt-1 text-sm text-ink-muted leading-relaxed">
              All {deliveriesParsed} parsed {deliveriesParsed === 1 ? 'delivery' : 'deliveries'} passed the rule checks. No balls were excluded from the totals.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="warnings-heading"
      className="bg-warn-bg border border-warn-line rounded-md p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-warn-line">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="h-5 w-5 text-warn-ink shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h2
              id="warnings-heading"
              className="font-display text-xl font-semibold text-warn-ink"
            >
              Warnings — {count} {count === 1 ? 'ball excluded' : 'balls excluded'}
            </h2>
            <p className="mt-1 text-sm text-ink leading-relaxed">
              Each line below contradicted the rules or was too unclear to score. None of these deliveries were added to runs, extras, overs, wickets, or player stats.
            </p>
          </div>
        </div>
      </div>

      <ul className="divide-y divide-warn-line">
        {warnings.map((warning) => (
          <li key={warning.id} className="py-4 first:pt-4 last:pb-0">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
              <span className="font-mono text-xs sm:text-sm font-medium text-warn-ink tabular-nums shrink-0 sm:w-44">
                Innings {warning.inningsNumber} · {warning.ballNumber}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink leading-snug">
                  {warning.reason}
                </p>
                {warning.rawText && (
                  <p className="mt-1 text-xs font-mono text-ink-muted leading-relaxed break-words">
                    &ldquo;{warning.rawText}&rdquo;
                  </p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
