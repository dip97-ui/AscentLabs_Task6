export type ExtraType = 'none' | 'wide' | 'no_ball' | 'bye' | 'leg_bye';

export type WicketType =
  | 'none'
  | 'bowled'
  | 'caught'
  | 'lbw'
  | 'stumped'
  | 'run_out'
  | 'invalid';

export interface ParsedDelivery {
  ballNumber: string;
  rawText: string;
  batter: string;
  bowler: string;
  runsOffBat: number;
  extraType: ExtraType;
  extraRuns: number;
  isWicket: boolean;
  wicketType: WicketType;
  dismissedBatter: string;
  isUnclearOrContradictory: boolean;
  warningReason: string;
}

export interface ParsedInnings {
  inningsNumber: number;
  battingTeam: string;
  bowlingTeam: string;
  deliveries: ParsedDelivery[];
}

export interface ParsedMatch {
  innings: ParsedInnings[];
}

export interface ScorecardWarning {
  id: string;
  inningsNumber: number;
  battingTeam: string;
  ballNumber: string;
  rawText: string;
  reason: string;
}

export interface BatterRow {
  name: string;
  runs: number;
  balls: number;
  dismissal: string;
}

export interface BowlerRow {
  name: string;
  legalBalls: number;
  overs: string;
  runs: number;
  wickets: number;
}

export interface ExtrasBreakdown {
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
  total: number;
}

export interface TopScorer {
  name: string;
  runs: number;
  balls: number;
  isTied: boolean;
}

export interface BestBowler {
  name: string;
  wickets: number;
  runs: number;
  overs: string;
  isTied: boolean;
}

export interface ScoredInnings {
  inningsNumber: number;
  battingTeam: string;
  bowlingTeam: string;
  totalRuns: number;
  wickets: number;
  legalBalls: number;
  overs: string;
  extras: ExtrasBreakdown;
  batters: BatterRow[];
  bowlers: BowlerRow[];
  topScorer: TopScorer | null;
  bestBowler: BestBowler | null;
  countedBalls: number;
  excludedBalls: number;
}

export interface MatchScorecard {
  resultLine: string;
  innings: ScoredInnings[];
  warnings: ScorecardWarning[];
  summary: {
    deliveriesParsed: number;
    deliveriesCounted: number;
    deliveriesExcluded: number;
  };
}
