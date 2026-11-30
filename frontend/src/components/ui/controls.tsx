import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";

export function Button({
  variant = "primary",
  asChild,
  className = "",
  ...props
}: ComponentProps<"button"> & {
  variant?: "primary" | "secondary";
  asChild?: boolean;
}) {
  const Component = asChild ? Slot : "button";
  return (
    <Component className={`button button-${variant} ${className}`} {...props} />
  );
}

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`control ${className}`} {...props} />;
}

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return <select className={`control ${className}`} {...props} />;
}

export function isoDate(value: FormDataEntryValue | null) {
  const parts =
    typeof value === "string" && /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!parts || parts[3] === "0000") return "";
  const iso = [parts[3], parts[2], parts[1]].join("-");
  const day = new Date(iso + "T00:00:00Z");
  return Number.isFinite(day.getTime()) &&
    day.toISOString().slice(0, 10) === iso
    ? iso
    : "";
}

export function DateInput({
  name,
  required,
}: {
  name: string;
  required?: boolean;
}) {
  return (
    <Input
      name={name}
      required={required}
      placeholder="ngày/tháng/năm"
      title="Nhập ngày theo dd/mm/yyyy"
      maxLength={10}
      onChange={({ currentTarget }) => {
        currentTarget.setCustomValidity(
          !currentTarget.value || isoDate(currentTarget.value)
            ? ""
            : "Nhập ngày hợp lệ theo dd/mm/yyyy.",
        );
      }}
    />
  );
}
