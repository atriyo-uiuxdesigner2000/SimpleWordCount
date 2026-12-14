import { Clock, DollarSign, Mic } from 'lucide-react';
import { BillingMode } from '../utils/storage';
import { CoreMetrics, formatDuration } from '../utils/textMetrics';

interface MetricsSidebarProps {
  core: CoreMetrics;
  wordsPerPage: number;
  onChangeWordsPerPage: (wpp: number) => void;
  speakingWpm: number;
  onChangeSpeakingWpm: (wpm: number) => void;
  rate: number;
  onChangeRate: (rate: number) => void;
  billingMode: BillingMode;
  onChangeBillingMode: (mode: BillingMode) => void;
  currency: string;
  onChangeCurrency: (currency: string) => void;
  estimatedEarnings: number;
}

const SPEAKING_PRESETS = [
  { label: 'Slow', wpm: 115 },
  { label: 'Natural', wpm: 145 },
  { label: 'YouTube', wpm: 165 },
];

const PAGE_PRESETS = [
  { label: '250w · Novel', value: 250 },
  { label: '300w · Academic', value: 300 },
  { label: '500w · Single', value: 500 },
];

export function MetricsSidebar({
  core,
  wordsPerPage,
  onChangeWordsPerPage,
  speakingWpm,
  onChangeSpeakingWpm,
  rate,
  onChangeRate,
  billingMode,
  onChangeBillingMode,
  currency,
  onChangeCurrency,
  estimatedEarnings,
}: MetricsSidebarProps) {
  return (
    <aside className="flex h-full flex-col rounded-xl border border-[#DDE3EA] bg-[#FBFCFD] transition-colors duration-200 dark:border-[#2C3642] dark:bg-[#1C232B]">
      {/* Hero Metric: Word Count */}
      <div className="border-b border-[#DDE3EA] p-5 dark:border-[#2C3642]">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-medium text-[#5A6774] dark:text-[#93A1B0]">
            Total Words
          </span>
          <span className="text-xs tabular-nums text-[#5A6774] dark:text-[#93A1B0]">
            {core.pages} {core.pages === 1 ? 'page' : 'pages'}
          </span>
        </div>
        <div className="mt-1.5 text-4xl font-bold tracking-tight tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
          {core.words.toLocaleString()}
        </div>
      </div>

      {/* Core Counts Grid */}
      <div className="grid grid-cols-2 divide-x divide-y divide-[#DDE3EA] border-b border-[#DDE3EA] dark:divide-[#2C3642] dark:border-[#2C3642]">
        <div className="p-4">
          <div className="text-xs text-[#5A6774] dark:text-[#93A1B0]">Characters</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
            {core.charactersWithSpaces.toLocaleString()}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#5A6774] dark:text-[#93A1B0]">No Spaces</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
            {core.charactersWithoutSpaces.toLocaleString()}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#5A6774] dark:text-[#93A1B0]">Sentences</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
            {core.sentences.toLocaleString()}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#5A6774] dark:text-[#93A1B0]">Paragraphs</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
            {core.paragraphs.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Page Standard Selector */}
      <div className="border-b border-[#DDE3EA] px-5 py-3.5 dark:border-[#2C3642]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#5A6774] dark:text-[#93A1B0]">
            Page Standard
          </span>
          <select
            aria-label="Words per page standard"
            value={wordsPerPage}
            onChange={(e) => onChangeWordsPerPage(Number(e.target.value))}
            className="min-h-[40px] sm:min-h-0 rounded-md border border-[#DDE3EA] bg-[#F3F5F7] px-2.5 py-1.5 sm:px-2 sm:py-1 text-base sm:text-xs font-medium text-[#1F2933] focus:border-[#3B6B8C] focus:outline-none dark:border-[#2C3642] dark:bg-[#14191F] dark:text-[#E6ECF2] dark:focus:border-[#6DA3C7]"
          >
            {PAGE_PRESETS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Script & Reading Pacing */}
      <div className="border-b border-[#DDE3EA] p-5 dark:border-[#2C3642]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5A6774] dark:text-[#93A1B0]">
            <Clock className="h-3.5 w-3.5 text-[#3B6B8C] dark:text-[#6DA3C7]" aria-hidden="true" />
            <span>Reading Time (238 WPM)</span>
          </div>
          <span className="font-editorial-mono text-sm font-semibold tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
            {formatDuration(core.readingSeconds)}
          </span>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5A6774] dark:text-[#93A1B0]">
              <Mic className="h-3.5 w-3.5 text-[#3B6B8C] dark:text-[#6DA3C7]" aria-hidden="true" />
              <span>Speaking / Script Time</span>
            </div>
            <span className="font-editorial-mono text-base font-semibold tabular-nums text-[#3B6B8C] dark:text-[#6DA3C7]">
              {formatDuration(core.speakingSeconds)}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-[#DDE3EA] bg-[#F3F5F7] p-0.5 dark:border-[#2C3642] dark:bg-[#14191F]">
              {SPEAKING_PRESETS.map((preset) => (
                <button
                  key={preset.wpm}
                  type="button"
                  onClick={() => onChangeSpeakingWpm(preset.wpm)}
                  className={`min-h-[36px] sm:min-h-0 rounded-md px-2.5 py-1.5 sm:px-2 sm:py-1 text-xs sm:text-[11px] font-medium transition-colors ${
                    speakingWpm === preset.wpm
                      ? 'bg-[#FBFCFD] text-[#1F2933] shadow-xs dark:bg-[#1C232B] dark:text-[#E6ECF2]'
                      : 'text-[#5A6774] hover:text-[#1F2933] dark:text-[#93A1B0] dark:hover:text-[#E6ECF2]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <input
                aria-label="Custom speaking words per minute"
                type="number"
                min={60}
                max={300}
                value={speakingWpm}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!isNaN(val)) {
                    onChangeSpeakingWpm(Math.max(60, Math.min(300, val)));
                  }
                }}
                className="min-h-[40px] sm:min-h-0 w-16 sm:w-14 rounded-md border border-[#DDE3EA] bg-[#F3F5F7] px-2 py-1.5 sm:py-1 text-right text-base sm:text-xs font-medium tabular-nums text-[#1F2933] focus:border-[#3B6B8C] focus:outline-none dark:border-[#2C3642] dark:bg-[#14191F] dark:text-[#E6ECF2] dark:focus:border-[#6DA3C7]"
              />
              <span className="text-xs sm:text-[11px] text-[#5A6774] dark:text-[#93A1B0]">WPM</span>
            </div>
          </div>
        </div>
      </div>

      {/* Freelance Billing Calculator */}
      <div className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5A6774] dark:text-[#93A1B0]">
            <DollarSign className="h-3.5 w-3.5 text-[#3B6B8C] dark:text-[#6DA3C7]" aria-hidden="true" />
            <span>Freelance Billing</span>
          </div>
          <span className="font-editorial-mono text-lg font-bold tabular-nums text-[#1F2933] dark:text-[#E6ECF2]">
            {currency}
            {estimatedEarnings.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value)}
            className="min-h-[40px] sm:min-h-0 rounded-md border border-[#DDE3EA] bg-[#F3F5F7] px-2.5 py-2 sm:px-2 sm:py-1.5 text-base sm:text-xs font-medium text-[#1F2933] focus:border-[#3B6B8C] focus:outline-none dark:border-[#2C3642] dark:bg-[#14191F] dark:text-[#E6ECF2] dark:focus:border-[#6DA3C7]"
          >
            <option value="$">$ USD</option>
            <option value="€">€ EUR</option>
            <option value="£">£ GBP</option>
            <option value="₹">₹ INR</option>
          </select>

          <input
            aria-label="Billing rate"
            type="number"
            min={0}
            step={0.01}
            value={rate}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              onChangeRate(isNaN(val) || val < 0 ? 0 : val);
            }}
            className="min-h-[40px] sm:min-h-0 rounded-md border border-[#DDE3EA] bg-[#F3F5F7] px-2.5 py-2 sm:py-1.5 text-base sm:text-xs font-medium tabular-nums text-[#1F2933] focus:border-[#3B6B8C] focus:outline-none dark:border-[#2C3642] dark:bg-[#14191F] dark:text-[#E6ECF2] dark:focus:border-[#6DA3C7]"
          />

          <select
            aria-label="Billing unit"
            value={billingMode}
            onChange={(e) => onChangeBillingMode(e.target.value as BillingMode)}
            className="col-span-2 sm:col-span-1 min-h-[40px] sm:min-h-0 rounded-md border border-[#DDE3EA] bg-[#F3F5F7] px-2.5 py-2 sm:px-2 sm:py-1.5 text-base sm:text-xs font-medium text-[#1F2933] focus:border-[#3B6B8C] focus:outline-none dark:border-[#2C3642] dark:bg-[#14191F] dark:text-[#E6ECF2] dark:focus:border-[#6DA3C7]"
          >
            <option value="per_word">/ word</option>
            <option value="per_100">/ 100w</option>
            <option value="per_hour">/ hr (500w)</option>
          </select>
        </div>
      </div>
    </aside>
  );
}
