"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { categoryService } from "@/services/category.service";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { ArticleCard } from "@/components/shared/ArticleCard";
import { pickLocalizedName } from "@/lib/locale";

export default function CategoryPage() {
  const params = useParams<{ slug: string }>();
  const locale = useLocale();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["category", params.slug, page],
    queryFn: () => categoryService.getBySlug(params.slug, page),
  });

  if (isLoading) {
    return (
      <Container className="py-8">
        <Skeleton className="h-12 w-64 mb-6" />
        <Skeleton className="h-80 w-full" />
      </Container>
    );
  }

  if (!data) {
    return (
      <Container className="py-12 text-center text-sm text-[var(--text-secondary)]">
        Category not found.
      </Container>
    );
  }

  const desc = locale === "ru" ? data.category.descriptionRu : data.category.descriptionEn;

  return (
    <Container className="py-8">
      <div className="border-b-2 border-[#14232D] pb-4 dark:border-[#CFFF04]">
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold">
          {pickLocalizedName(data.category, locale)}
        </h1>
        {desc ? <p className="mt-2 text-sm text-[var(--text-secondary)]">{desc}</p> : null}
      </div>

      {data.featured ? (
        <div className="mt-8 border-b border-[var(--border-color)] pb-8">
          <ArticleCard article={data.featured} variant="lead" />
        </div>
      ) : null}

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.articles
          .filter((a) => a.id !== data.featured?.id)
          .map((story) => (
            <ArticleCard key={story.id} article={story} />
          ))}
      </div>

      {data.meta.totalPages > 1 ? (
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-[var(--text-secondary)]">
            {page} / {data.meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </Container>
  );
}
