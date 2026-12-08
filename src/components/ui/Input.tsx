"use client";

import { forwardRef, InputHTMLAttributes, useId, useState } from "react";
import { Eye, EyeOff, Languages } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { adminService } from "@/services/admin.service";
import { getApiErrorMessage } from "@/lib/axios";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  containerClassName?: string;
  labelClassName?: string;
  translateDirection?: "EN_TO_RU" | "RU_TO_EN";
  onTranslated?: (translatedText: string) => void;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      containerClassName,
      labelClassName,
      label,
      error,
      helperText,
      type = "text",
      id,
      translateDirection,
      onTranslated,
      value,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const [showPassword, setShowPassword] = useState(false);
    const [translating, setTranslating] = useState(false);

    const isPassword = type === "password";
    const resolvedType = isPassword && showPassword ? "text" : type;

    const handleTranslate = async () => {
      const text = typeof value === "string" ? value.trim() : "";
      if (!text) {
        return toast.error(
          translateDirection === "EN_TO_RU" ? "Enter English text first" : "Enter Russian text first"
        );
      }
      if (!translateDirection || !onTranslated) return;

      setTranslating(true);
      try {
        const translated = await adminService.translateText({
          text,
          fromLocale: translateDirection === "EN_TO_RU" ? "EN" : "RU",
          toLocale: translateDirection === "EN_TO_RU" ? "RU" : "EN",
        });
        onTranslated(translated);
      } catch (err) {
        toast.error(getApiErrorMessage(err));
      } finally {
        setTranslating(false);
      }
    };

    return (
      <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
        {label || translateDirection ? (
          <div className="flex items-center justify-between gap-2">
            {label ? (
              <label
                htmlFor={inputId}
                className={cn(
                  "text-xs sm:text-sm font-medium text-[var(--text-primary)]",
                  labelClassName
                )}
              >
                {label}
              </label>
            ) : (
              <span />
            )}

            {translateDirection && onTranslated ? (
              <button
                type="button"
                onClick={handleTranslate}
                disabled={translating}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#14232D] hover:underline dark:text-[#CFFF04] cursor-pointer disabled:opacity-50"
              >
                <Languages className="h-3 w-3" />
                <span>
                  {translating
                    ? "Translating..."
                    : translateDirection === "EN_TO_RU"
                      ? "To RU"
                      : "To EN"}
                </span>
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="relative w-full">
          <input
            ref={ref}
            id={inputId}
            type={resolvedType}
            value={value}
            aria-invalid={Boolean(error)}
            className={cn(
              "w-full border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] transition-colors focus:border-[#14232D] focus:outline-none dark:focus:border-[#CFFF04] disabled:cursor-not-allowed disabled:opacity-50",
              isPassword && "pr-10",
              error && "border-red-600 focus:border-red-600",
              className
            )}
            {...props}
          />
          {isPassword ? (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          ) : null}
        </div>
        {error ? (
          <p className="text-xs text-red-600" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-[var(--text-secondary)]">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";
