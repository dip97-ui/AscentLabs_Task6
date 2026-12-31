import type { MatchScorecard } from '../shared/types.ts';
import { ExpectedVsAiSection } from './ExpectedVsAiSection.tsx';
import { InningsCard } from './InningsCard.tsx';
import { RawJsonSection } from './RawJsonSection.tsx';
import { WarningsPanel } from './WarningsPanel.tsx';

interface ScorecardTabProps {
  scorecard: MatchScorecard | null;
  isScoring: boolean;
  onLoadSampleAndOpenCommentary: () => void;
  onOpenCommentary: () => void;
}

export function ScorecardTab({
  scorecard,
  isScoring,
  onLoadSampleAndOpenCommentary,
  onOpenCommentary,
}: ScorecardTabProps) {
  if (isScoring) {
    return (
      <section
        aria-label="Scoring in progress"
        className="py-8 sm:py-10 space-y-6"
      >
        <div className="bg-surface border border-line rounded-md p-6 animate-pulse">
          <div className="h-4 w-28 bg-surface-muted rounded-sm" />
          <div className="mt-3 h-8 w-64 bg-surface-muted rounded-sm" />
          <div className="mt-3 h-4 w-80 max-w-full bg-surface-muted rounded-sm" />
        </div>
        <div className="bg-surface border border-line rounded-md p-6 animate-pulse">
          <div className="h-5 w-48 bg-surface-muted rounded-sm" />
          <div className="mt-3 h-4 w-full max-w-xl bg-surface-muted rounded-sm" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[0, 1].map((key) => (
            <div
              key={key}
              className="bg-surface border border-line rounded-md p-6 h-80 animate-pulse"
            >
              <div className="h-6 w-40 bg-surface-muted rounded-sm" />
              <div className="mt-6 h-4 w-full bg-surface-muted rounded-sm" />
              <div className="mt-3 h-4 w-full bg-surface-muted rounded-sm" />
              <div className="mt-3 h-4 w-4/5 bg-surface-muted rounded-sm" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!scorecard) {
    return (
      <section
        aria-labelledby="empty-scorecard-heading"
        className="max-w-2xl mx-auto py-12 sm:py-20"
      >
        <div className="bg-surface border border-line rounded-md p-6 sm:p-10">
          <h1
            id="empty-scorecard-heading"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink"
          >
            No scorecard yet
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
            Paste ball-by-ball commentary on the Commentary tab and press Score it. Once checked, this view will display:
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink list-disc list-inside marker:text-turf">
            <li>The match result line and verified delivery counts</li>
            <li>A prominent Warnings card listing any excluded or unclear balls</li>
            <li>Both innings side by side with batting, bowling, and extras breakdowns</li>
            <li>Top scorer and best bowler for each innings, plus collapsed raw JSON</li>
          </ul>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onLoadSampleAndOpenCommentary}
              className="inline-flex items-center justify-center min-h-[42px] px-5 py-2.5 rounded-sm bg-turf text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:bg-turf-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf focus-visible:ring-offset-2"
            >
              Load sample commentary
            </button>
            <button
              type="button"
              onClick={onOpenCommentary}
              className="inline-flex items-center justify-center min-h-[42px] px-4 py-2.5 rounded-sm border border-line-strong bg-surface text-ink text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf focus-visible:ring-offset-2"
            >
              Write commentary
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="match-result-heading"
      className="py-8 sm:py-10 space-y-6"
    >
      {/* Result Banner */}
      <div className="bg-surface border border-line rounded-md px-5 py-6 sm:px-8 sm:py-7">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-ink-muted tracking-wide">
              Match result
            </p>
            <h1
              id="match-result-heading"
              className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink [text-wrap:balance]"
            >
              {scorecard.resultLine}
            </h1>
          </div>

          <div className="text-xs text-ink-muted font-mono tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{scorecard.summary.deliveriesParsed} parsed</span>
            <span aria-hidden="true">·</span>
            <span>{scorecard.summary.deliveriesCounted} counted</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                scorecard.summary.deliveriesExcluded > 0 ? 'text-warn-ink font-medium' : ''
              }
            >
              {scorecard.summary.deliveriesExcluded} excluded
            </span>
          </div>
        </div>

        {scorecard.innings.length > 0 && (
          <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-baseline gap-x-8 gap-y-2">
            {scorecard.innings.map((inn) => (
              <div key={inn.inningsNumber} className="flex items-baseline gap-2.5">
                <span className="text-sm font-medium text-ink">
                  {inn.battingTeam}
                </span>
                <span className="font-mono text-base font-semibold text-turf tabular-nums">
                  {inn.totalRuns}/{inn.wickets}
                </span>
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  ({inn.overs} ov)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expected vs AI Verification */}
      <ExpectedVsAiSection scorecard={scorecard} />

      {/* Prominent Warnings Panel */}
      <WarningsPanel
        warnings={scorecard.warnings}
        deliveriesParsed={scorecard.summary.deliveriesParsed}
      />

      {/* Side-by-side Innings Cards on Laptop, Stacked on Phone */}
      {scorecard.innings.length > 0 && (
        <div
          className={`grid grid-cols-1 gap-6 items-start ${
            scorecard.innings.length > 1 ? 'lg:grid-cols-2' : 'max-w-2xl'
          }`}
        >
          {scorecard.innings.map((inn) => (
            <InningsCard key={inn.inningsNumber} innings={inn} />
          ))}
        </div>
      )}

      {/* Collapsed Raw JSON */}
      <RawJsonSection scorecard={scorecard} />
    </section>
  );
}
