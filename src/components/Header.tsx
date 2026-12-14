import { Maximize2, Minimize2, Moon, Sun } from 'lucide-react';
import { ThemeMode } from '../utils/storage';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  focusMode,
  onToggleFocusMode,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DDE3EA] bg-[#FBFCFD]/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm transition-colors duration-200 dark:border-[#2C3642] dark:bg-[#1C232B]/95">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#workspace"
          className="whitespace-nowrap shrink-0 text-lg font-semibold tracking-tight text-[#1F2933] dark:text-[#E6ECF2]"
        >
          FolioCount
        </a>

        {/* Zone 2: Concise Navigation Links */}
        {!focusMode && (
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A6774] dark:text-[#93A1B0]"
          >
            <a
              href="#workspace"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1F2933] hover:underline hover:underline-offset-4 dark:hover:text-[#E6ECF2]"
            >
              Workspace
            </a>
            <a
              href="#analysis"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1F2933] hover:underline hover:underline-offset-4 dark:hover:text-[#E6ECF2]"
            >
              Deep Analysis
            </a>
            <a
              href="#methodology"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1F2933] hover:underline hover:underline-offset-4 dark:hover:text-[#E6ECF2]"
            >
              Standards & Privacy
            </a>
          </nav>
        )}

        {/* Zone 3: Theme Switch & Focus Mode Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDE3EA] bg-[#FBFCFD] text-[#5A6774] transition-colors duration-150 hover:border-[#3B6B8C]/40 hover:text-[#1F2933] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6B8C] dark:border-[#2C3642] dark:bg-[#1C232B] dark:text-[#93A1B0] dark:hover:border-[#6DA3C7]/40 dark:hover:text-[#E6ECF2]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleFocusMode}
            className={`inline-flex h-10 items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6B8C] ${
              focusMode
                ? 'bg-[#3B6B8C] text-white hover:bg-[#325B78] dark:bg-[#6DA3C7] dark:text-[#14191F] dark:hover:bg-[#5E95BA]'
                : 'border border-[#DDE3EA] bg-[#FBFCFD] text-[#1F2933] hover:bg-[#E7F0F6]/60 dark:border-[#2C3642] dark:bg-[#1C232B] dark:text-[#E6ECF2] dark:hover:bg-[#22303D]'
            }`}
          >
            {focusMode ? (
              <>
                <Minimize2 className="h-4 w-4" />
                <span>Exit Focus</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-4 w-4" />
                <span>Focus Mode</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
