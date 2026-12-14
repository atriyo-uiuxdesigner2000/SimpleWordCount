import { Download, MousePointerClick, Search } from 'lucide-react';
import { DeepMetrics, getReadabilityLabel } from '../utils/textMetrics';
import { InfoTip } from './InfoTip';

interface DeepAnalysisSectionProps {
  deep: DeepMetrics;
  wordCount: number;
  isAnalyzing: boolean;
  onLocateTerm: (term: string) => void;
  onExportReport: () => void;
}

export function DeepAnalysisSection({
  deep,
  wordCount,
  isAnalyzing,
  onLocateTerm,
  onExportReport,
}: DeepAnalysisSectionProps) {
  const totalSentences =
    deep.sentenceBreakdown.shortCount +
    deep.sentenceBreakdown.mediumCount +
    deep.sentenceBreakdown.longCount +
    deep.sentenceBreakdown.veryLongCount;

  const sentenceBuckets = [
    {
      label: 'Short (1–10w)',
      count: deep.sentenceBreakdown.shortCount,
    },
    {
      label: 'Medium (11–20w)',
      count: deep.sentenceBreakdown.mediumCount,
    },
    {
      label: 'Long (21–35w)',
      count: deep.sentenceBreakdown.longCount,
    },
    {
      label: 'Very Long (36+w)',
      count: deep.sentenceBreakdown.veryLongCount,
    },
  ];

  return (
    <section
      id="analysis"
      aria-labelledby="deep-analysis-heading"
      className="mt-10 scroll-mt-20"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDE3EA] pb-3.5 dark:border-[#2C3642]">
        <div className="flex items-baseline gap-3">
          <h2
            id="deep-analysis-heading"
            className="text-lg font-semibold tracking-tight text-[#1F2933] dark:text-[#E6ECF2]"
          >
            Deep Writing Analysis
          </h2>
          {isAnalyzing && (
            <span className="text-xs text-[#5A6774] dark:text-[#93A1B0]">Updating...</span>
          )}
        </div>

        <button
          type="button"
          onClick={onExportReport}
          disabled={wordCount === 0}
          className="inline-flex h-9 items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#DDE3EA] bg-[#FBFCFD] px-3.5 text-xs font-medium text-[#1F2933] transition-colors hover:border-[#3B6B8C]/40 hover:bg-[#E7F0F6]/50 disabled:opacity-40 disabled:pointer-events-none dark:border-[#2C3642] dark:bg-[#1C232B] dark:text-[#E6ECF2] dark:hover:border-[#6DA3C7]/40 dark:hover:bg-[#22303D]"
        >
          <Download className="h-3.5 w-3.5 text-[#3B6B8C] dark:text-[#6DA3C7]" />
          <span>Export Report</span>
        </button>
      </div>

      {wordCount === 0 ? (
        <div className="mt-6 rounded-xl border border-[#DDE3EA] bg-[#FBFCFD] px-6 py-10 text-center dark:border-[#2C3642] dark:bg-[#1C232B]">
          <p className="text-sm font-medium text-[#1F2933] dark:text-[#E6ECF2]">
            No text to analyze yet
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* 1. Filler & Hedge Word Detector */}
          <div className="flex flex-col rounded-xl border border-[#DDE3EA] bg-[#FBFCFD] p-5 dark:border-[#2C3642] dark:bg-[#1C232B]">
            <div className="flex items-center justify-between gap-2 border-b border-[#DDE3EA] pb-3 dark:border-[#2C3642]">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                  Filler &amp; Hedge Detector
                </h3>
                <InfoTip
                  label="Filler & Hedge Detector info"
                  text="Flags weak qualifiers and verbal padding. Click any detected term to jump to it in the editor."
                />
              </div>
              <div className="flex items-center gap-2 text-right tabular-nums">
                <span
                  title="Click any word below to jump to it in the editor"
                  className="inline-flex items-center text-[#5A6774] dark:text-[#93A1B0]"
                >
                  <MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div>
                  <span className="text-lg font-bold text-[#1F2933] dark:text-[#E6ECF2]">
                    {deep.totalFillers}
                  </span>
                  <span className="ml-1.5 text-xs text-[#5A6774] dark:text-[#93A1B0]">
                    ({deep.fillerDensity}%)
                  </span>
                </div>
              </div>
            </div>

            {deep.fillers.length === 0 ? (
              <div className="flex flex-1 items-center justify-center py-8 text-center">
                <p className="text-xs text-[#5A6774] dark:text-[#93A1B0]">
                  Zero filler or hedge words detected.
                </p>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {deep.fillers.map((item) => (
                  <button
                    key={item.term}
                    type="button"
                    onClick={() => onLocateTerm(item.term)}
                    title={`Jump to "${item.term}" in editor`}
                    className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-[#DDE3EA] bg-[#F3F5F7] px-3 py-1.5 text-xs font-medium text-[#1F2933] transition-colors hover:border-[#3B6B8C] hover:bg-[#E7F0F6] dark:border-[#2C3642] dark:bg-[#14191F] dark:text-[#E6ECF2] dark:hover:border-[#6DA3C7] dark:hover:bg-[#22303D]"
                  >
                    <Search className="h-3 w-3 text-[#3B6B8C] dark:text-[#6DA3C7]" aria-hidden="true" />
                    <span>{item.term}</span>
                    <span className="font-editorial-mono tabular-nums text-[#5A6774] dark:text-[#93A1B0]">
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Vocabulary Diversity & Readability */}
          <div className="flex flex-col rounded-xl border border-[#DDE3EA] bg-[#FBFCFD] p-5 dark:border-[#2C3642] dark:bg-[#1C232B]">
            <div className="flex items-center gap-1.5 border-b border-[#DDE3EA] pb-3 dark:border-[#2C3642]">
              <h3 className="text-sm font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                Vocabulary &amp; Readability
              </h3>
              <InfoTip
                label="Vocabulary & Readability info"
                text="Measures lexical variety (unique word ratio) alongside Flesch-Kincaid Grade Level and Reading Ease."
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              <div>
                <div className="text-xs text-[#5A6774] dark:text-[#93A1B0]">Unique Words</div>
                <div className="mt-1 text-xl font-semibold tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
                  {deep.uniqueWords.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#5A6774] dark:text-[#93A1B0]">Lexical Diversity</div>
                <div className="mt-1 text-xl font-semibold tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
                  {deep.lexicalDiversity}%
                </div>
              </div>
              <div>
                <div className="text-xs text-[#5A6774] dark:text-[#93A1B0]">Avg Word Length</div>
                <div className="mt-1 text-xl font-semibold tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
                  {deep.avgWordLength}{' '}
                  <span className="text-xs font-normal text-[#5A6774] dark:text-[#93A1B0]">
                    chars
                  </span>
                </div>
              </div>
              <div>
                <div className="text-xs text-[#5A6774] dark:text-[#93A1B0]">Grade Level</div>
                <div className="mt-1 text-xl font-semibold tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
                  {deep.fleschKincaidGrade !== null ? `Grade ${deep.fleschKincaidGrade}` : '—'}
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-[#5A6774] dark:text-[#93A1B0]">Reading Ease</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-xl font-semibold tabular-nums text-[#3B6B8C] dark:text-[#6DA3C7]">
                    {deep.fleschReadingEase !== null ? `${deep.fleschReadingEase}/100` : '—'}
                  </span>
                  <span className="text-xs text-[#5A6774] dark:text-[#93A1B0]">
                    {getReadabilityLabel(deep.fleschReadingEase)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Sentence Rhythm Breakdown */}
          <div className="flex flex-col rounded-xl border border-[#DDE3EA] bg-[#FBFCFD] p-5 dark:border-[#2C3642] dark:bg-[#1C232B]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE3EA] pb-3 dark:border-[#2C3642]">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                  Sentence Breakdown
                </h3>
                <InfoTip
                  label="Sentence Breakdown info"
                  text="Distribution of sentence lengths to spot monotonous rhythm or overly dense 36+ word clauses."
                />
              </div>
              <div className="flex items-center gap-2.5 text-xs tabular-nums text-[#5A6774] dark:text-[#93A1B0]">
                <span>Avg {deep.sentenceBreakdown.averageLength}w</span>
                <span aria-hidden="true">·</span>
                <span>Min {deep.sentenceBreakdown.shortestLength}w</span>
                <span aria-hidden="true">·</span>
                <span>Max {deep.sentenceBreakdown.longestLength}w</span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3.5">
              {sentenceBuckets.map((bucket) => {
                const pct =
                  totalSentences > 0 ? Math.round((bucket.count / totalSentences) * 100) : 0;
                return (
                  <div key={bucket.label}>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-[#1F2933] dark:text-[#E6ECF2]">
                        {bucket.label}
                      </span>
                      <span className="tabular-nums text-[#5A6774] dark:text-[#93A1B0]">
                        {bucket.count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#DDE3EA] dark:bg-[#2C3642]">
                      <div
                        className="h-full rounded-full bg-[#3B6B8C] transition-[width] duration-200 dark:bg-[#6DA3C7]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Top Keywords & Two-Word Phrases */}
          <div className="flex flex-col rounded-xl border border-[#DDE3EA] bg-[#FBFCFD] p-5 dark:border-[#2C3642] dark:bg-[#1C232B]">
            <div className="flex items-center gap-1.5 border-b border-[#DDE3EA] pb-3 dark:border-[#2C3642]">
              <h3 className="text-sm font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                Top Keywords
              </h3>
              <InfoTip
                label="Top Keywords info"
                text="Highest-frequency content words and recurring 2-word phrases with stop words removed. Click any term to locate it."
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
              <div>
                <div className="mb-2 text-xs font-medium text-[#5A6774] dark:text-[#93A1B0]">
                  Single Words
                </div>
                {deep.topKeywords.length === 0 ? (
                  <p className="text-xs text-[#5A6774] dark:text-[#93A1B0]">—</p>
                ) : (
                  <ul className="divide-y divide-[#DDE3EA] dark:divide-[#2C3642]">
                    {deep.topKeywords.slice(0, 6).map((kw) => (
                      <li key={kw.term}>
                        <button
                          type="button"
                          onClick={() => onLocateTerm(kw.term)}
                          className="flex w-full items-center justify-between py-1.5 text-left text-xs transition-colors hover:text-[#3B6B8C] dark:hover:text-[#6DA3C7]"
                        >
                          <span className="truncate pr-2 font-medium text-[#1F2933] dark:text-[#E6ECF2]">
                            {kw.term}
                          </span>
                          <span className="shrink-0 font-editorial-mono tabular-nums text-[#5A6774] dark:text-[#93A1B0]">
                            {kw.count} · {kw.percentage}%
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-[#5A6774] dark:text-[#93A1B0]">
                  2-Word Phrases
                </div>
                {deep.topBigrams.length === 0 ? (
                  <p className="text-xs text-[#5A6774] dark:text-[#93A1B0]">—</p>
                ) : (
                  <ul className="divide-y divide-[#DDE3EA] dark:divide-[#2C3642]">
                    {deep.topBigrams.map((bg) => (
                      <li key={bg.term}>
                        <button
                          type="button"
                          onClick={() => onLocateTerm(bg.term)}
                          className="flex w-full items-center justify-between py-1.5 text-left text-xs transition-colors hover:text-[#3B6B8C] dark:hover:text-[#6DA3C7]"
                        >
                          <span className="truncate pr-2 font-medium text-[#1F2933] dark:text-[#E6ECF2]">
                            {bg.term}
                          </span>
                          <span className="shrink-0 font-editorial-mono tabular-nums text-[#5A6774] dark:text-[#93A1B0]">
                            {bg.count}x
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
