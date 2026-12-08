"use client";

import { ReactNode, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  dropdownClassName?: string;
  id?: string;
  footerAction?: ReactNode;
  onChange?: (e: { target: { value: string } }) => void;
}

export function Select({
  className,
  containerClassName,
  dropdownClassName,
  label,
  error,
  options,
  placeholder = "Select an option",
  value,
  defaultValue = "",
  disabled = false,
  id,
  footerAction,
  onChange,
}: SelectProps) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const containerRef = useRef<HTMLDivElement>(null);

  const [internalValue, setInternalValue] = useState(defaultValue);
  const [isOpen, setIsOpen] = useState(false);

  const currentValue = value !== undefined ? value : internalValue;
  const selectedOption = options.find((opt) => opt.value === currentValue);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSelect = (opt: SelectOption) => {
    if (opt.disabled) return;
    if (value === undefined) setInternalValue(opt.value);
    onChange?.({ target: { value: opt.value } });
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={cn("relative flex w-full flex-col gap-1.5", containerClassName)}>
      {label ? (
        <label
          htmlFor={selectId}
          className="text-xs sm:text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
      ) : null}

      <button
        id={selectId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={cn(
          "flex w-full items-center justify-between gap-2 border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-left text-sm transition-colors cursor-pointer focus:border-[#14232D] focus:outline-none dark:focus:border-[#CFFF04] disabled:cursor-not-allowed disabled:opacity-50",
          isOpen && "border-[#14232D] dark:border-[#CFFF04]",
          error && "border-red-600",
          className
        )}
      >
        <span
          className={cn(
            "truncate",
            selectedOption ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200",
            isOpen && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={cn(
              "absolute left-0 top-full z-50 mt-1 max-h-60 w-full overflow-y-auto border border-[var(--border-color)] bg-[var(--bg-primary)] py-1 shadow-lg",
              dropdownClassName
            )}
          >
            {placeholder ? (
              <li
                role="option"
                aria-selected={currentValue === ""}
                onClick={() => handleSelect({ label: placeholder, value: "" })}
                className={cn(
                  "flex cursor-pointer items-center justify-between px-3 py-2 text-sm transition-colors",
                  currentValue === ""
                    ? "bg-[var(--bg-secondary)] font-medium text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                <span className="truncate">{placeholder}</span>
              </li>
            ) : null}

            {options.map((opt) => {
              const isSelected = opt.value === currentValue;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled}
                  onClick={() => handleSelect(opt)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between px-3 py-2 text-sm transition-colors",
                    opt.disabled && "cursor-not-allowed opacity-40",
                    isSelected
                      ? "bg-[#14232D] font-medium text-white dark:bg-[#CFFF04] dark:text-[#14232D]"
                      : "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
                </li>
              );
            })}

            {footerAction ? (
              <li className="mt-1 border-t border-[var(--border-color)] px-2 pt-1.5 pb-1">
                {footerAction}
              </li>
            ) : null}
          </motion.ul>
        ) : null}
      </AnimatePresence>

      {error ? (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
