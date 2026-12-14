import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Lock } from 'lucide-react';
import { DeepAnalysisSection } from './components/DeepAnalysisSection';
import { EditorialGuide } from './components/EditorialGuide';
import { EditorPane } from './components/EditorPane';
import { Header } from './components/Header';
import { InfoTip } from './components/InfoTip';
import { MetricsSidebar } from './components/MetricsSidebar';
import { buildSummaryReport, cleanWhitespace, downloadTextFile } from './utils/exportHelpers';
import {
  BillingMode,
  EditorFont,
  loadTheme,
  loadWorkspace,
  PersistedWorkspace,
  saveTheme,
  saveWorkspace,
  ThemeMode,
} from './utils/storage';
import {
  computeCoreMetrics,
  computeDeepMetrics,
  DeepMetrics,
  ExcludeOptions,
  formatDuration,
} from './utils/textMetrics';

const EMPTY_DEEP_METRICS: DeepMetrics = {
  uniqueWords: 0,
  lexicalDiversity: 0,
  avgWordLength: 0,
  fleschKincaidGrade: null,
  fleschReadingEase: null,
  totalFillers: 0,
  fillerDensity: 0,
  fillers: [],
  sentenceBreakdown: {
    averageLength: 0,
    shortestLength: 0,
    longestLength: 0,
    shortCount: 0,
    mediumCount: 0,
    longCount: 0,
    veryLongCount: 0,
  },
  topKeywords: [],
  topBigrams: [],
};

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [workspace, setWorkspace] = useState<PersistedWorkspace>(() => loadWorkspace());
  const [focusMode, setFocusMode] = useState(false);
  const [savedStatus, setSavedStatus] = useState<'saved' | 'unsaved' | 'restricted'>('saved');

  const [deepMetrics, setDeepMetrics] = useState<DeepMetrics>(() =>
    workspace.text.trim()
      ? computeDeepMetrics(workspace.text, workspace.excludeOptions)
      : EMPTY_DEEP_METRICS
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastSearchCursorRef = useRef<{ term: string; index: number }>({ term: '', index: 0 });

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Instant core metrics (runs smoothly on 50,000+ words)
  const coreMetrics = useMemo(
    () =>
      computeCoreMetrics(
        workspace.text,
        workspace.excludeOptions,
        workspace.wordsPerPage,
        workspace.speakingWpm
      ),
    [workspace.text, workspace.excludeOptions, workspace.wordsPerPage, workspace.speakingWpm]
  );

  // Freelance billing calculation
  const estimatedEarnings = useMemo(() => {
    const words = coreMetrics.words;
    const rate = workspace.rate;
    if (words <= 0 || rate <= 0 || isNaN(rate)) return 0;

    if (workspace.billingMode === 'per_word') {
      return words * rate;
    }
    if (workspace.billingMode === 'per_100') {
      return (words / 100) * rate;
    }
    // per_hour based on 500 words/hour average drafting pace
    return (words / 500) * rate;
  }, [coreMetrics.words, workspace.rate, workspace.billingMode]);

  // Debounced deep analysis (250ms) so typing never lags on large manuscripts
  useEffect(() => {
    if (!workspace.text.trim()) {
      setDeepMetrics(EMPTY_DEEP_METRICS);
      setIsAnalyzing(false);
      return;
    }

    setIsAnalyzing(true);
    const timer = window.setTimeout(() => {
      const nextDeep = computeDeepMetrics(workspace.text, workspace.excludeOptions);
      setDeepMetrics(nextDeep);
      setIsAnalyzing(false);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [workspace.text, workspace.excludeOptions]);

  // Safe debounced localStorage auto-save
  useEffect(() => {
    setSavedStatus('unsaved');
    const timer = window.setTimeout(() => {
      const ok = saveWorkspace(workspace);
      setSavedStatus(ok ? 'saved' : 'restricted');
    }, 200);

    return () => window.clearTimeout(timer);
  }, [workspace]);

  const updateWorkspace = useCallback(
    (updater: (prev: PersistedWorkspace) => PersistedWorkspace) => {
      setWorkspace(updater);
    },
    []
  );

  const handleToggleExclude = useCallback(
    (key: keyof ExcludeOptions) => {
      updateWorkspace((prev) => ({
        ...prev,
        excludeOptions: {
          ...prev.excludeOptions,
          [key]: !prev.excludeOptions[key],
        },
      }));
    },
    [updateWorkspace]
  );

  const handleLocateTerm = useCallback(
    (term: string) => {
      const textarea = textareaRef.current;
      if (!textarea || !workspace.text) return;

      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'gi');

      const startFrom =
        lastSearchCursorRef.current.term === term ? lastSearchCursorRef.current.index : 0;

      regex.lastIndex = startFrom;
      let match = regex.exec(workspace.text);

      // Wrap around to start of document if reached end
      if (!match && startFrom > 0) {
        regex.lastIndex = 0;
        match = regex.exec(workspace.text);
      }

      if (match) {
        const start = match.index;
        const end = start + match[0].length;
        lastSearchCursorRef.current = { term, index: end };

        textarea.focus();
        textarea.setSelectionRange(start, end);

        // Scroll textarea smoothly so selection is visible
        const beforeText = workspace.text.slice(0, start);
        const lineCount = beforeText.split('\n').length;
        const approxLineHeight = 26;
        const targetScroll = Math.max(0, lineCount * approxLineHeight - textarea.clientHeight / 3);
        textarea.scrollTop = targetScroll;
      }
    },
    [workspace.text]
  );

  const handleSetBaseline = useCallback(() => {
    updateWorkspace((prev) => ({
      ...prev,
      baseline: {
        words: coreMetrics.words,
        earnings: estimatedEarnings,
        timestamp: Date.now(),
      },
    }));
  }, [coreMetrics.words, estimatedEarnings, updateWorkspace]);

  const handleClearBaseline = useCallback(() => {
    updateWorkspace((prev) => ({
      ...prev,
      baseline: null,
    }));
  }, [updateWorkspace]);

  const handleCleanWhitespace = useCallback(() => {
    updateWorkspace((prev) => ({
      ...prev,
      text: cleanWhitespace(prev.text),
    }));
  }, [updateWorkspace]);

  const handleExportText = useCallback(() => {
    if (!workspace.text) return;
    downloadTextFile('foliocount-draft.txt', workspace.text);
  }, [workspace.text]);

  const handleExportReport = useCallback(() => {
    const report = buildSummaryReport(
      coreMetrics,
      deepMetrics,
      workspace.currency,
      estimatedEarnings,
      workspace.speakingWpm
    );
    downloadTextFile('foliocount-report.txt', report);
  }, [coreMetrics, deepMetrics, workspace.currency, estimatedEarnings, workspace.speakingWpm]);

  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-[#F3F5F7] text-[#1F2933] transition-colors duration-200 dark:bg-[#14191F] dark:text-[#E6ECF2]">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        focusMode={focusMode}
        onToggleFocusMode={() => setFocusMode((prev) => !prev)}
      />

      <main className="mx-auto max-w-7xl px-4 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-6 lg:px-8">
        <h1 className="sr-only">
          FolioCount — Pro Writer, Freelancer &amp; Script Word Counter
        </h1>

        {/* Compact Privacy Pill & Local Auto-Save Status */}
        <div
          className={`mb-3 flex flex-wrap items-center justify-between gap-2 ${
            focusMode ? 'mx-auto max-w-4xl' : ''
          }`}
        >
          <InfoTip
            label="Privacy details"
            text="Runs locally in your browser. Drafts never leave your device."
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F0F6] px-3 py-1 text-xs font-medium text-[#3B6B8C] dark:bg-[#22303D] dark:text-[#6DA3C7]">
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>100% Local &amp; Private</span>
            </span>
          </InfoTip>

          <span className="inline-flex items-center gap-1.5 text-xs text-[#5A6774] dark:text-[#93A1B0]">
            {savedStatus === 'saved' && (
              <>
                <Check className="h-3.5 w-3.5 text-[#3B6B8C] dark:text-[#6DA3C7]" aria-hidden="true" />
                <span>Saved locally</span>
              </>
            )}
            {savedStatus === 'unsaved' && <span>Saving locally...</span>}
            {savedStatus === 'restricted' && <span>Session memory only</span>}
          </span>
        </div>

        {/* Mobile & Tablet (< lg) Compact Sticky Summary Strip */}
        {!focusMode && (
          <div
            aria-label="Live draft summary"
            className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-20 mb-3 flex items-center justify-between gap-4 rounded-lg border border-[#DDE3EA] bg-[#FBFCFD]/95 px-4 py-2.5 text-xs backdrop-blur-sm lg:hidden dark:border-[#2C3642] dark:bg-[#1C232B]/95"
          >
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[#5A6774] dark:text-[#93A1B0]">Words</span>
              <span className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                {coreMetrics.words.toLocaleString()}
              </span>
            </div>
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[#5A6774] dark:text-[#93A1B0]">Pages</span>
              <span className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                {coreMetrics.pages}
              </span>
            </div>
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[#5A6774] dark:text-[#93A1B0]">Speaking</span>
              <span className="font-editorial-mono font-semibold text-[#3B6B8C] dark:text-[#6DA3C7]">
                {formatDuration(coreMetrics.speakingSeconds)}
              </span>
            </div>
          </div>
        )}

        {/* Primary Workspace Grid */}
        <section
          id="workspace"
          className={`grid grid-cols-1 gap-6 scroll-mt-20 ${
            focusMode ? 'mx-auto max-w-4xl' : 'lg:grid-cols-12 lg:items-stretch'
          }`}
        >
          <div className={focusMode ? 'col-span-1 flex flex-col' : 'lg:col-span-8 flex flex-col min-w-0'}>
            <EditorPane
              text={workspace.text}
              onTextChange={(next) => updateWorkspace((prev) => ({ ...prev, text: next }))}
              textareaRef={textareaRef}
              excludeOptions={workspace.excludeOptions}
              onToggleExclude={handleToggleExclude}
              editorFont={workspace.editorFont}
              onChangeEditorFont={(font: EditorFont) =>
                updateWorkspace((prev) => ({ ...prev, editorFont: font }))
              }
              wordCount={coreMetrics.words}
              estimatedEarnings={estimatedEarnings}
              currency={workspace.currency}
              wordGoal={workspace.wordGoal}
              onChangeWordGoal={(goal) =>
                updateWorkspace((prev) => ({ ...prev, wordGoal: goal }))
              }
              baseline={workspace.baseline}
              onSetBaseline={handleSetBaseline}
              onClearBaseline={handleClearBaseline}
              onCleanWhitespace={handleCleanWhitespace}
              onExportText={handleExportText}
              focusMode={focusMode}
            />
          </div>

          {!focusMode && (
            <div className="lg:col-span-4 flex flex-col min-w-0">
              <MetricsSidebar
                core={coreMetrics}
                wordsPerPage={workspace.wordsPerPage}
                onChangeWordsPerPage={(wpp) =>
                  updateWorkspace((prev) => ({ ...prev, wordsPerPage: wpp }))
                }
                speakingWpm={workspace.speakingWpm}
                onChangeSpeakingWpm={(wpm) =>
                  updateWorkspace((prev) => ({ ...prev, speakingWpm: wpm }))
                }
                rate={workspace.rate}
                onChangeRate={(r) => updateWorkspace((prev) => ({ ...prev, rate: r }))}
                billingMode={workspace.billingMode}
                onChangeBillingMode={(mode: BillingMode) =>
                  updateWorkspace((prev) => ({ ...prev, billingMode: mode }))
                }
                currency={workspace.currency}
                onChangeCurrency={(curr) =>
                  updateWorkspace((prev) => ({ ...prev, currency: curr }))
                }
                estimatedEarnings={estimatedEarnings}
              />
            </div>
          )}
        </section>

        {/* Focus Mode Compact Live Counter Bar */}
        {focusMode && (
          <div className="mx-auto mt-4 flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs tabular-nums text-[#5A6774] dark:text-[#93A1B0]">
            <span>
              <strong className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                {coreMetrics.words.toLocaleString()}
              </strong>{' '}
              words
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                {coreMetrics.charactersWithSpaces.toLocaleString()}
              </strong>{' '}
              characters
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                {coreMetrics.pages}
              </strong>{' '}
              pages
            </span>
          </div>
        )}

        {/* Below-the-Fold Deep Analysis & Editorial Methodology */}
        {!focusMode && (
          <>
            {/* AdSense Slot 1: Responsive Leaderboard (320x50 mobile / 468x60 sm / 728x90 md+) */}
            <div
              data-ad-slot="foliocount-workspace-analysis"
              aria-hidden="true"
              className="mt-8 w-full max-w-[320px] sm:max-w-[468px] md:max-w-[728px] mx-auto min-h-[50px] md:min-h-[90px]"
            />

            <DeepAnalysisSection
              deep={deepMetrics}
              wordCount={coreMetrics.words}
              isAnalyzing={isAnalyzing}
              onLocateTerm={handleLocateTerm}
              onExportReport={handleExportReport}
            />

            {/* AdSense Slot 2: Responsive Leaderboard (320x50 mobile / 468x60 sm / 728x90 md+) */}
            <div
              data-ad-slot="foliocount-analysis-methodology"
              aria-hidden="true"
              className="mt-10 w-full max-w-[320px] sm:max-w-[468px] md:max-w-[728px] mx-auto min-h-[50px] md:min-h-[90px]"
            />

            <EditorialGuide />
          </>
        )}
      </main>

      {!focusMode && (
        <footer className="mt-14 border-t border-[#DDE3EA] pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] dark:border-[#2C3642]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 text-xs text-[#5A6774] sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-[#93A1B0]">
            <span>FolioCount · 100% Client-Side Editorial Utility</span>
            <span>Zero tracking · Zero server uploads · Local browser storage only</span>
          </div>
        </footer>
      )}
    </div>
  );
}
