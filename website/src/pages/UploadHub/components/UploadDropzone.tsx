import { useCallback, useRef, type DragEvent } from "react";
import { Chip } from "@heroui/react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { UploadIcon } from "./icons";

interface UploadDropzoneProps {
  onFiles: (files: FileList | null) => void;
}

/** Drag-and-drop / click-to-browse zone that forwards selected files upward. */
export default function UploadDropzone({ onFiles }: UploadDropzoneProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      onFiles(e.dataTransfer.files);
    },
    [onFiles],
  );

  const onDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div
        className="upload-dropzone group"
        onDrop={onDrop}
        onDragOver={onDragOver}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => onFiles(e.target.files)}
          className="hidden"
          multiple
          accept=".pdf,.docx,.md"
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
      </div>
    </motion.div>
  );
}
