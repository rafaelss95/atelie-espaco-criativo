import { shop } from '#source/shop.ts';

const shopDay = new Intl.DateTimeFormat('en-US', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'America/Maceio',
  year: 'numeric',
});

export function ownerAgeInYears(now: Date): number {
  const [month = '', day = '', year = ''] = shopDay.format(now).split('/');
  const [birthYear = '', birthMonth = '', birthDay = ''] = shop.ownerBirthDate.split('-');
  const hadBirthday = `${month}${day}` >= `${birthMonth}${birthDay}`;
  return Number(year) - Number(birthYear) - (hadBirthday ? 0 : 1);
}
