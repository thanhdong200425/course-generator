/** One page preview that the backend renders after an upload. */
export interface PagePreview {
  page: number
  /** Image URL or data URL. Can be empty when the backend could not render the page. */
  thumbnail: string
}

/** POST /pdf-upload */
export interface PdfUploadResponse {
  id: string
  status: string
  fileName: string
  createdAt: string
  extractedText: string
  numPages: number
  previews?: PagePreview[]
}

/** GET /pdf-upload/:id/text (used to open the page picker again) */
export interface PdfTextResponse {
  numPages: number
  previews?: PagePreview[]
}

/** GET /pdf-upload (one item) */
export interface PdfUploadListItem {
  id: string
  fileName: string
  status: "PENDING" | "INDEXED" | "FAILED"
  progress: number
  currentStep: string
  createdAt: string
}

/** GET /pdf-upload/quota */
export interface UploadQuota {
  limit: number
  used: number
  remaining: number
}

/** GET /pdf-upload/:id/status */
export interface UploadStatusResponse {
  id: string
  status: "PENDING" | "INDEXED" | "FAILED"
  currentStep: "PARSING" | "EXTRACTING" | "CHUNKING" | "EMBEDDING" | "STORING" | "DONE"
  progress: number
}

/**
 * One file card on the page.
 * - transferring: the browser sends the file.
 * - processing: the server has the file. At step PARSING it waits for the teacher to pick pages.
 * - done: indexed, ready to use.
 * - error: upload or processing failed.
 */
export interface UploadedFile {
  /** Local id of the card (not the server id). */
  id: string
  uploadId?: string
  name: string
  size: string
  type: string
  status: "transferring" | "processing" | "done" | "error"
  progress: number
  currentStep?: string
  uploadTime: string
  /** True when this tab still has the File in memory, so "Retry" can send it again. */
  canRetry: boolean
}

/** One request to show the page picker. Several requests wait in a queue. */
export interface PagePickerRequest {
  cardId: string
  uploadId: string
  fileName: string
  numPages: number
  previews: PagePreview[]
  selectedPages: number[]
}

/** True while the card waits for the teacher to pick pages. */
export const isWaitingForPages = (f: UploadedFile) =>
  f.currentStep === "PARSING" && f.status !== "done" && f.status !== "error"
