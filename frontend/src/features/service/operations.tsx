import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FormEvent, ReactNode } from "react";
import { Button } from "@/components/ui/controls";
import { useAuth } from "@/features/auth/auth";
import { api } from "@/services/api";

export function useOperationQuery<T>(path: string, enabled = true) {
  const { token, user } = useAuth();
  return useQuery({
    queryKey: ["operations", user?.id, path],
    queryFn: ({ signal }) => api<T>(path, { signal }, token ?? undefined),
    enabled: Boolean(token) && enabled,
    retry: false,
    refetchInterval: 15000,
  });
}

function useOperation() {
  const { token } = useAuth();
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ path, data }: { path: string; data: object }) =>
      api<unknown>(
        path,
        {
          method: "POST",
          body: data instanceof FormData ? data : JSON.stringify(data),
        },
        token ?? undefined,
      ),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: ["operations"] }),
        client.invalidateQueries({ queryKey: ["orders"] }),
      ]),
  });
}

export function OperationForm({
  submit,
  label,
  children,
}: {
  submit: (form: FormData) => { path: string; data: object };
  label: string;
  children: ReactNode;
}) {
  const mutation = useOperation();
  function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    mutation.mutate(submit(new FormData(form)), {
      onSuccess: () => form.reset(),
    });
  }

  return (
    <form className="operation-form" onSubmit={handle}>
      {children}
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Đang lưu…" : label}
      </Button>
      {mutation.isError && (
        <p className="form-error" role="alert">
          {mutation.error.message}
        </p>
      )}
      {mutation.isSuccess && (
        <small className="form-success" role="status">
          Đã lưu
        </small>
      )}
    </form>
  );
}

export function OperationButton({
  path,
  data = {},
  children,
}: {
  path: string;
  data?: object;
  children: ReactNode;
}) {
  const mutation = useOperation();
  return (
    <span className="operation-action">
      <Button
        variant="secondary"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate({ path, data })}
      >
        {mutation.isPending ? "Đang lưu…" : children}
      </Button>
      {mutation.isError && (
        <small className="form-error" role="alert">
          {mutation.error.message}
        </small>
      )}
      {mutation.isSuccess && (
        <small className="form-success" role="status">
          Đã lưu
        </small>
      )}
    </span>
  );
}

const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
});
export const dateLabel = (value: string | null) =>
  value ? dateFormat.format(new Date(value)) : "Chưa có";
export const moneyLabel = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    value,
  );
export const endOfDay = (value: FormDataEntryValue | null) =>
  String(value) + "T23:59:59+07:00";

export type Shipment = {
  id: string;
  status: "CONFIRMED" | "IN_TRANSIT" | "DELIVERED";
  estimatedDeliveryAt: string | null;
  deliveredAt: string | null;
  neededBy: string | null;
  deliveryMethod: Method;
  lateRisk: boolean;
  stalled: boolean;
  shipmentEvents: {
    id: string;
    detail: string;
    occurredAt: string;
    status: Shipment["status"];
  }[];
  deliveryRequests: {
    id: string;
    method: Method;
    status: keyof typeof reviewLabels;
    createdAt: string;
  }[];
};
export const methodLabels = {
  STANDARD: "Tiêu chuẩn",
  EXPRESS: "Nhanh",
  PICKUP: "Nhận tại điểm",
};
type Method = keyof typeof methodLabels;
export const reviewLabels = {
  PENDING: "Chờ xử lý",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
};
export type Shipments = {
  orders: Shipment[];
  options: Record<Method, { days: number; feeVnd: number; active: boolean }>;
};
