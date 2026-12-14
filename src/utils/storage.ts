import { ExcludeOptions } from './textMetrics';

export type ThemeMode = 'light' | 'dark';
export type EditorFont = 'sans' | 'serif' | 'mono';
export type BillingMode = 'per_word' | 'per_100' | 'per_hour';

export interface BaselineSnapshot {
  words: number;
  earnings: number;
  timestamp: number;
}

export interface PersistedWorkspace {
  text: string;
  baseline: BaselineSnapshot | null;
  excludeOptions: ExcludeOptions;
  rate: number;
  billingMode: BillingMode;
  currency: string;
  wordGoal: number;
  speakingWpm: number;
  wordsPerPage: number;
  editorFont: EditorFont;
}

const STORAGE_KEY = 'foliocount_workspace_v1';
const THEME_KEY = 'foliocount_theme';

export const DEFAULT_WORKSPACE: PersistedWorkspace = {
  text: '',
  baseline: null,
  excludeOptions: {
    excludeUrls: false,
    excludeNumbers: false,
    excludeBrackets: false,
    excludeMarkdownCode: false,
  },
  rate: 0.15,
  billingMode: 'per_word',
  currency: '$',
  wordGoal: 1000,
  speakingWpm: 145,
  wordsPerPage: 250,
  editorFont: 'sans',
};

export function loadWorkspace(): PersistedWorkspace {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WORKSPACE;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;

    return {
      text: typeof parsed.text === 'string' ? parsed.text : DEFAULT_WORKSPACE.text,
      baseline:
        parsed.baseline &&
        typeof parsed.baseline.words === 'number' &&
        typeof parsed.baseline.earnings === 'number'
          ? parsed.baseline
          : null,
      excludeOptions: {
        excludeUrls: Boolean(parsed.excludeOptions?.excludeUrls),
        excludeNumbers: Boolean(parsed.excludeOptions?.excludeNumbers),
        excludeBrackets: Boolean(parsed.excludeOptions?.excludeBrackets),
        excludeMarkdownCode: Boolean(parsed.excludeOptions?.excludeMarkdownCode),
      },
      rate: typeof parsed.rate === 'number' && !isNaN(parsed.rate) && parsed.rate >= 0 ? parsed.rate : DEFAULT_WORKSPACE.rate,
      billingMode:
        parsed.billingMode === 'per_word' ||
        parsed.billingMode === 'per_100' ||
        parsed.billingMode === 'per_hour'
          ? parsed.billingMode
          : DEFAULT_WORKSPACE.billingMode,
      currency: typeof parsed.currency === 'string' && parsed.currency.length > 0 ? parsed.currency : DEFAULT_WORKSPACE.currency,
      wordGoal:
        typeof parsed.wordGoal === 'number' && !isNaN(parsed.wordGoal) && parsed.wordGoal >= 0
          ? parsed.wordGoal
          : DEFAULT_WORKSPACE.wordGoal,
      speakingWpm:
        typeof parsed.speakingWpm === 'number' && parsed.speakingWpm >= 60 && parsed.speakingWpm <= 300
          ? parsed.speakingWpm
          : DEFAULT_WORKSPACE.speakingWpm,
      wordsPerPage:
        typeof parsed.wordsPerPage === 'number' && parsed.wordsPerPage > 0
          ? parsed.wordsPerPage
          : DEFAULT_WORKSPACE.wordsPerPage,
      editorFont:
        parsed.editorFont === 'sans' || parsed.editorFont === 'serif' || parsed.editorFont === 'mono'
          ? parsed.editorFont
          : DEFAULT_WORKSPACE.editorFont,
    };
  } catch {
    return DEFAULT_WORKSPACE;
  }
}

export function saveWorkspace(data: PersistedWorkspace): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage restriction errors in private browsing
  }
}
