import { Input, Label } from "@heroui/react";
import { cn } from "@/utils/cn";

interface InputFieldProps {
  label: string;
  containerClassName?: string;
  labelClassName?: string;
  inputComponent?: React.ReactNode;
  required?: boolean;
  errorMessage?: string;
}

export default function InputField({
  label,
  containerClassName,
  labelClassName,
  inputComponent,
  required,
  errorMessage,
}: InputFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1", containerClassName)}>
      <Label className={labelClassName}>
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {inputComponent || (
        <Input
          className="w-64"
          placeholder={`Enter your ${label.toLowerCase()}`}
          type="text"
        />
      )}
      {errorMessage && (
        <p className="text-[12px] text-red-500 font-['Inter',system-ui,sans-serif] m-0">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
