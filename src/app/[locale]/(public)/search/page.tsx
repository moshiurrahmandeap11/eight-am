"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { articleService } from "@/services/article.service";
import { categoryService } from "@/services/category.service";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { ArticleCard } from "@/components/shared/ArticleCard";
import { pickLocalizedName } from "@/lib/locale";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "latest");
  const [page, setPage] = useState(1);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories", "public"],
    queryFn: () => categoryService.listPublic(false),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["articles", "search", q, category, sort, page],
    queryFn: () =>
      articleService.searchPublic({
        q: q || undefined,
        category: category || undefined,
        tag: searchParams.get("tag") || undefined,
        sort,
        page,
        limit: 12,
      }),
  });

  return (
    <Container className="py-8">
      <h1 className="font-editorial text-3xl font-bold border-b-2 border-[#14232D] pb-3 dark:border-[#CFFF04]">
        Search & Archive
      </h1>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Input
          placeholder="Search headlines, authors, topics..."
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          containerClassName="sm:col-span-2"
        />
        <Select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          placeholder="All Sections"
          options={categories.map((c) => ({
            label: pickLocalizedName(c, locale),
            value: c.slug,
          }))}
        />
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          options={[
            { label: "Latest First", value: "latest" },
            { label: "Most Read", value: "most_read" },
          ]}
        />
      </div>

      <div className="mt-8">
        {isLoading ? (
          <p className="text-sm text-[var(--text-secondary)]">Searching...</p>
        ) : (data?.data || []).length === 0 ? (
          <p className="border border-[var(--border-color)] p-8 text-center text-sm text-[var(--text-secondary)]">
            No matching stories found.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.data || []).map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>

      {data?.meta && data.meta.totalPages > 1 ? (
        <div className="mt-8 flex justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="self-center text-xs text-[var(--text-secondary)]">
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
