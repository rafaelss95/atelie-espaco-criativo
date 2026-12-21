export class MissingElementError extends Error {
  constructor(selector: string) {
    super(`The page has no element of the expected kind at ${selector}.`);
    this.name = 'MissingElementError';
  }
}
