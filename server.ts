import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { scoreParsedMatch } from './src/shared/scorer.ts';
import type { ParsedMatch } from './src/shared/types.ts';

const PORT = Number(process.env.PORT) || 3000;
const MAX_COMMENTARY_CHARS = 40_000;

const PARSE_SYSTEM_INSTRUCTION = `You are a careful street-cricket commentary parser.
Your ONLY job is to read messy English or Hinglish ball-by-ball commentary and extract structured delivery events in strict chronological order for each innings.
Do NOT compute totals, overs, top scorers, best bowlers, or match results—application code performs every calculation and rule check.

Critical extraction rules:
1. Include EVERY delivery line you see in the commentary, including contradictory, impossible, duplicate-looking, extra deliveries after 2 wickets, or unclear lines. Never silently drop a bad line.
2. Separate the match into innings (inningsNumber: 1, then 2 if present). Extract battingTeam and bowlingTeam names from headers/context (or use "Team 1" / "Team 2" if omitted).
3. For each delivery:
   - ballNumber: exact ball label shown in the commentary line (for example "0.1", "0.3 (rebowl)", "1.2"). If none is written, infer a short label like "Ball 1".
   - rawText: concise copy of the original commentary line.
   - batter: batter facing the delivery (clean first/proper name). Use "" if missing/unknown.
   - bowler: bowler delivering the ball (clean first/proper name). Use "" if missing/unknown.
   - extraType: one of "none", "wide", "no_ball", "bye", "leg_bye".
   - runsOffBat: integer runs scored off the bat ONLY (0 for dots, wides, byes, leg byes; for no_ball put the runs hit off the bat here, NOT the 1-run no-ball penalty).
   - extraRuns: integer extra runs ONLY:
     * For "wide": 1 (unless the commentary explicitly says more than 1 extra wide run—record that exact integer so the verifier can flag it).
     * For "no_ball": 1 (the no-ball penalty only, NOT bat runs).
     * For "bye" or "leg_bye": the number of bye/leg-bye runs.
     * For "none": 0.
   - isWicket: true if the commentary claims a wicket fell on this ball, else false.
   - wicketType: "none" if not a wicket; otherwise one of "bowled", "caught", "lbw", "stumped", "run_out", or "invalid" if unclear/unsupported.
   - dismissedBatter: name of the batter out (or "" if no wicket).
   - isUnclearOrContradictory: true ONLY if the commentary line itself is genuinely ambiguous, unreadable, self-contradictory, or breaks cricket rules (examples: "maybe 4 or out", "floodlight went out nobody saw", "bowled off a no ball", "caught on a wide", "runs off the bat on a wide", conflicting scores on the same ball). Otherwise false.
   - warningReason: if isUnclearOrContradictory is true, provide one short, plain-English sentence explaining the problem; otherwise "".
4. Common Hinglish terms:
   - "chhakka" / "six" -> 6 runs off bat.
   - "chauka" / "four" -> 4 runs off bat.
   - "ek" / "single" -> 1 run off bat.
   - "do" / "double" -> 2 runs off bat.
   - "teen" / "triple" -> 3 runs off bat.
   - "dot" / "koi run nahi" / "block" -> 0 runs.
   - "pad se lag ke" / "thigh pad" / "leg bye" -> extraType "leg_bye".
   - "keeper ne chhod diya" / "bye" -> extraType "bye".
   - "wide" -> extraType "wide", extraRuns 1.
   - "no ball" / "overstep" / "waist high" / "bouncer" -> extraType "no_ball", extraRuns 1.
   - "stump uda diya" / "clean bowled" -> wicketType "bowled".
   - "catch pakda" / "caught" -> wicketType "caught".
   - "direct hit" / "run out" / "short of crease" -> wicketType "run_out".
   - "stumped" / "bails uda di keeper ne" -> wicketType "stumped".
   - "shaayad" / "confuse" / "ya" (when unsure between two outcomes) / "clear nahi" -> set isUnclearOrContradictory: true with a clear warningReason.
5. Do NOT set isUnclearOrContradictory to true just because a normal re-bowled delivery shares a label like "0.3 (rebowl)" after a wide or no ball. Those are valid street-cricket deliveries.
6. Return JSON matching the provided schema strictly.`;

