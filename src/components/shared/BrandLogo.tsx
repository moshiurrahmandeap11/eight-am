import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  onDarkBg?: boolean;
  priority?: boolean;
}

const SIZE_CLASSES = {
  sm: "h-7",
  md: "h-9 sm:h-10",
  lg: "h-10 sm:h-12",
} as const;

export function BrandLogo({
  className,
  size = "lg",
  onDarkBg = false,
  priority = false,
}: BrandLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center",
        onDarkBg ? "bg-white px-2 py-0.5" : "dark:bg-white dark:px-1.5 dark:py-0.5",
        className
      )}
    >
      <Image
        src="/logo.jpg"
        alt="STNN reports"
        width={2000}
        height={666}
        priority={priority}
        className={cn("w-auto object-contain", SIZE_CLASSES[size])}
      />
    </span>
  );
}
