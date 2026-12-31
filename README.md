# Gully Scorecard

Turns messy street-cricket commentary (English or Hinglish) into a checked two-innings match scorecard.

Built with Google AI Studio Build for the Ascent Labs Generative AI internship, Bonus task ("Ship Your First AI App"). Dipesh Gupta, AL26INT525.

## What it does
Paste ball-by-ball commentary, press **Score it**, and the app shows both innings side by side with a batting table (batter, runs, balls) and a bowling table (bowler, overs, runs, wickets), extras broken out by type, top scorer, best bowler, the result line, and a copyable JSON block.

Lines that contradict the rules - a batter clean bowled off a no ball, a ball after the innings already ended on two wickets, an outcome that is genuinely unclear - are not counted. They appear in the **Warnings** panel with the ball number, a plain-English reason and the original line quoted, and their runs are left out of every total.

## Structure
- `src/App.tsx`, `src/main.tsx` - app shell and tabs
- `src/components/` - CommentaryTab, ScorecardTab, RulesTab, InningsCard, WarningsPanel, ExpectedVsAiSection, RawJsonSection, Header
- `src/shared/` - types, rules, scorer, sample commentary, expected-vs-AI comparison
- `server.ts` - server-side Gemini call with a JSON response schema; the API key is read from the environment on the server and never sent to the browser
- `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts` - project files

## Running locally
```
npm install
GEMINI_API_KEY=your-key npm run dev
```

The app needs a Gemini API key in the server environment. Do not put a key in the code or in the browser.

## Verification
The five Task 5 commentaries were run through the app and each matched the hand-worked scorecard (result line, runs, wickets, overs, top scorer, best bowler), with empty and contradictory inputs checked too. The build note and the test evidence doc record what was run and what came back.
