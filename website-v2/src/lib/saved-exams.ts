/**
 * Remembers which exam was saved from which generation job, per browser (localStorage).
 * Why: after a save, opening the same Review link again would load the job result from the server,
 * and a second save would make a copy of the same exam. The user chose on 2026-12-17:
 * "open the saved exam" instead.
 * Limit: another browser or device does not know about the save.
 */
const key = (jobId: string) => `tm-saved-exam:${jobId}`

export function rememberSavedExam(jobId: string, examId: string): void {
  try {
    localStorage.setItem(key(jobId), examId)
  } catch {
    // Storage blocked: only the double-save guard is lost.
  }
}

export function readSavedExamId(jobId: string): string | null {
  try {
    return localStorage.getItem(key(jobId))
  } catch {
    return null
  }
}

/** The exam id from the POST /exams/generate response, if the response has one. */
export function examIdFromSaveResponse(data: unknown): string | null {
  const id = (data as { id?: unknown } | null)?.id
  return typeof id === "string" && id ? id : null
}
