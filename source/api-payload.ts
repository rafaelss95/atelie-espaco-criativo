export function hasOptionalTexts(payload: Payload, names: ReadonlyArray<string>): boolean {
  return names.every((name) => payload[name] == null || typeof payload[name] === 'string');
}

export function hasTexts(payload: Payload, names: ReadonlyArray<string>): boolean {
  return names.every((name) => typeof payload[name] === 'string');
}

export function isListOf<T>(value: unknown, isItem: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every((item) => isItem(item));
}

export function isPayload(value: unknown): value is Payload {
  return typeof value === 'object' && value != null;
}

export function parsedJson(value: unknown): unknown {
  if (typeof value !== 'string') {
    return null;
  }
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export type Payload = Readonly<Record<string, unknown>>;
