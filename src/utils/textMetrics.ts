export interface ExcludeOptions {
  excludeUrls: boolean;
  excludeNumbers: boolean;
  excludeBrackets: boolean;
  excludeMarkdownCode: boolean;
}

export interface CoreMetrics {
  words: number;
  charactersWithSpaces: number;
  charactersWithoutSpaces: number;
  sentences: number;
  paragraphs: number;
  pages: number;
  readingSeconds: number;
  speakingSeconds: number;
}

export interface FillerMatch {
  term: string;
  count: number;
  percentage: number;
}

export interface SentenceBreakdown {
  averageLength: number;
  shortestLength: number;
  longestLength: number;
  shortCount: number; // 1–10 words
  mediumCount: number; // 11–20 words
  longCount: number; // 21–35 words
  veryLongCount: number; // 36+ words
}

export interface KeywordFrequency {
  term: string;
  count: number;
  percentage: number;
}

export interface DeepMetrics {
  uniqueWords: number;
  lexicalDiversity: number; // Type-Token Ratio %
  avgWordLength: number;
  fleschKincaidGrade: number | null;
  fleschReadingEase: number | null;
  totalFillers: number;
  fillerDensity: number;
  fillers: FillerMatch[];
  sentenceBreakdown: SentenceBreakdown;
  topKeywords: KeywordFrequency[];
  topBigrams: KeywordFrequency[];
}

