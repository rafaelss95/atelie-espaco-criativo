export enum DateFormat {
  LONG = 'long',
  SHORT = 'short',
}

const TIME_ZONE = 'America/Maceio';
const dateFormatters = {
  [DateFormat.LONG]: new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    timeZone: TIME_ZONE,
    year: 'numeric',
  }),
  [DateFormat.SHORT]: new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    timeZone: TIME_ZONE,
    year: 'numeric',
  }),
} as const satisfies Record<DateFormat, Intl.DateTimeFormat>;

export function formatDate(date: Date, format = DateFormat.SHORT): string {
  return dateFormatters[format].format(date);
}
