import { CoreMetrics, DeepMetrics, formatDuration } from './textMetrics';

/**
 * Normalizes extra blank spaces and trailing spaces per line while preserving paragraph structure.
 */
export function cleanWhitespace(text: string): string {
  if (!text) return '';
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Triggers a clean browser download without popups.
 */
export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Builds an editorial metric summary report in plain text for clients or professors.
 */
export function buildSummaryReport(
  core: CoreMetrics,
  deep: DeepMetrics,
  currency: string,
  estimatedEarnings: number,
  speakingWpm: number
): string {
  const lines = [
    'FolioCount — Editorial Metrics Report',
    '======================================',
    `Words: ${core.words.toLocaleString()}`,
    `Characters (with spaces): ${core.charactersWithSpaces.toLocaleString()}`,
    `Characters (without spaces): ${core.charactersWithoutSpaces.toLocaleString()}`,
    `Sentences: ${core.sentences.toLocaleString()}`,
    `Paragraphs: ${core.paragraphs.toLocaleString()}`,
    `Estimated Pages: ${core.pages}`,
    `Reading Time (238 WPM): ${formatDuration(core.readingSeconds)}`,
    `Speaking Time (${speakingWpm} WPM): ${formatDuration(core.speakingSeconds)}`,
    `Estimated Billing: ${currency}${estimatedEarnings.toFixed(2)}`,
    '',
    'Writing & Style Analysis',
    '------------------------',
    `Unique Words: ${deep.uniqueWords.toLocaleString()}`,
    `Lexical Diversity: ${deep.lexicalDiversity}%`,
    `Average Word Length: ${deep.avgWordLength} chars`,
    `Average Sentence Length: ${deep.sentenceBreakdown.averageLength} words`,
    `Filler Words Detected: ${deep.totalFillers} (${deep.fillerDensity}%)`,
    `Flesch-Kincaid Grade: ${deep.fleschKincaidGrade !== null ? deep.fleschKincaidGrade : 'N/A'}`,
  ];

  if (deep.topKeywords.length > 0) {
    lines.push('', 'Top Keywords:', ...deep.topKeywords.map((k) => `- ${k.term}: ${k.count} (${k.percentage}%)`));
  }

  return lines.join('\n');
}
