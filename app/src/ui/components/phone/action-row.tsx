import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { ChevronRight } from "react-bootstrap-icons";
import "./action-row.css";

export function PhoneActionRow({ icon, children, className, ...props }: ComponentPropsWithoutRef<"button"> & { icon: ReactNode }) {
  return <button {...props} type="button" className={`phone-action-row${className ? ` ${className}` : ""}`}>
    <span className="phone-action-icon" aria-hidden="true">{icon}</span><span className="phone-action-label">{children}</span><ChevronRight aria-hidden="true" />
  </button>;
}
