"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

export default function WriteArticlePage() {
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

  const { data: categories = [] } = useQuery({
    queryKey: ["categories", "public", "all"],
    queryFn: () => categoryService.listPublic(true),
  });

  const buildTranslations = () => {
    const list: any[] = [];
    if (enHeadline.trim() && enStandfirst.trim() && enBody.trim()) {
      list.push({
        locale: "EN",
        headline: enHeadline,
        standfirst: enStandfirst,
        bodyHtml: enBody,
        sourcesNotes: enSources || null,
      });
    }
    if (ruHeadline.trim() && ruStandfirst.trim() && ruBody.trim()) {
      list.push({
        locale: "RU",
        headline: ruHeadline,
        standfirst: ruStandfirst,
        bodyHtml: ruBody,
        sourcesNotes: ruSources || null,
      });
    }
    return list;
  };

  const handleSave = async (submitImmediately: boolean) => {
    const translations = buildTranslations();
    if (!categoryId) return toast.error("Please select a category");
    if (translations.length === 0) return toast.error("Complete at least one language (EN or RU)");
    if (submitImmediately && !originalityConfirmed) {
      return toast.error("Confirm originality and media rights before submitting");
    }

    setSaving(true);
    try {
      const created = await articleService.createDraft({
        categoryId,
        heroMediaId: heroMedia?.id ?? null,
        isPhotoStory,
        originalityConfirmed,
        translations,
      });
      if (submitImmediately) {
        await articleService.submitArticle(created.id);
        toast.success("Article submitted for review");
      } else {
        toast.success("Draft saved");
      }
      router.push(`/${locale}/dashboard/newsroom`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <h1 className="font-editorial text-2xl font-bold">Write Bilingual Article</h1>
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
            layoutId="editorLangTab"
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
          footerAction={
            <Link
              href={`/${locale}/dashboard/admin/categories`}
              className="flex w-full items-center justify-center bg-[#14232D] px-3 py-1.5 text-xs font-semibold text-[#CFFF04] hover:brightness-95 transition-all"
            >
              + Add Category
            </Link>
          }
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
            <RichTextEditor key="quill-en" value={enBody} onChange={setEnBody} placeholder="Write the English story..." />
          </div>
          <Input label="Sources & References (EN)" value={enSources} onChange={(e) => setEnSources(e.target.value)} />
        </div>
      ) : (
        <div key="RU" className="space-y-4">
          <Input label="Заголовок (RU) *" value={ruHeadline} onChange={(e) => setRuHeadline(e.target.value)} />
          <Input label="Лид / Краткое описание (RU) *" value={ruStandfirst} onChange={(e) => setRuStandfirst(e.target.value)} />
          <div>
            <label className="mb-1.5 block text-xs sm:text-sm font-medium">Текст статьи (RU) *</label>
            <RichTextEditor key="quill-ru" value={ruBody} onChange={setRuBody} placeholder="Напишите статью на русском..." />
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
          Save Draft
        </Button>
        <Button variant="primary" isLoading={saving} onClick={() => handleSave(true)}>
          Submit for Editorial Review
        </Button>
      </div>

      <MediaPickerModal
        isOpen={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        onSelect={(m) => setHeroMedia(m)}
      />
    </div>
  );
}
