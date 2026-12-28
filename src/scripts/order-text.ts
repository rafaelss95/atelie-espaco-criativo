import type { Page } from '#scripts/state';
import { fieldValue, findPart, WHATSAPP_LINK_SELECTOR } from '#scripts/elements';
import { orderSchool, orderWords } from '#scripts/order-words';
import {
  labelOrderGreeting,
  labelOrderLink,
  labelOrderName,
  labelOrderNotes,
  labelOrderStudent,
  labelOrderTotal,
  schoolLabelClass,
  schoolLabelMaterial,
  schoolLabelPrice,
  schoolLabelQuantity,
  schoolLabelSchool,
  schoolLabelTheme,
} from '#source/copy';
import { pageHref } from '#source/dialog-address';
import { whatsappMeHref, whatsappSiteHref } from '#source/whatsapp-href';

export function startOrderLinks({ signal }: Page): void {
  const detail = findPart('item-page', HTMLElement);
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
  const label = findPart('item-summary-title', HTMLElement, detail)?.textContent.trim() ?? '';
  const form = findPart('item-form', HTMLFormElement, detail);
  if (label.length === 0 || form == null) {
    return whatsappSiteHref();
  }
  const student = fieldValue(form, '[name=label-student]:checked');
  const { name, schoolClass } = orderWords();
  const total = findPart('chosen-total', HTMLElement, detail)?.textContent.trim() ?? '';
  const details: [(value: string) => string, string][] = [
    [labelOrderName, name],
    [schoolLabelSchool, orderSchool()],
    [schoolLabelClass, schoolClass],
    [schoolLabelTheme, fieldValue(form, '[name=label-theme]')],
    [schoolLabelMaterial, fieldValue(form, '[name=label-material]:checked')],
    [schoolLabelQuantity, fieldValue(form, '[name=label-size]:checked')],
    [schoolLabelQuantity, fieldValue(form, '[name=label-quantity]:checked')],
    [schoolLabelPrice, fieldValue(form, '[name=label-price]')],
    [labelOrderStudent, student],
    [labelOrderTotal, student.length === 0 ? '' : total],
    [labelOrderNotes, fieldValue(form, '[name=person-notes]')],
  ];
  const lines = details.flatMap(([line, value]) => (value.length === 0 ? [] : [line(value)]));
  return whatsappMeHref(
    [labelOrderGreeting(label), ...lines, '', labelOrderLink(pageHref(location.href))].join('\n'),
  );
}

function refreshOrderLinks(detail: HTMLElement): void {
  const href = labelOrderHref(detail);
  for (const link of document.querySelectorAll<HTMLAnchorElement>(WHATSAPP_LINK_SELECTOR)) {
    link.href = href;
  }
}
