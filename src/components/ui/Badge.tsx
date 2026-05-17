import type { HTMLAttributes, ReactNode } from "react";
import { classNames } from "@/utils/classNames";

type BadgeTone = "default" | "blue" | "rose" | "mint";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  tone?: BadgeTone;
};

export function Badge({ children, className, tone = "default", ...props }: BadgeProps) {
  return (
    <span className={classNames("badge liquid-badge", tone !== "default" && `badge-${tone}`, className)} {...props}>
      {children}
    </span>
  );
}
