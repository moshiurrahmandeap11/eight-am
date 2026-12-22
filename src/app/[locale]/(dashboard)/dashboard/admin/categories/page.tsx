"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Edit3, GripVertical, Trash2 } from "lucide-react";
import { categoryService } from "@/services/category.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Category, Tag } from "@/types";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";

const toSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export default function CategoriesAdminPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("CATEGORIES");
  const [orderedCategories, setOrderedCategories] = useState<Category[]>([]);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [hasOrderChanges, setHasOrderChanges] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  // Category create form
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [nameEn, setNameEn] = useState("");
  const [nameRu, setNameRu] = useState("");
  const [parentId, setParentId] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");

  // Category edit modal
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [editCatNameEn, setEditCatNameEn] = useState("");
  const [editCatNameRu, setEditCatNameRu] = useState("");
  const [editCatDescEn, setEditCatDescEn] = useState("");
  const [editCatDescRu, setEditCatDescRu] = useState("");
  const [editCatOrder, setEditCatOrder] = useState("0");

  // Tag create & edit
  const [tagNameEn, setTagNameEn] = useState("");
  const [tagNameRu, setTagNameRu] = useState("");
  const [tagSlug, setTagSlug] = useState("");
  const [tagSlugTouched, setTagSlugTouched] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [editTagNameEn, setEditTagNameEn] = useState("");
  const [editTagNameRu, setEditTagNameRu] = useState("");

  const { data: categories = [], refetch: refetchCategories } = useQuery({
    queryKey: ["categories", "admin"],
    queryFn: () => categoryService.listAdmin(),
  });

  useEffect(() => {
    setOrderedCategories([...categories].sort((a, b) => a.displayOrder - b.displayOrder));
    setHasOrderChanges(false);
  }, [categories]);

  const handleDropCategory = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    setOrderedCategories((prev) => {
      const fromIndex = prev.findIndex((c) => c.id === draggedId);
      const toIndex = prev.findIndex((c) => c.id === targetId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next.map((item, idx) => ({ ...item, displayOrder: idx + 1 }));
    });
    setHasOrderChanges(true);
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleSaveOrder = async () => {
    setSavingOrder(true);
    try {
      const items = orderedCategories.map((c, idx) => ({
        id: c.id,
        displayOrder: idx + 1,
      }));
      await categoryService.reorder(items);
      toast.success("Category order saved");
      setHasOrderChanges(false);
      await refetchCategories();
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingOrder(false);
    }
  };

  const { data: tags = [], refetch: refetchTags } = useQuery({
    queryKey: ["tags", "admin"],
    queryFn: () => categoryService.listTags(false),
  });

  const handleNameEnChange = (val: string) => {
    setNameEn(val);
    if (!slugTouched) setSlug(toSlug(val));
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await categoryService.create({
        slug: slug || toSlug(nameEn),
        nameEn,
        nameRu,
        parentId: parentId || null,
        displayOrder: Number(displayOrder) || 0,
      });
      setSlug("");
      setSlugTouched(false);
      setNameEn("");
      setNameRu("");
      setParentId("");
      setDisplayOrder("0");
      toast.success("Category created");
      refetchCategories();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const openEditCategory = (c: Category) => {
    setEditingCat(c);
    setEditCatNameEn(c.nameEn);
    setEditCatNameRu(c.nameRu);
    setEditCatDescEn(c.descriptionEn || "");
    setEditCatDescRu(c.descriptionRu || "");
    setEditCatOrder(String(c.displayOrder ?? 0));
  };

  const saveEditCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    try {
      await categoryService.update(editingCat.id, {
        nameEn: editCatNameEn,
        nameRu: editCatNameRu,
        descriptionEn: editCatDescEn || null,
        descriptionRu: editCatDescRu || null,
        displayOrder: Number(editCatOrder) || 0,
      });
      toast.success("Category updated");
      setEditingCat(null);
      refetchCategories();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const toggleCategoryActive = async (id: string, isActive: boolean) => {
    try {
      await categoryService.update(id, { isActive: !isActive });
      toast.success("Updated");
      refetchCategories();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await categoryService.createTag({
        nameEn: tagNameEn,
        nameRu: tagNameRu,
        slug: tagSlug || toSlug(tagNameEn),
      });
      setTagNameEn("");
      setTagNameRu("");
      setTagSlug("");
      setTagSlugTouched(false);
      toast.success("Tag created");
      refetchTags();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const saveEditTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTag) return;
    try {
      await categoryService.updateTag(editingTag.id, {
        nameEn: editTagNameEn,
        nameRu: editTagNameRu,
      });
      toast.success("Tag updated");
      setEditingTag(null);
      refetchTags();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const toggleTagActive = async (t: Tag) => {
    try {
      await categoryService.updateTag(t.id, { isActive: !(t.isActive ?? true) });
      toast.success("Tag status updated");
      refetchTags();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDeleteTag = async (id: string) => {
    try {
      await categoryService.deleteTag(id);
      toast.success("Tag deleted");
      refetchTags();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3">
        <h1 className="font-editorial text-2xl font-bold">Categories & Tags</h1>
        <Tabs
          layoutId="catTagTabs"
          tabs={[
            { label: `Categories (${categories.length})`, id: "CATEGORIES" },
            { label: `Tags (${tags.length})`, id: "TAGS" },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === "CATEGORIES" ? (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateCategory}
            className="grid grid-cols-1 gap-4 border border-[var(--border-color)] p-4 sm:grid-cols-6 sm:items-end"
          >
            <Input
              label="Name (EN)"
              value={nameEn}
              onChange={(e) => handleNameEnChange(e.target.value)}
              translateDirection="EN_TO_RU"
              onTranslated={(ru) => setNameRu(ru)}
              required
            />
            <Input
              label="Name (RU)"
              value={nameRu}
              onChange={(e) => setNameRu(e.target.value)}
              translateDirection="RU_TO_EN"
              onTranslated={(en) => {
                setNameEn(en);
                if (!slugTouched) setSlug(toSlug(en));
              }}
              required
            />
            <Input
              label="Slug (Auto)"
              placeholder="sports"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(toSlug(e.target.value));
              }}
              required
            />
            <Select
              label="Parent Section"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              options={[
                { label: "Top-level Section", value: "" },
                ...categories
                  .filter((c) => !c.parentId)
                  .map((c) => ({ label: c.nameEn, value: c.id })),
              ]}
            />
            <Input
              type="number"
              label="Order"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
            />
            <Button type="submit">Add Category</Button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2.5">
            <p className="text-xs text-[var(--text-secondary)]">
              Drag categories using the left handle to arrange their display order.
            </p>
            <div className="flex items-center gap-2">
              {hasOrderChanges ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setOrderedCategories(
                      [...categories].sort((a, b) => a.displayOrder - b.displayOrder)
                    );
                    setHasOrderChanges(false);
                  }}
                >
                  Reset
                </Button>
              ) : null}
              <Button
                size="sm"
                variant={hasOrderChanges ? "accent" : "outline"}
                disabled={!hasOrderChanges}
                isLoading={savingOrder}
                onClick={handleSaveOrder}
              >
                Save Order
              </Button>
            </div>
          </div>

          <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)]">
            {orderedCategories.map((c) => (
              <div
                key={c.id}
                draggable
                onDragStart={() => setDraggedId(c.id)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverId !== c.id) setDragOverId(c.id);
                }}
                onDragLeave={() => {
                  if (dragOverId === c.id) setDragOverId(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDropCategory(c.id);
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverId(null);
                }}
                className={`flex flex-wrap items-center justify-between gap-3 px-3 py-3 transition-colors ${
                  draggedId === c.id ? "opacity-50 bg-[var(--bg-secondary)]" : ""
                } ${
                  dragOverId === c.id && draggedId !== c.id
                    ? "border-t-2 border-t-[#14232D] bg-[var(--bg-secondary)] dark:border-t-[#CFFF04]"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    title="Drag to reorder"
                    className="cursor-grab active:cursor-grabbing p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <GripVertical className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{c.nameEn}</span>
                      <span className="text-sm text-[var(--text-secondary)]">/ {c.nameRu}</span>
                      <Badge variant={c.isActive ? "lime" : "outline"}>
                        {c.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <Badge variant="outline">Order: {c.displayOrder}</Badge>
                      {c.parentId ? <Badge variant="navy">Subcategory</Badge> : null}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">slug: {c.slug}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditCategory(c)}>
                    <Edit3 className="mr-1 h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleCategoryActive(c.id, c.isActive)}
                  >
                    {c.isActive ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateTag}
            className="grid grid-cols-1 gap-4 border border-[var(--border-color)] p-4 sm:grid-cols-4 sm:items-end"
          >
            <Input
              label="Tag Name (EN)"
              value={tagNameEn}
              onChange={(e) => {
                setTagNameEn(e.target.value);
                if (!tagSlugTouched) setTagSlug(toSlug(e.target.value));
              }}
              translateDirection="EN_TO_RU"
              onTranslated={(ru) => setTagNameRu(ru)}
              required
            />
            <Input
              label="Tag Name (RU)"
              value={tagNameRu}
              onChange={(e) => setTagNameRu(e.target.value)}
              translateDirection="RU_TO_EN"
              onTranslated={(en) => {
                setTagNameEn(en);
                if (!tagSlugTouched) setTagSlug(toSlug(en));
              }}
              required
            />
            <Input
              label="Slug (Auto)"
              value={tagSlug}
              onChange={(e) => {
                setTagSlugTouched(true);
                setTagSlug(toSlug(e.target.value));
              }}
              required
            />
            <Button type="submit">Add Tag</Button>
          </form>

          <div className="divide-y divide-[var(--border-color)]">
            {tags.map((t) => {
              const active = t.isActive ?? true;
              return (
                <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{t.nameEn}</span>
                      <span className="text-sm text-[var(--text-secondary)]">/ {t.nameRu}</span>
                      <Badge variant={active ? "lime" : "outline"}>
                        {active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">slug: {t.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingTag(t);
                        setEditTagNameEn(t.nameEn);
                        setEditTagNameRu(t.nameRu);
                      }}
                    >
                      <Edit3 className="mr-1 h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => toggleTagActive(t)}>
                      {active ? "Deactivate" : "Activate"}
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleDeleteTag(t.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edit Category Modal */}
      <Modal
        isOpen={Boolean(editingCat)}
        onClose={() => setEditingCat(null)}
        title="Edit Category"
      >
        <form onSubmit={saveEditCategory} className="space-y-4">
          <Input
            label="Name (EN)"
            value={editCatNameEn}
            onChange={(e) => setEditCatNameEn(e.target.value)}
            required
          />
          <Input
            label="Name (RU)"
            value={editCatNameRu}
            onChange={(e) => setEditCatNameRu(e.target.value)}
            required
          />
          <Input
            label="Description (EN)"
            value={editCatDescEn}
            onChange={(e) => setEditCatDescEn(e.target.value)}
          />
          <Input
            label="Description (RU)"
            value={editCatDescRu}
            onChange={(e) => setEditCatDescRu(e.target.value)}
          />
          <Input
            type="number"
            label="Display Order"
            value={editCatOrder}
            onChange={(e) => setEditCatOrder(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditingCat(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Category</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Tag Modal */}
      <Modal isOpen={Boolean(editingTag)} onClose={() => setEditingTag(null)} title="Edit Tag">
        <form onSubmit={saveEditTag} className="space-y-4">
          <Input
            label="Tag Name (EN)"
            value={editTagNameEn}
            onChange={(e) => setEditTagNameEn(e.target.value)}
            required
          />
          <Input
            label="Tag Name (RU)"
            value={editTagNameRu}
            onChange={(e) => setEditTagNameRu(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditingTag(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Tag</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
