"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { categoryService } from "@/services/category.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function CategoriesAdminPage() {
  const [slug, setSlug] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameRu, setNameRu] = useState("");

  const { data: categories = [], refetch } = useQuery({
    queryKey: ["categories", "admin"],
    queryFn: () => categoryService.listAdmin(),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await categoryService.create({ slug, nameEn, nameRu });
      setSlug("");
      setNameEn("");
      setNameRu("");
      toast.success("Category created");
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      await categoryService.update(id, { isActive: !isActive });
      toast.success("Updated");
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-2xl font-bold border-b border-[var(--border-color)] pb-3">
        Categories & Sections
      </h1>

      <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 border border-[var(--border-color)] p-4 sm:grid-cols-4 sm:items-end">
        <Input label="Slug" placeholder="science" value={slug} onChange={(e) => setSlug(e.target.value)} required />
        <Input label="Name (EN)" value={nameEn} onChange={(e) => setNameEn(e.target.value)} required />
        <Input label="Name (RU)" value={nameRu} onChange={(e) => setNameRu(e.target.value)} required />
        <Button type="submit">Add Category</Button>
      </form>

      <div className="divide-y divide-[var(--border-color)]">
        {categories.map((c) => (
          <div key={c.id} className="flex items-center justify-between py-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold">{c.nameEn}</span>
                <span className="text-sm text-[var(--text-secondary)]">/ {c.nameRu}</span>
                <Badge variant={c.isActive ? "lime" : "outline"}>
                  {c.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">slug: {c.slug}</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => toggleActive(c.id, c.isActive)}>
              {c.isActive ? "Deactivate" : "Activate"}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
