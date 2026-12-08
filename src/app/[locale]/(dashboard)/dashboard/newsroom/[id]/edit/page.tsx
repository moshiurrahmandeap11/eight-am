"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { articleService } from "@/services/article.service";
import { ArticleEditorForm } from "@/components/shared/ArticleEditorForm";

export default function EditArticlePage() {
  const params = useParams<{ id: string }>();

  const { data: article, isLoading } = useQuery({
    queryKey: ["article", "preview", params.id],
    queryFn: () => articleService.getPreview(params.id),
  });

  if (isLoading) {
    return <p className="text-sm text-[var(--text-secondary)]">Loading article...</p>;
  }

  if (!article) {
    return <p className="text-sm text-[var(--text-secondary)]">Article not found.</p>;
  }

  return <ArticleEditorForm initialArticle={article} />;
}
