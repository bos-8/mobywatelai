import type { ComponentPropsWithRef } from "react";
import { cx } from "@/ui/basic/styles";

export function PhoneIconButton({ label, notification = false, children, className, type = "button", ...props }: ComponentPropsWithRef<"button"> & {
  label: string;
  notification?: boolean;
}) {
  return <button {...props} type={type} className={cx("phone-icon", className)} aria-label={label}>
    {children}
    {notification && <span className="phone-notification-dot" aria-hidden="true" />}
  </button>;
}
