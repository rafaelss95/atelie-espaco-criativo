import { MissingElementError } from '#source/errors/missing-element-error.ts';

export function cloneTemplate<T extends Element>(name: string, kind: ElementKind<T>): T | null {
  const template = findPart(name, HTMLTemplateElement);
  const element = template?.content.firstElementChild?.cloneNode(true);
  return element instanceof kind ? element : null;
}

export function cloneSvgTemplate<T extends Element>(name: string, kind: ElementKind<T>): T | null {
  const template = findPart(name, HTMLTemplateElement);
  const element = template?.content.firstElementChild?.firstElementChild?.cloneNode(true);
  return element instanceof kind ? element : null;
}

export function closestPart<T extends Element>(
  start: EventTarget | null,
  name: string,
  kind: ElementKind<T>,
): T | null {
  if (!(start instanceof Element)) {
    return null;
  }
  const found = start.closest(partSelector(name));
  return found instanceof kind ? found : null;
}

export function findPart<T extends Element>(
  name: string,
  kind: ElementKind<T>,
  root: ParentNode = document,
): T | null {
  const found = root.querySelector(partSelector(name));
  return found instanceof kind ? found : null;
}

export function findParts<T extends Element>(
  name: string,
  kind: ElementKind<T>,
  root: ParentNode = document,
): T[] {
  const found: T[] = [];
  for (const element of root.querySelectorAll(partSelector(name))) {
    if (!(element instanceof kind)) {
      continue;
    }
    found.push(element);
  }
  return found;
}

export function fieldValue(root: ParentNode | null, selector: string): string {
  const field = root?.querySelector(selector);
  const isField =
    field instanceof HTMLInputElement ||
    field instanceof HTMLTextAreaElement ||
    field instanceof HTMLSelectElement;
  return isField ? field.value.trim() : '';
}

export function partSelector(name: string): string {
  return `[data-part="${name}"]`;
}

export function isHidden(element: HTMLElement): boolean {
  return element.hidden !== false;
}

export function pixelLength(text: string): number {
  return Number(text.replace('px', ''));
}

export function prefersReducedMotion(): boolean {
  return globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function requiredPart<T extends Element>(name: string, kind: ElementKind<T>): T {
  const found = findPart(name, kind);
  if (found == null) {
    throw new MissingElementError(partSelector(name));
  }
  return found;
}

export function restartAnimation(element: Element, attribute: string): void {
  element.removeAttribute(attribute);
  element.getBoundingClientRect();
  element.setAttribute(attribute, '');
}

export function toggleState(element: HTMLElement, state: string | null): void {
  const { dataset } = element;
  if (state == null) {
    delete dataset.state;
    return;
  }
  dataset.state = state;
}

export type ElementKind<T extends Element> = abstract new () => T;
