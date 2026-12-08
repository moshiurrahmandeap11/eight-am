"use client";

import { useEffect, useId, useRef, useState } from "react";
import { UploadCloud, X } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

interface ImageDropzoneProps {
  label?: string;
  value: File | null;
  onChange: (file: File | null) => void;
  accept?: string[];
  maxSizeMb?: number;
  className?: string;
}

const DEFAULT_ACCEPT = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/avif"];

export function ImageDropzone({
  label = "Image File",
  value,
  onChange,
  accept = DEFAULT_ACCEPT,
  maxSizeMb = 10,
  className,
}: ImageDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!value) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(value);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!accept.includes(file.type)) {
      toast.error("Unsupported file format. Use JPEG, PNG, WebP, or AVIF.");
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      toast.error(`File exceeds ${maxSizeMb}MB limit.`);
      return;
    }
    onChange(file);
  };

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {label ? (
        <span className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
          {label} (Max {maxSizeMb}MB)
        </span>
      ) : null}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept.join(",")}
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="sr-only"
      />

      {previewUrl && value ? (
        <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-2">
          <div className="relative aspect-[16/9] max-h-52 w-full overflow-hidden bg-[var(--bg-primary)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt={value.name}
              className="h-full w-full object-contain"
            />
            <button
              type="button"
              onClick={() => {
                onChange(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              aria-label="Remove selected image"
              className="absolute right-2 top-2 bg-[#14232D] p-1 text-white hover:bg-black cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="truncate">{value.name}</span>
            <span>{(value.size / 1024).toFixed(1)} KB</span>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed px-4 py-7 text-center transition-colors",
            isDragging
              ? "border-[#14232D] bg-[var(--bg-secondary)] dark:border-[#CFFF04]"
              : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:bg-[var(--bg-secondary)]"
          )}
        >
          <UploadCloud className="h-6 w-6 text-[var(--text-secondary)]" />
          <div className="text-xs sm:text-sm text-[var(--text-primary)]">
            <span className="font-semibold underline">Click to upload</span> or drag and drop
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            JPEG, PNG, WebP, or AVIF up to {maxSizeMb}MB
          </p>
        </label>
      )}
    </div>
  );
}
