import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import axios from "axios"
import { toast } from "sonner"
import axiosInstance from "@/api/axios.instance"
import { API_ENDPOINTS } from "@/api/endpoints"
import type {
  PagePickerRequest,
  PdfTextResponse,
  PdfUploadListItem,
  PdfUploadResponse,
  UploadQuota,
  UploadStatusResponse,
  UploadedFile,
} from "../upload-hub.types"

const POLL_MS = 2000

const newCardId = () => Math.random().toString(36).substring(2, 11)
const timeLabel = (date: Date) => date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
const allPages = (numPages: number) => Array.from({ length: numPages }, (_, i) => i + 1)

/** The backend upload endpoint accepts only PDF. (The old app also let ".md" through, and the backend then refused it.) */
const isSupported = (f: File) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")

/**
 * The upload pipeline of Upload Hub, ported from the old app:
 * list + quota on mount, upload with progress, page picker queue, process, poll status, delete, retry.
 */
export function useFileUploads() {
  const { t } = useTranslation()
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isLoadingFiles, setIsLoadingFiles] = useState(true)
  // Per-user limit. Null until loaded, or when the request fails (the backend still checks it).
  const [quotaLimit, setQuotaLimit] = useState<number | null>(null)
  const [quotaSettled, setQuotaSettled] = useState(false)
  // Page picker requests. The dialog shows the first one. Several dropped files wait here.
  const [pickerQueue, setPickerQueue] = useState<PagePickerRequest[]>([])
  // The card whose page picker is loading (GET text), to show a spinner on its button.
  const [openingPickerFor, setOpeningPickerFor] = useState<string | null>(null)

  const pollingIntervals = useRef(new Map<string, ReturnType<typeof setInterval>>())
  // The File objects of uploads made in this tab, by card id. "Retry" sends them again.
  const localFiles = useRef(new Map<string, File>())

  const updateFile = useCallback((cardId: string, patch: Partial<UploadedFile>) => {
    setFiles((prev) => prev.map((f) => (f.id === cardId ? { ...f, ...patch } : f)))
  }, [])

  const stopPolling = useCallback((cardId: string) => {
    const interval = pollingIntervals.current.get(cardId)
    if (interval) clearInterval(interval)
    pollingIntervals.current.delete(cardId)
  }, [])

  useEffect(() => {
    const intervals = pollingIntervals.current
    return () => {
      intervals.forEach((interval) => clearInterval(interval))
      intervals.clear()
    }
  }, [])

  const startPolling = useCallback(
    (cardId: string, uploadId: string) => {
      if (pollingIntervals.current.has(cardId)) return
      const interval = setInterval(async () => {
        try {
          const data = (await axiosInstance.get(API_ENDPOINTS.PDF_MANIPULATION.STATUS(uploadId))) as unknown as UploadStatusResponse
          // Upload is the first half of the bar, server processing the second half.
          const progress = 50 + Math.round(data.progress / 2)
          if (data.status === "INDEXED") {
            updateFile(cardId, { status: "done", progress: 100, currentStep: "DONE" })
            stopPolling(cardId)
          } else if (data.status === "FAILED") {
            updateFile(cardId, { status: "error", progress })
            stopPolling(cardId)
          } else {
            updateFile(cardId, { progress, currentStep: data.currentStep })
          }
        } catch {
          // A network error for one tick: keep polling.
        }
      }, POLL_MS)
      pollingIntervals.current.set(cardId, interval)
    },
    [stopPolling, updateFile],
  )

  // Load the earlier uploads once.
  useEffect(() => {
    // StrictMode runs this effect twice. Only the last run may write state and start polling.
    let active = true
    axiosInstance
      .get(API_ENDPOINTS.PDF_MANIPULATION.LIST)
      .then((data) => {
        if (!active) return
        const existing = (data as unknown as PdfUploadListItem[]).map((u) => {
          const file: UploadedFile = {
            id: newCardId(),
            uploadId: u.id,
            name: u.fileName,
            size: "—",
            type: u.fileName.split(".").pop() || "unknown",
            status: u.status === "INDEXED" ? "done" : u.status === "FAILED" ? "error" : "processing",
            progress: u.status === "INDEXED" ? 100 : u.currentStep === "PARSING" ? 25 : u.progress,
            currentStep: u.currentStep,
            uploadTime: timeLabel(new Date(u.createdAt)),
            canRetry: false,
          }
          // PARSING waits for the teacher, so there is nothing to poll.
          // Later steps run on the server: poll them, so the card still finishes after a reload.
          return { file, poll: u.status === "PENDING" && u.currentStep !== "PARSING" }
        })
        // Merge: files dropped while the list was loading stay on top.
        setFiles((prev) => [...prev, ...existing.map((e) => e.file).filter((f) => !prev.some((p) => p.uploadId === f.uploadId))])
        existing.filter((e) => e.poll).forEach((e) => startPolling(e.file.id, e.file.uploadId!))
      })
      .catch(() => {
        // The teacher can still upload new files.
      })
      .finally(() => {
        if (active) setIsLoadingFiles(false)
      })
    return () => {
      active = false
    }
  }, [startPolling])

  // Load the quota once. "Used" comes from the local list, so it changes live.
  useEffect(() => {
    let active = true
    axiosInstance
      .get(API_ENDPOINTS.PDF_MANIPULATION.QUOTA)
      .then((data) => {
        if (active) setQuotaLimit((data as unknown as UploadQuota).limit)
      })
      .catch(() => {
        // The backend still checks the limit.
      })
      .finally(() => {
        if (active) setQuotaSettled(true)
      })
    return () => {
      active = false
    }
  }, [])

  // Failed uploads do not use a slot (the backend does not count them either).
  const usedSlots = files.filter((f) => f.status !== "error").length

  const enqueuePicker = useCallback((request: PagePickerRequest) => {
    setPickerQueue((q) => (q.some((r) => r.cardId === request.cardId) ? q : [...q, request]))
  }, [])

  const uploadFile = useCallback(
    async (cardId: string, file: File) => {
      const formData = new FormData()
      formData.append("file", file)
      try {
        const response = (await axiosInstance.post(API_ENDPOINTS.PDF_MANIPULATION.UPLOAD(), formData, {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (event) => {
            if (event.total) updateFile(cardId, { progress: Math.round((event.loaded / event.total) * 100) })
          },
        })) as unknown as PdfUploadResponse

        // The server has the file. It waits for the teacher to pick pages.
        updateFile(cardId, { uploadId: response.id, status: "processing", progress: 25, currentStep: "PARSING" })
        enqueuePicker({
          cardId,
          uploadId: response.id,
          fileName: file.name,
          numPages: response.numPages,
          previews: response.previews ?? [],
          selectedPages: allPages(response.numPages),
        })
      } catch (error: unknown) {
        const status = axios.isAxiosError(error) ? error.response?.status : undefined
        const data = axios.isAxiosError(error) ? (error.response?.data as { code?: string; limit?: number } | undefined) : undefined

        if (status === 409) {
          localFiles.current.delete(cardId)
          setFiles((prev) => prev.filter((f) => f.id !== cardId))
          toast.error(t("uploadHub.toasts.alreadyUploaded"))
        } else if (status === 403 && data?.code === "UPLOAD_QUOTA_EXCEEDED") {
          localFiles.current.delete(cardId)
          setFiles((prev) => prev.filter((f) => f.id !== cardId))
          toast.error(t("uploadHub.toasts.quotaReached", { limit: data.limit ?? "" }))
        } else {
          updateFile(cardId, { status: "error" })
        }
      }
    },
    [enqueuePicker, t, updateFile],
  )

  /** Add files from a drop or the file input. Checks the type and the quota first. */
  const handleFiles = useCallback(
    (incoming: File[]) => {
      if (incoming.length === 0) return
      const unsupported = incoming.filter((f) => !isSupported(f))
      let valid = incoming.filter(isSupported)

      if (unsupported.length === 1) toast.error(t("uploadHub.toasts.unsupportedOne", { name: unsupported[0].name }))
      else if (unsupported.length > 1) toast.error(t("uploadHub.toasts.unsupportedMany", { count: unsupported.length }))

      // Drop what does not fit in the remaining slots. The backend is the final check.
      if (quotaLimit != null) {
        const remaining = Math.max(0, quotaLimit - usedSlots)
        if (valid.length > remaining) {
          valid = valid.slice(0, remaining)
          if (remaining === 0) toast.error(t("uploadHub.toasts.quotaReached", { limit: quotaLimit }))
          else toast.warning(t("uploadHub.toasts.quotaPartial", { limit: quotaLimit }))
        }
      }
      if (valid.length === 0) return

      const now = timeLabel(new Date())
      const cards = valid.map((file) => {
        const card: UploadedFile = {
          id: newCardId(),
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          type: file.name.split(".").pop() || "unknown",
          status: "transferring",
          progress: 0,
          uploadTime: now,
          canRetry: true,
        }
        localFiles.current.set(card.id, file)
        return { card, file }
      })
      setFiles((prev) => [...cards.map((c) => c.card).reverse(), ...prev])
      cards.forEach(({ card, file }) => void uploadFile(card.id, file))
    },
    [quotaLimit, t, uploadFile, usedSlots],
  )

  /** Remove a card, stop its polling, and delete it on the server when it has an upload id. */
  const deleteFile = useCallback(
    async (cardId: string, uploadId?: string) => {
      stopPolling(cardId)
      localFiles.current.delete(cardId)
      setFiles((prev) => prev.filter((f) => f.id !== cardId))
      setPickerQueue((q) => q.filter((r) => r.cardId !== cardId))
      if (!uploadId) return
      try {
        await axiosInstance.delete(API_ENDPOINTS.PDF_MANIPULATION.DELETE(uploadId))
        toast.success(t("uploadHub.toasts.fileDeleted"))
      } catch {
        toast.error(t("uploadHub.toasts.deleteFailed"))
      }
    },
    [stopPolling, t],
  )

  /** Send a failed file again. Only for files uploaded in this tab (we still have the File). */
  const retryFile = useCallback(
    (card: UploadedFile) => {
      const file = localFiles.current.get(card.id)
      if (!file) return
      stopPolling(card.id)
      // A failed server record would block the new upload (409), so remove it first.
      if (card.uploadId) void axiosInstance.delete(API_ENDPOINTS.PDF_MANIPULATION.DELETE(card.uploadId)).catch(() => undefined)
      updateFile(card.id, { uploadId: undefined, status: "transferring", progress: 0, currentStep: undefined })
      void uploadFile(card.id, file)
    },
    [stopPolling, updateFile, uploadFile],
  )

  /** Open the page picker again for a card that still waits at PARSING. */
  const openPicker = useCallback(
    async (card: UploadedFile) => {
      if (!card.uploadId) return
      setOpeningPickerFor(card.id)
      try {
        const response = (await axiosInstance.get(API_ENDPOINTS.PDF_MANIPULATION.TEXT(card.uploadId))) as unknown as PdfTextResponse
        const numPages = response.numPages || 1
        enqueuePicker({
          cardId: card.id,
          uploadId: card.uploadId,
          fileName: card.name,
          numPages,
          previews: response.previews ?? [],
          selectedPages: allPages(numPages),
        })
      } catch {
        toast.error(t("uploadHub.toasts.previewFailed"))
      } finally {
        setOpeningPickerFor(null)
      }
    },
    [enqueuePicker, t],
  )

  // ---- Page picker (works on the first request in the queue) ----

  const updateCurrentPicker = useCallback((change: (r: PagePickerRequest) => PagePickerRequest) => {
    setPickerQueue((q) => (q.length === 0 ? q : [change(q[0]), ...q.slice(1)]))
  }, [])

  const togglePage = useCallback(
    (page: number) =>
      updateCurrentPicker((r) => ({
        ...r,
        selectedPages: r.selectedPages.includes(page)
          ? r.selectedPages.filter((p) => p !== page)
          : [...r.selectedPages, page].sort((a, b) => a - b),
      })),
    [updateCurrentPicker],
  )

  const selectAllPages = useCallback(() => updateCurrentPicker((r) => ({ ...r, selectedPages: allPages(r.numPages) })), [updateCurrentPicker])
  const deselectAllPages = useCallback(() => updateCurrentPicker((r) => ({ ...r, selectedPages: [] })), [updateCurrentPicker])

  /** Close the picker without a choice. The card keeps waiting; its "pages" button opens it again. */
  const closePicker = useCallback(() => setPickerQueue((q) => q.slice(1)), [])

  const currentPicker = pickerQueue[0] ?? null

  /** Send the picked pages. The server then extracts, chunks and embeds them. */
  const confirmPicker = useCallback(async () => {
    if (!currentPicker) return
    const { cardId, uploadId, selectedPages } = currentPicker
    setPickerQueue((q) => q.slice(1))
    updateFile(cardId, { status: "processing", progress: 30, currentStep: "EXTRACTING" })
    try {
      await axiosInstance.post(API_ENDPOINTS.PDF_MANIPULATION.PROCESS_TEXT(uploadId), { selectedPages })
      startPolling(cardId, uploadId)
    } catch (error: unknown) {
      // 409: the backend already runs this upload (for example from a second tab). Follow that run.
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        startPolling(cardId, uploadId)
        return
      }
      toast.error(t("uploadHub.toasts.processStartFailed"))
      updateFile(cardId, { status: "error" })
    }
  }, [currentPicker, startPolling, t, updateFile])

  /** Delete the file of the open picker. */
  const deletePickerFile = useCallback(() => {
    if (currentPicker) void deleteFile(currentPicker.cardId, currentPicker.uploadId)
  }, [currentPicker, deleteFile])

  const readyFiles = files.filter((f) => f.status === "done" && f.uploadId)
  // At least one file is ready and none is still uploading or processing.
  const filesReady = readyFiles.length > 0 && !files.some((f) => f.status === "transferring" || f.status === "processing")

  return {
    files,
    readyFiles,
    isLoadingFiles,
    /** True when the list and the quota requests have finished (with or without success). */
    initialLoadDone: !isLoadingFiles && quotaSettled,
    quotaLimit,
    usedSlots,
    filesReady,
    openingPickerFor,
    handleFiles,
    deleteFile,
    retryFile,
    openPicker,
    picker: {
      current: currentPicker,
      waitingCount: Math.max(0, pickerQueue.length - 1),
      togglePage,
      selectAll: selectAllPages,
      deselectAll: deselectAllPages,
      close: closePicker,
      confirm: confirmPicker,
      deleteFile: deletePickerFile,
    },
  }
}

export type PagePickerControls = ReturnType<typeof useFileUploads>["picker"]
