export type AppTab = 'commentary' | 'scorecard' | 'rules';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  warningCount: number;
  hasScorecard: boolean;
}

const TABS: { id: AppTab; label: string }[] = [
  { id: 'commentary', label: 'Commentary' },
  { id: 'scorecard', label: 'Scorecard' },
  { id: 'rules', label: 'Rules' },
];

export function Header({
  activeTab,
  onSelectTab,
  warningCount,
  hasScorecard,
}: HeaderProps) {
  return (
    <header className="bg-surface border-b border-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-8 pt-4 sm:py-0 sm:h-16">
          <button
            type="button"
            onClick={() => onSelectTab('commentary')}
            className="text-left font-display text-xl sm:text-2xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 self-start sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf rounded-sm"
          >
            Gully Scorecard
          </button>

          <nav aria-label="Primary sections" className="-mb-px overflow-x-auto">
            <div role="tablist" className="flex items-center gap-6 sm:gap-8">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                const showWarningSuffix =
                  tab.id === 'scorecard' && hasScorecard && warningCount > 0;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectTab(tab.id)}
                    className={`relative pb-3 sm:py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turf focus-visible:ring-offset-2 ${
                      isActive
                        ? 'border-turf text-turf'
                        : 'border-transparent text-ink-muted hover:text-ink'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {showWarningSuffix && (
                      <span className="ml-1.5 font-mono text-xs tabular-nums text-warn-ink">
                        ({warningCount})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
