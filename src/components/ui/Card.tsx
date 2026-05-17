import type { HTMLAttributes, ReactNode } from "react";
import { classNames } from "@/utils/classNames";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  padded?: boolean;
};

export function Card({ children, className, padded = true, ...props }: CardProps) {
  return (
    <div className={classNames("surface-card liquid-card", padded && "card-pad", className)} {...props}>
      {children}
    </div>
  );
}
