const CLASS_LETTERS_PATTERN = /[\p{Ll}\p{Lu}\p{M}]+/gu;
const FIRST_LETTER_PATTERN = /^\p{Ll}/u;
const NAME_INITIAL_PATTERN = /(?:^|['\u2019-])\p{Ll}/gu;
const ORDINAL_PATTERN = /^\d+o$/u;
const ROMAN_NUMERAL_PATTERN = /^(?:i{2,3}|i[vx]|vi{1,3})$/u;
const SPACE_PATTERN = /\s+/u;
const UNCLEAR_PATTERN = /^(?:\d+a|e)$/u;
const nameLinks = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);

export function properName(typed: string): string {
  const words = wordsOf(typed);
  return words
    .map((word, index) => {
      const isInside = index > 0 && index < words.length - 1;
      return isInside && nameLinks.has(word) ? word : word.replaceAll(NAME_INITIAL_PATTERN, raise);
    })
    .join(' ');
}

export function schoolClassName(typed: string): string {
  const words = wordsOf(typed);
  return words
    .map((word, index) => {
      const isUnclear = index < words.length - 1 && UNCLEAR_PATTERN.test(word);
      return isUnclear || ORDINAL_PATTERN.test(word)
        ? word
        : word.replaceAll(CLASS_LETTERS_PATTERN, raiseCode);
    })
    .join(' ')
    .replace(FIRST_LETTER_PATTERN, raise);
}

function raise(text: string): string {
  return text.toUpperCase();
}

function raiseCode(letters: string): string {
  return letters.length === 1 || ROMAN_NUMERAL_PATTERN.test(letters) ? raise(letters) : letters;
}

function wordsOf(typed: string): ReadonlyArray<string> {
  return typed.trim().split(SPACE_PATTERN);
}
