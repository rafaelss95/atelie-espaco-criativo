const longDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  timeZone: 'America/Maceio',
  year: 'numeric',
});

export function formatLongDate(date: Date): string {
  return longDateFormatter.format(date);
}
