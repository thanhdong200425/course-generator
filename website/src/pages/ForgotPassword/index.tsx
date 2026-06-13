import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, InputGroup } from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Mail } from "lucide-react";
import { authService } from "@/services/auth.service";

const cardShadow =
  "0 4px 6px rgba(0,0,0,0.04),0 12px 32px rgba(0,0,0,0.08),0 0 0 1px rgba(0,0,0,0.05)";

export default function ForgotPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .min(1, t("auth.forgotPassword.errors.emailRequired"))
          .email(t("auth.forgotPassword.errors.emailInvalid")),
      }),
    [t],
  );

  type FormValues = z.infer<typeof schema>;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: FormValues) {
    setApiError(null);
    setIsSubmitting(true);
    try {
      await authService.forgotPassword(values.email.trim());
      setSubmittedEmail(values.email.trim());
    } catch {
      // The endpoint returns a generic success even for unknown emails, so any
      // failure here is a transport/server error worth surfacing to the user.
      setApiError(t("auth.forgotPassword.genericError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputBase =
    "h-[38px] bg-white text-[14px] text-[#111218] placeholder:text-[#8A8D96] placeholder:text-[13px] outline-none border-none w-full";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F2F3F5] px-4">
      <div
        className="w-full max-w-[400px] bg-white rounded-[20px] px-9 py-10"
        style={{ boxShadow: cardShadow }}
      >
        {submittedEmail ? (
          <SuccessState
            email={submittedEmail}
            onResend={() => {
              setSubmittedEmail(null);
              setApiError(null);
            }}
            onBack={() => navigate("/login")}
          />
        ) : (
          <>
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mb-5"
              style={{ background: "rgba(4,133,247,0.08)" }}
            >
              <Mail size={22} color="#0485F7" />
            </div>

            <h1
              className="font-bold text-[#111218] mb-1"
              style={{
                fontSize: 22,
                fontFamily: "'Work Sans', sans-serif",
                letterSpacing: "-0.4px",
              }}
            >
              {t("auth.forgotPassword.title")}
            </h1>
            <p className="text-[13.5px] text-[#5C5E64] mb-7">
              {t("auth.forgotPassword.subtitle")}
            </p>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-4"
              noValidate
            >
              <div>
                <label className="block text-[12.5px] font-semibold text-[#111218] mb-1.5">
                  {t("auth.forgotPassword.emailLabel")}
                </label>
                <div
                  className={`auth-input-group-wrap ${errors.email ? "is-error" : ""}`}
                >
                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <InputGroup className="w-full">
                        <InputGroup.Prefix>
                          <Mail size={15} color="#8A8D96" />
                        </InputGroup.Prefix>
                        <InputGroup.Input
                          {...field}
                          className={inputBase}
                          placeholder={t(
                            "auth.forgotPassword.emailPlaceholder",
                          )}
                          type="email"
                          autoComplete="email"
                          autoFocus
                        />
                      </InputGroup>
                    )}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-[12px] text-[#EF4444]">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {apiError && (
                <div className="px-4 py-3 rounded-xl text-[13px] text-[#EF4444] bg-[rgba(239,68,68,0.07)] border border-[rgba(239,68,68,0.2)]">
                  {apiError}
                </div>
              )}

              <Button
                type="submit"
                isPending={isSubmitting}
                isDisabled={isSubmitting}
                className="w-full h-[44px] mt-1 rounded-[12px] text-[14px] font-semibold text-white bg-[#0485F7] shadow-[0_2px_10px_rgba(4,133,247,0.28)]"
              >
                {t("auth.forgotPassword.submit")}
              </Button>
            </form>

            <Link
              to="/login"
              className="mt-6 flex items-center justify-center gap-1.5 text-[13px] font-medium text-[#5C5E64] hover:text-[#111218] transition-colors"
            >
              <ArrowLeft size={14} />
              {t("auth.forgotPassword.backToLogin")}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

interface SuccessStateProps {
  email: string;
  onResend: () => void;
  onBack: () => void;
}

function SuccessState({ email, onResend, onBack }: SuccessStateProps) {
  const { t } = useTranslation();
  return (
    <div className="text-center">
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
        style={{ background: "rgba(0,188,125,0.1)" }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 7.5 12 13l8-5.5"
            stroke="#00BC7D"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="4"
            y="5.5"
            width="16"
            height="13"
            rx="3"
            stroke="#00BC7D"
            strokeWidth="1.6"
          />
        </svg>
      </div>
      <h2
        className="font-bold text-[#111218] mb-2"
        style={{ fontSize: 20, fontFamily: "'Work Sans', sans-serif" }}
      >
        {t("auth.forgotPassword.successTitle")}
      </h2>
      <p className="text-[13.5px] text-[#5C5E64] mb-6">
        {t("auth.forgotPassword.successSubtitle", { email })}
      </p>
      <Button
        onPress={onBack}
        className="w-full h-[44px] rounded-[12px] text-[14px] font-semibold text-white bg-[#0485F7] shadow-[0_2px_10px_rgba(4,133,247,0.28)]"
      >
        {t("auth.forgotPassword.backToLogin")}
      </Button>
      <button
        type="button"
        onClick={onResend}
        className="mt-4 text-[13px] font-medium text-[#0485F7] hover:text-[#0162DD] transition-colors"
      >
        {t("auth.forgotPassword.resend")}
      </button>
    </div>
  );
}
