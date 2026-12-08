"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ImagePlus, Table2 } from "lucide-react";
import "react-quill-new/dist/quill.snow.css";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { MediaPickerModal } from "@/components/shared/MediaPickerModal";
import { MediaItem } from "@/types";

const ReactQuill = dynamic(
  async () => {
    const mod = await import("react-quill-new");
    const Component = mod.default;
    return function ForwardedQuill({ forwardedRef, ...props }: any) {
      return <Component ref={forwardedRef} {...props} />;
    };
  },
  {
    ssr: false,
    loading: () => (
      <div className="h-72 w-full animate-pulse border border-[var(--border-color)] bg-[var(--bg-secondary)]" />
    ),
  }
);

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const quillRef = useRef<any>(null);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [rows, setRows] = useState("3");
  const [cols, setCols] = useState("3");

  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [2, 3, 4, false] }],
        ["bold", "italic", "underline", "blockquote"],
        [{ list: "ordered" }, { list: "bullet" }],
        ["link"],
        ["clean"],
      ],
      table: true,
    }),
    []
  );

  const getEditor = () => quillRef.current?.getEditor?.();

  const handleInsertMedia = (media: MediaItem) => {
    const editor = getEditor();
    if (!editor) {
      onChange(`${value}<p><img src="${media.url}" alt="${media.altTextEn || ""}" /></p>`);
      return;
    }
    const range = editor.getSelection(true);
    const index = range ? range.index : editor.getLength();
    editor.insertEmbed(index, "image", media.url, "user");
    editor.setSelection(index + 1, 0);
  };

  const handleInsertTable = () => {
    const r = Math.max(1, Math.min(20, Number(rows) || 3));
    const c = Math.max(1, Math.min(10, Number(cols) || 3));
    const editor = getEditor();
    const tableModule = editor?.getModule?.("table");
    if (tableModule?.insertTable) {
      tableModule.insertTable(r, c);
    } else {
      const cells = "<td>Cell</td>".repeat(c);
      const bodyRows = `<tr>${cells}</tr>`.repeat(r);
      onChange(`${value}<table><tbody>${bodyRows}</tbody></table><p><br/></p>`);
    }
    setTableModalOpen(false);
  };

  const handleTableAction = (action: "insertRowBelow" | "insertColumnRight" | "deleteTable") => {
    const editor = getEditor();
    const tableModule = editor?.getModule?.("table");
    tableModule?.[action]?.();
  };

  return (
    <div className="border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Custom Editorial Insert Bar (Cloudinary Image + Table Controls) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setMediaOpen(true)}
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>Insert Image</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setTableModalOpen(true)}
        >
          <Table2 className="h-3.5 w-3.5" />
          <span>Insert Table</span>
        </Button>

        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleTableAction("insertRowBelow")}
          >
            + Row
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleTableAction("insertColumnRight")}
          >
            + Col
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleTableAction("deleteTable")}
          >
            Remove Table
          </Button>
        </div>
      </div>

      <ReactQuill
        forwardedRef={quillRef}
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        placeholder={placeholder}
      />

      <MediaPickerModal
        isOpen={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={handleInsertMedia}
      />

      <Modal
        isOpen={tableModalOpen}
        onClose={() => setTableModalOpen(false)}
        title="Insert Table"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="number"
              min={1}
              max={20}
              label="Rows"
              value={rows}
              onChange={(e) => setRows(e.target.value)}
            />
            <Input
              type="number"
              min={1}
              max={10}
              label="Columns"
              value={cols}
              onChange={(e) => setCols(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setTableModalOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleInsertTable}>
              Insert Table
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
