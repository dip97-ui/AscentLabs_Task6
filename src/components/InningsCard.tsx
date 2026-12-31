import type { ScoredInnings } from '../shared/types.ts';

interface InningsCardProps {
  innings: ScoredInnings;
}

export function InningsCard({ innings }: InningsCardProps) {
  const headingLabel =
    innings.inningsNumber === 1 ? 'First Innings' : 'Second Innings';

  return (
    <article className="bg-surface border border-line rounded-md overflow-hidden">
      {/* Innings Header */}
      <div className="px-5 py-5 sm:px-6 border-b border-line bg-surface-muted/60">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-ink-muted tracking-wide">
              {headingLabel}
            </p>
            <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-ink leading-tight break-words">
              {innings.battingTeam}
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              vs {innings.bowlingTeam}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="tabular-nums">{innings.countedBalls} counted</span>
              {innings.excludedBalls > 0 && (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="tabular-nums text-warn-ink">
                    {innings.excludedBalls} excluded
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="text-right shrink-0">
            <p className="font-mono text-3xl sm:text-4xl font-semibold text-turf tabular-nums leading-none">
              {innings.totalRuns}/{innings.wickets}
            </p>
            <p className="mt-1.5 font-mono text-xs sm:text-sm text-ink-muted tabular-nums">
              {innings.overs} ov
            </p>
          </div>
        </div>
      </div>

      {/* Top Scorer & Best Bowler */}
      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-line border-b border-line">
        <div className="px-5 py-3.5 sm:px-6">
          <p className="text-xs text-ink-muted">Top scorer</p>
          {innings.topScorer ? (
            <p className="mt-0.5 text-sm font-medium text-ink">
              <span>{innings.topScorer.name}</span>
              <span className="mx-1.5 text-ink-muted" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-turf">
                {innings.topScorer.runs} ({innings.topScorer.balls})
              </span>
              {innings.topScorer.isTied && (
                <span className="ml-1.5 text-xs font-normal text-ink-muted">
                  tied
                </span>
              )}
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-ink-muted">No batting records</p>
          )}
        </div>

        <div className="px-5 py-3.5 sm:px-6">
          <p className="text-xs text-ink-muted">Best bowler</p>
          {innings.bestBowler ? (
            <p className="mt-0.5 text-sm font-medium text-ink">
              <span>{innings.bestBowler.name}</span>
              <span className="mx-1.5 text-ink-muted" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-turf">
                {innings.bestBowler.wickets}/{innings.bestBowler.runs}
              </span>
              <span className="ml-1 font-mono text-xs font-normal text-ink-muted tabular-nums">
                ({innings.bestBowler.overs})
              </span>
              {innings.bestBowler.isTied && (
                <span className="ml-1.5 text-xs font-normal text-ink-muted">
                  tied
                </span>
              )}
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-ink-muted">No bowling records</p>
          )}
        </div>
      </div>

      {/* Batting Table */}
      <div className="px-5 pt-5 pb-4 sm:px-6">
        <h4 className="text-xs font-semibold text-ink tracking-wide mb-2.5">
          Batting
        </h4>
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line-strong text-left text-xs font-medium text-ink-muted">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Batter
                </th>
                <th scope="col" className="py-2 px-3 text-right font-medium w-20">
                  Runs
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-medium w-20">
                  Balls
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {innings.batters.length > 0 ? (
                innings.batters.map((batter) => (
                  <tr key={batter.name}>
                    <td className="py-2.5 pr-3 align-top">
                      <span className="font-medium text-ink block leading-snug">
                        {batter.name}
                      </span>
                      <span className="text-xs text-ink-muted block leading-snug mt-0.5">
                        {batter.dismissal}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-ink font-medium align-top">
                      {batter.runs}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-ink-muted align-top">
                      {batter.balls}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="py-4 text-sm text-ink-muted">
                    No valid batting deliveries recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Extras Breakdown */}
      <div className="px-5 py-4 sm:px-6 border-y border-line bg-paper/65">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
          <h4 className="text-xs font-semibold text-ink tracking-wide">Extras</h4>
          <span className="font-mono text-sm font-semibold text-ink tabular-nums">
            Total {innings.extras.total}
          </span>
        </div>
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-xs">
          <div className="flex items-baseline justify-between sm:block">
            <dt className="text-ink-muted">Wides</dt>
            <dd className="font-mono text-sm font-medium text-ink tabular-nums sm:mt-0.5">
              {innings.extras.wides}
            </dd>
          </div>
          <div className="flex items-baseline justify-between sm:block">
            <dt className="text-ink-muted">No balls</dt>
            <dd className="font-mono text-sm font-medium text-ink tabular-nums sm:mt-0.5">
              {innings.extras.noBalls}
            </dd>
          </div>
          <div className="flex items-baseline justify-between sm:block">
            <dt className="text-ink-muted">Byes</dt>
            <dd className="font-mono text-sm font-medium text-ink tabular-nums sm:mt-0.5">
              {innings.extras.byes}
            </dd>
          </div>
          <div className="flex items-baseline justify-between sm:block">
            <dt className="text-ink-muted">Leg byes</dt>
            <dd className="font-mono text-sm font-medium text-ink tabular-nums sm:mt-0.5">
              {innings.extras.legByes}
            </dd>
          </div>
        </dl>
      </div>

      {/* Bowling Table */}
      <div className="px-5 pt-4 pb-5 sm:px-6">
        <h4 className="text-xs font-semibold text-ink tracking-wide mb-2.5">
          Bowling
        </h4>
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line-strong text-left text-xs font-medium text-ink-muted">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Bowler
                </th>
                <th scope="col" className="py-2 px-2 text-right font-medium w-16">
                  Overs
                </th>
                <th scope="col" className="py-2 px-2 text-right font-medium w-16">
                  Runs
                </th>
                <th scope="col" className="py-2 pl-2 text-right font-medium w-20">
                  Wickets
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {innings.bowlers.length > 0 ? (
                innings.bowlers.map((bowler) => (
                  <tr key={bowler.name}>
                    <td className="py-2.5 pr-3 font-medium text-ink">
                      {bowler.name}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-ink-muted">
                      {bowler.overs}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-ink-muted">
                      {bowler.runs}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono tabular-nums text-ink font-medium">
                      {bowler.wickets}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-4 text-sm text-ink-muted">
                    No valid bowling deliveries recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </article>
  );
}
