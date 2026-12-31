import type { MatchScorecard, ScoredInnings } from './types.ts';

export interface ExpectedCheckRow {
  id: string;
  label: string;
  expected: string;
  actual: string;
  matched: boolean;
}

export interface ExpectedComparison {
  rows: ExpectedCheckRow[];
  matchedCount: number;
  totalCount: number;
}

interface ParsedExpectedInnings {
  team: string;
  score?: string;
  overs?: string;
  top?: string;
  bowler?: string;
}

interface ParsedExpectedScorecard {
  result?: string;
  innings: ParsedExpectedInnings[];
}

const LINE_RE = /^(RESULT|TEAM|SCORE|OVERS|TOP|BOWLER)\s*:\s*(.*)$/i;

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function normalizeScore(value: string): string {
  return normalizeText(value).replace(/\s*\/\s*/g, '/');
}

function normalizeOvers(value: string): string {
  return normalizeText(value).replace(/\s*(overs?|ov)\.?$/i, '');
}

function parseExpectedText(text: string): ParsedExpectedScorecard {
  const parsed: ParsedExpectedScorecard = { innings: [] };
  let currentInnings: ParsedExpectedInnings | null = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const match = trimmed.match(LINE_RE);
    if (!match) continue;

    const key = match[1].toUpperCase();
    const value = match[2].trim();

    if (key === 'RESULT') {
      parsed.result = value;
      continue;
    }

    if (key === 'TEAM') {
      currentInnings = { team: value };
      parsed.innings.push(currentInnings);
      continue;
    }

    if (!currentInnings) {
      currentInnings = { team: '' };
      parsed.innings.push(currentInnings);
    }

    if (key === 'SCORE') currentInnings.score = value;
    else if (key === 'OVERS') currentInnings.overs = value;
    else if (key === 'TOP') currentInnings.top = value;
    else if (key === 'BOWLER') currentInnings.bowler = value;
  }

  return parsed;
}

function findMatchingInnings(
  scorecard: MatchScorecard,
  expected: ParsedExpectedInnings,
  index: number,
): ScoredInnings | undefined {
  if (expected.team) {
    const target = normalizeText(expected.team);
    const byName = scorecard.innings.find(
      (inn) => normalizeText(inn.battingTeam) === target,
    );
    if (byName) return byName;
  }
  return scorecard.innings[index];
}

function matchesTopScorer(expected: string, actualInnings: ScoredInnings): boolean {
  const normExpected = normalizeText(expected);
  if (!actualInnings.topScorer) {
    return normExpected === 'none' || normExpected === '';
  }

  const { name, runs, balls } = actualInnings.topScorer;
  const n = normalizeText(name);
  const candidates = new Set([
    n,
    `${n} ${runs}`,
    `${n} (${runs})`,
    `${n} - ${runs}`,
    `${n} ${runs} (${balls})`,
    `${n} (${runs} off ${balls})`,
    `${n} - ${runs} (${balls})`,
    `${n} · ${runs} (${balls})`,
    `${n} ${runs} (${balls}b)`,
  ]);
  return candidates.has(normExpected);
}

function matchesBestBowler(expected: string, actualInnings: ScoredInnings): boolean {
  const normExpected = normalizeText(expected);
  if (!actualInnings.bestBowler) {
    return normExpected === 'none' || normExpected === '';
  }

  const { name, wickets, runs, overs } = actualInnings.bestBowler;
  const n = normalizeText(name);
  const candidates = new Set([
    n,
    `${n} ${wickets}/${runs}`,
    `${n} (${wickets}/${runs})`,
    `${n} - ${wickets}/${runs}`,
    `${n} · ${wickets}/${runs}`,
    `${n} ${wickets}-${runs}`,
    `${n} (${wickets}-${runs})`,
    `${n} ${wickets}/${runs} (${overs})`,
    `${n} (${wickets}/${runs}, ${overs})`,
    `${n} · ${wickets}/${runs} (${overs})`,
  ]);
  return candidates.has(normExpected);
}

export function compareExpectedToScorecard(
  expectedText: string,
  scorecard: MatchScorecard,
): ExpectedComparison {
  const parsed = parseExpectedText(expectedText);
  const rows: ExpectedCheckRow[] = [];

  if (parsed.result !== undefined) {
    const actualResult = scorecard.resultLine;
    rows.push({
      id: 'result',
      label: 'Result',
      expected: parsed.result,
      actual: actualResult,
      matched: normalizeText(parsed.result) === normalizeText(actualResult),
    });
  }

  parsed.innings.forEach((expInn, idx) => {
    const actualInn = findMatchingInnings(scorecard, expInn, idx);
    const prefix = expInn.team || actualInn?.battingTeam || `Innings ${idx + 1}`;

    if (expInn.score !== undefined) {
      const actualScore = actualInn
        ? `${actualInn.totalRuns}/${actualInn.wickets}`
        : 'Not scored';
      rows.push({
        id: `inn-${idx}-score`,
        label: `${prefix} · Score`,
        expected: expInn.score,
        actual: actualScore,
        matched: Boolean(
          actualInn && normalizeScore(expInn.score) === normalizeScore(actualScore),
        ),
      });
    }

    if (expInn.overs !== undefined) {
      const actualOvers = actualInn ? actualInn.overs : 'Not scored';
      rows.push({
        id: `inn-${idx}-overs`,
        label: `${prefix} · Overs`,
        expected: expInn.overs,
        actual: actualOvers,
        matched: Boolean(
          actualInn && normalizeOvers(expInn.overs) === normalizeOvers(actualOvers),
        ),
      });
    }

    if (expInn.top !== undefined) {
      const actualTop = actualInn?.topScorer
        ? `${actualInn.topScorer.name} (${actualInn.topScorer.runs} off ${actualInn.topScorer.balls})`
        : actualInn
          ? 'None'
          : 'Not scored';
      rows.push({
        id: `inn-${idx}-top`,
        label: `${prefix} · Top scorer`,
        expected: expInn.top,
        actual: actualTop,
        matched: Boolean(actualInn && matchesTopScorer(expInn.top, actualInn)),
      });
    }

    if (expInn.bowler !== undefined) {
      const actualBowler = actualInn?.bestBowler
        ? `${actualInn.bestBowler.name} (${actualInn.bestBowler.wickets}/${actualInn.bestBowler.runs})`
        : actualInn
          ? 'None'
          : 'Not scored';
      rows.push({
        id: `inn-${idx}-bowler`,
        label: `${prefix} · Best bowler`,
        expected: expInn.bowler,
        actual: actualBowler,
        matched: Boolean(actualInn && matchesBestBowler(expInn.bowler, actualInn)),
      });
    }
  });

  const matchedCount = rows.filter((row) => row.matched).length;
  return {
    rows,
    matchedCount,
    totalCount: rows.length,
  };
}
