import { Button, Tabs } from "@heroui/react";
import { type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { UploadHubFormValues } from "../upload-hub.schemas";
import ExamSettings from "./ExamSettings";
import SlideSettings from "./SlideSettings";
import { ChevronsRightIcon, SparkleIcon } from "./icons";

interface GeneratorSettingsPanelProps {
  form: UseFormReturn<UploadHubFormValues>;
  isGenerating: boolean;
  onGenerate: () => void;
  onCollapse: () => void;
}

const TAB_CLASS =
  "flex-1 flex items-center justify-center h-8 px-2 rounded-3xl text-[#586064] text-sm font-medium cursor-pointer outline-none transition-all data-[hovered]:text-[#18181b] data-[selected]:bg-blue-600 data-[selected]:text-white data-[selected]:shadow-[0_2px_8px_rgba(37,99,235,0.3)] data-[focus-visible]:[outline:2px_solid_#2563eb] data-[focus-visible]:[outline-offset:2px]";

/** Settings sidebar: mode tabs (exam/slide) plus the Generate action. */
export default function GeneratorSettingsPanel({
  form,
  isGenerating,
  onGenerate,
  onCollapse,
}: GeneratorSettingsPanelProps) {
  const { t } = useTranslation();
  const { watch, setValue, formState } = form;
  const mode = watch("mode");

  return (
    <div className="settings-sidebar">
      <div className="settings-header">
        <h3>{t("uploadHub.generatorSettings")}</h3>
        <button
          type="button"
          onClick={onCollapse}
          aria-label={t("uploadHub.hideSettings")}
          title={t("uploadHub.hideSettings")}
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
        >
          <ChevronsRightIcon />
        </button>
      </div>
      <Tabs
        selectedKey={mode}
        onSelectionChange={(key) =>
          setValue("mode", key as UploadHubFormValues["mode"], {
            shouldValidate: true,
          })
        }
        aria-label={t("uploadHub.creationMode")}
        className="flex flex-col gap-6 w-full"
      >
        <Tabs.List className="flex w-full p-1 gap-1 rounded-[28px] bg-white border border-slate-200">
          <Tabs.Tab id="exam" className={TAB_CLASS}>
            {t("uploadHub.tabExam")}
          </Tabs.Tab>
          <Tabs.Tab id="slide" className={TAB_CLASS}>
            {t("uploadHub.tabSlide")}
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel id="exam" className="flex flex-col gap-6 outline-none">
          <ExamSettings form={form} />
        </Tabs.Panel>

        <Tabs.Panel id="slide" className="flex flex-col gap-6 outline-none">
          <SlideSettings control={form.control} />
        </Tabs.Panel>
      </Tabs>
      <div className="flex flex-col gap-2 w-full">
        <Button
          className="generate-button"
          isDisabled={isGenerating || !formState.isValid}
          onClick={onGenerate}
        >
          <span>{isGenerating ? t("common.starting") : t("common.generate")}</span>
          <SparkleIcon />
        </Button>
        <p className="estimated-processing-text">
          {t("uploadHub.estimatedProcessing", { seconds: 45 })}
        </p>
      </div>
    </div>
  );
}
