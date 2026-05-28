import { Link } from "react-router-dom";

export default function AdminUsers() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "#F2F3F5" }}
    >
      <div className="text-center flex flex-col items-center gap-4">
        {/* Brand mark */}
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 13,
            background: "#0485F7",
            display: "grid",
            placeItems: "center",
            boxShadow: "0 4px 14px rgba(4,133,247,0.35)",
          }}
        >
          <svg width="24" height="24" viewBox="0 0 20 20" fill="none">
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

        {/* Admin pill */}
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.8px",
            textTransform: "uppercase",
            background: "rgba(245,158,11,0.12)",
            color: "#D97706",
            padding: "3px 10px",
            borderRadius: 20,
            border: "1px solid rgba(245,158,11,0.22)",
          }}
        >
          Admin Portal
        </span>

        <div>
          <h1
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontWeight: 700,
              fontSize: 26,
              color: "#111218",
              letterSpacing: "-0.4px",
              marginBottom: 8,
            }}
          >
            User Management
          </h1>
          <p style={{ fontSize: 14, color: "#8A8D96", lineHeight: 1.6 }}>
            This screen is coming soon.
          </p>
        </div>

        <Link
          to="/admin/login"
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: "#0485F7",
            textDecoration: "none",
          }}
        >
          ← Back to admin sign in
        </Link>
      </div>
    </div>
  );
}
