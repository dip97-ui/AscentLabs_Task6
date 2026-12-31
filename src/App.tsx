import { useState } from 'react';
import { CommentaryTab } from './components/CommentaryTab.tsx';
import { Header, type AppTab } from './components/Header.tsx';
import { RulesTab } from './components/RulesTab.tsx';
import { ScorecardTab } from './components/ScorecardTab.tsx';
import { SAMPLE_COMMENTARY } from './shared/sampleCommentary.ts';
import type { MatchScorecard } from './shared/types.ts';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('commentary');
  const [commentary, setCommentary] = useState('');
  const [scorecard, setScorecard] = useState<MatchScorecard | null>(null);
  const [isScoring, setIsScoring] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');
  const [apiError, setApiError] = useState('');

  function handleChangeCommentary(value: string) {
    setCommentary(value);
    if (validationMessage) setValidationMessage('');
    if (apiError) setApiError('');
  }

  function handleLoadSample() {
    setCommentary(SAMPLE_COMMENTARY);
    setValidationMessage('');
    setApiError('');
  }

  function handleLoadSampleAndOpenCommentary() {
    handleLoadSample();
    setActiveTab('commentary');
  }

  function handleClear() {
    setCommentary('');
    setValidationMessage('');
    setApiError('');
  }

  async function handleScore() {
    if (!commentary.trim()) {
      setValidationMessage(
        'Please paste some ball-by-ball commentary first, or press Load sample to try one.',
      );
      setApiError('');
      return;
    }

    setValidationMessage('');
    setApiError('');
    setIsScoring(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 150_000);

    try {
      const response = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentary }),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => null)) as {
        scorecard?: MatchScorecard;
        error?: string;
      } | null;

      if (!response.ok || !data?.scorecard) {
        setApiError(
          data?.error || 'Could not score this commentary right now. Please try again.',
        );
        return;
      }

      setScorecard(data.scorecard);
      setActiveTab('scorecard');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setApiError('The scorer took too long and timed out. Press Try again.');
      } else {
        setApiError(
          'Could not reach the scoring server. Check your connection and try again.',
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsScoring(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        warningCount={scorecard?.warnings.length ?? 0}
        hasScorecard={scorecard !== null}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {activeTab === 'commentary' && (
          <CommentaryTab
            commentary={commentary}
            onChangeCommentary={handleChangeCommentary}
            onLoadSample={handleLoadSample}
            onScore={handleScore}
            onClear={handleClear}
            isScoring={isScoring}
            validationMessage={validationMessage}
            apiError={apiError}
          />
        )}

        {activeTab === 'scorecard' && (
          <ScorecardTab
            scorecard={scorecard}
            isScoring={isScoring}
            onLoadSampleAndOpenCommentary={handleLoadSampleAndOpenCommentary}
            onOpenCommentary={() => setActiveTab('commentary')}
          />
        )}

        {activeTab === 'rules' && <RulesTab />}
      </main>
    </div>
  );
}
