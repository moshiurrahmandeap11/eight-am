"use client";

import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/services/admin.service";
import { Container } from "@/components/ui/Container";

export default function PolicyPage() {
  const params = useParams<{ slug: string }>();
  const locale = useLocale();

  const { data, isLoading } = useQuery({
    queryKey: ["policy", params.slug],
    queryFn: () => adminService.getPolicyPage(params.slug),
  });

  if (isLoading) {
    return (
      <Container className="py-8">
        <p className="text-sm text-[var(--text-secondary)]">Loading...</p>
      </Container>
    );
  }

  if (!data) {
    return (
      <Container className="py-12 text-center text-sm text-[var(--text-secondary)]">
        Page not found.
      </Container>
    );
  }

  const title = locale === "ru" ? data.titleRu : data.titleEn;
  const body = locale === "ru" ? data.bodyHtmlRu : data.bodyHtmlEn;

  return (
    <Container className="py-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-editorial text-3xl font-bold border-b-2 border-[#14232D] pb-3 dark:border-[#CFFF04]">
          {title}
        </h1>
        <div
          className="article-prose mt-6"
          dangerouslySetInnerHTML={{ __html: body }}
        />
      </div>
    </Container>
  );
}
