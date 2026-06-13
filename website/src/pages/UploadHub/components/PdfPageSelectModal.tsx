import { motion, AnimatePresence } from "framer-motion";
import type { SelectPagesModal } from "../upload-hub.types";
import { CheckIcon, CloseIcon, SearchPlusIcon, TrashIcon } from "./icons";

interface PdfPageSelectModalProps {
  modal: SelectPagesModal;
  onClose: () => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onTogglePage: (page: number) => void;
  onConfirm: () => void;
  onDeleteFile: (cardId: string) => void;
  onZoom: (thumbnail: string) => void;
}

/** Modal for picking which PDF pages to extract before processing. */
export default function PdfPageSelectModal({
  modal,
  onClose,
  onSelectAll,
  onDeselectAll,
  onTogglePage,
  onConfirm,
  onDeleteFile,
  onZoom,
}: PdfPageSelectModalProps) {
  return (
    <AnimatePresence>
      {modal.isOpen && (
        <motion.div
          className="pdf-edit-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="pdf-edit-modal !max-w-4xl"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div className="pdf-edit-header flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="pdf-edit-title">Select PDF pages to process</h2>
                <p className="pdf-edit-subtitle">
                  {modal.numPages} pages • {modal.selectedPages.length} selected
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="px-3 py-1.5 text-xs font-semibold bg-blue-50 text-blue-600 rounded-lg border border-blue-200 hover:bg-blue-100 transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                  onClick={onSelectAll}
                >
                  <CheckIcon size={14} />
                  Select all
                </button>
                <button
                  className="px-3 py-1.5 text-xs font-semibold bg-slate-100 text-slate-600 rounded-lg border border-slate-200 hover:bg-slate-200 transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                  onClick={onDeselectAll}
                >
                  <CloseIcon size={14} />
                  Deselect all
                </button>
                <button
                  className="pdf-edit-close ml-2"
                  onClick={onClose}
                  title="Close"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Grid thumbnails */}
            <div className="pdf-edit-body !p-4 max-h-[60vh] overflow-y-auto pr-2">
              <p className="pdf-edit-hint mb-4">
                💡 Click each page to select or deselect. Only content from
                selected pages will be extracted.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {modal.previews.map((item) => {
                  const isSelected = modal.selectedPages.includes(item.page);
                  return (
                    <div
                      key={item.page}
                      className={`border-2 rounded-xl cursor-pointer p-2 flex flex-col items-center transition-all ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/50 shadow-md"
                          : "border-slate-200 opacity-60"
                      }`}
                      onClick={() => onTogglePage(item.page)}
                    >
                      <div className="w-full aspect-[3/4] bg-white rounded shadow-sm overflow-hidden flex items-center justify-center border border-slate-100 relative group">
                        {item.thumbnail ? (
                          <>
                            <img
                              src={item.thumbnail}
                              alt={`Page ${item.page}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              className="absolute top-2 right-2 bg-slate-900/80 text-white p-2 rounded-lg hover:bg-slate-900 flex items-center justify-center z-[100] cursor-pointer shadow-md"
                              onClick={(e) => {
                                e.stopPropagation();
                                onZoom(item.thumbnail);
                              }}
                              title="Zoom in"
                            >
                              <SearchPlusIcon />
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400">
                            No preview available
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-center w-full mt-2 px-1">
                        <span
                          className={`text-sm font-bold ${isSelected ? "text-blue-600" : "text-slate-500"}`}
                        >
                          Page {item.page}
                        </span>
                        <div
                          className={`w-5 h-5 rounded flex items-center justify-center border ${
                            isSelected
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "border-slate-300"
                          }`}
                        >
                          {isSelected && <CheckIcon size={12} strokeWidth={3} />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="pdf-edit-actions flex items-center justify-end gap-3">
              <button
                className="px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-2xl transition-all cursor-pointer flex items-center gap-1.5 mr-auto border border-red-200 hover:border-red-300 shadow-sm"
                onClick={() => {
                  if (modal.cardId) onDeleteFile(modal.cardId);
                  onClose();
                }}
                title="Permanently delete the uploaded file"
              >
                <TrashIcon />
                Delete uploaded file
              </button>
              <button className="pdf-edit-btn-cancel" onClick={onClose}>
                Cancel
              </button>
              <button
                className="pdf-edit-btn-confirm"
                onClick={onConfirm}
                disabled={modal.selectedPages.length === 0}
              >
                <CheckIcon strokeWidth={2.5} />
                Confirm & Process ({modal.selectedPages.length})
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
