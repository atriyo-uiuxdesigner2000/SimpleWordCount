import { RefObject, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  Eraser,
  FileText,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SAMPLE_TEMPLATES } from '../data/sampleTexts';
import { BaselineSnapshot, EditorFont } from '../utils/storage';
import { ExcludeOptions } from '../utils/textMetrics';

interface EditorPaneProps {
  text: string;
  onTextChange: (next: string) => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  excludeOptions: ExcludeOptions;
  onToggleExclude: (key: keyof ExcludeOptions) => void;
  editorFont: EditorFont;
  onChangeEditorFont: (font: EditorFont) => void;
  wordCount: number;
  estimatedEarnings: number;
  currency: string;
  wordGoal: number;
  onChangeWordGoal: (goal: number) => void;
  baseline: BaselineSnapshot | null;
  onSetBaseline: () => void;
  onClearBaseline: () => void;
  onCleanWhitespace: () => void;
  onExportText: () => void;
  focusMode: boolean;
}

export function EditorPane({
  text,
  onTextChange,
  textareaRef,
  excludeOptions,
  onToggleExclude,
  editorFont,
  onChangeEditorFont,
  wordCount,
  estimatedEarnings,
  currency,
  wordGoal,
  onChangeWordGoal,
  baseline,
  onSetBaseline,
  onClearBaseline,
  onCleanWhitespace,
  onExportText,
  focusMode,
}: EditorPaneProps) {
  const [copied, setCopied] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [undoBackup, setUndoBackup] = useState<string | null>(null);
  const [showSamples, setShowSamples] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback selection copy
      if (textareaRef.current) {
        textareaRef.current.select();
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }
    }
  };

  const handleClear = () => {
    if (!text) return;
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    setUndoBackup(text);
    onTextChange('');
    setConfirmClear(false);
  };

  const handleUndoClear = () => {
    if (undoBackup !== null) {
      onTextChange(undoBackup);
      setUndoBackup(null);
    }
  };

  const handleLoadSample = (content: string) => {
    if (text.trim()) {
      setUndoBackup(text);
    }
    onTextChange(content);
    setShowSamples(false);
  };

  const fontClass =
    editorFont === 'serif'
      ? 'font-editorial-serif text-base sm:text-[16.5px] leading-[1.78]'
      : editorFont === 'mono'
        ? 'font-editorial-mono text-base sm:text-[14.5px] leading-[1.7]'
        : 'font-editorial-sans text-base leading-[1.72]';

  const goalProgress =
    wordGoal > 0 ? Math.min(100, Math.round((wordCount / wordGoal) * 100)) : 0;

  const wordDelta = baseline ? wordCount - baseline.words : 0;
  const earningsDelta = baseline ? estimatedEarnings - baseline.earnings : 0;

  const excludeItems: { key: keyof ExcludeOptions; label: string }[] = [
    { key: 'excludeUrls', label: 'URLs' },
    { key: 'excludeNumbers', label: 'Numbers' },
    { key: 'excludeBrackets', label: '[Brackets]' },
    { key: 'excludeMarkdownCode', label: 'Markdown' },
  ];

  return (
    <div className="flex h-full flex-col min-w-0">
      {/* Main Editor Card */}
      <div className="flex flex-1 flex-col rounded-xl border border-[#DDE3EA] bg-[#FBFCFD] transition-colors duration-200 dark:border-[#2C3642] dark:bg-[#1C232B]">
        {/* Editor Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE3EA] px-3.5 py-2.5 sm:px-4 dark:border-[#2C3642]">
          {/* Left: Font & Sample Drafts */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Editor typeface"
              className="inline-flex items-center rounded-lg border border-[#DDE3EA] bg-[#F3F5F7] p-0.5 dark:border-[#2C3642] dark:bg-[#14191F]"
            >
              {(['sans', 'serif', 'mono'] as EditorFont[]).map((font) => (
                <button
                  key={font}
                  type="button"
                  onClick={() => onChangeEditorFont(font)}
                  className={`min-h-[36px] sm:min-h-0 rounded-md px-2.5 py-1.5 sm:py-1 text-xs font-medium capitalize transition-colors duration-150 ${
                    editorFont === font
                      ? 'bg-[#FBFCFD] text-[#1F2933] shadow-xs dark:bg-[#1C232B] dark:text-[#E6ECF2]'
                      : 'text-[#5A6774] hover:text-[#1F2933] dark:text-[#93A1B0] dark:hover:text-[#E6ECF2]'
                  }`}
                >
                  {font}
                </button>
              ))}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSamples((prev) => !prev)}
                className="inline-flex min-h-[40px] sm:min-h-0 h-10 sm:h-8 items-center gap-1.5 rounded-lg border border-[#DDE3EA] bg-[#FBFCFD] px-3 sm:px-2.5 text-xs font-medium text-[#5A6774] transition-colors hover:border-[#3B6B8C]/40 hover:text-[#1F2933] dark:border-[#2C3642] dark:bg-[#1C232B] dark:text-[#93A1B0] dark:hover:border-[#6DA3C7]/40 dark:hover:text-[#E6ECF2]"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Samples</span>
              </button>

              {showSamples && (
                <div className="absolute left-0 top-11 sm:top-10 z-20 w-64 max-w-[calc(100vw-3rem)] rounded-xl border border-[#DDE3EA] bg-[#FBFCFD] p-1.5 shadow-lg dark:border-[#2C3642] dark:bg-[#1C232B]">
                  <div className="px-2.5 py-1.5 text-xs font-medium text-[#5A6774] dark:text-[#93A1B0]">
                    Load a sample draft
                  </div>
                  {SAMPLE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleLoadSample(tpl.content)}
                      className="flex w-full flex-col items-start rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#E7F0F6]/70 dark:hover:bg-[#22303D]"
                    >
                      <span className="text-xs font-semibold text-[#1F2933] dark:text-[#E6ECF2]">
                        {tpl.label}
                      </span>
                      <span className="text-[11px] text-[#5A6774] dark:text-[#93A1B0]">
                        {tpl.description}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Clean, Copy, Export, Clear */}
          <div className="flex flex-wrap items-center gap-2">
            {undoBackup !== null && text === '' && (
              <button
                type="button"
                onClick={handleUndoClear}
                className="inline-flex min-h-[40px] sm:min-h-0 h-10 sm:h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#3B6B8C] hover:underline dark:text-[#6DA3C7]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore</span>
              </button>
            )}

            <button
              type="button"
              onClick={onCleanWhitespace}
              disabled={!text}
              title="Trim extra spaces and blank lines"
              className="inline-flex min-h-[40px] sm:min-h-0 h-10 sm:h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#5A6774] transition-colors hover:bg-[#E7F0F6]/60 hover:text-[#1F2933] disabled:opacity-40 disabled:pointer-events-none dark:text-[#93A1B0] dark:hover:bg-[#22303D] dark:hover:text-[#E6ECF2]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clean Spaces</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              disabled={!text}
              className="inline-flex min-h-[40px] sm:min-h-0 h-10 sm:h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#5A6774] transition-colors hover:bg-[#E7F0F6]/60 hover:text-[#1F2933] disabled:opacity-40 disabled:pointer-events-none dark:text-[#93A1B0] dark:hover:bg-[#22303D] dark:hover:text-[#E6ECF2]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#3B6B8C] dark:text-[#6DA3C7]" />
                  <span className="text-[#3B6B8C] dark:text-[#6DA3C7]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onExportText}
              disabled={!text}
              title="Download draft as .txt"
              className="inline-flex min-h-[40px] sm:min-h-0 h-10 sm:h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#5A6774] transition-colors hover:bg-[#E7F0F6]/60 hover:text-[#1F2933] disabled:opacity-40 disabled:pointer-events-none dark:text-[#93A1B0] dark:hover:bg-[#22303D] dark:hover:text-[#E6ECF2]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={!text}
              className={`inline-flex min-h-[40px] sm:min-h-0 h-10 sm:h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors disabled:opacity-40 disabled:pointer-events-none ${
                confirmClear
                  ? 'bg-[#DC2626]/10 text-[#B91C1C] dark:bg-[#DC2626]/20 dark:text-[#FCA5A5]'
                  : 'text-[#5A6774] hover:bg-[#E7F0F6]/60 hover:text-[#1F2933] dark:text-[#93A1B0] dark:hover:bg-[#22303D] dark:hover:text-[#E6ECF2]'
              }`}
            >
              {confirmClear ? <Eraser className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
              <span>{confirmClear ? 'Confirm Clear' : 'Clear'}</span>
            </button>
          </div>
        </div>

        {/* Exclude Filters Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#DDE3EA] bg-[#F3F5F7]/50 px-3.5 py-2.5 sm:px-4 sm:py-2 dark:border-[#2C3642] dark:bg-[#14191F]/40">
          <span className="mr-0.5 text-xs font-medium text-[#5A6774] dark:text-[#93A1B0]">
            Skip:
          </span>
          {excludeItems.map((item) => {
            const active = excludeOptions[item.key];
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleExclude(item.key)}
                className={`min-h-[40px] sm:min-h-0 whitespace-nowrap rounded-md border px-2.5 py-2 sm:py-1 text-xs font-medium transition-colors duration-150 ${
                  active
                    ? 'border-[#3B6B8C] bg-[#3B6B8C] text-white dark:border-[#6DA3C7] dark:bg-[#6DA3C7] dark:text-[#14191F]'
                    : 'border-[#DDE3EA] bg-[#F3F5F7]/80 text-[#5A6774] hover:border-[#3B6B8C]/40 hover:text-[#1F2933] dark:border-[#2C3642] dark:bg-[#14191F]/70 dark:text-[#93A1B0] dark:hover:border-[#6DA3C7]/40 dark:hover:text-[#E6ECF2]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Distraction-Free Writing Textarea */}
        <div className="relative flex flex-1 flex-col">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => {
              onTextChange(e.target.value);
              if (confirmClear) setConfirmClear(false);
            }}
            placeholder="Start typing or paste your manuscript, essay, article, or video script here..."
            aria-label="Manuscript and script editor"
            spellCheck={true}
            className={`w-full flex-1 resize-none border-0 bg-transparent px-4 py-5 text-[#1F2933] placeholder-[#5A6774]/60 focus:outline-none sm:px-7 sm:py-6 dark:text-[#E6ECF2] dark:placeholder-[#93A1B0]/55 ${fontClass} ${
              focusMode ? 'min-h-[55dvh] sm:min-h-[60dvh]' : 'min-h-[320px] sm:min-h-[420px] lg:min-h-[400px]'
            }`}
          />
        </div>

        {/* Bottom Goal & Baseline Snapshot Bar */}
        <div className="flex flex-col gap-3 border-t border-[#DDE3EA] px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-[#2C3642]">
          {/* Word Goal Progress */}
          <div className="flex flex-1 items-center gap-3 min-w-0">
            <label
              htmlFor="word-goal-input"
              className="whitespace-nowrap text-xs font-medium text-[#5A6774] dark:text-[#93A1B0]"
            >
              Target:
            </label>
            <input
              id="word-goal-input"
              type="number"
              min={0}
              step={100}
              value={wordGoal}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                onChangeWordGoal(isNaN(parsed) || parsed < 0 ? 0 : parsed);
              }}
              className="min-h-[40px] sm:min-h-0 w-24 sm:w-20 rounded-md border border-[#DDE3EA] bg-[#F3F5F7] px-2.5 py-1.5 sm:px-2 sm:py-1 text-base sm:text-xs font-medium tabular-nums text-[#1F2933] focus:border-[#3B6B8C] focus:outline-none dark:border-[#2C3642] dark:bg-[#14191F] dark:text-[#E6ECF2] dark:focus:border-[#6DA3C7]"
            />
            <div className="flex flex-1 items-center gap-2.5 min-w-[80px]">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#DDE3EA] dark:bg-[#2C3642]">
                <div
                  className="h-full rounded-full bg-[#3B6B8C] transition-[width] duration-200 dark:bg-[#6DA3C7]"
                  style={{ width: `${goalProgress}%` }}
                />
              </div>
              <span className="whitespace-nowrap text-xs font-medium tabular-nums text-[#5A6774] dark:text-[#93A1B0]">
                {goalProgress}%
              </span>
            </div>
          </div>

          {/* Baseline Snapshot Control */}
          <div className="flex flex-wrap items-center gap-2.5">
            {baseline ? (
              <>
                <div className="flex items-center gap-2 text-xs tabular-nums">
                  <span className="text-[#5A6774] dark:text-[#93A1B0]">
                    Baseline ({baseline.words.toLocaleString()}w):
                  </span>
                  <span
                    className={`font-semibold ${
                      wordDelta > 0
                        ? 'text-[#3B6B8C] dark:text-[#6DA3C7]'
                        : wordDelta < 0
                          ? 'text-[#B45309] dark:text-[#FBBF24]'
                          : 'text-[#5A6774] dark:text-[#93A1B0]'
                    }`}
                  >
                    {wordDelta >= 0 ? `+${wordDelta.toLocaleString()}` : wordDelta.toLocaleString()}w
                  </span>
                  <span className="text-[#5A6774] dark:text-[#93A1B0]">·</span>
                  <span className="font-medium text-[#1F2933] dark:text-[#E6ECF2]">
                    {earningsDelta >= 0 ? '+' : '-'}
                    {currency}
                    {Math.abs(earningsDelta).toFixed(2)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onSetBaseline}
                  className="min-h-[40px] sm:min-h-0 whitespace-nowrap rounded-md border border-[#DDE3EA] px-3 py-2 sm:px-2.5 sm:py-1 text-xs font-medium text-[#5A6774] transition-colors hover:text-[#1F2933] dark:border-[#2C3642] dark:text-[#93A1B0] dark:hover:text-[#E6ECF2]"
                >
                  Update
                </button>
                <button
                  type="button"
                  onClick={onClearBaseline}
                  className="min-h-[40px] sm:min-h-0 whitespace-nowrap rounded-md px-2.5 py-2 sm:px-2 sm:py-1 text-xs font-medium text-[#5A6774] transition-colors hover:text-[#1F2933] dark:text-[#93A1B0] dark:hover:text-[#E6ECF2]"
                >
                  Reset
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onSetBaseline}
                className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#DDE3EA] bg-[#F3F5F7]/70 px-3 py-2 sm:py-1 text-xs font-medium text-[#1F2933] transition-colors hover:border-[#3B6B8C]/50 hover:bg-[#E7F0F6] dark:border-[#2C3642] dark:bg-[#14191F]/70 dark:text-[#E6ECF2] dark:hover:border-[#6DA3C7]/50 dark:hover:bg-[#22303D]"
              >
                <Bookmark className="h-3.5 w-3.5 text-[#3B6B8C] dark:text-[#6DA3C7]" />
                <span>Lock Baseline</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
