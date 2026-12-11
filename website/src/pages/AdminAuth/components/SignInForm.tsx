import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, InputGroup } from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { useAdminLoginMutation } from "@/services/admin-auth.service";
import { parseApiError } from "@/utils/auth.utils";
const inputBase =
  "h-[38px] bg-[#F2F3F5] text-[14px] text-[#111218] placeholder:text-[#8A8D96] placeholder:text-[13px] outline-none border-none w-full";
const labelBase = "text-[12px] font-semibold text-[#5C5E64]";

const buildSignInSchema = (t: TFunction) =>
  z.object({
    email: z.string().min(1, t("adminAuth.signIn.errors.emailRequired")),
    password: z.string().min(1, t("adminAuth.signIn.errors.passwordRequired")),
  });

type SignInValues = z.infer<ReturnType<typeof buildSignInSchema>>;

export default function SignInForm({
  onForgot,
  onSuccess,
}: {
  onForgot: () => void;
  onSuccess: () => void;
}) {
  const { t } = useTranslation();
  const [showPw, setShowPw] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(buildSignInSchema(t)),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useAdminLoginMutation({
    onSuccess: () => onSuccess(),
  });

  const apiError = loginMutation.isError
    ? parseApiError(loginMutation.error)
    : "";

  function onSubmit(data: SignInValues) {
    loginMutation.mutate({
      email: data.email.trim(),
      password: data.password,
    });
  }

  return (
    <>
      {/* Admin badge */}
      <div
        className="inline-flex items-center gap-1.5 mb-6"
        style={{
          height: 28,
          padding: "0 11px",
          borderRadius: 20,
          background: "rgba(245,158,11,0.10)",
          border: "1px solid rgba(245,158,11,0.22)",
          fontSize: 11.5,
          fontWeight: 600,
          color: "#D97706",
        }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M6 1L2.5 2.8v3.7C2.5 9 4 10.8 6 11c2-.2 3.5-2 3.5-4.5V2.8L6 1z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
        {t("adminAuth.badge")}
      </div>

      {/* Heading */}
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
          {t("adminAuth.signIn.title")}
        </h1>
        <p style={{ fontSize: 13, color: "#8A8D96", lineHeight: "20px" }}>
          {t("adminAuth.signIn.subtitle")}
        </p>
      </div>

      <form
        className="flex flex-col gap-[18px]"
        onSubmit={handleSubmit(onSubmit)}
      >
        {/* Error banner */}
        <AnimatePresence>
          {apiError && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-start gap-2"
              style={{
                padding: "11px 14px",
                borderRadius: 10,
                background: "rgba(239,68,68,0.06)",
                border: "1px solid rgba(239,68,68,0.20)",
                fontSize: 12.5,
                color: "#B91C1C",
                lineHeight: 1.5,
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                style={{ flexShrink: 0, marginTop: 1 }}
              >
                <circle
                  cx="7"
                  cy="7"
                  r="5.5"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <path
                  d="M7 4.5v3M7 9.5v.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              {apiError}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Email */}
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

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className={labelBase}>
              {t("adminAuth.signIn.passwordLabel")}
            </label>
            <button
              type="button"
              onClick={onForgot}
              style={{
                fontSize: 12,
                fontWeight: 500,
                color: "#0485F7",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
              }}
            >
              {t("adminAuth.signIn.forgotPassword")}
            </button>
          </div>
          <div
            className={`auth-input-group-wrap ${errors.password ? "is-error" : ""}`}
          >
            <Controller
              control={control}
              name="password"
              render={({ field }) => (
                <InputGroup className="w-full">
                  <InputGroup.Prefix>
                    <Lock size={15} color="#8A8D96" />
                  </InputGroup.Prefix>
                  <InputGroup.Input
                    {...field}
                    className={inputBase}
                    placeholder={t("adminAuth.signIn.passwordPlaceholder")}
                    type={showPw ? "text" : "password"}
                    autoComplete="current-password"
                  />
                  <InputGroup.Suffix>
                    <button
                      type="button"
                      className="w-[22px] h-[22px] rounded-[5px] flex items-center justify-center text-[#8A8D96] hover:text-[#111218] hover:bg-[#F4F5F7] transition-colors"
                      onClick={() => setShowPw((v) => !v)}
                      aria-label={
                        showPw
                          ? t("adminAuth.signIn.hidePassword")
                          : t("adminAuth.signIn.showPassword")
                      }
                    >
                      {showPw ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                  </InputGroup.Suffix>
                </InputGroup>
              )}
            />
          </div>
          {errors.password && (
            <p className="text-[12px] text-[#EF4444]">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <Button
          type="submit"
          className="w-full h-[46px] text-white font-semibold text-[14.5px] mt-1"
          style={{
            background: "#0485F7",
            borderRadius: 24,
            boxShadow: "0 2px 10px rgba(4,133,247,0.30)",
            letterSpacing: "-0.2px",
          }}
          isPending={loginMutation.isPending}
        >
          {t("adminAuth.signIn.submit")}
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M3 7h8M8 4l3 3-3 3"
              stroke="white"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Button>
      </form>

      <p
        className="text-center mt-5"
        style={{ fontSize: 12.5, color: "#8A8D96" }}
      >
        {t("adminAuth.signIn.notAdmin")}{" "}
        <Link
          to="/login"
          style={{ color: "#5C5E64", fontWeight: 500, textDecoration: "none" }}
        >
          {t("adminAuth.backToSignIn")}
        </Link>
      </p>
    </>
  );
}
