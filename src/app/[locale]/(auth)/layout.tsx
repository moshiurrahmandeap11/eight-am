"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useAuth } from "@/components/providers/AuthProvider";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const isVerifyEmail = pathname.includes("/verify-email");

  useEffect(() => {
    if (!isLoading && user && !isVerifyEmail) {
      router.replace(`/${locale}/dashboard`);
    }
  }, [isLoading, user, isVerifyEmail, locale, router]);

  if (!isVerifyEmail && (isLoading || user)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
        <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#14232D] border-t-transparent dark:border-[#CFFF04]" />
      </div>
    );
  }

  return <>{children}</>;
}
