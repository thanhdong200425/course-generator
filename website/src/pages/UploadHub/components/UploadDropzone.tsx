import { useCallback, useRef, type DragEvent } from "react";
import { Chip } from "@heroui/react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { UploadIcon } from "./icons";

interface UploadDropzoneProps {
  onFiles: (files: FileList | null) => void;
  /** Per-user upload limit; null until loaded (no limit shown). */
  quotaLimit?: number | null;
  /** Slots currently consumed (non-failed uploads). */
  usedCount: number;
}

/** Drag-and-drop / click-to-browse zone that forwards selected files upward. */
export default function UploadDropzone({
  onFiles,
  quotaLimit,
  usedCount,
}: UploadDropzoneProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isFull = quotaLimit != null && usedCount >= quotaLimit;

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      if (isFull) return;
      onFiles(e.dataTransfer.files);
    },
    [onFiles, isFull],
  );

  const onDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div
        className={`upload-dropzone group ${isFull ? "opacity-60 pointer-events-none cursor-not-allowed" : ""}`}
        aria-disabled={isFull}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onClick={() => {
          if (isFull) return;
          fileInputRef.current?.click();
        }}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => onFiles(e.target.files)}
          className="hidden"
          multiple
          accept=".pdf,.docx,.md"
          disabled={isFull}
        />
        <div className="upload-icon-wrapper group-hover:scale-110 transition-transform duration-300">
          <UploadIcon />
        </div>
        <h2 className="dropzone-title">{t("uploadHub.dropzoneTitle")}</h2>
        <p className="dropzone-desc">{t("uploadHub.dropzoneDesc")}</p>
        <div className="type-badges">
          <Chip size="sm" className="file-type-badge">
            PDF
          </Chip>
          <Chip size="sm" className="file-type-badge">
            DOCX
          </Chip>
          <Chip size="sm" className="file-type-badge">
            MD
          </Chip>
        </div>
        {quotaLimit != null && (
          <p
            className={`mt-3 text-sm font-medium ${isFull ? "text-rose-500" : "text-slate-400"}`}
          >
            {isFull
              ? t("uploadHub.quotaFull", { limit: quotaLimit })
              : t("uploadHub.quotaUsage", { used: usedCount, limit: quotaLimit })}
          </p>
        )}
      </div>
    </motion.div>
  );
}
