import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, Spinner } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { authService } from "@/services/auth.service";
import { getHomePathForRole } from "@/utils/auth.utils";

const cardShadow =
  "0 4px 6px rgba(0,0,0,0.04),0 12px 32px rgba(0,0,0,0.08),0 0 0 1px rgba(0,0,0,0.05)";

export default function AuthCallback() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Guard against React 18 StrictMode double-invocation consuming the token twice.
  const handled = useRef(false);

  const token = searchParams.get("token");
  const errorParam = searchParams.get("error");

  // Errors carried back in the URL are known at render time — no effect needed.
  const paramError =
    errorParam || !token
      ? errorParam === "account_suspended"
        ? t("auth.google.suspended")
        : t("auth.google.failed")
      : null;

  const [asyncError, setAsyncError] = useState<string | null>(null);
  const errorMessage = paramError ?? asyncError;

  useEffect(() => {
    if (handled.current || paramError || !token) return;
    handled.current = true;

    authService
      .completeGoogleLogin(token)
      .then((user) => {
        navigate(getHomePathForRole(user.role), { replace: true });
      })
      .catch(() => {
        setAsyncError(t("auth.google.failed"));
      });
  }, [token, paramError, navigate, t]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F2F3F5] px-4">
      <div
        className="w-full max-w-[400px] bg-white rounded-[20px] px-9 py-10 text-center"
        style={{ boxShadow: cardShadow }}
      >
        {errorMessage ? (
          <>
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: "rgba(239,68,68,0.08)" }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="9"
                  stroke="#EF4444"
                  strokeWidth="1.6"
                />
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
              {t("auth.google.errorTitle")}
            </h2>
            <p className="text-[13.5px] text-[#5C5E64] mb-6">{errorMessage}</p>
            <Button
              onPress={() => navigate("/login", { replace: true })}
              className="w-full h-[42px] rounded-[12px] text-[14px] font-semibold text-white bg-[#0485F7]"
            >
              {t("auth.google.backToLogin")}
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 py-2">
            <Spinner size="lg" />
            <p className="text-[14px] text-[#5C5E64]">
              {t("auth.google.signingIn")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
