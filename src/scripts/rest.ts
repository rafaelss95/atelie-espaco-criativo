import type { Page } from '#scripts/state';
import { findParts } from '#scripts/elements';

const sceneNames = ['gift-keychain', 'picture-loading'];

export function startRest({ signal }: Page): void {
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      target.toggleAttribute('data-resting', !isIntersecting);
    }
  });
  const scenes = sceneNames.flatMap((name) => findParts(name, HTMLElement));
  for (const scene of scenes) {
    observer.observe(scene);
  }
  signal.addEventListener('abort', () => {
    for (const scene of scenes) {
      observer.unobserve(scene);
    }
  });
}
