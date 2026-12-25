const LONGEST_FRAME_IN_MILLISECONDS = 48;

export class FrameLoop {
  #frame = 0;

  run(advance: (elapsed: number) => boolean): void {
    this.stop();
    let latest = performance.now();
    const move = (now: number): void => {
      const elapsed = Math.max(0, Math.min(LONGEST_FRAME_IN_MILLISECONDS, now - latest));
      latest = now;
      this.#frame = requestAnimationFrame(move);
      if (!advance(elapsed)) {
        this.stop();
      }
    };
    this.#frame = requestAnimationFrame(move);
  }

  stop(): void {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }

  get isRunning(): boolean {
    return this.#frame !== 0;
  }
}
