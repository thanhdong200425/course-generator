import { Label, ListBox, Select } from "@heroui/react";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";
import { cn } from "@/utils/cn";

export interface SelectFieldItem {
  key: string;
  label: string;
}

interface SelectFieldProps<TFieldValues extends FieldValues> {
  label: string;
  required?: boolean;
  errorMessage?: string;
  containerClassName?: string;
  labelClassName?: string;

  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  rules?: Parameters<typeof Controller<TFieldValues>>[0]["rules"];

  items: SelectFieldItem[];
  placeholder?: string;
  isDisabled?: boolean;
  /** Applied to the clickable trigger (matches input styling). */
  className?: string;
}

export default function SelectField<TFieldValues extends FieldValues>({
  label,
  required,
  errorMessage,
  containerClassName,
  labelClassName,
  control,
  name,
  rules,
  items,
  placeholder,
  isDisabled,
  className,
}: SelectFieldProps<TFieldValues>) {
  return (
    <div className={cn("flex flex-col gap-1", containerClassName)}>
      <Label className={labelClassName}>
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </Label>

      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field }) => (
          <Select
            value={field.value ? String(field.value) : null}
            onChange={(key) => field.onChange(key ? String(key) : "")}
            onBlur={field.onBlur}
            aria-label={label}
            placeholder={placeholder}
            isDisabled={isDisabled}
            className="w-full"
          >
            <Select.Trigger className={className}>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {items.map((it) => (
                  <ListBox.Item key={it.key} id={it.key} textValue={it.label}>
                    {it.label}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
        )}
      />

      {errorMessage && (
        <p className="text-[12px] text-red-500 font-['Inter',system-ui,sans-serif] m-0">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
