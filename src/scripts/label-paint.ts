import type { LabelShade } from '#source/label-shades';
import { vectorElement } from '#scripts/vector-element';

const PERCENT = 100;
let gradientCount = 0;

export function labelPaint(color: string, shade?: LabelShade): LabelPaint {
  if (shade == null) {
    return { color, gradients: [] };
  }
  const { left, lights, top } = shade;
  gradientCount += 1;
  const id = `label-paint-${String(gradientCount)}`;
  const gradient = vectorElement('linearGradient', [
    ['gradientUnits', 'userSpaceOnUse'],
    ['id', id],
    ['x1', -left],
    ['x2', left],
    ['y1', -top],
    ['y2', top],
  ]);
  const stops = lights.map((light, index) => {
    const stop = vectorElement('stop', [['offset', index / (lights.length - 1)]]);
    stop.style.stopColor = `color-mix(in srgb, ${color} ${String(light * PERCENT)}%, black)`;
    return stop;
  });
  gradient.replaceChildren(...stops);
  return { color: `url(#${id})`, gradients: [gradient] };
}

type LabelPaint = { color: string; gradients: ReadonlyArray<SVGLinearGradientElement> };
