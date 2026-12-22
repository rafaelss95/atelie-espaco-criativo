const KIT_NUMBER_PATTERN = /\d+ - /u;

export function shortLabelName(name: string): string {
  return name.replace(KIT_NUMBER_PATTERN, '');
}
