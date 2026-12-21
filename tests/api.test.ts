import { afterEach, expect, test, vi } from "vitest";
import { API_REQUEST_DELAY_IN_MILLISECONDS, simulateApiRequest } from "#source/api.ts";

afterEach(() => {
  vi.useRealTimers();
});

test("a simulated request answers with its value after the delay", async () => {
  vi.useFakeTimers();
  const answer = simulateApiRequest("ready");
  await vi.advanceTimersByTimeAsync(API_REQUEST_DELAY_IN_MILLISECONDS);
  await expect(answer).resolves.toBe("ready");
});
