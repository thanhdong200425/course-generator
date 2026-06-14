import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import CreateExam from "./pages/CreateExam";
import LoadingPage from "./pages/Loading";
import Results from "./pages/Results";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard/Dashboard";
import UploadHub from "./pages/UploadHub/UploadHub";
import GeneratedExams from "./pages/GeneratedExams/GeneratedExams";
import GeneratedSlides from "./pages/GeneratedSlides/GeneratedSlides";
import ExamDetail from "./pages/ExamDetail/ExamDetail";
import Generating from "./pages/Generating/Generating";
import Review from "./pages/Review/Review";
import SlideReview from "./pages/SlideReview/SlideReview";
import SlideDeckDetail from "./pages/SlideDeckDetail/SlideDeckDetail";
import JoinExam from "./pages/JoinExam";
import ExamLobby from "./pages/ExamLobby";
import TakeExam from "./pages/TakeExam";
import ExamResult from "./pages/ExamResult";
import TeacherAnalytics from "./pages/TeacherAnalytics";
import StudentDashboard from "./pages/StudentDashboard";
import AdminAuth from "./pages/AdminAuth";
import AdminUsers from "./pages/AdminUsers";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminCredits from "./pages/AdminCredits";
import AdminSettings from "./pages/AdminSettings";
import AdminProfile from "./pages/AdminProfile";
import ResetPassword from "./pages/ResetPassword";
import ForgotPassword from "./pages/ForgotPassword";
import AuthCallback from "./pages/AuthCallback";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

import { SettingsProvider } from "./contexts/SettingsContext";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";

const App = () => {
  return (
    <SettingsProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload-hub" element={<UploadHub />} />
          <Route path="/generated-exams" element={<GeneratedExams />} />
          <Route path="/generated-slides" element={<GeneratedSlides />} />
          <Route path="/exams/:id" element={<ExamDetail />} />
          <Route path="/slide-decks/:id" element={<SlideDeckDetail />} />
          <Route path="/generating" element={<Generating />} />
          <Route path="/review" element={<Review />} />
          <Route path="/slide-review" element={<SlideReview />} />
          <Route path="/create-exam" element={<CreateExam />} />
          <Route path="/loading" element={<LoadingPage />} />
          <Route path="/results" element={<Results />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/join" element={<JoinExam />} />
          <Route path="/join/:code" element={<JoinExam />} />
          <Route path="/exam-lobby" element={<ExamLobby />} />
          <Route path="/take-exam" element={<TakeExam />} />
          <Route path="/exam-result" element={<ExamResult />} />
          <Route path="/analytics" element={<TeacherAnalytics />} />
          <Route path="/student-dashboard" element={<StudentDashboard />} />
          <Route path="/admin/login" element={<AdminAuth />} />
          <Route
            path="/admin/users"
            element={
              <AdminProtectedRoute>
                <AdminUsers />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <AdminProtectedRoute>
                <AdminAnalytics />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/credits"
            element={
              <AdminProtectedRoute>
                <AdminCredits />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <AdminProtectedRoute>
                <AdminSettings />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/profile"
            element={
              <AdminProtectedRoute>
                <AdminProfile />
              </AdminProtectedRoute>
            }
          />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </SettingsProvider>
  );
};

export default App;
