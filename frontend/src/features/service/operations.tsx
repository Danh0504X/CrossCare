import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button, isoDate } from "@/components/ui/controls";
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
    retry: false,
    networkMode: "always",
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

type Operation = { path: string; data: object };
type Confirmation = { action: string; subject: string; consequence: string };

function useOperationSubmission() {
  const mutation = useOperation();
  const locked = useRef(false);
  const [confirmation, setConfirmation] = useState<{
    detail: Confirmation;
    save: () => void;
  }>();
  function submit(
    operation: Operation,
    detail?: Confirmation,
    onSuccess?: (result: unknown) => void,
  ) {
    if (locked.current) return;
    const save = () => {
      if (locked.current) return;
      locked.current = true;
      mutation.mutate(operation, {
        onSuccess,
        onSettled: () => {
          locked.current = false;
        },
      });
    };
    if (detail) {
      mutation.reset();
      setConfirmation({ detail, save });
    } else save();
  }
  return {
    mutation,
    submit,
    confirmation,
    close: () => setConfirmation(undefined),
  };
}

function ConfirmOperation({
  state,
}: {
  state: ReturnType<typeof useOperationSubmission>;
}) {
  const { confirmation, mutation, close } = state;
  const previousFocus = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root
      open={Boolean(confirmation)}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          className="card dialog"
          onOpenAutoFocus={() => {
            previousFocus.current =
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            previousFocus.current?.focus();
          }}
        >
          <Dialog.Title>{confirmation?.detail.action}</Dialog.Title>
          <Dialog.Description>
            <strong>{confirmation?.detail.subject}</strong>
            {" ? "}
            {confirmation?.detail.consequence}
          </Dialog.Description>
          <div className="operation-actions">
            <Dialog.Close asChild>
              <Button variant="secondary">Hủy</Button>
            </Dialog.Close>
            <Button
              disabled={mutation.isPending}
              onClick={() => {
                confirmation?.save();
                close();
              }}
            >
              Xác nhận
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function OperationFeedback({
  mutation,
}: {
  mutation: ReturnType<typeof useOperation>;
}) {
  return (
    <>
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
    </>
  );
}

export function OperationForm({
  submit,
  label,
  children,
  compact,
  confirm,
  onSuccess,
}: {
  submit: (form: FormData) => Operation;
  label: string;
  children: ReactNode;
  compact?: boolean;
  confirm?: (form: FormData) => Confirmation | undefined;
  onSuccess?: (result: unknown) => void;
}) {
  const state = useOperationSubmission();
  const { mutation } = state;
  const details = useRef<HTMLDetailsElement>(null);
  function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    state.submit(submit(values), confirm?.(values), (result) => {
      onSuccess?.(result);
      form.reset();
      if (details.current) {
        details.current.open = false;
        if (details.current.contains(document.activeElement))
          details.current.querySelector("summary")?.focus();
      }
    });
  }

  const form = (
    <form className="operation-form" onSubmit={handle}>
      <fieldset className="operation-fields" disabled={mutation.isPending}>
        {children}
        <Button type="submit">
          {mutation.isPending ? "Đang lưu…" : label}
        </Button>
      </fieldset>
      {!compact && <OperationFeedback mutation={mutation} />}
    </form>
  );
  return (
    <>
      {compact ? (
        <div className="compact-action">
          <details ref={details}>
            <summary>{label}</summary>
            {form}
          </details>
          <OperationFeedback mutation={mutation} />
        </div>
      ) : (
        form
      )}
      <ConfirmOperation state={state} />
    </>
  );
}

export function OperationButton({
  path,
  data = {},
  children,
  confirm,
}: {
  path: string;
  data?: object;
  children: ReactNode;
  confirm?: Confirmation;
}) {
  const state = useOperationSubmission();
  const { mutation } = state;
  return (
    <span className="operation-action">
      <Button
        variant="secondary"
        disabled={mutation.isPending}
        onClick={() => state.submit({ path, data }, confirm)}
      >
        {mutation.isPending ? "Đang lưu…" : children}
      </Button>
      <OperationFeedback mutation={mutation} />
      <ConfirmOperation state={state} />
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
  isoDate(value) + "T23:59:59+07:00";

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
