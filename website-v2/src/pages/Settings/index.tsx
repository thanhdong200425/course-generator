import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { fadeUpItem, staggerList } from "@/lib/motion"
import { ActivityVisibilityPanel } from "./components/ActivityVisibilityPanel"
import { AppearanceSection } from "./components/AppearanceSection"
import { CreditsPanel } from "./components/CreditsPanel"

/** Settings (`/settings`): appearance (applies at once), AI credits, and activity visibility (Save / Reset). */
export default function Settings() {
  const { t } = useTranslation()

  return (
    <motion.div variants={staggerList} initial="hidden" animate="visible" className="mx-auto flex max-w-[880px] flex-col gap-7 pt-4">
      <motion.header variants={fadeUpItem} className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t("settings.page.title")}</h1>
        <p className="text-muted-foreground">{t("settings.v2.subtitle")}</p>
      </motion.header>

      <motion.div variants={fadeUpItem}>
        <AppearanceSection />
      </motion.div>
      <motion.div variants={fadeUpItem}>
        <CreditsPanel />
      </motion.div>
      <motion.div variants={fadeUpItem}>
        <ActivityVisibilityPanel />
      </motion.div>
    </motion.div>
  )
}
