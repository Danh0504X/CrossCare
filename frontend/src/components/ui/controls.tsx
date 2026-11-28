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
