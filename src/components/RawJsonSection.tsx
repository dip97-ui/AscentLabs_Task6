import { useState } from 'react';
import { Check, ChevronDown, ChevronRight, Copy } from 'lucide-react';
import type { MatchScorecard } from '../shared/types.ts';

interface RawJsonSectionProps {
  scorecard: MatchScorecard;
}

export function RawJsonSection({ scorecard }: RawJsonSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const jsonText = JSON.stringify(scorecard, null, 2);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(jsonText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = jsonText;
      helper.setAttribute('readonly', 'true');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(helper);
      }
    }
  }

  return (
    <section
      aria-labelledby="raw-json-heading"
      className="bg-surface border border-line rounded-md overflow-hidden"
    >
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="raw-json-panel"
          id="raw-json-heading"
          className="flex items-center gap-2 text-sm font-medium text-ink hover:text-turf transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf rounded-sm py-1"
        >
          {isOpen ? (
            <ChevronDown className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
          )}
          <span>Raw JSON</span>
        </button>

        {isOpen && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-line-strong bg-surface text-xs font-medium text-ink whitespace-nowrap shrink-0 transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-turf" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                <span>Copy JSON</span>
              </>
            )}
          </button>
        )}
      </div>

      {isOpen && (
        <div
          id="raw-json-panel"
          className="border-t border-line bg-paper p-4 sm:p-5 overflow-x-auto"
        >
          <pre className="m-0 font-mono text-xs leading-relaxed text-ink">
            <code>{jsonText}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
