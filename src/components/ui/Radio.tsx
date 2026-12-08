"use client";

import { forwardRef, InputHTMLAttributes, useId } from "react";
import { cn } from "@/lib/utils";

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  containerClassName?: string;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ className, containerClassName, label, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "inline-flex cursor-pointer items-center gap-2.5 select-none",
          props.disabled && "cursor-not-allowed opacity-50",
          containerClassName
        )}
      >
        <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={inputId}
            type="radio"
            className={cn(
              "peer h-4 w-4 appearance-none rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] transition-colors checked:border-[#14232D] dark:checked:border-[#CFFF04]",
              className
            )}
            {...props}
          />
          <span className="pointer-events-none absolute h-2 w-2 scale-0 rounded-full bg-[#14232D] transition-transform peer-checked:scale-100 dark:bg-[#CFFF04]" />
        </span>
        {label ? <span className="text-sm text-[var(--text-primary)]">{label}</span> : null}
      </label>
    );
  }
);
Radio.displayName = "Radio";
