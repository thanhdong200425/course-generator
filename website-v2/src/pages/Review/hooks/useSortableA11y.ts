import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import type { Announcements, DataRef, ScreenReaderInstructions } from "@dnd-kit/core"

/** 1-based position of a sortable item, read from the data dnd-kit puts on it. */
const position = (data: DataRef | undefined): number => {
  const index = data?.current?.sortable?.index as number | undefined
  return (index ?? 0) + 1
}

/**
 * Screen reader text for keyboard drag and drop (dnd-kit reads it in a live region).
 * Why: the dnd-kit default text is English only.
 */
export function useSortableA11y(kind: "question" | "option") {
  const { t } = useTranslation()

  return useMemo(() => {
    const item = t(`review.v2.dnd.${kind}`)
    const screenReaderInstructions: ScreenReaderInstructions = { draggable: t("review.v2.dnd.instructions") }
    const announcements: Announcements = {
      onDragStart: ({ active }) => t("review.v2.dnd.pickedUp", { item, from: position(active.data) }),
      onDragOver: ({ active, over }) =>
        over ? t("review.v2.dnd.movedOver", { item, from: position(active.data), to: position(over.data) }) : undefined,
      onDragEnd: ({ active, over }) =>
        over ? t("review.v2.dnd.dropped", { item, from: position(active.data), to: position(over.data) }) : undefined,
      onDragCancel: ({ active }) => t("review.v2.dnd.cancelled", { item, from: position(active.data) }),
    }
    return { screenReaderInstructions, announcements }
  }, [kind, t])
}