const WORD_REGEX = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;
const URL_REGEX = /https?:\/\/[^\s]+|www\.[^\s]+/gi;
const FENCED_CODE_REGEX = /```[\s\S]*?```/g;
const INLINE_CODE_REGEX = /`[^`]*`/g;
const MD_LINK_REGEX = /\[([^\]]+)\]\((?:[^)]+)\)/g;
const MD_SYNTAX_REGEX = /^#{1,6}\s+|^>\s+|[*_~]{1,3}|^[-*+]\s+|^\d+\.\s+/gm;
const BRACKETS_REGEX = /\[[^\[\]]*\]|\([^()]*\)/g;
const NUMBER_TOKEN_REGEX = /(?:^|\s)[$€£₹¥+-]?\d+(?:[.,]\d+)*%?(?=\s|$|[.,!?;:])/g;

const ABBREVIATIONS = new Set([
  'mr',
  'mrs',
  'ms',
  'dr',
  'prof',
  'sr',
  'jr',
  'st',
  'vs',
  'etc',
  'e.g',
  'i.e',
  'fig',
  'no',
  'vol',
  'approx',
  'inc',
  'ltd',
  'co',
]);

const FILLER_TERMS = [
  'very',
  'really',
  'just',
  'actually',
  'basically',
  'literally',
  'quite',
  'somewhat',
  'maybe',
  'perhaps',
  'honestly',
  'totally',
  'definitely',
  'simply',
  'completely',
  'absolutely',
  'extremely',
  'rather',
  'virtually',
  'essentially',
  'clearly',
  'obviously',
  'apparently',
  'kind of',
  'sort of',
  'a lot',
  'in order to',
];

const STOP_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on',
  'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we',
  'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their',
  'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when',
  'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'into', 'your',
  'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only',
  'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how', 'our',
  'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give',
  'most', 'us', 'is', 'are', 'was', 'were', 'been', 'being', 'has', 'had', 'did', 'does',
  'am', "i'm", "it's", "you're", "we're", "they're", "don't", "doesn't", "didn't", "can't",
  "won't", "isn't", "aren't", "wasn't", "weren't", "hasn't", "haven't", "hadn't", "wouldn't",
  "couldn't", "shouldn't", 'more', 'much', 'very', 'really', 'still', 'here', 'where',
  'why', 'while', 'such', 'each', 'those', 'both', 'few', 'many', 'own', 'same', 'too',
  'through', 'before', 'between', 'under', 'again', 'off', 'always', 'never', 'often',
  'might', 'must', 'should', 'may', 'put', 'said', 'made', 'got', 'going', 'into', 'onto',
]);

/**
 * Applies user-selected exclusion filters cleanly before metric extraction.
 */
export function applyExcludeFilters(rawText: string, options: ExcludeOptions): string {
  if (!rawText) return '';
  let text = rawText;

  if (options.excludeMarkdownCode) {
    text = text
      .replace(FENCED_CODE_REGEX, ' ')
      .replace(INLINE_CODE_REGEX, ' ')
      .replace(MD_LINK_REGEX, '$1')
      .replace(MD_SYNTAX_REGEX, ' ');
  }

  if (options.excludeUrls) {
    text = text.replace(URL_REGEX, ' ');
  }

  if (options.excludeBrackets) {
    text = text.replace(BRACKETS_REGEX, ' ');
  }

  if (options.excludeNumbers) {
    text = text.replace(NUMBER_TOKEN_REGEX, ' ');
  }

  return text;
}

/**
 * Counts Unicode codepoints accurately (prevents emojis like 🚀 from counting as 2 characters)
 * in O(n) without allocating arrays.
 */
function countCharactersFast(text: string): { withSpaces: number; withoutSpaces: number } {
  let withSpaces = 0;
  let withoutSpaces = 0;

  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    // Skip UTF-16 low surrogates so astral emojis count as 1 unit
    if (code >= 0xdc00 && code <= 0xdfff) {
      continue;
    }
    // Skip variation selectors (FE0E, FE0F) and zero-width joiner (200D)
    if (code === 0xfe0e || code === 0xfe0f || code === 0x200d) {
      continue;
    }
    withSpaces++;
    // Fast ASCII & Unicode whitespace check
    if (
      code !== 32 &&
      code !== 10 &&
      code !== 13 &&
      code !== 9 &&
      code !== 0x00a0 &&
      code !== 0x200b
    ) {
      withoutSpaces++;
    }
  }

  return { withSpaces, withoutSpaces };
}

/**
 * Counts paragraphs cleanly by splitting on line breaks and ignoring blank/punctuation-only lines?
 * Wait: non-empty trimmed lines count as paragraphs, except empty strings return 0.
 */
function countParagraphsFast(text: string): number {
  if (!text) return 0;
  let count = 0;
  let hasNonWhitespaceInLine = false;

  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code === 10 || code === 13) {
      if (hasNonWhitespaceInLine) {
        count++;
        hasNonWhitespaceInLine = false;
      }
    } else if (code !== 32 && code !== 9 && code !== 0x00a0) {
      hasNonWhitespaceInLine = true;
    }
  }

  if (hasNonWhitespaceInLine) {
    count++;
  }

  return count;
}

/**
 * Splits filtered text into sentences and returns sentence word counts.
 */
function extractSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  // Split by newlines or sentence-ending punctuation followed by whitespace/end
  const rawSegments = trimmed.split(/(?<=[.!?]["'”’)\]]*)(?:\s+|$)|\n+/);
  const sentences: string[] = [];
  let buffer = '';

  for (let i = 0; i < rawSegments.length; i++) {
    const seg = rawSegments[i].trim();
    if (!seg) continue;

    buffer = buffer ? `${buffer} ${seg}` : seg;

    // Check if segment ends with a known abbreviation like "Dr." or "Mr."
    const lastTokenMatch = seg.match(/([A-Za-z.]+)\.?$/);
    const lastToken = lastTokenMatch ? lastTokenMatch[1].toLowerCase().replace(/\.$/, '') : '';
    const endsWithSentencePunctuation = /[.!?]["'”’)\]]*$/.test(seg);

    if (endsWithSentencePunctuation && ABBREVIATIONS.has(lastToken)) {
      continue;
    }

    // Only register as a sentence if it contains at least one word character
    if (/[\p{L}\p{N}]/u.test(buffer)) {
      sentences.push(buffer);
      buffer = '';
    } else {
      buffer = '';
    }
  }

  if (buffer && /[\p{L}\p{N}]/u.test(buffer)) {
    sentences.push(buffer);
  }

  return sentences;
}

/**
 * Fast O(n) sentence counter for core metrics without allocating sentence strings.
 */
function countSentencesFast(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  let count = 0;
  let hasWordInCurrent = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '\n') {
      if (hasWordInCurrent) {
        count++;
        hasWordInCurrent = false;
      }
      continue;
    }

    if (ch === '.' || ch === '!' || ch === '?') {
      // Check if followed by whitespace, closing quote/bracket, or end
      let j = i + 1;
      while (j < trimmed.length && (trimmed[j] === '.' || trimmed[j] === '!' || trimmed[j] === '?' || trimmed[j] === '"' || trimmed[j] === "'" || trimmed[j] === '”' || trimmed[j] === '’' || trimmed[j] === ')' || trimmed[j] === ']')) {
        j++;
      }
      const nextCh = j < trimmed.length ? trimmed[j] : ' ';
      if (nextCh === ' ' || nextCh === '\n' || nextCh === '\r' || nextCh === '\t') {
        if (hasWordInCurrent) {
          // Check common abbreviations ending in period
          if (ch === '.') {
            const sliceStart = Math.max(0, i - 6);
            const prefix = trimmed.slice(sliceStart, i).toLowerCase();
            const tokenMatch = prefix.match(/([a-z.]+)$/);
            if (tokenMatch && ABBREVIATIONS.has(tokenMatch[1])) {
              i = j - 1;
              continue;
            }
          }
          count++;
          hasWordInCurrent = false;
        }
        i = j - 1;
      }
      continue;
    }

    const code = ch.charCodeAt(0);
    if (
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122) ||
      (code >= 48 && code <= 57) ||
      code > 127
    ) {
      hasWordInCurrent = true;
    }
  }

  if (hasWordInCurrent) {
    count++;
  }

  return Math.max(1, count);
}

/**
 * Instant core metrics safe for 50,000+ words on every keystroke.
 */
export function computeCoreMetrics(
  rawText: string,
  excludeOptions: ExcludeOptions,
  wordsPerPage: number,
  speakingWpm: number
): CoreMetrics {
  const filtered = applyExcludeFilters(rawText, excludeOptions);
  if (!filtered.trim()) {
    return {
      words: 0,
      charactersWithSpaces: 0,
      charactersWithoutSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      pages: 0,
      readingSeconds: 0,
      speakingSeconds: 0,
    };
  }

  const { withSpaces, withoutSpaces } = countCharactersFast(filtered);
  const wordMatches = filtered.match(WORD_REGEX);
  const words = wordMatches ? wordMatches.length : 0;

  if (words === 0) {
    return {
      words: 0,
      charactersWithSpaces: withSpaces,
      charactersWithoutSpaces: withoutSpaces,
      sentences: 0,
      paragraphs: countParagraphsFast(filtered),
      pages: 0,
      readingSeconds: 0,
      speakingSeconds: 0,
    };
  }

  const sentences = countSentencesFast(filtered);
  const paragraphs = countParagraphsFast(filtered);

  const safeWpp = wordsPerPage > 0 ? wordsPerPage : 250;
  const safeSpeakWpm = speakingWpm >= 60 ? speakingWpm : 145;
  const pages = Number((words / safeWpp).toFixed(2));
  const readingSeconds = Math.max(1, Math.round((words / 238) * 60));
  const speakingSeconds = Math.max(1, Math.round((words / safeSpeakWpm) * 60));

  return {
    words,
    charactersWithSpaces: withSpaces,
    charactersWithoutSpaces: withoutSpaces,
    sentences,
    paragraphs,
    pages: isNaN(pages) ? 0 : pages,
    readingSeconds,
    speakingSeconds,
  };
}

/**
 * Fast heuristic syllable counter for Flesch-Kincaid metrics.
 */
function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;

  const stripped = clean
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const vowelGroups = stripped.match(/[aeiouy]{1,2}/g);
  return Math.max(1, vowelGroups ? vowelGroups.length : 1);
}

/**
 * Debounced deep analysis (Filler Words, Vocabulary Diversity, Sentence Breakdown, Keywords).
 */
export function computeDeepMetrics(
  rawText: string,
  excludeOptions: ExcludeOptions
): DeepMetrics {
  const emptyResult: DeepMetrics = {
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

  const filtered = applyExcludeFilters(rawText, excludeOptions);
  if (!filtered.trim()) return emptyResult;

  const wordMatches = filtered.match(WORD_REGEX);
  if (!wordMatches || wordMatches.length === 0) return emptyResult;

  const totalWords = wordMatches.length;
  const uniqueSet = new Set<string>();
  const wordFreq = new Map<string, number>();
  const bigramFreq = new Map<string, number>();

  let totalWordChars = 0;
  let totalSyllables = 0;
  let prevCleanWord: string | null = null;

  for (let i = 0; i < totalWords; i++) {
    const rawWord = wordMatches[i];
    totalWordChars += rawWord.length;
    totalSyllables += countSyllables(rawWord);

    const lower = rawWord.toLowerCase();
    uniqueSet.add(lower);

    // Strip pure numbers from keyword/bigram clouds
    const isPureNumber = /^\d+$/.test(lower);
    if (!isPureNumber && lower.length > 1 && !STOP_WORDS.has(lower)) {
      wordFreq.set(lower, (wordFreq.get(lower) || 0) + 1);
      if (prevCleanWord) {
        const bigram = `${prevCleanWord} ${lower}`;
        bigramFreq.set(bigram, (bigramFreq.get(bigram) || 0) + 1);
      }
      prevCleanWord = lower;
    } else {
      prevCleanWord = null;
    }
  }

  const uniqueWords = uniqueSet.size;
  const lexicalDiversity = Number(((uniqueWords / totalWords) * 100).toFixed(1));
  const avgWordLength = Number((totalWordChars / totalWords).toFixed(1));

  // Sentence Breakdown
  const sentencesList = extractSentences(filtered);
  let shortCount = 0;
  let mediumCount = 0;
  let longCount = 0;
  let veryLongCount = 0;
  let shortestLength = Infinity;
  let longestLength = 0;
  let sumSentenceWords = 0;

  for (let i = 0; i < sentencesList.length; i++) {
    const sWords = sentencesList[i].match(WORD_REGEX);
    const len = sWords ? sWords.length : 0;
    if (len === 0) continue;

    sumSentenceWords += len;
    if (len < shortestLength) shortestLength = len;
    if (len > longestLength) longestLength = len;

    if (len <= 10) shortCount++;
    else if (len <= 20) mediumCount++;
    else if (len <= 35) longCount++;
    else veryLongCount++;
  }

  const validSentenceCount = shortCount + mediumCount + longCount + veryLongCount;
  const averageLength =
    validSentenceCount > 0 ? Number((sumSentenceWords / validSentenceCount).toFixed(1)) : 0;

  // Flesch-Kincaid Grade Level & Reading Ease (only reliable with >= 15 words)
  let fleschKincaidGrade: number | null = null;
  let fleschReadingEase: number | null = null;

  if (totalWords >= 15 && validSentenceCount > 0) {
    const wordsPerSent = totalWords / validSentenceCount;
    const syllablesPerWord = totalSyllables / totalWords;
    const rawGrade = 0.39 * wordsPerSent + 11.8 * syllablesPerWord - 15.59;
    const rawEase = 206.835 - 1.015 * wordsPerSent - 84.6 * syllablesPerWord;

    fleschKincaidGrade = Number(Math.max(1, Math.min(20, rawGrade)).toFixed(1));
    fleschReadingEase = Number(Math.max(0, Math.min(100, rawEase)).toFixed(0));
  }

  // Filler Word Detector (case-insensitive boundary scan)
  const lowerFiltered = filtered.toLowerCase();
  const fillers: FillerMatch[] = [];
  let totalFillers = 0;

  for (let i = 0; i < FILLER_TERMS.length; i++) {
    const term = FILLER_TERMS[i];
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'g');
    const matches = lowerFiltered.match(regex);
    if (matches && matches.length > 0) {
      const count = matches.length;
      totalFillers += count;
      fillers.push({
        term,
        count,
        percentage: Number(((count / totalWords) * 100).toFixed(2)),
      });
    }
  }
  fillers.sort((a, b) => b.count - a.count);

  const fillerDensity = Number(((totalFillers / totalWords) * 100).toFixed(2));

  // Top Keywords & Bigrams
  const topKeywords = Array.from(wordFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([term, count]) => ({
      term,
      count,
      percentage: Number(((count / totalWords) * 100).toFixed(1)),
    }));

  const topBigrams = Array.from(bigramFreq.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([term, count]) => ({
      term,
      count,
      percentage: Number((((count * 2) / totalWords) * 100).toFixed(1)),
    }));

  return {
    uniqueWords,
    lexicalDiversity: isNaN(lexicalDiversity) ? 0 : lexicalDiversity,
    avgWordLength: isNaN(avgWordLength) ? 0 : avgWordLength,
    fleschKincaidGrade,
    fleschReadingEase,
    totalFillers,
    fillerDensity: isNaN(fillerDensity) ? 0 : fillerDensity,
    fillers,
    sentenceBreakdown: {
      averageLength,
      shortestLength: shortestLength === Infinity ? 0 : shortestLength,
      longestLength,
      shortCount,
      mediumCount,
      longCount,
      veryLongCount,
    },
    topKeywords,
    topBigrams,
  };
}

export function formatDuration(totalSeconds: number): string {
  if (!totalSeconds || totalSeconds <= 0 || isNaN(totalSeconds)) {
    return '0:00';
  }
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hrs > 0) {
    return `${hrs}h ${mins}m ${secs}s`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getReadabilityLabel(ease: number | null): string {
  if (ease === null) return 'Add 15+ words';
  if (ease >= 80) return 'Conversational / Easy';
  if (ease >= 60) return 'Plain Editorial';
  if (ease >= 45) return 'College / Technical';
  return 'Dense Academic';
}
