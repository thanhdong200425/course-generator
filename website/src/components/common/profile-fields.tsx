import { Button, InputGroup, Tooltip } from '@heroui/react';
import { CircleHelp, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';

const labelClass = 'text-[12px] font-semibold text-[#5C5E64]';
const inputClass =
  'h-[38px] px-2 bg-[#F2F3F5] text-[14px] text-[#111218] placeholder:text-[#8A8D96] outline-none border-none w-full';

interface ProfileTextFieldProps {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  type?: 'text' | 'email';
  placeholder?: string;
  icon?: 'user' | 'mail';
  disabled?: boolean;
  lockedTooltip?: string;
}

export function ProfileTextField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  icon = 'user',
  disabled = false,
  lockedTooltip,
}: ProfileTextFieldProps) {
  const PrefixIcon = icon === 'mail' ? Mail : User;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1">
        <label className={labelClass}>{label}</label>
        {disabled && lockedTooltip && (
          <Tooltip delay={0}>
            <Button
              isIconOnly
              type="button"
              variant="tertiary"
              className="h-5 min-w-5 w-5 text-[#8A8D96]"
              aria-label={lockedTooltip}
            >
              <CircleHelp size={14} />
            </Button>
            <Tooltip.Content>
              <p>{lockedTooltip}</p>
            </Tooltip.Content>
          </Tooltip>
        )}
      </div>
      <div className={`auth-input-group-wrap${disabled ? ' opacity-80' : ''}`}>
        <InputGroup className="w-full">
          <InputGroup.Prefix>
            <PrefixIcon size={15} color="#8A8D96" />
          </InputGroup.Prefix>
          <InputGroup.Input
            type={type}
            value={value}
            onChange={onChange ? (e) => onChange(e.target.value) : undefined}
            isDisabled={disabled}
            className={`${inputClass}${disabled ? ' cursor-not-allowed text-[#586064]' : ''}`}
            placeholder={placeholder}
          />
        </InputGroup>
      </div>
    </div>
  );
}

interface ProfilePasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggleVisible: () => void;
  placeholder?: string;
  autoComplete?: string;
}

export function ProfilePasswordField({
  label,
  value,
  onChange,
  visible,
  onToggleVisible,
  placeholder = 'Enter password',
  autoComplete = 'current-password',
}: ProfilePasswordFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className={labelClass}>{label}</label>
      <div className="auth-input-group-wrap">
        <InputGroup className="w-full">
          <InputGroup.Prefix>
            <Lock size={15} color="#8A8D96" />
          </InputGroup.Prefix>
          <InputGroup.Input
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={inputClass}
            placeholder={placeholder}
            autoComplete={autoComplete}
          />
          <InputGroup.Suffix>
            <button
              type="button"
              className="flex h-[22px] w-[22px] items-center justify-center rounded-[5px] text-[#8A8D96] transition-colors hover:bg-[#F4F5F7] hover:text-[#111218]"
              onClick={onToggleVisible}
              aria-label={visible ? 'Hide password' : 'Show password'}
            >
              {visible ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
          </InputGroup.Suffix>
        </InputGroup>
      </div>
    </div>
  );
}
