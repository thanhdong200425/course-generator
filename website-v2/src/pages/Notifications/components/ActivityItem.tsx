import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowRight, Bell } from "@/components/icons"
import { formatRelativeDate } from "@/helpers/date"
import { cn } from "@/lib/utils"
import type { ActivityItem as ActivityItemType } from "@/types/models/notification.model"
import { ACTIVITY_TYPE_STYLE, TONE_TILE } from "../activity-tones"

/** One activity row: type icon, title, chip, time, body. The whole row is a link when the item has an action. */
export function ActivityItem({ item }: { item: ActivityItemType }) {
  const { t } = useTranslation()
  const style = ACTIVITY_TYPE_STYLE[item.type]
  const Icon = style?.icon ?? Bell
  const tone = style?.tone ?? "primary"

  const content = (
    <>
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", TONE_TILE[tone])}>
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <h3 className="font-bold">{item.title}</h3>
          <div className="flex shrink-0 items-center gap-2">
            {style && (
              <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-bold first-letter:uppercase", TONE_TILE[tone])}>{t(style.chipKey)}</span>
            )}
            <time className="text-xs font-semibold text-muted-foreground" dateTime={item.occurredAt}>
              {formatRelativeDate(item.occurredAt)}
            </time>
          </div>
        </div>
        <p className="line-clamp-2 text-sm text-muted-foreground">{item.body}</p>
        {item.action && (
          <span className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-primary">
            {item.action.label}
            <ArrowRight className="size-4 transition-transform duration-200 ease-spring group-hover:translate-x-0.5" aria-hidden />
          </span>
        )}
      </div>
    </>
  )

  const base = "group flex gap-4 rounded-2xl bg-card p-4 shadow-card dark:ring-1 dark:ring-border"

  if (!item.action) return <article className={base}>{content}</article>

  return (
    <Link
      to={item.action.href}
      className={cn(
        base,
        "outline-none transition-[translate,scale,box-shadow] duration-200 ease-spring hover:-translate-y-0.5 hover:shadow-float focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
      )}
    >
      {content}
    </Link>
  )
}
