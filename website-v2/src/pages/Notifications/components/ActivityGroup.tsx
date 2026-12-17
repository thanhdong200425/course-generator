import { useId } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { fadeUpItem, staggerList } from "@/lib/motion"
import type { ActivityGroup as ActivityGroupType } from "@/types/models/notification.model"
import { ActivityItem } from "./ActivityItem"

/** One day group (today / yesterday / earlier). Rows enter one after another. */
export function ActivityGroup({ group }: { group: ActivityGroupType }) {
  const { t } = useTranslation()
  const headingId = useId()
  // Translate the stable `bucket` key. The `label` from the grouping util is English.
  const label = t(`notifications.dateGroups.${group.bucket}`)

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="px-1 text-sm font-extrabold text-muted-foreground">
        {label}
      </h2>
      <motion.ul variants={staggerList} initial="hidden" animate="visible" className="flex flex-col gap-2.5">
        {group.items.map((item) => (
          <motion.li key={item.id} variants={fadeUpItem}>
            <ActivityItem item={item} />
          </motion.li>
        ))}
      </motion.ul>
    </section>
  )
}
