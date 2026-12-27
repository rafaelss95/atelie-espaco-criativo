const VECTOR_NAMESPACE = 'http://www.w3.org/2000/svg';

export function vectorElement<T extends keyof SVGElementTagNameMap>(
  name: T,
  attributes: ReadonlyArray<VectorAttribute>,
): SVGElementTagNameMap[T] {
  const element = document.createElementNS(VECTOR_NAMESPACE, name);
  for (const [attribute, value] of attributes) {
    element.setAttribute(attribute, String(value));
  }
  return element;
}

type VectorAttribute = readonly [name: string, value: number | string];
