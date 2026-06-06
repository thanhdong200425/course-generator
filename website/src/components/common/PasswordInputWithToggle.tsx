import { InputGroup } from "@heroui/react";
import type { ControllerRenderProps } from "react-hook-form";
import { Eye, EyeOff, Lock } from "lucide-react";

interface PasswordInputWithToggleProps {
  field: ControllerRenderProps<any, any>;
  showPassword: boolean;
  onToggle: () => void;
  errorMessage?: string;
  placeholder?: string;
  autoComplete?: string;
  inputClassName?: string;
  onChangeExtra?: (value: string) => void;
}

export default function PasswordInputWithToggle({
  field,
  showPassword,
  onToggle,
  errorMessage,
  placeholder = "Your password",
  autoComplete = "current-password",
  inputClassName,
  onChangeExtra,
}: PasswordInputWithToggleProps) {
  return (
    <div className={`auth-input-group-wrap ${errorMessage ? "is-error" : ""}`}>
      <InputGroup className="w-full">
        <InputGroup.Prefix>
          <Lock size={15} color="#8A8D96" />
        </InputGroup.Prefix>
        <InputGroup.Input
          {...field}
          className={inputClassName}
          placeholder={placeholder}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          onChange={(e) => {
            field.onChange(e);
            onChangeExtra?.(e.target.value);
          }}
        />
        <InputGroup.Suffix>
          <button
            type="button"
            className="w-[22px] h-[22px] rounded-[5px] flex items-center justify-center text-[#8A8D96] hover:text-[#111218] hover:bg-[#F4F5F7] transition-colors"
            onClick={onToggle}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>
        </InputGroup.Suffix>
      </InputGroup>
    </div>
  );
}
