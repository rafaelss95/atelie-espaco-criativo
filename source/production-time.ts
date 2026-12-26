import type { DatabaseRow } from '#worker/shared';
import { MissingProductionTimeError } from '#source/errors/missing-production-time-error';

export function productionBusinessDaysOf(row: DatabaseRow): number {
  const { production_business_days: businessDays, slug } = row;
  if (typeof businessDays !== 'number') {
    throw new MissingProductionTimeError(String(slug));
  }
  return businessDays;
}

export function productionTimeRange(labels: ReadonlyArray<ProducedLabel>): ProductionTimeRange {
  if (labels.length === 0) {
    throw new MissingProductionTimeError('the catalog');
  }
  const times = labels.map(({ productionBusinessDays }) => productionBusinessDays);
  return { longest: Math.max(...times), shortest: Math.min(...times) };
}

type ProducedLabel = { productionBusinessDays: number };

export type ProductionTimeRange = { longest: number; shortest: number };
