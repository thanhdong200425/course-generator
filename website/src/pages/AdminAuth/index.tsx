import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import LeftPanel from "./components/LeftPanel";
import SignInForm from "./components/SignInForm";
import ForgotForm from "./components/ForgotForm";
import SuccessState from "./components/SuccessState";
type View = "signin" | "forgot" | "success";

const slideVariants = {
  enter: { opacity: 0, y: 8 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export default function AdminAuth() {
  const navigate = useNavigate();
  const [view, setView] = useState<View>("signin");

  return (
    <div
      className="min-h-screen grid"
      style={{ gridTemplateColumns: "46fr 54fr" }}
    >
      <LeftPanel />

      {/* Right panel */}
      <div
        className="flex items-center justify-center"
        style={{ background: "#F2F3F5", padding: "48px 40px" }}
      >
        <div
          className="w-full"
          style={{
            maxWidth: 420,
            background: "#FFFFFF",
            borderRadius: 20,
            boxShadow:
              "0 4px 6px rgba(0,0,0,0.04), 0 12px 32px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.05)",
            padding: "36px 36px 32px",
          }}
        >
          <AnimatePresence mode="wait">
            {view === "signin" && (
              <motion.div
                key="signin"
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.18 }}
              >
                <SignInForm
                  onForgot={() => setView("forgot")}
                  onSuccess={() => navigate("/admin/users")}
                />
              </motion.div>
            )}
            {view === "forgot" && (
              <motion.div
                key="forgot"
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.18 }}
              >
                <ForgotForm onBack={() => setView("signin")} />
              </motion.div>
            )}
            {view === "success" && (
              <motion.div
                key="success"
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.18 }}
              >
                <SuccessState />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
