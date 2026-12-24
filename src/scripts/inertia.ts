const CALM_IN_MILLISECONDS = 420;
const FASTEST_IN_PIXELS_PER_MILLISECOND = 6;
const SLOWEST_IN_PIXELS_PER_MILLISECOND = 0.02;

export class Inertia {
  private pace: number;

  public constructor(speed: number) {
    this.pace = Math.sign(speed) * Math.min(FASTEST_IN_PIXELS_PER_MILLISECOND, Math.abs(speed));
  }

  public advance(elapsed: number): number {
    const share = Math.exp(-elapsed / CALM_IN_MILLISECONDS);
    const distance = this.pace * CALM_IN_MILLISECONDS * (1 - share);
    this.pace *= share;
    return distance;
  }

  public get isOver(): boolean {
    return Math.abs(this.pace) <= SLOWEST_IN_PIXELS_PER_MILLISECOND;
  }
}
