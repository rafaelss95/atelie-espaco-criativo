export class MissingProductionTimeError extends Error {
  constructor(name: string) {
    super(`The production time of one unit is missing in ${name}.`);
    this.name = 'MissingProductionTimeError';
  }
}
