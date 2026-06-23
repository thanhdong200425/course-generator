import { useState } from "react";
import { Button, InputGroup } from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, ArrowLeft } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
const inputBase =
  "h-[38px] bg-[#F2F3F5] text-[14px] text-[#111218] placeholder:text-[#8A8D96] placeholder:text-[13px] outline-none border-none w-full";
const labelBase = "text-[12px] font-semibold text-[#5C5E64]";

const buildForgotSchema = (t: TFunction) =>
  z.object({
    email: z.string().email(t("adminAuth.forgot.errors.emailInvalid")),
  });

type ForgotValues = z.infer<ReturnType<typeof buildForgotSchema>>;

export default function ForgotForm({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotValues>({
    resolver: zodResolver(buildForgotSchema(t)),
    defaultValues: { email: "" },
  });

  async function onSubmit(data: ForgotValues) {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSubmitting(false);
    setSentEmail(data.email);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3.5 py-3 text-center">
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            background: "rgba(0,188,125,0.10)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
            <path
              d="M5 13l6 6L21 7"
              stroke="#00BC7D"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontWeight: 700,
            fontSize: 20,
            color: "#111218",
            letterSpacing: "-0.3px",
          }}
        >
          {t("adminAuth.forgot.successTitle")}
        </h2>
        <p
          style={{
            fontSize: 13,
            color: "#8A8D96",
            maxWidth: 280,
            lineHeight: 1.65,
          }}
        >
          <Trans
            i18nKey="adminAuth.forgot.successBody"
            values={{ email: sentEmail }}
            components={[<strong style={{ color: "#5C5E64" }} />]}
          />
        </p>
        <Button
          className="w-full h-[46px] text-white font-semibold text-[14.5px] mt-2"
          style={{
            background: "#0485F7",
            borderRadius: 24,
            boxShadow: "0 2px 10px rgba(4,133,247,0.30)",
          }}
          onPress={onBack}
        >
          {t("adminAuth.forgot.back")}
        </Button>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 mb-5 transition-colors hover:text-[#5C5E64]"
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: "#8A8D96",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
        }}
      >
        <ArrowLeft size={14} />
        {t("adminAuth.forgot.back")}
      </button>

      <div className="mb-7">
        <h1
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontWeight: 700,
            fontSize: 22,
            letterSpacing: "-0.4px",
            color: "#111218",
            marginBottom: 5,
          }}
        >
          {t("adminAuth.forgot.title")}
        </h1>
        <p style={{ fontSize: 13, color: "#8A8D96", lineHeight: "20px" }}>
          {t("adminAuth.forgot.subtitle")}
        </p>
      </div>

      <form
        className="flex flex-col gap-[18px]"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex flex-col gap-1.5">
          <label className={labelBase}>{t("adminAuth.emailLabel")}</label>
          <div
            className={`auth-input-group-wrap ${errors.email ? "is-error" : ""}`}
          >
            <Controller
              control={control}
              name="email"
              render={({ field }) => (
                <InputGroup className="w-full">
                  <InputGroup.Prefix>
                    <Mail size={15} color="#8A8D96" />
                  </InputGroup.Prefix>
                  <InputGroup.Input
                    {...field}
                    className={inputBase}
                    placeholder={t("adminAuth.emailPlaceholder")}
                    type="email"
                    autoComplete="email"
                  />
                </InputGroup>
              )}
            />
          </div>
          {errors.email && (
            <p className="text-[12px] text-[#EF4444]">{errors.email.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full h-[46px] text-white font-semibold text-[14.5px]"
          style={{
            background: "#0485F7",
            borderRadius: 24,
            boxShadow: "0 2px 10px rgba(4,133,247,0.30)",
          }}
          isPending={submitting}
        >
          {t("adminAuth.forgot.submit")}
        </Button>
      </form>
    </>
  );
}
