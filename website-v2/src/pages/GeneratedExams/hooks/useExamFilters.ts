import { useMemo, useState } from "react"
import { sortExams } from "@/helpers/exam"
import type { ExamListItem } from "@/types/models/exam.model"

/** Select value for "all subjects". */
export const ALL_SUBJECTS = "all"
/** Select value for exams without a subject name (Radix Select needs a non-empty value). */
export const NO_SUBJECT = "__none"

export type ExamSort = "updated" | "title" | "questions"

/** The subject key of an exam: its name, or NO_SUBJECT. */
export const subjectKeyOf = (exam: ExamListItem) => exam.subjectName ?? NO_SUBJECT

/**
 * Search, subject filter and sort for the exam list (all on the client, like the old page).
 * Search matches the title or the subject name.
 */
export function useExamFilters(exams: ExamListItem[], unknownSubjectLabel: string) {
  const [search, setSearch] = useState("")
  const [subject, setSubject] = useState<string>(ALL_SUBJECTS)
  const [sort, setSort] = useState<ExamSort>("updated")

  // Unique subject keys, in the order they first appear.
  const subjects = useMemo(() => [...new Set(exams.map(subjectKeyOf))], [exams])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const base = exams.filter((exam) => {
      const key = subjectKeyOf(exam)
      if (subject !== ALL_SUBJECTS && key !== subject) return false
      if (!query) return true
      const subjectLabel = (exam.subjectName ?? unknownSubjectLabel).toLowerCase()
      return exam.title.toLowerCase().includes(query) || subjectLabel.includes(query)
    })
    return sortExams(base, sort)
  }, [exams, search, subject, sort, unknownSubjectLabel])

  const hasFilters = search.trim() !== "" || subject !== ALL_SUBJECTS

  const clearFilters = () => {
    setSearch("")
    setSubject(ALL_SUBJECTS)
  }

  return { search, setSearch, subject, setSubject, sort, setSort, subjects, filtered, hasFilters, clearFilters }
}
