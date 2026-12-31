import type {
  BatterRow,
  BestBowler,
  BowlerRow,
  ExtrasBreakdown,
  MatchScorecard,
  ParsedDelivery,
  ParsedMatch,
  ScoredInnings,
  ScorecardWarning,
  TopScorer,
  WicketType,
} from './types.ts';

const BOWLER_CREDITED_WICKETS = new Set<WicketType>([
  'bowled',
  'caught',
  'lbw',
  'stumped',
]);

const VALID_WICKET_TYPES = new Set<WicketType>([
  'bowled',
  'caught',
  'lbw',
  'stumped',
  'run_out',
]);

export function formatOvers(legalBalls: number): string {
  const safeBalls = Math.max(0, Math.floor(legalBalls));
  const completedOvers = Math.floor(safeBalls / 6);
  const remainder = safeBalls % 6;
  return `${completedOvers}.${remainder}`;
}

function cleanName(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ');
}

function isMissingPlayerName(name: string): boolean {
  if (!name) return true;
  const lowered = name.toLowerCase();
  return (
    lowered === 'unknown' ||
    lowered === 'n/a' ||
    lowered === 'na' ||
    lowered === 'none' ||
    lowered === 'batter' ||
    lowered === 'bowler' ||
    lowered === '?'
  );
}

function formatDismissal(wicketType: WicketType, bowler: string): string {
  switch (wicketType) {
    case 'bowled':
      return `b ${bowler}`;
    case 'caught':
      return `caught (b ${bowler})`;
    case 'lbw':
      return `lbw b ${bowler}`;
    case 'stumped':
      return `st (b ${bowler})`;
    case 'run_out':
      return 'run out';
    default:
      return 'out';
  }
}

function normalizeTeamName(value: unknown, fallback: string): string {
  const cleaned = cleanName(value);
  return cleaned || fallback;
}

function validateDelivery(
  delivery: ParsedDelivery,
  inningsWickets: number,
): string | null {
  if (delivery.isUnclearOrContradictory) {
    const reason = cleanName(delivery.warningReason);
    return reason || 'Commentary line is too unclear or contradicts scoring rules.';
  }

  if (inningsWickets >= 2) {
    return 'Innings had already ended after 2 wickets fell, so this ball cannot be counted.';
  }

  const batter = cleanName(delivery.batter);
  const bowler = cleanName(delivery.bowler);
  if (isMissingPlayerName(batter)) {
    return 'Batter name is missing or unclear, so this delivery cannot be attributed.';
  }
  if (isMissingPlayerName(bowler)) {
    return 'Bowler name is missing or unclear, so this delivery cannot be attributed.';
  }

  if (
    !Number.isInteger(delivery.runsOffBat) ||
    delivery.runsOffBat < 0 ||
    delivery.runsOffBat > 6
  ) {
    return 'Runs off the bat must be a whole number between 0 and 6.';
  }

  if (
    !Number.isInteger(delivery.extraRuns) ||
    delivery.extraRuns < 0 ||
    delivery.extraRuns > 6
  ) {
    return 'Extra runs must be a whole number between 0 and 6.';
  }

  const { extraType, runsOffBat, extraRuns, isWicket, wicketType } = delivery;

  if (isWicket && !VALID_WICKET_TYPES.has(wicketType)) {
    return 'Wicket dismissal type is unclear or not supported by the scoring rules.';
  }

  if (extraType === 'wide') {
    if (runsOffBat > 0) {
      return 'A wide cannot have runs credited off the bat.';
    }
    if (
      isWicket &&
      (wicketType === 'bowled' || wicketType === 'caught' || wicketType === 'lbw')
    ) {
      return `A batter cannot be dismissed ${wicketType} off a wide ball.`;
    }
    if (extraRuns > 1) {
      return 'Wide listed with more than 1 extra run; street rules allow exactly 1 extra run for a wide.';
    }
    return null;
  }

  if (extraType === 'no_ball') {
    if (isWicket && BOWLER_CREDITED_WICKETS.has(wicketType)) {
      return `A batter cannot be dismissed ${wicketType} off a no ball.`;
    }
    if (extraRuns > 1) {
      return 'No ball listed with more than 1 extra run; rules allow 1 no-ball extra plus runs off the bat.';
    }
    return null;
  }

  if (extraType === 'bye' || extraType === 'leg_bye') {
    const label = extraType === 'bye' ? 'bye' : 'leg bye';
    if (runsOffBat > 0) {
      return `A ${label} cannot also credit runs off the bat.`;
    }
    if (extraRuns <= 0) {
      return `This ${label} does not clearly state how many extra runs were scored.`;
    }
    if (isWicket && BOWLER_CREDITED_WICKETS.has(wicketType)) {
      return `A batter cannot be dismissed ${wicketType} on a ${label}.`;
    }
    return null;
  }

  // Normal delivery
  if (extraRuns > 0) {
    return 'Extra runs were noted without specifying wide, no ball, bye, or leg bye.';
  }
  if (isWicket && runsOffBat > 0 && wicketType !== 'run_out') {
    return `A batter cannot score ${runsOffBat} off the bat and be out ${wicketType} on the same ball.`;
  }

  return null;
}

