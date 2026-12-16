import { useTranslation } from "react-i18next"
import { Controller, type Control } from "react-hook-form"
import { MAX_SLIDES, MIN_SLIDES, SLIDE_DENSITIES, SLIDE_LANGUAGES, type UploadHubFormValues } from "../upload-hub.schemas"
import { ChoiceCards, CountSlider } from "./setting-fields"

/** Slide settings: number of slides, density, output language. */
export function SlideSettings({ control }: { control: Control<UploadHubFormValues> }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-8">
      <Controller
        control={control}
        name="numSlides"
        render={({ field }) => (
          <CountSlider label={t("uploadHub.numSlides")} value={field.value} min={MIN_SLIDES} max={MAX_SLIDES} step={1} onChange={field.onChange} />
        )}
      />
      <Controller
        control={control}
        name="density"
        render={({ field }) => (
          <ChoiceCards
            label={t("uploadHub.slideDensity")}
            value={field.value}
            onChange={field.onChange}
            options={SLIDE_DENSITIES.map((d) => ({
              value: d,
              title: t(`uploadHub.density.${d}`),
              hint: t(`uploadHub.v2.densityHint.${d}`),
            }))}
          />
        )}
      />
      <Controller
        control={control}
        name="language"
        render={({ field }) => (
          <ChoiceCards
            label={t("uploadHub.outputLanguage")}
            value={field.value}
            onChange={field.onChange}
            columns={2}
            options={SLIDE_LANGUAGES.map((l) => ({ value: l, title: t(`uploadHub.language.${l}`) }))}
          />
        )}
      />
    </div>
  )
}
