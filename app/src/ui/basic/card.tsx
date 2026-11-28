import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";
import { cx } from "./styles";
import "./card.css";

export type CardAppearance = Pick<CSSProperties, "backgroundColor" | "backgroundImage" | "color">;
export type CardProps = Omit<ComponentPropsWithRef<"button">, "title" | "children"> & {
  title: ReactNode;
  icon?: ReactNode;
  trailing?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  appearance?: CardAppearance;
};

/** Clickable card; content slots must not contain interactive controls. */
export function Card({ title, icon, trailing, footer, children, appearance, className, style, type = "button", ...props }: CardProps) {
  return <button {...props} type={type} className={cx("ui-card", className)} style={{ ...appearance, ...style }}>
    <span className="ui-card-header">
      {icon && <span className="ui-card-icon" aria-hidden="true">{icon}</span>}
      <span className="ui-card-title">{title}</span>
      {trailing && <span className="ui-card-trailing" aria-hidden="true">{trailing}</span>}
    </span>
    {children != null && <span className="ui-card-content">{children}</span>}
    {footer != null && <span className="ui-card-footer">{footer}</span>}
  </button>;
}

export type CardField = { label: string; value: ReactNode };

export function CardFields({ fields }: { fields: readonly CardField[] }) {
  return <span className="ui-card-fields">{fields.map(field => <span key={field.label}>
    <small>{field.label}</small><strong>{field.value}</strong>
  </span>)}</span>;
}
