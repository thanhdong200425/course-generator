/**
 * What the Dashboard create box passes to Upload Hub (router state of navigate("/upload-hub")).
 * Upload Hub (Phase 2) starts uploading these files and preselects the mode.
 * Files live only in memory: a page reload loses them, and that is fine.
 */
export interface UploadHandoffState {
  files: File[]
  mode: "exam" | "slide"
}

export const ACCEPTED_UPLOAD_EXTENSIONS = [".pdf", ".docx", ".md"] as const