function getOrCreateBatter(map: Map<string, BatterRow>, name: string): BatterRow {
  const key = name.toLowerCase();
  const existing = map.get(key);
  if (existing) return existing;
  const row: BatterRow = { name, runs: 0, balls: 0, dismissal: 'not out' };
  map.set(key, row);
  return row;
}

function getOrCreateBowler(map: Map<string, BowlerRow>, name: string): BowlerRow {
  const key = name.toLowerCase();
  const existing = map.get(key);
  if (existing) return existing;
  const row: BowlerRow = { name, legalBalls: 0, overs: '0.0', runs: 0, wickets: 0 };
  map.set(key, row);
  return row;
}

function computeTopScorer(batters: BatterRow[]): TopScorer | null {
  if (batters.length === 0) return null;
  const sorted = [...batters].sort((a, b) => {
    if (b.runs !== a.runs) return b.runs - a.runs;
    if (a.balls !== b.balls) return a.balls - b.balls;
    return a.name.localeCompare(b.name);
  });
  const top = sorted[0];
  const isTied =
    sorted.length > 1 && sorted[1].runs === top.runs && sorted[1].balls === top.balls;
  return { name: top.name, runs: top.runs, balls: top.balls, isTied };
}

function computeBestBowler(bowlers: BowlerRow[]): BestBowler | null {
  if (bowlers.length === 0) return null;
  const sorted = [...bowlers].sort((a, b) => {
    if (b.wickets !== a.wickets) return b.wickets - a.wickets;
    if (a.runs !== b.runs) return a.runs - b.runs;
    return a.name.localeCompare(b.name);
  });
  const best = sorted[0];
  const isTied =
    sorted.length > 1 &&
    sorted[1].wickets === best.wickets &&
    sorted[1].runs === best.runs;
  return {
    name: best.name,
    wickets: best.wickets,
    runs: best.runs,
    overs: best.overs,
    isTied,
  };
}

function buildResultLine(innings: ScoredInnings[]): string {
  if (innings.length === 0) {
    return 'No valid innings could be scored from the commentary.';
  }
  if (innings.length === 1) {
    const first = innings[0];
    return `${first.battingTeam} scored ${first.totalRuns}/${first.wickets} (${first.overs} overs) — second innings not provided.`;
  }

  const first = innings[0];
  const second = innings[1];

  if (second.totalRuns > first.totalRuns) {
    const wicketsInHand = Math.max(0, 2 - second.wickets);
    const wicketLabel = wicketsInHand === 1 ? 'wicket' : 'wickets';
    return `${second.battingTeam} won by ${wicketsInHand} ${wicketLabel}`;
  }

  if (first.totalRuns > second.totalRuns) {
    const runDiff = first.totalRuns - second.totalRuns;
    const runLabel = runDiff === 1 ? 'run' : 'runs';
    return `${first.battingTeam} won by ${runDiff} ${runLabel}`;
  }

  return `Match tied (${first.totalRuns}–${second.totalRuns})`;
}

