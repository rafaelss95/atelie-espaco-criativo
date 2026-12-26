import { formatDate } from '#source/format-date';
import { shop } from '#source/shop';

export function ownerAgeInYears(now: Date): number {
  const [day = '', month = '', year = ''] = formatDate(now).split('/');
  const [birthYear = '', birthMonth = '', birthDay = ''] = shop.ownerBirthDate.split('-');
  const today = Date.parse(`${year}-${month}-${day}`);
  const birthday = Date.parse(`${year}-${birthMonth}-${birthDay}`);
  const hadBirthday = today >= birthday;
  return Number(year) - Number(birthYear) - (hadBirthday ? 0 : 1);
}
