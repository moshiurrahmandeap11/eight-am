"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { DashboardSidebar } from "@/components/shared/DashboardSidebar";
import { usePermission } from "@/hooks/usePermission";
import { Skeleton } from "@/components/ui/Skeleton";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = usePermission();
  const locale = useLocale();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/${locale}/login`);
    }
  }, [isLoading, isAuthenticated, locale, router]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-6">
        <Container>
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Skeleton className="h-64 lg:col-span-3" />
              <Skeleton className="h-96 lg:col-span-9" />
            </div>
          ) : !isAuthenticated ? (
            <div className="border border-[var(--border-color)] p-8 text-center space-y-4">
              <p className="text-sm text-[var(--text-secondary)]">
                Please sign in to access your workspace.
              </p>
              <Link href={`/${locale}/login`}>
                <Button size="sm">Sign In</Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col border border-[var(--border-color)] bg-[var(--bg-primary)] lg:flex-row">
              <DashboardSidebar />
              <div className="min-w-0 flex-1 p-4 sm:p-6">{children}</div>
            </div>
          )}
        </Container>
      </main>
      <Footer />
    </div>
  );
}
