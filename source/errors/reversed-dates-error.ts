export class ReversedDatesError extends Error {
  constructor(startYear: number, endYear: number) {
    super(`The start, in ${String(startYear)}, comes after the end, in ${String(endYear)}.`);
    this.name = 'ReversedDatesError';
  }
}
