/**
 * Input sanitization and safe defanging utilities.
 * PhishLens never visits, fetches, or executes supplied URLs, scripts, or attachments.
 */

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const ZERO_WIDTH_RE = /[\u200B-\u200D\uFEFF]/g;

export const MAX_INPUT_LENGTH = 10000;

export function sanitizeInput(raw: string): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(CONTROL_CHARS_RE, '')
    .replace(ZERO_WIDTH_RE, '')
    .trim()
    .slice(0, MAX_INPUT_LENGTH);
}

/**
 * Defangs URLs so they cannot be accidentally clicked in reports or exports.
 * Example: https://evil.tk/login -> hxxps://evil[.]tk/login
 */
export function defangText(input: string): string {
  return input
    .replace(/https?:\/\//gi, (m) => (m.toLowerCase().startsWith('https') ? 'hxxps://' : 'hxxp://'))
    .replace(/(\b[a-z0-9-]+)\.([a-z]{2,}\b)/gi, '$1[.]$2');
}

/**
 * Strips any HTML-like tags when rendering plain text safely.
 */
export function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]*>/g, '');
}
