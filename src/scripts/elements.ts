import { numberOrNull } from '@rafaelss95/toolkit/parsed-number';

export const WHATSAPP_LINK_SELECTOR = 'a[href^="https://wa.me/"]';

export function cloneTemplate<T extends Element>(name: string, kind: ElementKind<T>): T | null {
  const template = findPart(name, HTMLTemplateElement);
  const element = template?.content.firstElementChild?.cloneNode(true);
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

export function fieldValue(root: ParentNode, selector: string): string {
  const field = root.querySelector(selector);
  const isField = field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement;
  return isField ? field.value.trim() : '';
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
): ReadonlyArray<T> {
  return [...root.querySelectorAll(partSelector(name))].flatMap((element) =>
    element instanceof kind ? [element] : [],
  );
}

export function partSelector(name: string): string {
  return `[data-part="${name}"]`;
}

export function pixelLength(text: string): number {
  return numberOrNull(text.replace('px', '')) ?? 0;
}

export function prefersReducedMotion(): boolean {
  return !matchMedia('(prefers-reduced-motion: no-preference)').matches;
}

export function restartAnimation(element: Element, attribute: string): void {
  element.removeAttribute(attribute);
  element.getBoundingClientRect();
  element.setAttribute(attribute, '');
}

export type ElementKind<T extends Element> = abstract new () => T;
