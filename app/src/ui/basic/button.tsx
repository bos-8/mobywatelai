import { basicStyles, buttonSizes, buttonTones, cx } from "./styles";
import type { ComponentPropsWithRef } from "react";
import { Tooltip } from "./tooltip";
import type { TooltipPlacement } from "./tooltip-position";

export type ButtonProps = ComponentPropsWithRef<"button"> & {
  tone?: keyof typeof buttonTones;
  size?: keyof typeof buttonSizes;
  tooltip?: string;
  tooltipPlacement?: TooltipPlacement;
  tooltipTopLayer?: boolean;
};

export function Button({ type = "button", tone = "main", size = "md", className,
  tooltip, tooltipPlacement = "top", tooltipTopLayer = false, ...props }: ButtonProps) {
  const button = <button {...props} type={type} className={cx(
    basicStyles.button,
    buttonTones[tone], buttonSizes[size], className,
  )} />;
  return tooltip ? <Tooltip content={tooltip} placement={tooltipPlacement} topLayer={tooltipTopLayer}>{button}</Tooltip> : button;
}
