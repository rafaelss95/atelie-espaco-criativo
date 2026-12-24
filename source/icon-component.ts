import type { IconSize } from '#source/icon-size';

export type IconComponent = (properties: IconProperties) => unknown;

type IconProperties = { kind?: string; size?: IconSize };
