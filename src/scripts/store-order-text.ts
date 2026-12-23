import type { Store } from '#store/store-state.ts';
import {
  labelOrderGreeting,
  labelOrderLink,
  labelOrderName,
  labelOrderNotes,
  schoolLabelClass,
  schoolLabelMaterial,
  schoolLabelPrice,
  schoolLabelQuantity,
  schoolLabelTheme,
} from '#source/copy.ts';
import { whatsappMeHref, whatsappSiteOrderHref } from '#source/store.ts';
import { fieldValue, findPart, findParts } from '#store/store-elements.ts';

export function startOrderLinks({ signal }: Store): void {
  const detail = findPart('label-detail', HTMLElement);
  if (detail == null) {
    return;
  }
  const update = (): void => {
    refreshOrderLinks(detail);
  };
  detail.addEventListener('input', update, { signal });
  detail.addEventListener('change', update, { signal });
  update();
}

function labelOrderHref(detail: HTMLElement): string {
  const label = findPart('label-title', HTMLElement, detail)?.textContent.trim() ?? '';
  const form = findPart('label-form', HTMLFormElement, detail);
  if (label.length === 0 || form == null) {
    return whatsappSiteOrderHref();
  }
  const details: [(value: string) => string, string][] = [
    [labelOrderName, fieldValue(form, '[name=person-name]')],
    [schoolLabelClass, fieldValue(form, '[name=person-class]')],
    [schoolLabelTheme, fieldValue(form, '[name=label-theme]')],
    [schoolLabelMaterial, fieldValue(form, '[name=label-material]:checked')],
    [schoolLabelQuantity, fieldValue(form, '[name=label-size]:checked')],
    [schoolLabelQuantity, fieldValue(form, '[name=label-quantity]:checked')],
    [schoolLabelPrice, fieldValue(form, '[name=label-price]')],
    [labelOrderNotes, fieldValue(form, '[name=person-notes]')],
  ];
  const lines = details.flatMap(([line, value]) => (value.length === 0 ? [] : [line(value)]));
  return whatsappMeHref(
    [labelOrderGreeting(label), ...lines, '', labelOrderLink(location.href)].join('\n'),
  );
}

function refreshOrderLinks(detail: HTMLElement): void {
  const href = labelOrderHref(detail);
  const siteLinks = document.querySelectorAll<HTMLAnchorElement>('a[data-order="whatsapp"]');
  for (const link of [findParts('label-order-link', HTMLAnchorElement), [...siteLinks]].flat()) {
    link.href = href;
  }
}
