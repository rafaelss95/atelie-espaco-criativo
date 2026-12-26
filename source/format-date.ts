import { shop } from '#source/shop';

export enum DateFormat {
  LONG = 'long',
  SHORT = 'short',
}

export function formatDate(date: Date, format = DateFormat.SHORT): string {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: format, timeZone: shop.timeZone }).format(
    date,
  );
}
