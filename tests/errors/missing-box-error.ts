export class MissingBoxError extends Error {
  constructor(name: string) {
    super(`The page does not draw ${name}.`);
    this.name = 'MissingBoxError';
  }
}
