import {
  Checkbox,
  CheckboxGroup,
  Chip,
  Label,
  Slider,
  TextArea,
} from "@heroui/react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  type UploadHubFormValues,
} from "../upload-hub.schemas";

interface ExamSettingsProps {
  form: UseFormReturn<UploadHubFormValues>;
}

/** "Creating exam" settings: question types, count and difficulty split. */
export default function ExamSettings({ form }: ExamSettingsProps) {
  const { t } = useTranslation();
  const { control, watch, setValue } = form;
  const numQuestions = watch("numQuestions");
  const easyCount = watch("easyCount");
  const mediumCount = watch("mediumCount");
  const hardCount = watch("hardCount");

  const allocated = easyCount + mediumCount + hardCount;

  return (
    <>
      <div className="settings-group">
        <label className="settings-label">{t("uploadHub.questionTypes")}</label>
        <Controller
          control={control}
          name="questionTypes"
          render={({ field }) => (
            <CheckboxGroup
              value={field.value}
              onChange={(value) =>
                field.onChange(value as ("multiple" | "single")[])
              }
            >
              <Checkbox value="multiple" id="q-multiple">
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Content>
                  <Label htmlFor="q-multiple" className="checkbox-label">
                    {t("uploadHub.optionMultiple")}
                  </Label>
                </Checkbox.Content>
              </Checkbox>
              <Checkbox value="single" id="q-single">
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Content>
                  <Label htmlFor="q-single" className="checkbox-label">
                    {t("uploadHub.optionSingle")}
                  </Label>
                </Checkbox.Content>
              </Checkbox>
            </CheckboxGroup>
          )}
        />
      </div>

      <div className="settings-group">
        <label className="settings-label">{t("uploadHub.focusLabel")}</label>
        <Controller
          control={control}
          name="focus"
          render={({ field }) => (
            <>
              <TextArea
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.target.value)}
                placeholder={t("uploadHub.focusPlaceholder")}
                className="w-full"
                maxLength={300}
              />
              <p className="text-right text-[11px] text-slate-400">
                {(field.value ?? "").length}/300
              </p>
            </>
          )}
        />
      </div>

      <div className="settings-group">
        <Controller
          control={control}
          name="numQuestions"
          render={({ field }) => (
              <Slider
                step={5}
                maxValue={MAX_QUESTIONS}
                minValue={MIN_QUESTIONS}
                value={field.value}
                onChange={(val) => {
                  field.onChange(val as number);
                  // Re-allocating the total invalidates the prior split.
                  setValue("easyCount", 0);
                  setValue("mediumCount", 0);
                  setValue("hardCount", 0, { shouldValidate: true });
                }}
                className="max-w-md gap-3 mb-3"
              >
                <Label>{t("uploadHub.numQuestions")}</Label>
                 <Chip size="sm" className="font-bold text-[10px]">
                  {field.value}
                </Chip>
                <Slider.Track className="h-2 bg-slate-200 rounded-full">
                  <Slider.Fill className="bg-blue-600!" />
                  <Slider.Thumb className="bg-white border-2 border-blue-600 w-5 h-5 shadow-lg" />
                </Slider.Track>
              </Slider>
          )}
        />
      </div>

      <div className="settings-group">
        <div className="flex justify-between items-center w-full mb-2">
          <Label>{t("uploadHub.difficultyDistribution")}</Label>
          <Chip
            size="sm"
            className={`diff-remaining-badge ${allocated === numQuestions ? "allocated" : ""}`}
          >
            {t("uploadHub.remaining", { count: numQuestions - allocated })}
          </Chip>
        </div>
        {(
          [
            {
              label: "difficulty.easy",
              name: "easyCount",
              value: easyCount,
              others: mediumCount + hardCount,
              cls: "diff-easy",
            },
            {
              label: "difficulty.medium",
              name: "mediumCount",
              value: mediumCount,
              others: easyCount + hardCount,
              cls: "diff-medium",
            },
            {
              label: "difficulty.hard",
              name: "hardCount",
              value: hardCount,
              others: easyCount + mediumCount,
              cls: "diff-hard",
            },
          ] as const
        ).map(({ label, name, value, others, cls }) => {
          const max = numQuestions - others;
          const set = (next: number) =>
            setValue(name, next, { shouldValidate: true });
          return (
            <div key={name} className="diff-row">
              <span className={`diff-label ${cls}`}>{t(label)}</span>
              <div className="diff-stepper">
                <button
                  className="diff-btn"
                  disabled={value === 0}
                  onClick={() => set(value - 1)}
                >
                  −
                </button>
                <input
                  type="number"
                  className="diff-input"
                  value={value}
                  min={0}
                  max={max}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value) || 0;
                    set(Math.min(Math.max(0, parsed), max));
                  }}
                />
                <button
                  className="diff-btn"
                  disabled={value >= max}
                  onClick={() => set(value + 1)}
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
        {allocated === numQuestions && (
          <p className="diff-allocated-msg">
            {t("uploadHub.allAllocated", { count: numQuestions })}
          </p>
        )}
      </div>
    </>
  );
}
