import type { ButtonHTMLAttributes, ReactNode } from "react";
import { classNames } from "@/utils/classNames";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  fullWidth?: boolean;
  variant?: ButtonVariant;
};

export function Button({ children, className, fullWidth, type = "button", variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={classNames("btn liquid-button", `btn-${variant}`, fullWidth && "btn-full", className)}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
