import type { Shop } from '#shop/shop-state.ts';
import { findPart } from '#shop/shop-elements.ts';

export function startFloatingChat({ signal }: Shop): void {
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