export function scoreParsedMatch(parsed: ParsedMatch): MatchScorecard {
  const warnings: ScorecardWarning[] = [];
  const scoredInnings: ScoredInnings[] = [];

  let deliveriesParsed = 0;
  let deliveriesCounted = 0;
  let deliveriesExcluded = 0;

  const rawInnings = Array.isArray(parsed.innings)
    ? [...parsed.innings].sort((a, b) => a.inningsNumber - b.inningsNumber).slice(0, 2)
    : [];

  rawInnings.forEach((inn, idx) => {
    const inningsNumber = idx + 1;
    const battingTeam = normalizeTeamName(inn.battingTeam, `Team ${inningsNumber}`);
    const bowlingTeam = normalizeTeamName(
      inn.bowlingTeam,
      inningsNumber === 1 ? 'Team 2' : 'Team 1',
    );

    let totalRuns = 0;
    let wickets = 0;
    let legalBalls = 0;
    let countedBalls = 0;
    let excludedBalls = 0;

    const extras: ExtrasBreakdown = {
      wides: 0,
      noBalls: 0,
      byes: 0,
      legByes: 0,
      total: 0,
    };

    const battersMap = new Map<string, BatterRow>();
    const bowlersMap = new Map<string, BowlerRow>();

    const deliveries = Array.isArray(inn.deliveries) ? inn.deliveries : [];
    deliveries.forEach((delivery, dIdx) => {
      deliveriesParsed += 1;
      const ballNumber =
        cleanName(delivery.ballNumber) || `Ball ${dIdx + 1}`;
      const rawText = cleanName(delivery.rawText);

      const errorReason = validateDelivery(delivery, wickets);
      if (errorReason) {
        excludedBalls += 1;
        deliveriesExcluded += 1;
        warnings.push({
          id: `inn${inningsNumber}-ball${dIdx}`,
          inningsNumber,
          battingTeam,
          ballNumber,
          rawText,
          reason: errorReason,
        });
        return;
      }

      const batterName = cleanName(delivery.batter);
      const bowlerName = cleanName(delivery.bowler);
      const batter = getOrCreateBatter(battersMap, batterName);
      const bowler = getOrCreateBowler(bowlersMap, bowlerName);

      if (delivery.extraType === 'wide') {
        extras.wides += 1;
        extras.total += 1;
        totalRuns += 1;
        bowler.runs += 1;
      } else if (delivery.extraType === 'no_ball') {
        extras.noBalls += 1;
        extras.total += 1;
        totalRuns += 1 + delivery.runsOffBat;
        batter.runs += delivery.runsOffBat;
        batter.balls += 1;
        bowler.runs += 1 + delivery.runsOffBat;
      } else if (delivery.extraType === 'bye') {
        extras.byes += delivery.extraRuns;
        extras.total += delivery.extraRuns;
        totalRuns += delivery.extraRuns;
        batter.balls += 1;
        bowler.legalBalls += 1;
        legalBalls += 1;
      } else if (delivery.extraType === 'leg_bye') {
        extras.legByes += delivery.extraRuns;
        extras.total += delivery.extraRuns;
        totalRuns += delivery.extraRuns;
        batter.balls += 1;
        bowler.legalBalls += 1;
        legalBalls += 1;
      } else {
        totalRuns += delivery.runsOffBat;
        batter.runs += delivery.runsOffBat;
        batter.balls += 1;
        bowler.runs += delivery.runsOffBat;
        bowler.legalBalls += 1;
        legalBalls += 1;
      }

      if (delivery.isWicket) {
        wickets += 1;
        if (BOWLER_CREDITED_WICKETS.has(delivery.wicketType)) {
          bowler.wickets += 1;
        }
        const dismissedName = cleanName(delivery.dismissedBatter);
        const outTarget =
          dismissedName && !isMissingPlayerName(dismissedName)
            ? getOrCreateBatter(battersMap, dismissedName)
            : batter;
        outTarget.dismissal = formatDismissal(delivery.wicketType, bowlerName);
      }

      countedBalls += 1;
      deliveriesCounted += 1;
    });

    const batters = Array.from(battersMap.values());
    const bowlers = Array.from(bowlersMap.values()).map((row) => ({
      ...row,
      overs: formatOvers(row.legalBalls),
    }));

    scoredInnings.push({
      inningsNumber,
      battingTeam,
      bowlingTeam,
      totalRuns,
      wickets,
      legalBalls,
      overs: formatOvers(legalBalls),
      extras,
      batters,
      bowlers,
      topScorer: computeTopScorer(batters),
      bestBowler: computeBestBowler(bowlers),
      countedBalls,
      excludedBalls,
    });
  });

  return {
    resultLine: buildResultLine(scoredInnings),
    innings: scoredInnings,
    warnings,
    summary: {
      deliveriesParsed,
      deliveriesCounted,
      deliveriesExcluded,
    },
  };
}
