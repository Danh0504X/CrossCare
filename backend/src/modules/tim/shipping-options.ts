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
