import React from "react";
import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES } from "../../i18n";

interface LanguageSwitcherProps {
  /** Visual tone — "light" for white menus, "dark" for the student sidebar menu. */
  tone?: "light" | "dark";
}

/**
 * Compact language selector for use inside profile/user dropdown menus.
 * Lists each supported language in its own native name and switches the
 * active language (persisted to localStorage by i18next's LanguageDetector).
 */
export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ tone = "light" }) => {
  const { i18n, t } = useTranslation();
  const current = (i18n.resolvedLanguage ?? i18n.language ?? "en").split("-")[0];
  const isDark = tone === "dark";

  return (
    <div className="language-switcher">
      <div
        className={`px-3 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider ${
          isDark ? "text-white/40" : "text-slate-400"
        }`}
      >
        {t("language.label")}
      </div>
      {SUPPORTED_LANGUAGES.map((code) => {
        const active = current === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => i18n.changeLanguage(code)}
            aria-pressed={active}
            className={[
              "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              isDark
                ? active
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
                : active
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50",
            ].join(" ")}
          >
            <span>{t(`language.${code}`)}</span>
            {active && <CheckIcon />}
          </button>
        );
      })}
    </div>
  );
};

const CheckIcon = () => (
  <svg
    className="w-3.5 h-3.5 shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
