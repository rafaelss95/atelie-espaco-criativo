const JOINED_WORD = ' e\u00A0';
const JOINING_WORD = ' e ';

export function joinedUses(text: string): string {
  return text.replaceAll(JOINING_WORD, JOINED_WORD);
}
