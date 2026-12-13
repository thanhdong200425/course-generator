import { Card, Dropdown, Label, Tooltip } from "@heroui/react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import type { UploadedFile } from "../upload-hub.types";
import { CheckIcon, DotsIcon, FileIcon, PencilIcon, TrashIcon } from "./icons";

interface UploadedFileCardProps {
  file: UploadedFile;
  onCardClick: (file: UploadedFile) => void;
  onDelete: (id: string) => void;
}

function fileIconClass(type: string) {
  const isPdf = type.toLowerCase().includes("pdf");
  const isDocx =
    type.toLowerCase().includes("docx") || type.toLowerCase().includes("word");
  if (isPdf) return "file-icon-container file-icon-pdf";
  if (isDocx) return "file-icon-container file-icon-docx";
  return "file-icon-container file-icon-md";
}

function FileMeta({ file }: { file: UploadedFile }) {
  const { t } = useTranslation();
  if (file.status === "transferring") {
    if (file.progress >= 100) {
      return (
        <span className="text-blue-500 font-bold">
          {t("uploadHub.fileCard.generatingPreviews")}
        </span>
      );
    }
    return (
      <span className="text-blue-500 font-bold">
        {t("uploadHub.fileCard.uploading", { progress: file.progress })}
      </span>
    );
  }
  if (file.status === "error") {
    return (
      <span className="text-red-500 font-bold">
        {t("uploadHub.fileCard.processingFailed")}
      </span>
    );
  }
  // PARSING = waiting for the user to pick pages. Text extraction has its own
  // step (EXTRACTING), so a confirmed upload no longer shows this link.
  if (file.currentStep === "PARSING" && file.status !== "done") {
    return (
      <span className="text-amber-600 font-bold flex items-center gap-1">
        <PencilIcon />
        {t("uploadHub.fileCard.reviewConfirm")}
      </span>
    );
  }
  if (file.status === "processing") {
    return (
      <span className="text-blue-500 font-bold">
        {t("uploadHub.fileCard.processing", { progress: file.progress })}
      </span>
    );
  }
  return (
    <>{t("uploadHub.fileCard.uploadedAt", { size: file.size, time: file.uploadTime })}</>
  );
}

/** A single uploaded-file card with status, overflow menu and delete action. */
export default function UploadedFileCard({
  file,
  onCardClick,
  onDelete,
}: UploadedFileCardProps) {
  const { t } = useTranslation();
  const isBusy = file.status === "transferring" || file.status === "processing";
  const isParsing =
    file.currentStep === "PARSING" &&
    file.status !== "done" &&
    file.status !== "error";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
    >
      <Card
        className={`premium-file-card ${file.status === "error" ? "border-red-400 bg-red-50" : ""} ${
          isParsing ? "cursor-pointer hover:border-amber-400! bg-amber-50/10" : ""
        }`}
        onClick={() => onCardClick(file)}
      >
        <div className="card-top-row">
          <div className="flex items-center">
            <AnimatePresence mode="wait">
              {isBusy ? (
                <div key="loading" className="dotted-circle-icon animating" />
              ) : (
                <motion.div
                  key="icon"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <div className={fileIconClass(file.type)}>
                    <FileIcon />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-[12px] p-[1.5px]">
            <AnimatePresence>
              {file.status === "done" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="status-check-circle"
                >
                  <CheckIcon size={12} strokeWidth={4} />
                </motion.div>
              )}
            </AnimatePresence>
            <Dropdown>
              <Dropdown.Trigger
                className={`min-w-0 w-8 h-8 text-slate-400 flex items-center justify-center rounded-lg transition-all ${
                  isBusy
                    ? "opacity-25 cursor-not-allowed pointer-events-none"
                    : "opacity-60 hover:opacity-100 hover:bg-slate-100 cursor-pointer"
                }`}
              >
                <DotsIcon />
              </Dropdown.Trigger>
              <Dropdown.Popover className="bg-white border border-slate-200 rounded-xl shadow-xl p-1 overflow-hidden min-w-[120px]">
                <Dropdown.Menu>
                  <Dropdown.Item
                    key="delete-file"
                    textValue={t("uploadHub.fileCard.deleteFile")}
                    className="px-3 py-2 rounded-lg hover:bg-red-50 cursor-pointer text-sm font-bold text-red-600 transition-colors"
                    onPress={() => onDelete(file.id)}
                  >
                    <div className="flex items-center gap-2">
                      <TrashIcon />
                      <Label className="cursor-pointer">
                        {t("uploadHub.fileCard.deleteFile")}
                      </Label>
                    </div>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        </div>
        <div className="card-info-section">
          <Tooltip delay={500}>
            <Tooltip.Content>
              <p>{file.name}</p>
            </Tooltip.Content>
            <h4 className="file-name">{file.name}</h4>
          </Tooltip>
          <p className="file-meta">
            <FileMeta file={file} />
          </p>
        </div>
      </Card>
    </motion.div>
  );
}
