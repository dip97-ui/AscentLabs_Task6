import { useState } from 'react';
import { Check, ChevronDown, ChevronRight, X } from 'lucide-react';
import { compareExpectedToScorecard } from '../shared/expectedCompare.ts';
import type { MatchScorecard } from '../shared/types.ts';

interface ExpectedVsAiSectionProps {
  scorecard: MatchScorecard;
}

const FORMAT_HINT =
  'Format (one field per line): RESULT: <result line>, then for each innings TEAM: <name>, SCORE: <runs>/<wickets>, OVERS: <overs>, TOP: <top scorer>, BOWLER: <best bowler>.';

const PLACEHOLDER = `RESULT: Chai Stall XI won by 2 runs
TEAM: Chai Stall XI
SCORE: 18/2
OVERS: 1.2
TOP: Rohan
BOWLER: Dev`;

export function ExpectedVsAiSection({ scorecard }: ExpectedVsAiSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expectedText, setExpectedText] = useState('');

  const hasText = expectedText.trim().length > 0;
  const comparison = hasText
    ? compareExpectedToScorecard(expectedText, scorecard)
    : null;

  return (
    <section
      aria-labelledby="expected-vs-ai-heading"
      className="bg-surface border border-line rounded-md p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2
            id="expected-vs-ai-heading"
            className="font-display text-lg font-semibold text-ink"
          >
            Expected vs AI
          </h2>
          {comparison && comparison.totalCount > 0 && (
            <span
              className={`font-mono text-xs font-medium tabular-nums ${
                comparison.matchedCount === comparison.totalCount
                  ? 'text-turf'
                  : 'text-warn-ink'
              }`}
            >
              {comparison.matchedCount} of {comparison.totalCount}{' '}
              {comparison.totalCount === 1 ? 'check matches' : 'checks match'}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="expected-scorecard-panel"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-turf transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf rounded-sm"
        >
          {isOpen ? (
            <ChevronDown className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
          )}
          <span>Paste expected scorecard</span>
        </button>
      </div>

      {isOpen && (
        <div id="expected-scorecard-panel" className="mt-4">
          <label
            htmlFor="expected-scorecard-input"
            className="sr-only"
          >
            Expected scorecard text
          </label>
          <textarea
            id="expected-scorecard-input"
            value={expectedText}
            onChange={(e) => setExpectedText(e.target.value)}
            rows={7}
            spellCheck={false}
            placeholder={PLACEHOLDER}
            className="w-full min-h-[160px] resize-y rounded-sm border border-line-strong bg-paper px-3.5 py-2.5 font-mono text-xs sm:text-sm leading-relaxed text-ink placeholder:text-ink-muted/65 focus:outline-none focus:border-turf focus:ring-2 focus:ring-turf/15"
          />
        </div>
      )}

      {!hasText ? (
        <p className="mt-3 text-xs leading-relaxed text-ink-muted">
          {FORMAT_HINT}
        </p>
      ) : comparison && comparison.totalCount === 0 ? (
        <p className="mt-3 text-xs leading-relaxed text-warn-ink">
          No recognized fields found. {FORMAT_HINT}
        </p>
      ) : comparison ? (
        <div className="mt-4 pt-4 border-t border-line overflow-x-auto -mx-1 px-1">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line-strong text-left text-xs font-medium text-ink-muted">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Check
                </th>
                <th scope="col" className="py-2 px-3 font-medium">
                  Expected
                </th>
                <th scope="col" className="py-2 px-3 font-medium">
                  App
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-medium w-28">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {comparison.rows.map((row) => (
                <tr key={row.id}>
                  <td className="py-2.5 pr-3 font-medium text-ink whitespace-nowrap">
                    {row.label}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs sm:text-sm text-ink-muted tabular-nums">
                    {row.expected || '—'}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs sm:text-sm text-ink tabular-nums">
                    {row.actual}
                  </td>
                  <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                    {row.matched ? (
                      <span className="inline-flex items-center justify-end gap-1 text-xs font-medium text-turf">
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>match</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-end gap-1 text-xs font-medium text-warn-ink">
                        <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>differs</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
