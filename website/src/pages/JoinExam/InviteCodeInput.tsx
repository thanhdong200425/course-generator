import React, { useRef } from "react";
import { useTranslation } from "react-i18next";

interface InviteCodeInputProps {
  value: string;
  onChange: (value: string) => void;
}

const CODE_PATTERN = /^[A-Z0-9]{0,4}-?[A-Z0-9]{0,4}$/;

export const InviteCodeInput: React.FC<InviteCodeInputProps> = ({ value, onChange }) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "");
    const digits = raw.replace(/-/g, "");

    if (digits.length > 8) return;

    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 4)}-${digits.slice(4)}`;
    }

    if (!CODE_PATTERN.test(formatted) && formatted !== "") return;
    onChange(formatted);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && value.endsWith("-")) {
      e.preventDefault();
      onChange(value.slice(0, -1));
    }
  };

  const isFilled = value.replace("-", "").length === 8;

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[14px] font-medium text-[#3D4150]">{t("joinExam.codeLabel")}</span>
      <div
        className="relative rounded-xl overflow-hidden transition-all duration-150"
        style={{
          boxShadow: isFilled
            ? "0 0 0 2px #0056D2"
            : "0 0 0 1px #D8DAE0, 0 1px 3px rgba(0,0,0,0.06)",
        }}
      >
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="XXXX-XXXX"
          maxLength={9}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          className="w-full h-[60px] bg-white text-center text-[22px] font-semibold text-[#1A1D23] tracking-[0.12em] placeholder:text-[#C4C7CF] placeholder:font-normal placeholder:text-[18px] placeholder:tracking-widest outline-none border-none px-4"
          style={{ fontFamily: "'Be Vietnam Pro', 'Inter', monospace" }}
        />
      </div>
      <p className="text-center text-[13px] text-[#9295A0]">
        {t("joinExam.codeHint")}
      </p>
    </div>
  );
};
