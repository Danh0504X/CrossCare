import type { TransactionStore } from "../../database/database.module";
import { DeliveryMethod } from "../../database/models";

export type ShippingOption = { days: number; feeVnd: number; active: boolean };
export type ShippingOptions = Record<DeliveryMethod, ShippingOption>;

// Simulated fee table used until an Admin saves a configuration (ADR-013).
export const defaultShippingOptions: ShippingOptions = {
  STANDARD: { days: 5, feeVnd: 30000, active: true },
  EXPRESS: { days: 2, feeVnd: 60000, active: true },
  PICKUP: { days: 3, feeVnd: 10000, active: true },
};

type OptionReader = Pick<TransactionStore, "shippingOption">;

export async function loadShippingOptions(
  store: OptionReader,
): Promise<ShippingOptions> {
  const rows = await store.shippingOption.findMany({
    select: { method: true, days: true, feeVnd: true, active: true },
  });
  const options = structuredClone(defaultShippingOptions);
  for (const { method, days, feeVnd, active } of rows)
    options[method] = { days, feeVnd, active };
  return options;
}

export const dayMs = 86_400_000;

// KPI_TIM01: the first ETA an order receives is its original delivery
// commitment. Later ETA changes never move it, and orders that already had an
// ETA before the field existed keep an unknown (null) commitment.
export function firstCommitment(
  previous: {
    estimatedDeliveryAt: Date | null;
    committedDeliveryAt: Date | null;
  },
  eta: Date,
) {
  return !previous.committedDeliveryAt && !previous.estimatedDeliveryAt
    ? { committedDeliveryAt: eta }
    : {};
}
