import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { keepPreviousData } from "@tanstack/react-query"
import { motion } from "motion/react"
import { useCurrentUser } from "@/hooks/use-current-user"
import { fadeUpItem, staggerList } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useTeacherActivityFeedQuery } from "@/services/teacher-activity.service"
import type { ActivityFilter } from "@/types/models/notification.model"
import { groupActivityItems } from "@/utils/activity-feed.utils"
import { filterItemsByPrefs, filterNeedsAttentionByPrefs } from "@/utils/activity-prefs.utils"
import { useActivityPrefs } from "@/utils/useActivityPrefs"
import { ACTIVITY_FILTERS } from "./activity-tones"
import { ActivityFilters } from "./components/ActivityFilters"
import { ActivityGroup } from "./components/ActivityGroup"
import { NeedsAttentionStrip } from "./components/NeedsAttentionStrip"
import { ActivityEmptyState, NotificationsLoadError, NotificationsSkeleton } from "./components/NotificationsStates"

/**
 * Notifications (`/notifications`): the teacher's activity feed.
 * "Cần chú ý" strip, filter chips, then items grouped by day. Types hidden in Settings are left out.
 */
export default function Notifications() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<ActivityFilter>("all")
  const prefs = useActivityPrefs()
  const { data: user } = useCurrentUser()
  // keepPreviousData: when the filter changes, the old list stays on screen (dimmed) until the new one loads.
  const { data, isLoading, isError, refetch, isRefetching, isPlaceholderData } = useTeacherActivityFeedQuery(filter, {
    placeholderData: keepPreviousData,
  })

  const attention = useMemo(() => filterNeedsAttentionByPrefs(data?.needsAttention ?? [], prefs), [data?.needsAttention, prefs])
  const groups = useMemo(() => groupActivityItems(filterItemsByPrefs(data?.items ?? [], prefs)), [data?.items, prefs])
  const filterLabelKey = ACTIVITY_FILTERS.find((f) => f.id === filter)?.labelKey

  const renderFeed = () => {
    if (isLoading) return <NotificationsSkeleton />
    if (isError || !data) return <NotificationsLoadError onRetry={() => refetch()} isRetrying={isRefetching} />
    return (
      <>
        <NeedsAttentionStrip items={attention} />
        <ActivityFilters active={filter} onChange={setFilter} />
        <div className={cn("flex flex-col gap-8 transition-opacity", isPlaceholderData && "opacity-60")} aria-busy={isPlaceholderData}>
          {groups.length === 0 ? (
            <ActivityEmptyState filterLabel={filter !== "all" && filterLabelKey ? t(filterLabelKey) : undefined} />
          ) : (
            groups.map((group) => <ActivityGroup key={`${filter}-${group.bucket}`} group={group} />)
          )}
        </div>
      </>
    )
  }

  return (
    <motion.div variants={staggerList} initial="hidden" animate="visible" className="mx-auto flex max-w-[880px] flex-col gap-7 pt-4">
      <motion.header variants={fadeUpItem} className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t("notifications.header.title")}</h1>
        <p className="text-muted-foreground">
          {t("notifications.header.subtitle")}
          {user?.name && (
            <>
              {" · "}
              {t("notifications.header.scopedTo")} <span className="font-bold text-foreground">{user.name}</span>
            </>
          )}
        </p>
      </motion.header>

      <motion.div variants={fadeUpItem} className="flex flex-col gap-6">
        {renderFeed()}
      </motion.div>
    </motion.div>
  )
}
