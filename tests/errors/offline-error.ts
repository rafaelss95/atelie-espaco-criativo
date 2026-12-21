export class OfflineError extends Error {
  constructor() {
    super('The network is offline.');
    this.name = 'OfflineError';
  }
}
