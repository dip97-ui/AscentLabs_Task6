export interface RuleItem {
  id: string;
  category: 'Extras' | 'Overs & Innings' | 'Wickets' | 'Awards & Result' | 'Warnings';
  title: string;
  detail: string;
}

export const SCORING_RULES: RuleItem[] = [
  {
    id: 'wide',
    category: 'Extras',
    title: 'Wide ball',
    detail:
      'Adds 1 extra run to the team total and the bowler’s runs conceded. It is not a legal ball, does not count as a ball faced, and adds no runs to the batter.',
  },
  {
    id: 'no-ball',
    category: 'Extras',
    title: 'No ball',
    detail:
      'Adds 1 no-ball extra run plus any runs scored off the bat. The batter keeps runs hit off the bat and a ball faced; the team and bowler absorb the 1 extra run plus bat runs. It is not a legal ball in the over.',
  },
  {
    id: 'byes-leg-byes',
    category: 'Extras',
    title: 'Byes and leg byes',
    detail:
      'Count as legal balls in the over and balls faced by the batter. The runs are added to extras and the team total only—never to the batter or the bowler’s runs conceded.',
  },
  {
    id: 'over-length',
    category: 'Overs & Innings',
    title: 'Six legal balls per over',
    detail:
      'Only legal deliveries (normal balls, byes, and leg byes) advance the over counter. Overs are shown in cricket notation, so 8 legal balls read as 1.2.',
  },
  {
    id: 'two-wickets',
    category: 'Overs & Innings',
    title: 'Two wickets end the innings',
    detail:
      'Each innings closes as soon as the second wicket falls. Any delivery recorded after two wickets in the same innings is rejected and listed in Warnings.',
  },
  {
    id: 'wicket-credit',
    category: 'Wickets',
    title: 'Bowler wicket credit',
    detail:
      'Bowled, caught, lbw, and stumped dismissals are credited to the bowler. A run out ends the batter’s turn and counts toward the innings wicket total, but is not credited to the bowler.',
  },
  {
    id: 'top-scorer',
    category: 'Awards & Result',
    title: 'Top scorer',
    detail:
      'Awarded to the batter with the most runs off the bat. Fewer balls faced breaks a tie.',
  },
  {
    id: 'best-bowler',
    category: 'Awards & Result',
    title: 'Best bowler',
    detail:
      'Awarded to the bowler with the most credited wickets. Fewer runs conceded breaks a tie.',
  },
  {
    id: 'match-result',
    category: 'Awards & Result',
    title: 'Match result',
    detail:
      'If the side batting second passes the first innings total, it wins by wickets in hand (out of 2). Otherwise, the side batting first wins by the run difference. Equal totals finish as a tie.',
  },
  {
    id: 'warnings-rule',
    category: 'Warnings',
    title: 'Excluded contradictions and unclear lines',
    detail:
      'Every delivery parsed from commentary is checked in code before it enters the ledger. Contradictory events (such as bowled off a no ball, runs off the bat on a wide, or a delivery after two wickets) and unclear lines are excluded from every total and reported in the Warnings card.',
  },
];
