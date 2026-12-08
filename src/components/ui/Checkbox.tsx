"use client";

import { forwardRef, InputHTMLAttributes, useId } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  description?: string;
  containerClassName?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, containerClassName, label, description, id, checked, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "inline-flex cursor-pointer items-start gap-2.5 select-none",
          props.disabled && "cursor-not-allowed opacity-50",
          containerClassName
        )}
      >
        <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            className={cn(
              "peer h-4 w-4 appearance-none border border-[var(--border-color)] bg-[var(--bg-primary)] transition-colors checked:border-[#14232D] checked:bg-[#14232D] dark:checked:border-[#CFFF04] dark:checked:bg-[#CFFF04]",
              className
            )}
            {...props}
          />
          <Check className="pointer-events-none absolute h-3 w-3 text-white opacity-0 transition-opacity peer-checked:opacity-100 dark:text-[#14232D]" />
        </span>
        {(label || description) && (
          <span className="flex flex-col">
            {label ? (
              <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>
            ) : null}
            {description ? (
              <span className="text-xs text-[var(--text-secondary)]">{description}</span>
            ) : null}
          </span>
        )}
      </label>
    );
  }
);
Checkbox.displayName = "Checkbox";
