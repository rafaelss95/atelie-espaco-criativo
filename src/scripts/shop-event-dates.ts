import type { Shop } from '#shop/shop-state.ts';
import { eventDateProblem, maskEventDate } from '#source/event-date.ts';

export function startEventDates(shop: Shop): void {
  const { signal } = shop;
  document.addEventListener(
    'input',
    (event) => {
      const input = eventDateInput(event.target);
      if (input == null) {
        return;
      }
      input.value = maskEventDate(input.value);
      input.setCustomValidity('');
    },
    { signal },
  );
  document.addEventListener(
    'focusout',
    (event) => {
      const input = eventDateInput(event.target);
      input?.setCustomValidity(eventDateProblem(input.value.trim()) ?? '');
    },
    { signal },
  );
}

function eventDateInput(target: EventTarget | null): HTMLInputElement | null {
  return target instanceof HTMLInputElement && target.name === 'event-date' ? target : null;
}
