export const API_REQUEST_DELAY_IN_MILLISECONDS = 450;

export async function simulateApiRequest<T>(value: T): Promise<T> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, API_REQUEST_DELAY_IN_MILLISECONDS);
  });
  return value;
}
