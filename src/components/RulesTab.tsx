import { SCORING_RULES, type RuleItem } from '../shared/rules.ts';

const CATEGORY_ORDER: RuleItem['category'][] = [
  'Extras',
  'Overs & Innings',
  'Wickets',
  'Awards & Result',
  'Warnings',
];

export function RulesTab() {
  return (
    <section
      aria-labelledby="rules-heading"
      className="max-w-3xl mx-auto py-8 sm:py-12"
    >
      <div className="mb-8">
        <h1
          id="rules-heading"
          className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink [text-wrap:balance]"
        >
          Counting and verification rules
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
          The parser extracts ball-by-ball events only. Every total, over count, dismissal credit, award, and warning is calculated in code using the rules below.
        </p>
      </div>

      <div className="bg-surface border border-line rounded-md divide-y divide-line">
        {CATEGORY_ORDER.map((category) => {
          const items = SCORING_RULES.filter((rule) => rule.category === category);
          if (items.length === 0) return null;

          return (
            <div key={category} className="p-5 sm:p-7">
              <h2 className="text-xs font-semibold text-turf tracking-wide mb-4">
                {category}
              </h2>
              <dl className="space-y-5">
                {items.map((rule) => (
                  <div
                    key={rule.id}
                    className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 sm:gap-6"
                  >
                    <dt className="text-sm font-semibold text-ink">
                      {rule.title}
                    </dt>
                    <dd className="text-sm leading-relaxed text-ink-muted">
                      {rule.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
    </section>
  );
}
