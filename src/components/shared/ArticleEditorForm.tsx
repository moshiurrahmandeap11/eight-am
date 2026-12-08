"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { categoryService } from "@/services/category.service";
import { articleService } from "@/services/article.service";
import { usePermission } from "@/hooks/usePermission";
import { getApiErrorMessage } from "@/lib/axios";
import { pickLocalizedName } from "@/lib/locale";
import { Article, MediaItem } from "@/types";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { RichTextEditor } from "@/components/shared/RichTextEditor";
import { MediaPickerModal } from "@/components/shared/MediaPickerModal";

export function ArticleEditorForm({ initialArticle }: { initialArticle?: Article }) {
  const locale = useLocale();
  const router = useRouter();
  const { user } = usePermission();

  const [draftId, setDraftId] = useState<string | null>(initialArticle?.id ?? null);
  const [langTab, setLangTab] = useState("EN");
  const [categoryId, setCategoryId] = useState(initialArticle?.categoryId || "");
  const [subcategoryId, setSubcategoryId] = useState(initialArticle?.subcategoryId || "");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    initialArticle?.tags?.map((t) => t.tag.id) || []
  );
  const [coAuthorIds, setCoAuthorIds] = useState<string[]>(
    initialArticle?.coAuthors?.map((c) => c.user.id) || []
  );
  const [heroMedia, setHeroMedia] = useState<MediaItem | null>(initialArticle?.heroMedia ?? null);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [originalityConfirmed, setOriginalityConfirmed] = useState(
    initialArticle?.originalityConfirmed ?? false
  );
  const [isPhotoStory, setIsPhotoStory] = useState(initialArticle?.isPhotoStory ?? false);
  const [embedUrl, setEmbedUrl] = useState(initialArticle?.embedUrl || "");
  const [suggestedPublishAt, setSuggestedPublishAt] = useState(
    initialArticle?.suggestedPublishAt ? initialArticle.suggestedPublishAt.slice(0, 16) : ""
  );

  const enInit = initialArticle?.translations.find((t) => t.locale === "EN");
  const ruInit = initialArticle?.translations.find((t) => t.locale === "RU");

  const [enHeadline, setEnHeadline] = useState(enInit?.headline || "");
  const [enStandfirst, setEnStandfirst] = useState(enInit?.standfirst || "");
  const [enBody, setEnBody] = useState(enInit?.bodyHtml || "");
  const [enSources, setEnSources] = useState(enInit?.sourcesNotes || "");
  const [enInterviewee, setEnInterviewee] = useState(enInit?.intervieweeNotes || "");
  const [enSeoTitle, setEnSeoTitle] = useState(enInit?.seoTitle || "");
  const [enSeoDesc, setEnSeoDesc] = useState(enInit?.seoDescription || "");

  const [ruHeadline, setRuHeadline] = useState(ruInit?.headline || "");
  const [ruStandfirst, setRuStandfirst] = useState(ruInit?.standfirst || "");
  const [ruBody, setRuBody] = useState(ruInit?.bodyHtml || "");
  const [ruSources, setRuSources] = useState(ruInit?.sourcesNotes || "");
  const [ruInterviewee, setRuInterviewee] = useState(ruInit?.intervieweeNotes || "");
  const [ruSeoTitle, setRuSeoTitle] = useState(ruInit?.seoTitle || "");
  const [ruSeoDesc, setRuSeoDesc] = useState(ruInit?.seoDescription || "");

  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<string>("");
  const mountedRef = useRef(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories", "public", "all"],
    queryFn: () => categoryService.listPublic(true),
  });

  const { data: tags = [] } = useQuery({
    queryKey: ["tags", "active"],
    queryFn: () => categoryService.listTags(true),
  });

  const { data: contributors = [] } = useQuery({
    queryKey: ["articles", "contributors"],
    queryFn: () => articleService.listContributors(),
  });

  const parentCategories = useMemo(
    () => categories.filter((c) => !c.parentId),
    [categories]
  );

  const subCategories = useMemo(() => {
    const selected = categories.find((c) => c.id === categoryId);
    if (selected?.children?.length) return selected.children;
    return categories.filter((c) => c.parentId === categoryId);
  }, [categories, categoryId]);

  const buildTranslations = () => {
    const list: any[] = [];
    if (enHeadline.trim().length >= 3 && enStandfirst.trim().length >= 5 && enBody.trim().length >= 10) {
      list.push({
        locale: "EN",
        headline: enHeadline.trim(),
        standfirst: enStandfirst.trim(),
        bodyHtml: enBody,
        sourcesNotes: enSources || null,
        intervieweeNotes: enInterviewee || null,
        seoTitle: enSeoTitle || null,
        seoDescription: enSeoDesc || null,
      });
    }
    if (ruHeadline.trim().length >= 3 && ruStandfirst.trim().length >= 5 && ruBody.trim().length >= 10) {
      list.push({
        locale: "RU",
        headline: ruHeadline.trim(),
        standfirst: ruStandfirst.trim(),
        bodyHtml: ruBody,
        sourcesNotes: ruSources || null,
        intervieweeNotes: ruInterviewee || null,
        seoTitle: ruSeoTitle || null,
        seoDescription: ruSeoDesc || null,
      });
    }
    return list;
  };

  // Debounced Draft Autosave (only when editing or creating a DRAFT)
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    if (initialArticle && initialArticle.status !== "DRAFT" && initialArticle.status !== "REVISION_REQUESTED") {
      return;
    }

    const translations = buildTranslations();
    if (!categoryId || translations.length === 0) return;

    const timer = setTimeout(async () => {
      setAutosaveStatus("Autosaving...");
      try {
        const payload = {
          categoryId,
          subcategoryId: subcategoryId || null,
          heroMediaId: heroMedia?.id ?? null,
          isPhotoStory,
          originalityConfirmed,
          embedUrl: embedUrl.trim() || null,
          suggestedPublishAt: suggestedPublishAt ? new Date(suggestedPublishAt).toISOString() : null,
          tagIds: selectedTagIds,
          coAuthorIds,
          translations,
        };
        if (draftId) {
          await articleService.updateArticle(draftId, payload);
        } else {
          const created = await articleService.createDraft({ ...payload, autoTranslate: false });
          setDraftId(created.id);
        }
        setAutosaveStatus(`Saved at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      } catch {
        setAutosaveStatus("Autosave skipped");
      }
    }, 3000);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    categoryId,
    subcategoryId,
    heroMedia?.id,
    isPhotoStory,
    originalityConfirmed,
    embedUrl,
    suggestedPublishAt,
    selectedTagIds,
    coAuthorIds,
    enHeadline,
    enStandfirst,
    enBody,
    enSources,
    enInterviewee,
    enSeoTitle,
    enSeoDesc,
    ruHeadline,
    ruStandfirst,
    ruBody,
    ruSources,
    ruInterviewee,
    ruSeoTitle,
    ruSeoDesc,
  ]);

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

  const handleSave = async (submitImmediately: boolean) => {
    const translations = buildTranslations();
    if (!categoryId) return toast.error("Please select a category");
    if (translations.length === 0) return toast.error("Complete at least one language (EN or RU)");
    if (submitImmediately && !originalityConfirmed) {
      return toast.error("Confirm originality and media rights before submitting");
    }

    setSaving(true);
    try {
      const payload = {
        categoryId,
        subcategoryId: subcategoryId || null,
        heroMediaId: heroMedia?.id ?? null,
        isPhotoStory,
        originalityConfirmed,
        embedUrl: embedUrl.trim() || null,
        suggestedPublishAt: suggestedPublishAt ? new Date(suggestedPublishAt).toISOString() : null,
        tagIds: selectedTagIds,
        coAuthorIds,
        translations,
      };

      const targetId = draftId
        ? (await articleService.updateArticle(draftId, payload)).id
        : (await articleService.createDraft(payload)).id;

      if (submitImmediately) {
        await articleService.submitArticle(targetId);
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

  const toggleSelection = (id: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-bold">
            {initialArticle ? "Edit Article" : "Write Bilingual Article"}
          </h1>
          {autosaveStatus ? (
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{autosaveStatus}</p>
          ) : null}
        </div>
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

      {/* Category, Subcategory, Hero Image, Embed, Suggested Date */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Select
          label="Main Category *"
          placeholder="Select category"
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setSubcategoryId("");
          }}
          options={parentCategories.map((c) => ({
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

        <Select
          label="Subcategory (Optional)"
          placeholder={subCategories.length ? "Select subcategory" : "No subcategories"}
          value={subcategoryId}
          onChange={(e) => setSubcategoryId(e.target.value)}
          options={subCategories.map((c) => ({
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

        <Input
          type="url"
          label="Video / Audio Embed URL (Optional)"
          placeholder="https://www.youtube.com/embed/..."
          value={embedUrl}
          onChange={(e) => setEmbedUrl(e.target.value)}
        />

        <Input
          type="datetime-local"
          label="Suggested Publication Date (Optional)"
          value={suggestedPublishAt}
          onChange={(e) => setSuggestedPublishAt(e.target.value)}
        />
      </div>

      {/* Tags */}
      {tags.length > 0 ? (
        <div>
          <span className="mb-2 block text-xs sm:text-sm font-medium">Topic Tags</span>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const selected = selectedTagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleSelection(tag.id, selectedTagIds, setSelectedTagIds)}
                  className={`border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? "border-[#14232D] bg-[#14232D] text-[#CFFF04] dark:border-[#CFFF04] dark:bg-[#CFFF04] dark:text-[#14232D]"
                      : "border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {pickLocalizedName(tag, locale)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Co-authors */}
      {contributors.filter((c) => c.id !== user?.id).length > 0 ? (
        <div>
          <span className="mb-2 block text-xs sm:text-sm font-medium">Co-Authors (Optional)</span>
          <div className="flex flex-wrap gap-2">
            {contributors
              .filter((c) => c.id !== user?.id)
              .map((c) => {
                const selected = coAuthorIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleSelection(c.id, coAuthorIds, setCoAuthorIds)}
                    className={`border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? "border-[#14232D] bg-[#14232D] text-white dark:border-[#CFFF04] dark:bg-[#CFFF04] dark:text-[#14232D]"
                        : "border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {c.displayName}
                  </button>
                );
              })}
          </div>
        </div>
      ) : null}

      {/* Language Editor */}
      {langTab === "EN" ? (
        <div key="EN" className="space-y-4">
          <Input label="Headline (EN) *" value={enHeadline} onChange={(e) => setEnHeadline(e.target.value)} />
          <Input label="Standfirst / Summary (EN) *" value={enStandfirst} onChange={(e) => setEnStandfirst(e.target.value)} />
          <div>
            <label className="mb-1.5 block text-xs sm:text-sm font-medium">Article Body (EN) *</label>
            <RichTextEditor key="quill-en" value={enBody} onChange={setEnBody} placeholder="Write the English story..." />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Sources & References (EN)" value={enSources} onChange={(e) => setEnSources(e.target.value)} />
            <Input
              label="Interviewee & Verification Notes (EN)"
              value={enInterviewee}
              onChange={(e) => setEnInterviewee(e.target.value)}
            />
            <Input
              label="SEO Title (Optional, EN)"
              value={enSeoTitle}
              onChange={(e) => setEnSeoTitle(e.target.value)}
            />
            <Input
              label="SEO Description (Optional, EN)"
              value={enSeoDesc}
              onChange={(e) => setEnSeoDesc(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div key="RU" className="space-y-4">
          <Input label="Заголовок (RU) *" value={ruHeadline} onChange={(e) => setRuHeadline(e.target.value)} />
          <Input label="Лид / Краткое описание (RU) *" value={ruStandfirst} onChange={(e) => setRuStandfirst(e.target.value)} />
          <div>
            <label className="mb-1.5 block text-xs sm:text-sm font-medium">Текст статьи (RU) *</label>
            <RichTextEditor key="quill-ru" value={ruBody} onChange={setRuBody} placeholder="Напишите статью на русском..." />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Источники (RU)" value={ruSources} onChange={(e) => setRuSources(e.target.value)} />
            <Input
              label="Заметки о проверке и интервью (RU)"
              value={ruInterviewee}
              onChange={(e) => setRuInterviewee(e.target.value)}
            />
            <Input
              label="SEO заголовок (RU)"
              value={ruSeoTitle}
              onChange={(e) => setRuSeoTitle(e.target.value)}
            />
            <Input
              label="SEO описание (RU)"
              value={ruSeoDesc}
              onChange={(e) => setRuSeoDesc(e.target.value)}
            />
          </div>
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
        {(!initialArticle || initialArticle.status === "DRAFT" || initialArticle.status === "REVISION_REQUESTED") ? (
          <Button variant="primary" isLoading={saving} onClick={() => handleSave(true)}>
            Submit for Editorial Review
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
