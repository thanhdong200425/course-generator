import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { useCurrentUser } from "@/hooks/use-current-user"
import { fadeUpItem, staggerList } from "@/lib/motion"
import { ProfileInfoForm } from "./components/ProfileInfoForm"
import { ProfilePasswordForm } from "./components/ProfilePasswordForm"
import { ProfileLoadError, ProfileSkeleton } from "./components/ProfileStates"
import { ProfileSummaryCard } from "./components/ProfileSummaryCard"

/**
 * Profile (`/profile`): a summary card, the name / email form (always editable), and the change password form.
 * It reads the same ["me"] query as the sidebar user menu, so a saved name shows there at once.
 */
export default function Profile() {
  const { t } = useTranslation()
  // getProfile() returns null on an error, so "no user after loading" is the error state.
  const { data: user, isLoading, refetch, isRefetching } = useCurrentUser()

  return (
    <motion.div variants={staggerList} initial="hidden" animate="visible" className="mx-auto flex max-w-[880px] flex-col gap-7 pt-4">
      <motion.header variants={fadeUpItem} className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t("profile.title")}</h1>
        <p className="text-muted-foreground">{t("profile.subtitle")}</p>
      </motion.header>

      {user ? (
        <>
          <motion.div variants={fadeUpItem}>
            <ProfileSummaryCard user={user} />
          </motion.div>
          <motion.div variants={fadeUpItem}>
            <ProfileInfoForm user={user} />
          </motion.div>
          <motion.div variants={fadeUpItem}>
            <ProfilePasswordForm email={user.email} />
          </motion.div>
        </>
      ) : (
        <motion.div variants={fadeUpItem}>
          {isLoading ? <ProfileSkeleton /> : <ProfileLoadError onRetry={() => refetch()} isRetrying={isRefetching} />}
        </motion.div>
      )}
    </motion.div>
  )
}
