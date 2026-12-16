import { lazy, Suspense } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ThemeProvider } from "@/components/theme/ThemeProvider"
import { MotionPreferenceProvider } from "@/components/theme/MotionPreferenceProvider"
import { RequireTeacher } from "@/components/auth/RequireTeacher"
import { AppShell } from "@/components/layout/AppShell"
import { PageFallback } from "@/components/layout/PageFallback"
import { TEACHER_HOME_PATH } from "@/utils/auth.utils"

// Every page is a lazy chunk, so the first load stays small.
const Login = lazy(() => import("@/pages/Login"))
const Signup = lazy(() => import("@/pages/Signup"))
const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"))
const ResetPassword = lazy(() => import("@/pages/ResetPassword"))
const AuthCallback = lazy(() => import("@/pages/AuthCallback"))
const Dashboard = lazy(() => import("@/pages/Dashboard"))
const ComingSoon = lazy(() => import("@/pages/ComingSoon"))
const DesignSheet = lazy(() => import("@/pages/DesignSheet"))

// Teacher pages that Phases 2–4 rebuild. Until then they show a placeholder.
const NOT_REBUILT_YET = [
  "/upload-hub",
  "/create-exam",
  "/generating",
  "/loading",
  "/review",
  "/results",
  "/slide-review",
  "/generated-exams",
  "/generated-slides",
  "/exams/:id",
  "/slide-decks/:id",
  "/analytics",
  "/profile",
  "/notifications",
  "/settings",
]

export default function App() {
  return (
    <ThemeProvider>
      {/* The teacher's "Reduce motion" setting (falls back to the OS setting). */}
      <MotionPreferenceProvider>
        <TooltipProvider>
          <BrowserRouter>
            <Suspense fallback={<PageFallback fullScreen />}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/auth/callback" element={<AuthCallback />} />

                <Route
                  element={
                    <RequireTeacher>
                      <AppShell />
                    </RequireTeacher>
                  }
                >
                  <Route path="/dashboard" element={<Dashboard />} />
                  {NOT_REBUILT_YET.map((path) => (
                    <Route key={path} path={path} element={<ComingSoon />} />
                  ))}
                </Route>

                {import.meta.env.DEV && <Route path="/dev/design" element={<DesignSheet />} />}
                <Route path="*" element={<Navigate to={TEACHER_HOME_PATH} replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
          <Toaster />
        </TooltipProvider>
      </MotionPreferenceProvider>
    </ThemeProvider>
  )
}
