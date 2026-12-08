import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ContainerProps {
  children: ReactNode;
  className?: string;
  fullWidthOnDesktop?: boolean;
}

export function Container({ children, className, fullWidthOnDesktop = false }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-0",
        !fullWidthOnDesktop && "lg:w-10/12",
        className
      )}
    >
      {children}
    </div>
  );
}
