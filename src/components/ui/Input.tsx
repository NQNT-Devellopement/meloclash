import type { InputHTMLAttributes, ReactNode } from "react";
import { classNames } from "@/utils/classNames";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  icon?: ReactNode;
};

export function Input({ className, icon, ...props }: InputProps) {
  return (
    <label className="input-shell liquid-input">
      {icon}
      <input className={classNames("input", className)} {...props} />
    </label>
  );
}