const MATCH_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    innings: {
      type: 'array',
      description: 'Chronological list of innings found in the commentary (usually 1 or 2).',
      items: {
        type: 'object',
        properties: {
          inningsNumber: {
            type: 'integer',
            description: '1 for first innings, 2 for second innings.',
          },
          battingTeam: {
            type: 'string',
            description: 'Name of the batting team.',
          },
          bowlingTeam: {
            type: 'string',
            description: 'Name of the bowling team.',
          },
          deliveries: {
            type: 'array',
            description: 'Every delivery line in order, including unclear or contradictory ones.',
            items: {
              type: 'object',
              properties: {
                ballNumber: { type: 'string' },
                rawText: { type: 'string' },
                batter: { type: 'string' },
                bowler: { type: 'string' },
                runsOffBat: { type: 'integer' },
                extraType: {
                  type: 'string',
                  enum: ['none', 'wide', 'no_ball', 'bye', 'leg_bye'],
                },
                extraRuns: { type: 'integer' },
                isWicket: { type: 'boolean' },
                wicketType: {
                  type: 'string',
                  enum: ['none', 'bowled', 'caught', 'lbw', 'stumped', 'run_out', 'invalid'],
                },
                dismissedBatter: { type: 'string' },
                isUnclearOrContradictory: { type: 'boolean' },
                warningReason: { type: 'string' },
              },
              required: [
                'ballNumber',
                'rawText',
                'batter',
                'bowler',
                'runsOffBat',
                'extraType',
                'extraRuns',
                'isWicket',
                'wicketType',
                'dismissedBatter',
                'isUnclearOrContradictory',
                'warningReason',
              ],
            },
          },
        },
        required: ['inningsNumber', 'battingTeam', 'bowlingTeam', 'deliveries'],
      },
    },
  },
  required: ['innings'],
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getFriendlyApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const statusMatch =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : NaN;

  if (statusMatch === 403 || /PERMISSION_DENIED|API_KEY_INVALID/i.test(raw)) {
    return {
      status: 502,
      message:
        'The commentary service could not authenticate. Check your GEMINI_API_KEY in Settings > Secrets and try again.',
    };
  }
  if (statusMatch === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(raw)) {
    return {
      status: 429,
      message:
        'The request limit was reached. Wait a moment and try again, or check your quota in Settings > Secrets.',
    };
  }
  if (statusMatch === 404 || /NOT_FOUND/i.test(raw)) {
    return {
      status: 502,
      message: 'The requested parsing model was unavailable. Please try again in a moment.',
    };
  }
  return {
    status: 502,
    message: 'Could not parse the commentary right now. Please try again.',
  };
}

async function parseCommentaryWithGemini(
  ai: GoogleGenAI,
  commentary: string,
): Promise<ParsedMatch> {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: commentary,
        system_instruction: PARSE_SYSTEM_INSTRUCTION,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: MATCH_RESPONSE_SCHEMA,
        },
      });

      const jsonText = interaction.output_text?.trim();
      if (!jsonText) {
        throw new Error('Model returned an empty response.');
      }

      const parsed = JSON.parse(jsonText) as ParsedMatch;
      if (!parsed || !Array.isArray(parsed.innings)) {
        throw new Error('Model returned JSON without an innings array.');
      }
      return parsed;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable =
        attempt < maxAttempts && /503|500|ETIMEDOUT|ECONNRESET|fetch failed/i.test(msg);
      if (!isRetryable) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/score', async (req, res) => {
    const body = req.body as { commentary?: unknown } | undefined;
    const rawCommentary = body?.commentary;

    if (typeof rawCommentary !== 'string' || !rawCommentary.trim()) {
      res.status(400).json({
        error: 'Paste some ball-by-ball commentary before scoring.',
      });
      return;
    }

    if (rawCommentary.length > MAX_COMMENTARY_CHARS) {
      res.status(400).json({
        error: `Commentary is too long. Keep it under ${MAX_COMMENTARY_CHARS.toLocaleString()} characters.`,
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Server API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to score commentary.',
      });
      return;
    }

    try {
      const parsed = await parseCommentaryWithGemini(ai, rawCommentary.trim());
      const scorecard = scoreParsedMatch(parsed);
      res.json({ scorecard });
    } catch (err) {
      console.error('Failed to score commentary:', err);
      const mapped = getFriendlyApiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    res404Fallback(app);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gully Scorecard server listening on http://localhost:${PORT}`);
  });
}

function res404Fallback(app: express.Express) {
  app.use((_req, res) => {
    res.status(503).send('Build output not found. Run npm run build first.');
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
