"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Edit3, Trash2, Upload } from "lucide-react";
import { uploadService } from "@/services/upload.service";
import { getApiErrorMessage } from "@/lib/axios";
import { MediaItem } from "@/types";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ImageDropzone } from "@/components/shared/ImageDropzone";

export default function MediaLibraryPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Upload state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [altTextEn, setAltTextEn] = useState("");
  const [altTextRu, setAltTextRu] = useState("");
  const [captionEn, setCaptionEn] = useState("");
  const [captionRu, setCaptionRu] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [sourceLicence, setSourceLicence] = useState("");
  const [uploading, setUploading] = useState(false);

  // Edit metadata modal
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [editAltEn, setEditAltEn] = useState("");
  const [editAltRu, setEditAltRu] = useState("");
  const [editCapEn, setEditCapEn] = useState("");
  const [editCapRu, setEditCapRu] = useState("");
  const [editCreator, setEditCreator] = useState("");
  const [editLicence, setEditLicence] = useState("");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["media", "admin-library", page, search],
    queryFn: () => uploadService.listMedia(page, 24, search || undefined),
  });

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return toast.error("Select an image first");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (altTextEn.trim()) fd.append("altTextEn", altTextEn.trim());
      if (altTextRu.trim()) fd.append("altTextRu", altTextRu.trim());
      if (captionEn.trim()) fd.append("captionEn", captionEn.trim());
      if (captionRu.trim()) fd.append("captionRu", captionRu.trim());
      if (creatorName.trim()) fd.append("creatorName", creatorName.trim());
      if (sourceLicence.trim()) fd.append("sourceLicence", sourceLicence.trim());

      await uploadService.uploadImage(fd);
      toast.success("Image uploaded to library");
      setUploadOpen(false);
      setFile(null);
      setAltTextEn("");
      setAltTextRu("");
      setCaptionEn("");
      setCaptionRu("");
      setCreatorName("");
      setSourceLicence("");
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const openEdit = (m: MediaItem) => {
    setEditing(m);
    setEditAltEn(m.altTextEn || "");
    setEditAltRu(m.altTextRu || "");
    setEditCapEn(m.captionEn || "");
    setEditCapRu(m.captionRu || "");
    setEditCreator(m.creatorName || "");
    setEditLicence(m.sourceLicence || "");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await uploadService.updateMedia(editing.id, {
        altTextEn: editAltEn || null,
        altTextRu: editAltRu || null,
        captionEn: editCapEn || null,
        captionRu: editCapRu || null,
        creatorName: editCreator || null,
        sourceLicence: editLicence || null,
      });
      toast.success("Media metadata updated");
      setEditing(null);
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await uploadService.deleteMedia(id);
      toast.success("Media deleted");
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const items = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-bold">Media Library & Copyright</h1>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Upload, search, edit alt text, captions, photographer credits and rights metadata.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search alt text, caption, credit..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            containerClassName="w-60"
          />
          <Button size="sm" onClick={() => setUploadOpen(true)} className="gap-1.5">
            <Upload className="h-3.5 w-3.5" />
            Upload Media
          </Button>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading media library...</p>
      ) : items.length === 0 ? (
        <p className="border border-[var(--border-color)] p-8 text-center text-sm text-[var(--text-secondary)]">
          No media assets found.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m) => (
            <div key={m.id} className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.altTextEn || ""} className="aspect-[16/9] w-full object-cover" />
              <div className="p-3 space-y-1.5 text-xs">
                <p className="font-bold line-clamp-1">{m.altTextEn || "Untitled media"}</p>
                {m.captionEn ? (
                  <p className="text-[var(--text-secondary)] line-clamp-2">{m.captionEn}</p>
                ) : null}
                <p className="text-[var(--text-secondary)]">
                  Credit: {[m.creatorName, m.sourceLicence].filter(Boolean).join(" / ") || "Not specified"}
                </p>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(m)}>
                    <Edit3 className="mr-1 h-3 w-3" />
                    Metadata
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(m.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {data?.meta && data.meta.totalPages > 1 ? (
        <div className="flex justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-xs text-[var(--text-secondary)] py-1.5">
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

      {/* Upload Modal */}
      <Modal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload Image" className="max-w-xl">
        <form onSubmit={handleUpload} className="space-y-4">
          <ImageDropzone label="Image File" value={file} onChange={setFile} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Alt Text (EN)"
              value={altTextEn}
              onChange={(e) => setAltTextEn(e.target.value)}
              translateDirection="EN_TO_RU"
              onTranslated={(ru) => setAltTextRu(ru)}
            />
            <Input
              label="Alt Text (RU)"
              value={altTextRu}
              onChange={(e) => setAltTextRu(e.target.value)}
              translateDirection="RU_TO_EN"
              onTranslated={(en) => setAltTextEn(en)}
            />
            <Input
              label="Caption (EN)"
              value={captionEn}
              onChange={(e) => setCaptionEn(e.target.value)}
              translateDirection="EN_TO_RU"
              onTranslated={(ru) => setCaptionRu(ru)}
            />
            <Input
              label="Caption (RU)"
              value={captionRu}
              onChange={(e) => setCaptionRu(e.target.value)}
              translateDirection="RU_TO_EN"
              onTranslated={(en) => setCaptionEn(en)}
            />
            <Input
              label="Photographer / Creator"
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
            />
            <Input
              label="Source / Licence Rights"
              value={sourceLicence}
              onChange={(e) => setSourceLicence(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={uploading}>
              Upload
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Metadata Modal */}
      <Modal isOpen={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Media Metadata" className="max-w-xl">
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input label="Alt Text (EN)" value={editAltEn} onChange={(e) => setEditAltEn(e.target.value)} />
            <Input label="Alt Text (RU)" value={editAltRu} onChange={(e) => setEditAltRu(e.target.value)} />
            <Input label="Caption (EN)" value={editCapEn} onChange={(e) => setEditCapEn(e.target.value)} />
            <Input label="Caption (RU)" value={editCapRu} onChange={(e) => setEditCapRu(e.target.value)} />
            <Input
              label="Photographer / Creator"
              value={editCreator}
              onChange={(e) => setEditCreator(e.target.value)}
            />
            <Input
              label="Source / Licence Rights"
              value={editLicence}
              onChange={(e) => setEditLicence(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Metadata</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
