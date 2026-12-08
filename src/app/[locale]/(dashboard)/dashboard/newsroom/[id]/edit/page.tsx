"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { categoryService } from "@/services/category.service";
import { articleService } from "@/services/article.service";
import { getApiErrorMessage } from "@/lib/axios";
import { pickLocalizedName } from "@/lib/locale";
import { MediaItem } from "@/types";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { RichTextEditor } from "@/components/shared/RichTextEditor";
import { MediaPickerModal } from "@/components/shared/MediaPickerModal";

export default function EditArticlePage() {
  const params = useParams<{ id: string }>();
  const locale = useLocale();
  const router = useRouter();

  const [langTab, setLangTab] = useState("EN");
  const [categoryId, setCategoryId] = useState("");
  const [heroMedia, setHeroMedia] = useState<MediaItem | null>(null);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [originalityConfirmed, setOriginalityConfirmed] = useState(false);
  const [isPhotoStory, setIsPhotoStory] = useState(false);

  const [enHeadline, setEnHeadline] = useState("");
  const [enStandfirst, setEnStandfirst] = useState("");
  const [enBody, setEnBody] = useState("");
  const [enSources, setEnSources] = useState("");

  const [ruHeadline, setRuHeadline] = useState("");
  const [ruStandfirst, setRuStandfirst] = useState("");
  const [ruBody, setRuBody] = useState("");
  const [ruSources, setRuSources] = useState("");

  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);

  const { data: article, isLoading } = useQuery({
    queryKey: ["article", "preview", params.id],
    queryFn: () => articleService.getPreview(params.id),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories", "public", "all"],
    queryFn: () => categoryService.listPublic(true),
  });

  useEffect(() => {
    if (!article) return;
    setCategoryId(article.categoryId);
    setHeroMedia(article.heroMedia ?? null);
    setOriginalityConfirmed(article.originalityConfirmed);
    setIsPhotoStory(article.isPhotoStory);

    const en = article.translations.find((t) => t.locale === "EN");
    if (en) {
      setEnHeadline(en.headline);
      setEnStandfirst(en.standfirst);
      setEnBody(en.bodyHtml || "");
      setEnSources(en.sourcesNotes || "");
    }
    const ru = article.translations.find((t) => t.locale === "RU");
    if (ru) {
      setRuHeadline(ru.headline);
      setRuStandfirst(ru.standfirst);
      setRuBody(ru.bodyHtml || "");
      setRuSources(ru.sourcesNotes || "");
    }
  }, [article]);

  const handleAutoTranslate = async () => {
    const fromLocale = langTab === "EN" ? "EN" : "RU";
    const toLocale = fromLocale === "EN" ? "RU" : "EN";
    const headline = fromLocale === "EN" ? enHeadline : ruHeadline;
    const standfirst = fromLocale === "EN" ? enStandfirst : ruStandfirst;
    const bodyHtml = fromLocale === "EN" ? enBody : ruBody;
    const sourcesNotes = fromLocale === "EN" ? enSources : ruSources;

    if (!headline.trim() || !standfirst.trim() || !bodyHtml.trim()) {
      return toast.error(`Fill ${fromLocale} headline, standfirst, and body first`);
    }

    setTranslating(true);
    try {
      const res = await articleService.translateContent({
        fromLocale,
        toLocale,
        headline,
        standfirst,
        bodyHtml,
        sourcesNotes: sourcesNotes || null,
      });
      if (toLocale === "RU") {
        setRuHeadline(res.headline);
        setRuStandfirst(res.standfirst);
        setRuBody(res.bodyHtml);
        setRuSources(res.sourcesNotes || "");
      } else {
        setEnHeadline(res.headline);
        setEnStandfirst(res.standfirst);
        setEnBody(res.bodyHtml);
        setEnSources(res.sourcesNotes || "");
      }
      setLangTab(toLocale);
      toast.success(`Translated to ${toLocale}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (submitAfter: boolean) => {
    const translations: any[] = [];
    if (enHeadline.trim() && enStandfirst.trim() && enBody.trim()) {
      translations.push({
        locale: "EN",
        headline: enHeadline,
        standfirst: enStandfirst,
        bodyHtml: enBody,
        sourcesNotes: enSources || null,
      });
    }
    if (ruHeadline.trim() && ruStandfirst.trim() && ruBody.trim()) {
      translations.push({
        locale: "RU",
        headline: ruHeadline,
        standfirst: ruStandfirst,
        bodyHtml: ruBody,
        sourcesNotes: ruSources || null,
      });
    }
    if (!categoryId || translations.length === 0) {
      return toast.error("Category and at least one language are required");
    }

    setSaving(true);
    try {
      await articleService.updateArticle(params.id, {
        categoryId,
        heroMediaId: heroMedia?.id ?? null,
        isPhotoStory,
        originalityConfirmed,
        translations,
      });
      if (submitAfter) {
        await articleService.submitArticle(params.id);
        toast.success("Article updated and submitted");
      } else {
        toast.success("Changes saved");
      }
      router.push(`/${locale}/dashboard/newsroom`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return <p className="text-sm text-[var(--text-secondary)]">Loading article...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <h1 className="font-editorial text-2xl font-bold">Edit Article</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={translating}
            onClick={handleAutoTranslate}
          >
            {langTab === "EN" ? "Auto-Translate EN -> RU" : "Auto-Translate RU -> EN"}
          </Button>
          <Tabs
            layoutId="editArticleLangTab"
            activeTab={langTab}
            onChange={setLangTab}
            tabs={[
              { id: "EN", label: "English (EN)" },
              { id: "RU", label: "Russian (RU)" },
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Main Category *"
          placeholder="Select category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          options={categories.map((c) => ({
            label: pickLocalizedName(c, locale),
            value: c.id,
          }))}
        />

        <div className="flex flex-col gap-1.5">
          <span className="text-xs sm:text-sm font-medium">Featured Hero Image</span>
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" size="sm" onClick={() => setMediaModalOpen(true)}>
              {heroMedia ? "Change Image" : "Select / Upload Image"}
            </Button>
            {heroMedia ? (
              <div className="relative h-10 w-16 border border-[var(--border-color)]">
                <Image src={heroMedia.url} alt="Hero preview" fill className="object-cover" />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {langTab === "EN" ? (
        <div key="EN" className="space-y-4">
          <Input label="Headline (EN) *" value={enHeadline} onChange={(e) => setEnHeadline(e.target.value)} />
          <Input label="Standfirst / Summary (EN) *" value={enStandfirst} onChange={(e) => setEnStandfirst(e.target.value)} />
          <div>
            <label className="mb-1.5 block text-xs sm:text-sm font-medium">Article Body (EN) *</label>
            <RichTextEditor key="quill-edit-en" value={enBody} onChange={setEnBody} />
          </div>
          <Input label="Sources & References (EN)" value={enSources} onChange={(e) => setEnSources(e.target.value)} />
        </div>
      ) : (
        <div key="RU" className="space-y-4">
          <Input label="Заголовок (RU) *" value={ruHeadline} onChange={(e) => setRuHeadline(e.target.value)} />
          <Input label="Лид / Краткое описание (RU) *" value={ruStandfirst} onChange={(e) => setRuStandfirst(e.target.value)} />
          <div>
            <label className="mb-1.5 block text-xs sm:text-sm font-medium">Текст статьи (RU) *</label>
            <RichTextEditor key="quill-edit-ru" value={ruBody} onChange={setRuBody} />
          </div>
          <Input label="Источники (RU)" value={ruSources} onChange={(e) => setRuSources(e.target.value)} />
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-[var(--border-color)] pt-4">
        <Checkbox
          label="Mark as Photo Story"
          checked={isPhotoStory}
          onChange={(e) => setIsPhotoStory(e.target.checked)}
        />
        <Checkbox
          label="I confirm this journalism is original or properly attributed and all attached media has publishing rights."
          checked={originalityConfirmed}
          onChange={(e) => setOriginalityConfirmed(e.target.checked)}
        />
      </div>

      <div className="flex flex-wrap justify-end gap-3 pt-2">
        <Button variant="outline" isLoading={saving} onClick={() => handleSave(false)}>
          Save Changes
        </Button>
        {(article?.status === "DRAFT" || article?.status === "REVISION_REQUESTED") ? (
          <Button variant="primary" isLoading={saving} onClick={() => handleSave(true)}>
            Save & Submit
          </Button>
        ) : null}
      </div>

      <MediaPickerModal
        isOpen={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        onSelect={(m) => setHeroMedia(m)}
      />
    </div>
  );
}
