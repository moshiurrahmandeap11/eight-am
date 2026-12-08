"use client";

import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { articleService } from "@/services/article.service";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { ArticleCard } from "@/components/shared/ArticleCard";

export function AuthorPortfolioClient() {
  const params = useParams<{ id: string }>();
  const locale = useLocale();

  const { data, isLoading } = useQuery({
    queryKey: ["author", params.id],
    queryFn: () => articleService.getAuthorPortfolio(params.id),
  });

  if (isLoading) {
    return (
      <Container className="py-8">
        <p className="text-sm text-[var(--text-secondary)]">Loading author portfolio...</p>
      </Container>
    );
  }

  if (!data?.author) {
    return (
      <Container className="py-12 text-center text-sm text-[var(--text-secondary)]">
        Author not found.
      </Container>
    );
  }

  const { author, articles } = data;
  const bio = locale === "ru" ? author.profile?.bioRu : author.profile?.bioEn;

  return (
    <Container className="py-8">
      <div className="border-b-2 border-[#14232D] pb-6 dark:border-[#CFFF04]">
        <div className="flex flex-wrap items-center gap-3">
          {author.profile?.portraitUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={author.profile.portraitUrl}
              alt={author.displayName}
              className="h-16 w-16 border border-[var(--border-color)] object-cover"
            />
          ) : null}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-editorial text-3xl font-bold">{author.displayName}</h1>
              {author.isVerifiedContributor ? <Badge variant="lime">Verified Contributor</Badge> : null}
            </div>
            {author.profile?.roleTitle || author.profile?.department ? (
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {[author.profile?.roleTitle, author.profile?.department].filter(Boolean).join(" · ")}
              </p>
            ) : null}
          </div>
        </div>
        {bio ? <p className="mt-3 max-w-2xl text-sm text-[var(--text-primary)]">{bio}</p> : null}
        {author.profile?.languages || author.profile?.areasOfInterest ? (
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
            {author.profile?.languages ? <span>Languages: {author.profile.languages}</span> : null}
            {author.profile?.areasOfInterest ? (
              <span>Beats: {author.profile.areasOfInterest}</span>
            ) : null}
          </div>
        ) : null}
      </div>

      <h2 className="mt-8 mb-4 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
        Published Stories ({articles.length})
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </Container>
  );
}
