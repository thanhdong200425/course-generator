import { useTranslation } from "react-i18next";
import { SlidersIcon } from "./icons";

interface GeneratorSettingsHandleProps {
  onOpen: () => void;
}

/**
 * Floating tab pinned to the right edge that reopens the generator settings
 * rail once it has been collapsed.
 */
export default function GeneratorSettingsHandle({
  onOpen,
}: GeneratorSettingsHandleProps) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={t("uploadHub.showSettings")}
      title={t("uploadHub.showSettings")}
      className="fixed right-0 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-2 rounded-l-2xl border border-r-0 border-slate-200 bg-white px-2.5 py-4 text-blue-600 shadow-[0_4px_16px_rgba(15,23,42,0.12)] transition-all hover:bg-blue-50 hover:pr-4"
    >
      <SlidersIcon size={18} />
      <span className="text-xs font-semibold tracking-wide [writing-mode:vertical-rl]">
        {t("uploadHub.generatorSettings")}
      </span>
    </button>
  );
}
