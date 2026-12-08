"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Article } from "@/types";
import { pickTranslation } from "@/lib/locale";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";

interface ArticlePreviewModalProps {
  article: Article | null;
  onClose: () => void;
}

export function ArticlePreviewModal({ article, onClose }: ArticlePreviewModalProps) {
  const locale = useLocale();
  const [previewLang, setPreviewLang] = useState(locale.toUpperCase() === "RU" ? "RU" : "EN");

  useEffect(() => {
    setPreviewLang(locale.toUpperCase() === "RU" ? "RU" : "EN");
  }, [article?.id, locale]);

  const previewTr = article ? pickTranslation(article.translations, previewLang) : null;

  return (
    <Modal
      isOpen={Boolean(article)}
      onClose={onClose}
      title="Article Preview"
      className="max-w-3xl"
    >
      {article && previewTr ? (
        <div className="flex w-full min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
            <Badge variant={article.status === "PUBLISHED" ? "lime" : "navy"}>
              {article.status}
            </Badge>
            <Tabs
              layoutId="sharedPreviewLangTab"
              activeTab={previewLang}
              onChange={setPreviewLang}
              tabs={[
                { id: "EN", label: "English" },
                { id: "RU", label: "Russian" },
              ]}
            />
          </div>

          <h2 className="font-editorial text-2xl font-bold break-words">
            {previewTr.headline}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] break-words">
            {previewTr.standfirst}
          </p>

          {article.heroMedia?.url ? (
            <div className="relative aspect-[16/9] max-h-72 w-full overflow-hidden bg-[var(--bg-secondary)]">
              <Image
                src={article.heroMedia.url}
                alt={previewTr.headline}
                fill
                className="object-cover"
              />
            </div>
          ) : null}

          <div
            className="article-prose flex w-full min-w-0 flex-col flex-wrap border-t border-[var(--border-color)] pt-4"
            dangerouslySetInnerHTML={{
              __html: (previewTr.bodyHtml || "").replace(/&nbsp;|\u00a0/g, " "),
            }}
          />
        </div>
      ) : null}
    </Modal>
  );
}
