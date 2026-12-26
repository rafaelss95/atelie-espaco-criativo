import { expect, test } from 'vitest';
import { OverlayRoute } from '#source/overlay';
import { overlayAddressFrom, overlayHref, pageHref } from '#source/overlay-address';

const PAGE = 'https://example.com/catalogo/kit-basico';
const picture = { route: OverlayRoute.LABEL_PICTURE, view: '' };
const uses = { route: OverlayRoute.LABEL_USES, view: 'garrafas' };

test('each dialog adds a word of its own to the address of the page', () => {
  expect(overlayHref(PAGE, picture)).toBe(`${PAGE}?foto`);
  expect(overlayHref(PAGE, uses)).toBe(`${PAGE}?onde-usar=garrafas`);
});

test('another view takes the place of the first one', () => {
  const href = overlayHref(PAGE, uses);
  expect(overlayHref(href, { ...uses, view: 'copos' })).toBe(`${PAGE}?onde-usar=copos`);
});

test('the word stays alone when the choice inside the dialog goes away', () => {
  const href = overlayHref(PAGE, uses);
  expect(overlayHref(href, { ...uses, view: '' })).toBe(`${PAGE}?onde-usar`);
});

test('an address holds one dialog at a time', () => {
  expect(overlayHref(overlayHref(PAGE, picture), uses)).toBe(`${PAGE}?onde-usar=garrafas`);
});

test('the word of a dialog comes after the rest of the address', () => {
  expect(overlayHref(`${PAGE}?origem=story#etiquetas`, picture)).toBe(
    `${PAGE}?origem=story&foto#etiquetas`,
  );
});

test('an address gives back the route and the view of its dialog', () => {
  for (const address of [picture, uses]) {
    expect(overlayAddressFrom(overlayHref(PAGE, address))).toStrictEqual(address);
  }
});

test('the address of a page has no dialog', () => {
  expect(overlayAddressFrom(`${PAGE}?origem=story`)).toBeNull();
});

test.each(['', '#etiquetas', '?origem=story%20novo', '?origem=story#etiquetas'])(
  'the page below a dialog is the same page with "%s"',
  (rest) => {
    const page = `${PAGE}${rest}`;
    expect(pageHref(overlayHref(page, picture))).toBe(pageHref(page));
  },
);

test('the address of a page keeps everything except the dialog', () => {
  expect(pageHref(`${PAGE}?origem=story&foto#etiquetas`)).toBe(`${PAGE}?origem=story#etiquetas`);
});
