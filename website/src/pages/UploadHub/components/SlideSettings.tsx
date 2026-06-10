import { Chip, ListBox, Select, Slider } from "@heroui/react";
import { Controller, type Control } from "react-hook-form";
import SegmentedControl from "@/components/common/SegmentedControl";
import {
  MAX_SLIDES,
  MIN_SLIDES,
  type UploadHubFormValues,
} from "../upload-hub.schemas";

const DENSITY_OPTIONS = [
  { key: "concise", label: "Concise" },
  { key: "balanced", label: "Balanced" },
  { key: "detailed", label: "Detailed" },
];

const LANGUAGE_OPTIONS = [
  { key: "en", label: "English" },
  { key: "vi", label: "Vietnamese" },
];

interface SlideSettingsProps {
  control: Control<UploadHubFormValues>;
}

/** Settings panel for the "Creating slide" generator mode, driven by RHF. */
export default function SlideSettings({ control }: SlideSettingsProps) {
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="settings-group">
        <Controller
          control={control}
          name="numSlides"
          render={({ field }) => (
            <>
              <div className="flex justify-between items-center w-full mb-1">
                <label className="settings-label">
                  Number of slides
                  <span className="text-red-500 ml-0.5">*</span>
                </label>
                <Chip size="sm" className="font-bold text-[10px]">
                  {field.value}
                </Chip>
              </div>
              <Slider
                step={1}
                minValue={MIN_SLIDES}
                maxValue={MAX_SLIDES}
                value={field.value}
                onChange={(val) => field.onChange(val as number)}
                className="max-w-md"
              >
                <Slider.Track className="h-2 bg-slate-200 rounded-full">
                  <Slider.Fill className="bg-blue-600!" />
                  <Slider.Thumb className="bg-white border-2 border-blue-600 w-5 h-5 shadow-lg" />
                </Slider.Track>
              </Slider>
            </>
          )}
        />
        <div className="relative w-full h-4 mt-1">
          <span
            className="absolute whitespace-nowrap text-[#586064] text-xs font-normal leading-[1.34]"
            style={{ left: "0%" }}
          >
            {MIN_SLIDES}
          </span>
          <span
            className="absolute whitespace-nowrap text-[#586064] text-xs font-normal leading-[1.34] -translate-x-1/2"
            style={{ left: "40%" }}
          >
            15
          </span>
          <span
            className="absolute whitespace-nowrap text-[#586064] text-xs font-normal leading-[1.34] -translate-x-full"
            style={{ left: "100%" }}
          >
            {MAX_SLIDES}
          </span>
        </div>
      </div>

      <div className="settings-group">
        <label className="settings-label">Slide density</label>
        <Controller
          control={control}
          name="density"
          render={({ field }) => (
            <SegmentedControl
              aria-label="Slide density"
              options={DENSITY_OPTIONS}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </div>

      <div className="settings-group">
        <label className="settings-label">Output language</label>
        <Controller
          control={control}
          name="language"
          render={({ field }) => (
            <Select
              aria-label="Output language"
              value={field.value}
              onChange={(key) => key && field.onChange(String(key))}
              className="w-full"
            >
              <Select.Trigger className="flex! w-full! h-10! py-1! px-4! items-center! justify-between! gap-2! rounded-[28px]! bg-white! border! border-slate-200! text-[#18181b]! text-sm! font-medium! cursor-pointer transition-all">
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {LANGUAGE_OPTIONS.map((option) => (
                    <ListBox.Item
                      key={option.key}
                      id={option.key}
                      textValue={option.label}
                    >
                      {option.label}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
          )}
        />
      </div>
    </div>
  );
}
