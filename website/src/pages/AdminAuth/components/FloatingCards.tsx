import { useTranslation } from "react-i18next";

export default function FloatingCards() {
  const { t } = useTranslation();
  return (
    <div className="relative" style={{ width: 300, height: 290 }}>
      {/* Metrics card */}
      <div
        className="admin-float-a absolute"
        style={{
          top: 0,
          left: 30,
          width: 240,
          background: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.10)",
          borderRadius: 14,
          padding: 16,
        }}
      >
        <div
          style={{
            fontSize: 9.5,
            fontWeight: 600,
            letterSpacing: "0.5px",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.44)",
            marginBottom: 12,
          }}
        >
          {t("adminAuth.cards.overviewTitle")}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 8,
          }}
        >
          {[
            { val: "12", label: t("adminAuth.cards.statUsers"), color: "#fff" },
            {
              val: "10",
              label: t("adminAuth.cards.statActive"),
              color: "#4ADE80",
            },
            { val: "48", label: t("adminAuth.cards.statExams"), color: "#F59E0B" },
          ].map(({ val, label, color }) => (
            <div
              key={val}
              style={{
                background: "rgba(255,255,255,0.05)",
                borderRadius: 8,
                padding: "9px 10px",
              }}
            >
              <div
                style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: 18,
                  color,
                  letterSpacing: "-0.5px",
                  lineHeight: 1,
                }}
              >
                {val}
              </div>
              <div
                style={{
                  fontSize: 9,
                  color: "rgba(255,255,255,0.44)",
                  marginTop: 3,
                }}
              >
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* User card */}
      <div
        className="admin-float-b absolute flex items-center"
        style={{
          bottom: 20,
          left: 0,
          width: 190,
          background: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.10)",
          borderRadius: 14,
          padding: "13px 14px",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            flexShrink: 0,
            background: "linear-gradient(135deg, #0485F7, #00BC7D)",
            display: "grid",
            placeItems: "center",
            fontSize: 10,
            fontWeight: 700,
            color: "#fff",
          }}
        >
          AC
        </div>
        <div>
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              color: "rgba(255,255,255,0.88)",
            }}
          >
            Alex Chen
          </div>
          <div style={{ display: "flex", gap: 4, marginTop: 3 }}>
            {[
              {
                label: t("adminAuth.cards.statActive"),
                bg: "rgba(0,188,125,0.18)",
                color: "#4ADE80",
              },
              {
                label: t("adminAuth.cards.statusStudent"),
                bg: "rgba(4,133,247,0.18)",
                color: "#60A5FA",
              },
            ].map(({ label, bg, color }) => (
              <span
                key={color}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  height: 16,
                  padding: "0 6px",
                  borderRadius: 20,
                  fontSize: 9,
                  fontWeight: 600,
                  background: bg,
                  color,
                }}
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Alert card */}
      <div
        className="admin-float-c absolute"
        style={{
          bottom: 20,
          right: 0,
          width: 200,
          background: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.10)",
          borderRadius: 14,
          padding: "12px 14px",
        }}
      >
        {[
          {
            id: "suspended",
            dot: "#F59E0B",
            text: t("adminAuth.cards.suspendedAccounts", { count: 2 }),
            sub: t("adminAuth.cards.requireReview"),
          },
          {
            id: "healthy",
            dot: "#4ADE80",
            text: t("adminAuth.cards.systemHealthy"),
            sub: t("adminAuth.cards.allServicesOnline"),
          },
        ].map(({ id, dot, text, sub }, i) => (
          <div
            key={id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              marginBottom: i === 0 ? 6 : 0,
            }}
          >
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: dot,
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.88)" }}>
                {text}
              </div>
              <div
                style={{
                  fontSize: 9.5,
                  color: "rgba(255,255,255,0.44)",
                  marginTop: 1,
                }}
              >
                {sub}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
