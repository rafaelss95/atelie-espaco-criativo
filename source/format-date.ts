export enum DateFormat {
  LONG = 'long',
  SHORT = 'short',
}

export function formatDate(date: Date, format = DateFormat.SHORT): string {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: format, timeZone: 'America/Maceio' }).format(
    date,
  );
}
