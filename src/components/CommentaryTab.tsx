import { Loader2 } from 'lucide-react';

interface CommentaryTabProps {
  commentary: string;
  onChangeCommentary: (value: string) => void;
  onLoadSample: () => void;
  onScore: () => void;
  onClear: () => void;
  isScoring: boolean;
  validationMessage: string;
  apiError: string;
}

export function CommentaryTab({
  commentary,
  onChangeCommentary,
  onLoadSample,
  onScore,
  onClear,
  isScoring,
  validationMessage,
  apiError,
}: CommentaryTabProps) {
  const hasText = commentary.length > 0;

  return (
    <section
      aria-labelledby="commentary-heading"
      className="max-w-4xl mx-auto py-8 sm:py-12"
    >
      <div className="mb-6">
        <h1
          id="commentary-heading"
          className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink [text-wrap:balance]"
        >
          Ball-by-ball commentary
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-muted max-w-2xl">
          Paste street-cricket notes in English or Hinglish. Every delivery is parsed into structured events and checked against the match rules before any total is calculated.
        </p>
      </div>

      <div className="bg-surface border border-line rounded-md p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <label
            htmlFor="commentary-input"
            className="text-sm font-medium text-ink"
          >
            Match notes
          </label>
          <span className="text-xs text-ink-muted tabular-nums">
            {hasText
              ? `${commentary.trim() ? commentary.trim().split(/\r?\n/).length : 0} lines`
              : 'Supports two innings'}
          </span>
        </div>

        <textarea
          id="commentary-input"
          value={commentary}
          onChange={(e) => onChangeCommentary(e.target.value)}
          disabled={isScoring}
          rows={15}
          spellCheck={false}
          placeholder={`Example:\nFirst Innings - Chai Stall XI batting (Corner Park Boys bowling)\n0.1 Kabir to Rohan: dot ball\n0.2 Kabir to Rohan: short ball, pulled for four\n0.3 Kabir to Rohan: wide down leg side\n...`}
          className="w-full min-h-[300px] sm:min-h-[360px] resize-y rounded-sm border border-line-strong bg-paper px-4 py-3 text-[14px] sm:text-[15px] leading-relaxed text-ink font-mono placeholder:text-ink-muted/65 focus:outline-none focus:border-turf focus:ring-2 focus:ring-turf/15 disabled:opacity-60"
        />

        {validationMessage && (
          <p
            role="alert"
            className="mt-3 text-sm font-medium text-warn-ink bg-warn-bg border border-warn-line rounded-sm px-3.5 py-2.5"
          >
            {validationMessage}
          </p>
        )}

        {apiError && (
          <div
            role="alert"
            className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm font-medium text-warn-ink bg-warn-bg border border-warn-line rounded-sm px-3.5 py-2.5"
          >
            <p>{apiError}</p>
            <button
              type="button"
              onClick={onScore}
              disabled={isScoring}
              className="inline-flex items-center justify-center px-3 py-1.5 rounded-sm border border-warn-line bg-surface text-warn-ink text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Try again
            </button>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onScore}
              disabled={isScoring}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-6 py-2.5 rounded-sm bg-turf text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-turf-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf focus-visible:ring-offset-2 disabled:opacity-65 disabled:cursor-not-allowed"
            >
              {isScoring && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{isScoring ? 'Scoring match...' : 'Score it'}</span>
            </button>

            <button
              type="button"
              onClick={onLoadSample}
              disabled={isScoring}
              className="inline-flex items-center justify-center min-h-[42px] px-4 py-2.5 rounded-sm border border-line-strong bg-surface text-ink text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf focus-visible:ring-offset-2 disabled:opacity-60"
            >
              Load sample
            </button>
          </div>

          {hasText && !isScoring && (
            <button
              type="button"
              onClick={onClear}
              className="text-sm text-ink-muted hover:text-ink underline underline-offset-4 whitespace-nowrap shrink-0 py-2 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf rounded-sm"
            >
              Clear text
            </button>
          )}
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink-muted">
        Contradictory lines (such as a batter bowled off a no ball, deliveries after two wickets, or unclear calls) are left out of every total and listed under Warnings on the Scorecard tab.
      </p>
    </section>
  );
}
