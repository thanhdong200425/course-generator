import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { axiosInstance } from "@/api/axios.instance";
import { API_ENDPOINTS } from "@/api/endpoints";
import PasswordInputWithToggle from "@/components/common/PasswordInputWithToggle";

const schema = z
  .object({
    newPassword: z.string().min(8, "At least 8 characters required"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    if (!token) return;
    setApiError(null);
    setIsSubmitting(true);
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
        token,
        newPassword: values.newPassword,
      });
      navigate("/login", { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Something went wrong. Please try again.";
      setApiError(Array.isArray(msg) ? (msg as string[])[0] : (msg as string));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F2F3F5]">
        <div
          className="w-full max-w-[400px] bg-white rounded-[20px] p-10 text-center"
          style={{
            boxShadow:
              "0 4px 6px rgba(0,0,0,0.04),0 12px 32px rgba(0,0,0,0.08),0 0 0 1px rgba(0,0,0,0.05)",
          }}
        >
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: "rgba(239,68,68,0.08)" }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="#EF4444" strokeWidth="1.6" />
              <path
                d="M12 8v5M12 15.5v.5"
                stroke="#EF4444"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h2
            className="font-bold text-[#111218] mb-2"
            style={{ fontSize: 18, fontFamily: "'Work Sans', sans-serif" }}
          >
            Invalid Reset Link
          </h2>
          <p className="text-[13.5px] text-[#5C5E64] mb-6">
            This password reset link is invalid or has expired.
          </p>
          <Button
            onPress={() => navigate("/login")}
            className="w-full h-[42px] rounded-[12px] text-[14px] font-semibold text-white bg-[#0485F7]"
          >
            Back to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F2F3F5]">
      <div
        className="w-full max-w-[400px] bg-white rounded-[20px] px-9 py-10"
        style={{
          boxShadow:
            "0 4px 6px rgba(0,0,0,0.04),0 12px 32px rgba(0,0,0,0.08),0 0 0 1px rgba(0,0,0,0.05)",
        }}
      >
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center mb-5"
          style={{ background: "rgba(4,133,247,0.08)" }}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect
              x="3"
              y="10"
              width="16"
              height="10"
              rx="3"
              stroke="#0485F7"
              strokeWidth="1.6"
            />
            <path
              d="M7 10V7a4 4 0 0 1 8 0v3"
              stroke="#0485F7"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="11" cy="15" r="1.2" fill="#0485F7" />
          </svg>
        </div>

        <h1
          className="font-bold text-[#111218] mb-1"
          style={{
            fontSize: 22,
            fontFamily: "'Work Sans', sans-serif",
            letterSpacing: "-0.4px",
          }}
        >
          Set new password
        </h1>
        <p className="text-[13.5px] text-[#5C5E64] mb-7">
          Enter your new password below.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-[12.5px] font-semibold text-[#111218] mb-1.5">
              New Password
            </label>
            <Controller
              name="newPassword"
              control={control}
              render={({ field }) => (
                <PasswordInputWithToggle
                  field={field}
                  showPassword={showNew}
                  onToggle={() => setShowNew((v) => !v)}
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  errorMessage={errors.newPassword?.message}
                />
              )}
            />
            {errors.newPassword && (
              <p className="mt-1 text-[12px] text-[#EF4444]">
                {errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#111218] mb-1.5">
              Confirm Password
            </label>
            <Controller
              name="confirmPassword"
              control={control}
              render={({ field }) => (
                <PasswordInputWithToggle
                  field={field}
                  showPassword={showConfirm}
                  onToggle={() => setShowConfirm((v) => !v)}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  errorMessage={errors.confirmPassword?.message}
                />
              )}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-[12px] text-[#EF4444]">
                {errors.confirmPassword.message}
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
            isDisabled={isSubmitting}
            className="w-full h-[44px] mt-1 rounded-[12px] text-[14px] font-semibold text-white bg-[#0485F7] shadow-[0_2px_10px_rgba(4,133,247,0.28)]"
          >
            {isSubmitting ? "Resetting Password..." : "Reset Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}
