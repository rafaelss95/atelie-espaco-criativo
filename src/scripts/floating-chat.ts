import type { Page } from '#scripts/state';
import { findPart } from '#scripts/elements';

const pageButtonNames = ['faq-whatsapp', 'final-whatsapp'];

export function startFloatingChat({ signal }: Page): void {
  const chat = findPart('floating-chat', HTMLElement);
  if (chat == null) {
    return;
  }
  const shownButtons = new Set<Element>();
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) {
        shownButtons.add(target);
      } else {
        shownButtons.delete(target);
      }
    }
    chat.toggleAttribute('data-away', shownButtons.size > 0);
  });
  const buttons = pageButtonNames.flatMap((name) => findPart(name, HTMLElement) ?? []);
  for (const button of buttons) {
    observer.observe(button);
  }
  signal.addEventListener('abort', () => {
    for (const button of buttons) {
      observer.unobserve(button);
    }
  });
}
