import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@heroui/react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import axiosInstance from "../../../api/axios.instance";
import { API_ENDPOINTS } from "../../../api/endpoints";
import type {
  PdfUploadResponse,
  SelectPagesModal,
  UploadQuota,
  UploadStatusResponse,
  UploadedFile,
} from "../upload-hub.types";

/**
 * Owns the upload pipeline for UploadHub: the file list, the page-select and
 * zoom modal state, status polling, and every upload/process/delete handler.
 * UploadHub consumes the returned state + callbacks and stays presentational.
 */
export function useFileUploads() {
  const { t } = useTranslation();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);
  // Per-user upload limit; null until fetched (or if the request fails, in which
  // case the backend still enforces the cap as the source of truth).
  const [quotaLimit, setQuotaLimit] = useState<number | null>(null);
  const [selectModal, setSelectModal] = useState<SelectPagesModal>({
    isOpen: false,
    cardId: "",
    uploadId: "",
    numPages: 0,
    previews: [],
    selectedPages: [],
  });
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const pollingIntervals = useRef<Map<string, ReturnType<typeof setInterval>>>(
    new Map(),
  );

  useEffect(() => {
    const intervals = pollingIntervals.current;
    return () => {
      intervals.forEach((interval) => clearInterval(interval));
    };
  }, []);

  const startPolling = useCallback((cardId: string, uploadId: string) => {
    const interval = setInterval(async () => {
      try {
        const data = (await axiosInstance.get(
          API_ENDPOINTS.PDF_MANIPULATION.STATUS(uploadId),
        )) as unknown as UploadStatusResponse;
        const combinedProgress = 50 + Math.round(data.progress / 2);

        if (data.status === "INDEXED") {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === cardId
                ? { ...f, status: "done", progress: 100, currentStep: "DONE" }
                : f,
            ),
          );
          clearInterval(interval);
          pollingIntervals.current.delete(cardId);
        } else if (data.status === "FAILED") {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === cardId
                ? { ...f, status: "error", progress: combinedProgress }
                : f,
            ),
          );
          clearInterval(interval);
          pollingIntervals.current.delete(cardId);
        } else {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === cardId
                ? {
                    ...f,
                    progress: combinedProgress,
                    currentStep: data.currentStep,
                  }
                : f,
            ),
          );
        }
      } catch {
        // swallow transient network errors; keep polling
      }
    }, 2000);

    pollingIntervals.current.set(cardId, interval);
  }, []);

  useEffect(() => {
    axiosInstance
      .get(API_ENDPOINTS.PDF_MANIPULATION.LIST)
      .then((data) => {
        const existing = (
          data as unknown as Array<{
            id: string;
            fileName: string;
            status: "PENDING" | "INDEXED" | "FAILED";
            progress: number;
            currentStep: string;
            createdAt: string;
          }>
        ).map((u) => {
          const cardId = Math.random().toString(36).substring(2, 11);
          const frontendStatus =
            u.status === "INDEXED"
              ? "done"
              : u.status === "FAILED"
                ? "error"
                : "processing";

          const file: UploadedFile = {
            id: cardId,
            uploadId: u.id,
            name: u.fileName,
            size: "—",
            type: u.fileName.split(".").pop() || "unknown",
            status: frontendStatus,
            progress:
              u.status === "INDEXED"
                ? 100
                : u.currentStep === "PARSING"
                  ? 25
                  : u.progress,
            currentStep: u.currentStep,
            uploadTime: new Date(u.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          };

          return {
            file,
            uploadId: u.id,
            // PARSING waits for the user, so there is nothing to poll. Every
            // later step (EXTRACTING included) runs on the server: poll it, so
            // the card still finishes after a page reload.
            isPending: u.status === "PENDING" && u.currentStep !== "PARSING",
          };
        });

        setFiles(existing.map((e) => e.file));

        existing
          .filter((e) => e.isPending)
          .forEach((e) => startPolling(e.file.id, e.uploadId));
      })
      .catch(() => {
        // silently fail — user can still upload new files
      })
      .finally(() => setIsLoadingFiles(false));
  }, [startPolling]);

  // Fetch the per-user upload limit once on mount. "Used" is derived locally
  // from the file list so the count stays live as the user adds/removes files.
  useEffect(() => {
    axiosInstance
      .get(API_ENDPOINTS.PDF_MANIPULATION.QUOTA)
      .then((data) => setQuotaLimit((data as unknown as UploadQuota).limit))
      .catch(() => {
        // ignore — backend still enforces the cap
      });
  }, []);

  // Slots consumed locally: everything except failed uploads (which the backend
  // also excludes). Drives both the dropzone display and the add-file guard.
  const usedSlots = files.filter((f) => f.status !== "error").length;

  const uploadFile = useCallback(async (cardId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = (await axiosInstance.post(
        API_ENDPOINTS.PDF_MANIPULATION.UPLOAD(),
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (event) => {
            if (event.total) {
              const pct = Math.round((event.loaded / event.total) * 100);
              setFiles((prev) =>
                prev.map((f) =>
                  f.id === cardId ? { ...f, progress: pct } : f,
                ),
              );
            }
          },
        },
      )) as unknown as PdfUploadResponse;

      // Cập nhật trạng thái card — chờ user xác nhận
      setFiles((prev) =>
        prev.map((f) =>
          f.id === cardId
            ? {
                ...f,
                uploadId: response.id,
                status: "processing",
                progress: 25,
                currentStep: "PARSING",
              }
            : f,
        ),
      );

      // Mở modal để user chọn trang trước khi xử lý
      setSelectModal({
        isOpen: true,
        cardId,
        uploadId: response.id,
        numPages: response.numPages,
        previews: response.previews || [],
        selectedPages: Array.from(
          { length: response.numPages },
          (_, i) => i + 1,
        ),
      });
    } catch (error: unknown) {
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;
      const data = axios.isAxiosError(error)
        ? (error.response?.data as { code?: string; limit?: number } | undefined)
        : undefined;

      if (status === 409) {
        setFiles((prev) => prev.filter((f) => f.id !== cardId));
        toast.danger(t("uploadHub.toasts.alreadyUploaded"));
      } else if (status === 403 && data?.code === "UPLOAD_QUOTA_EXCEEDED") {
        setFiles((prev) => prev.filter((f) => f.id !== cardId));
        toast.danger(
          t("uploadHub.toasts.quotaReached", { limit: data.limit ?? "" }),
        );
      } else {
        setFiles((prev) =>
          prev.map((f) => (f.id === cardId ? { ...f, status: "error" } : f)),
        );
      }
    }
  }, [t]);

  /**
   * User bấm "Xác nhận & Xử lý" trong modal chọn trang.
   * Gửi danh sách trang đã chọn lên backend → bắt đầu trích xuất + Chunking + Embedding.
   */
  const confirmSelectPages = useCallback(async () => {
    const { cardId, uploadId, selectedPages } = selectModal;
    setSelectModal((prev) => ({ ...prev, isOpen: false }));

    // Chuyển card sang trạng thái processing đầy đủ
    setFiles((prev) =>
      prev.map((f) =>
        f.id === cardId
          ? {
              ...f,
              status: "processing",
              progress: 30,
              currentStep: "EXTRACTING",
            }
          : f,
      ),
    );

    try {
      await axiosInstance.post(
        API_ENDPOINTS.PDF_MANIPULATION.PROCESS_TEXT(uploadId),
        { selectedPages },
      );
      startPolling(cardId, uploadId);
    } catch (error: unknown) {
      // 409 = the backend already runs this upload (for example a second tab).
      // Follow that run instead of marking the card as failed.
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        if (!pollingIntervals.current.has(cardId)) {
          startPolling(cardId, uploadId);
        }
        return;
      }
      toast.danger(t("uploadHub.toasts.processStartFailed"));
      setFiles((prev) =>
        prev.map((f) => (f.id === cardId ? { ...f, status: "error" } : f)),
      );
    }
  }, [selectModal, startPolling, t]);

  const handleCardClick = useCallback(async (file: UploadedFile) => {
    if (
      file.currentStep === "PARSING" &&
      file.status !== "done" &&
      file.status !== "error" &&
      file.uploadId
    ) {
      try {
        toast.info(t("uploadHub.toasts.retrievingPreviews"));
        const response = (await axiosInstance.get(
          API_ENDPOINTS.PDF_MANIPULATION.TEXT(file.uploadId),
        )) as unknown as {
          numPages: number;
          previews?: Array<{ page: number; thumbnail: string }>;
        };

        const numP = response.numPages || 1;
        setSelectModal({
          isOpen: true,
          cardId: file.id,
          uploadId: file.uploadId,
          numPages: numP,
          previews: response.previews || [],
          selectedPages: Array.from({ length: numP }, (_, i) => i + 1),
        });
      } catch {
        toast.danger(t("uploadHub.toasts.previewFailed"));
      }
    }
  }, [t]);

  const toggleSelectPage = useCallback((page: number) => {
    setSelectModal((prev) => {
      const exists = prev.selectedPages.includes(page);
      const updated = exists
        ? prev.selectedPages.filter((p) => p !== page)
        : [...prev.selectedPages, page].sort((a, b) => a - b);
      return { ...prev, selectedPages: updated };
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectModal((prev) => ({
      ...prev,
      selectedPages: Array.from({ length: prev.numPages }, (_, i) => i + 1),
    }));
  }, []);

  const handleDeselectAll = useCallback(() => {
    setSelectModal((prev) => ({ ...prev, selectedPages: [] }));
  }, []);

  const handleDeleteFile = useCallback(
    async (id: string) => {
      const file = files.find((f) => f.id === id);

      const interval = pollingIntervals.current.get(id);
      if (interval) {
        clearInterval(interval);
        pollingIntervals.current.delete(id);
      }
      setFiles((prev) => prev.filter((f) => f.id !== id));

      if (file?.uploadId) {
        try {
          await axiosInstance.delete(
            API_ENDPOINTS.PDF_MANIPULATION.DELETE(file.uploadId),
          );
          toast.success(t("uploadHub.toasts.fileDeleted"));
        } catch {
          toast.danger(t("uploadHub.toasts.deleteFailed"));
        }
      }
    },
    [files, t],
  );

  const handleFiles = useCallback(
    (newFiles: FileList | null) => {
      if (!newFiles) return;
      const allowedTypes = [
        "application/pdf",
        // "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        // "text/markdown",
        // "text/plain",
      ];

      const unsupportedFiles: string[] = [];
      let validFiles: File[] = [];

      Array.from(newFiles).forEach((file) => {
        if (!allowedTypes.includes(file.type) && !file.name.endsWith(".md")) {
          unsupportedFiles.push(file.name);
        } else {
          validFiles.push(file);
        }
      });

      if (unsupportedFiles.length > 0) {
        if (unsupportedFiles.length === 1) {
          toast.danger(
            t("uploadHub.toasts.unsupportedOne", { name: unsupportedFiles[0] }),
          );
        } else {
          toast.danger(
            t("uploadHub.toasts.unsupportedMany", {
              count: unsupportedFiles.length,
            }),
          );
        }
      }

      // Enforce the per-user upload limit client-side: drop anything beyond the
      // remaining slots and tell the user. The backend is the source of truth.
      if (quotaLimit != null) {
        const remaining = Math.max(0, quotaLimit - usedSlots);
        if (validFiles.length > remaining) {
          validFiles = validFiles.slice(0, remaining);
          if (remaining === 0) {
            toast.danger(
              t("uploadHub.toasts.quotaReached", { limit: quotaLimit }),
            );
          } else {
            toast.warning(
              t("uploadHub.toasts.quotaPartial", { limit: quotaLimit }),
            );
          }
        }
      }

      validFiles.forEach((file) => {
        const id = Math.random().toString(36).substring(2, 11);
        const newFile: UploadedFile = {
          id,
          name: file.name,
          size: (file.size / (1024 * 1024)).toFixed(1) + " MB",
          type: file.name.split(".").pop() || "unknown",
          status: "transferring",
          progress: 0,
          uploadTime: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        setFiles((prev) => [newFile, ...prev]);
        uploadFile(id, file);
      });
    },
    [uploadFile, t, quotaLimit, usedSlots],
  );

  // At least one file finished processing and none are still in flight.
  const filesReady =
    files.some((f) => f.status === "done" && f.uploadId) &&
    !files.some(
      (f) => f.status === "transferring" || f.status === "processing",
    );

  return {
    files,
    isLoadingFiles,
    quotaLimit,
    usedSlots,
    filesReady,
    selectModal,
    setSelectModal,
    zoomImage,
    setZoomImage,
    handleFiles,
    handleCardClick,
    handleDeleteFile,
    confirmSelectPages,
    toggleSelectPage,
    handleSelectAll,
    handleDeselectAll,
  };
}
