"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { articleService } from "@/services/article.service";
import { homepageService } from "@/services/homepage.service";
import { pickTranslation } from "@/lib/locale";
import { getApiErrorMessage } from "@/lib/axios";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";

export default function HomepageCurationPage() {
  const locale = useLocale();
  const [moduleType, setModuleType] = useState("LEAD_STORY");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [breakingId, setBreakingId] = useState("");

  const { data: pubRes } = useQuery({
    queryKey: ["articles", "published", "curation"],
    queryFn: () => articleService.searchPublic({ limit: 50 }),
  });

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const saveModule = async () => {
    try {
      await homepageService.setModule({ moduleType, articleIds: selectedIds });
      toast.success("Homepage module updated");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const updateBreaking = async (isActive: boolean) => {
    try {
      await homepageService.toggleBreaking({ isActive, articleId: breakingId || undefined });
      toast.success(isActive ? "Breaking banner activated" : "Breaking banner cleared");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const published = pubRes?.data || [];

  return (
    <div className="space-y-8">
      <h1 className="font-editorial text-2xl font-bold border-b border-[var(--border-color)] pb-3">
        Homepage Curation
      </h1>

      {/* Breaking News Control */}
      <div className="space-y-3 border border-[var(--border-color)] p-4">
        <h2 className="text-sm font-bold uppercase tracking-wider">Breaking News Banner</h2>
        <div className="flex flex-wrap items-end gap-3">
          <Select
            label="Select Urgent Story"
            placeholder="Choose published story"
            value={breakingId}
            onChange={(e) => setBreakingId(e.target.value)}
            containerClassName="flex-1 min-w-[240px]"
            options={published.map((a) => ({
              label: pickTranslation(a.translations, locale)?.headline || a.slug,
              value: a.id,
            }))}
          />
          <Button variant="accent" size="sm" onClick={() => updateBreaking(true)} disabled={!breakingId}>
            Activate Breaking
          </Button>
          <Button variant="outline" size="sm" onClick={() => updateBreaking(false)}>
            Deactivate
          </Button>
        </div>
      </div>

      {/* Module Selector */}
      <div className="space-y-4">
        <Select
          label="Homepage Module"
          value={moduleType}
          onChange={(e) => setModuleType(e.target.value)}
          containerClassName="max-w-xs"
          options={[
            { label: "Lead Story", value: "LEAD_STORY" },
            { label: "Top Stories", value: "TOP_STORY" },
            { label: "Editor's Picks", value: "EDITORS_PICK" },
            { label: "Photo Stories", value: "PHOTO_STORY" },
          ]}
        />

        <div className="max-h-72 overflow-y-auto border border-[var(--border-color)] divide-y divide-[var(--border-color)]">
          {published.map((a) => {
            const tr = pickTranslation(a.translations, locale);
            return (
              <div key={a.id} className="p-3">
                <Checkbox
                  label={tr?.headline || a.slug}
                  checked={selectedIds.includes(a.id)}
                  onChange={() => toggleId(a.id)}
                />
              </div>
            );
          })}
        </div>

        <Button onClick={saveModule}>Save Module Order</Button>
      </div>
    </div>
  );
}
