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
const UploadHub = lazy(() => import("@/pages/UploadHub"))
const Generating = lazy(() => import("@/pages/Generating"))
const Review = lazy(() => import("@/pages/Review"))
const GeneratedExams = lazy(() => import("@/pages/GeneratedExams"))
const ExamDetail = lazy(() => import("@/pages/ExamDetail"))
const GeneratedSlides = lazy(() => import("@/pages/GeneratedSlides"))
const SlideDeckDetail = lazy(() => import("@/pages/SlideDeckDetail"))
const SlideReview = lazy(() => import("@/pages/SlideReview"))
const Analytics = lazy(() => import("@/pages/Analytics"))
const AnalyticsSession = lazy(() => import("@/pages/AnalyticsSession"))
const Profile = lazy(() => import("@/pages/Profile"))
const Notifications = lazy(() => import("@/pages/Notifications"))
const Settings = lazy(() => import("@/pages/Settings"))
const DesignSheet = lazy(() => import("@/pages/DesignSheet"))

// Old pages that v2 drops (the user decided on 2026-12-16): /create-exam used an old API, /loading was a demo,
// /results was only reached from /create-exam. Old links land on Upload Hub.
const DROPPED_PAGES = ["/create-exam", "/loading", "/results"]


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
                  <Route path="/upload-hub" element={<UploadHub />} />
                  <Route path="/generating" element={<Generating />} />
                  <Route path="/review" element={<Review />} />
                  <Route path="/generated-exams" element={<GeneratedExams />} />
                  <Route path="/exams/:id" element={<ExamDetail />} />
                  <Route path="/generated-slides" element={<GeneratedSlides />} />
                  <Route path="/slide-decks/:id" element={<SlideDeckDetail />} />
                  <Route path="/slide-review" element={<SlideReview />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/analytics/:sessionId" element={<AnalyticsSession />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/settings" element={<Settings />} />
                  {DROPPED_PAGES.map((path) => (
                    <Route key={path} path={path} element={<Navigate to="/upload-hub" replace />} />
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
