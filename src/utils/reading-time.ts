/**
 * Characters per minute used for CJK text.
 *
 * Word-per-minute rates are meaningless for Chinese and Japanese: there are no spaces to count,
 * so a whitespace word count reports a long essay as a one-minute read. Reading speed for CJK
 * prose is usually quoted at 300–600 characters per minute; 400 sits in the middle and matches
 * the pacing of the Latin estimate at the default 200 wpm.
 */
export const CJK_CHARS_PER_MINUTE = 400;

/** Matches CJK ideographs, kana, and full-width punctuation — the runs that have no spaces. */
const CJK_PATTERN =
  /[\u2e80-\u2eff\u3000-\u303f\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/g;

/**
 * Estimate reading time for a given text body.
 *
 * Latin text is counted in words at `wpm`; CJK text is counted in characters at
 * `CJK_CHARS_PER_MINUTE` and the two are added, so mixed-language posts are estimated on the
 * combined load rather than on whichever script happens to have spaces.
 *
 * @param body - Raw text content (Markdown/MDX source)
 * @param wpm  - Latin reading speed in words per minute (default: 200)
 * @returns Estimated reading time in minutes (minimum 1)
 */
export function readingTime(body: string, wpm = 200): number {
  const cjkChars = body.match(CJK_PATTERN)?.length ?? 0;
  // Remove the CJK runs so their characters are not also counted as one giant "word".
  const latin = body.replace(CJK_PATTERN, ' ');
  const words = latin.trim() ? latin.trim().split(/\s+/).length : 0;

  const minutes = words / wpm + cjkChars / CJK_CHARS_PER_MINUTE;
  return Math.max(1, Math.ceil(minutes));
}
