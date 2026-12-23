import type { Store } from '#store/store-state.ts';
import { findPart } from '#store/store-elements.ts';

export function startFloatingChat({ signal }: Store): void {
  const chat = findPart('floating-chat', HTMLElement);
  const ask = findPart('faq-whatsapp', HTMLElement);
  if (chat == null || ask == null) {
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    chat.toggleAttribute('data-away', entries.at(-1)?.isIntersecting === true);
  });
  observer.observe(ask);
  signal.addEventListener('abort', () => {
    observer.unobserve(ask);
  });
}
