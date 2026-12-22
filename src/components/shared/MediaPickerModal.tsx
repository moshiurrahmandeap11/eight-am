"use client";

import { useState } from "react";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Tabs";
import { ImageDropzone } from "@/components/shared/ImageDropzone";
import { uploadService } from "@/services/upload.service";
import { getApiErrorMessage } from "@/lib/axios";
import { MediaItem } from "@/types";

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (media: MediaItem) => void;
}

export function MediaPickerModal({ isOpen, onClose, onSelect }: MediaPickerModalProps) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("library");
  const [file, setFile] = useState<File | null>(null);
  const [altTextEn, setAltTextEn] = useState("");
  const [altTextRu, setAltTextRu] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [sourceLicence, setSourceLicence] = useState("");

  const { data: mediaRes, isLoading } = useQuery({
    queryKey: ["media", "library"],
    queryFn: () => uploadService.listMedia(1, 24),
    enabled: isOpen,
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Select an image file");
      const fd = new FormData();
      fd.append("file", file);
      if (altTextEn) fd.append("altTextEn", altTextEn);
      if (altTextRu) fd.append("altTextRu", altTextRu);
      if (creatorName) fd.append("creatorName", creatorName);
      if (sourceLicence) fd.append("sourceLicence", sourceLicence);
      return uploadService.uploadImage(fd);
    },
    onSuccess: (media) => {
      toast.success("Image uploaded");
      queryClient.invalidateQueries({ queryKey: ["media", "library"] });
      setFile(null);
      onSelect(media);
      onClose();
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Media Library & Upload" className="max-w-3xl">
      <Tabs
        layoutId="mediaPickerTab"
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: "library", label: "Reuse Existing Media" },
          { id: "upload", label: "Upload New Image" },
        ]}
        className="mb-4"
      />

      {tab === "library" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {isLoading ? (
            <p className="col-span-full text-sm text-[var(--text-secondary)]">Loading media...</p>
          ) : (mediaRes?.data || []).length === 0 ? (
            <p className="col-span-full text-sm text-[var(--text-secondary)]">
              No uploaded images yet.
            </p>
          ) : (
            (mediaRes?.data || []).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="group relative aspect-video overflow-hidden border border-[var(--border-color)] text-left cursor-pointer hover:border-[#14232D] dark:hover:border-[#CFFF04]"
              >
                <Image src={item.url} alt={item.altTextEn || "Media"} fill className="object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-black/70 px-1.5 py-1 text-[10px] text-white truncate">
                  {item.creatorName || "STNN reports"}
                </div>
              </button>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <ImageDropzone value={file} onChange={setFile} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Alt Text (English)"
              value={altTextEn}
              onChange={(e) => setAltTextEn(e.target.value)}
              translateDirection="EN_TO_RU"
              onTranslated={(ru) => setAltTextRu(ru)}
            />
            <Input
              label="Alt Text (Russian)"
              value={altTextRu}
              onChange={(e) => setAltTextRu(e.target.value)}
              translateDirection="RU_TO_EN"
              onTranslated={(en) => setAltTextEn(en)}
            />
            <Input
              label="Photographer / Creator"
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
            />
            <Input
              label="Source / Licence"
              value={sourceLicence}
              onChange={(e) => setSourceLicence(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isLoading={uploadMutation.isPending}
              onClick={() => uploadMutation.mutate()}
            >
              Upload & Select
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
