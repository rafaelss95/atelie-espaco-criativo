export async function getApiList<Item>(
  path: string,
  property: string,
  isItem: (value: unknown) => value is Item,
): Promise<ReadonlyArray<Item> | null> {
  const items = await getApiValue(path, property);
  return isListOf(items, isItem) ? items : null;
}

export async function getApiValue(path: string, property: string): Promise<unknown> {
  try {
    const response = await fetch(path, { headers: { Accept: 'application/json' } });
    if (!response.ok) {
      return null;
    }
    const payload: unknown = await response.json();
    return isPayload(payload) ? payload[property] : null;
  } catch {
    return null;
  }
}

export function hasNumbers(payload: Payload, names: ReadonlyArray<string>): boolean {
  return names.every((name) => Number.isFinite(payload[name]));
}

export function hasPositiveNumbers(payload: Payload, names: ReadonlyArray<string>): boolean {
  return names.every((name) => {
    const value = payload[name];
    return typeof value === 'number' && Number.isFinite(value) && value > 0;
  });
}

export function hasTexts(payload: Payload, names: ReadonlyArray<string>): boolean {
  return names.every((name) => typeof payload[name] === 'string');
}

export function isListOf<Item>(
  value: unknown,
  isItem: (item: unknown) => item is Item,
): value is Item[] {
  return Array.isArray(value) && value.every((item) => isItem(item));
}

export function isPayload(value: unknown): value is Payload {
  return typeof value === 'object' && value != null;
}

export type Payload = Readonly<Record<string, unknown>>;
