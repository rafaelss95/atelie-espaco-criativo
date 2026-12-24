const JOINING_SPACE = '\u00A0';
const MEASURE_SPACE_PATTERN = /(?<=\d) (?=cm\b)/gu;

export function wholeMeasures(text: string): string {
  return text.replaceAll(MEASURE_SPACE_PATTERN, JOINING_SPACE);
}
