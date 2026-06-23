import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@heroui/react";
import { useTranslation } from "react-i18next";

export default function SuccessState() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => navigate("/admin/users"), 2000);
    return () => clearTimeout(timer);
  }, [navigate]);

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
        {t("adminAuth.success.title")}
      </h2>
      <p style={{ fontSize: 13, color: "#8A8D96", lineHeight: 1.65 }}>
        {t("adminAuth.success.subtitle")}
      </p>
      <Button
        className="w-full h-[46px] text-white font-semibold text-[14.5px] mt-2"
        style={{
          background: "#0485F7",
          borderRadius: 24,
          boxShadow: "0 2px 10px rgba(4,133,247,0.30)",
        }}
        onPress={() => navigate("/admin/users")}
      >
        {t("adminAuth.success.goToDashboard")}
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
    </div>
  );
}
