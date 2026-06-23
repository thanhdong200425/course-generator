import { useTranslation } from "react-i18next";
import FloatingCards from "./FloatingCards";

export default function LeftPanel() {
  const { t } = useTranslation();
  return (
    <div
      className="admin-left-panel hidden lg:flex flex-col"
      style={{ background: "#0C1220", padding: "36px 48px 44px" }}
    >
      {/* Brand */}
      <div className="flex items-center gap-2.5 relative z-10">
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            background: "#0485F7",
            display: "grid",
            placeItems: "center",
            boxShadow:
              "0 0 0 1px rgba(255,255,255,0.15), 0 4px 12px rgba(4,133,247,0.40)",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <path
              d="M10 2L3 6v8l7 4 7-4V6L10 2z"
              stroke="white"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M10 2v12M3 6l7 4 7-4"
              stroke="white"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="flex flex-col gap-0.5">
          <span
            style={{
              fontWeight: 600,
              fontSize: 14.5,
              color: "#fff",
              letterSpacing: "-0.3px",
              lineHeight: 1,
            }}
          >
            TestMaker
          </span>
          <span
            style={{
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.8px",
              textTransform: "uppercase",
              background: "rgba(245,158,11,0.20)",
              color: "#F59E0B",
              padding: "2px 6px",
              borderRadius: 4,
              lineHeight: 1,
              width: "fit-content",
            }}
          >
            {t("adminAuth.leftPanel.adminTag")}
          </span>
        </div>
      </div>

      {/* Floating illustration */}
      <div className="flex-1 flex items-center justify-center py-9 relative z-10">
        <FloatingCards />
      </div>

      {/* Tagline */}
      <div className="relative z-10">
        <h2
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontWeight: 700,
            fontSize: 25,
            lineHeight: "33px",
            letterSpacing: "-0.5px",
            color: "#fff",
            marginBottom: 10,
          }}
        >
          {t("adminAuth.leftPanel.headingLine1")}
          <br />
          <span className="admin-amber-gradient">
            {t("adminAuth.leftPanel.headingLine2")}
          </span>
        </h2>
        <p
          style={{
            fontSize: 13,
            color: "rgba(255,255,255,0.44)",
            lineHeight: "21px",
            maxWidth: 340,
          }}
        >
          {t("adminAuth.leftPanel.tagline")}
        </p>

        <div className="flex flex-col gap-3 mt-5">
          {[
            {
              id: "manageUsers",
              text: t("adminAuth.leftPanel.featureManageUsers"),
              icon: (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <circle
                    cx="4.5"
                    cy="4"
                    r="2"
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M1 10.5c0-2 1.6-3.5 3.5-3.5S8 8.5 8 10.5"
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="9.5"
                    cy="4"
                    r="1.5"
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M9 8.5a3 3 0 0 1 2 2.5"
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                </svg>
              ),
            },
            {
              id: "monitorActivity",
              text: t("adminAuth.leftPanel.featureMonitorActivity"),
              icon: (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <rect
                    x="1"
                    y="1"
                    width="10"
                    height="10"
                    rx="2"
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M2.5 8l2-2.5 1.5 2 2.5-3.5"
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ),
            },
            {
              id: "restrictedAccess",
              text: t("adminAuth.leftPanel.featureRestrictedAccess"),
              icon: (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M6 1.5L2 3.5v4c0 2 1.8 3.5 4 3.5s4-1.5 4-3.5v-4L6 1.5z"
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="1.1"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M4.5 6l1 1L7.5 5"
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ),
            },
          ].map(({ id, text, icon }) => (
            <div
              key={id}
              className="flex items-center gap-2.5"
              style={{ fontSize: 13, color: "rgba(255,255,255,0.88)" }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                {icon}
              </div>
              {text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
