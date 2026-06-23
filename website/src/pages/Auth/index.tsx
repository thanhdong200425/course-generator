import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, InputGroup } from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Mail } from "lucide-react";
import { authService } from "../../services/auth.service";
import { configs } from "../../configs";
import {
  getHomePathForRole,
  getRoleMismatchMessage,
  parsePortalRole,
  portalToUserRole,
  authPath,
  parseApiError,
  calcStrength,
  sanitizeRedirect,
} from "../../utils/auth.utils";
import type { AuthPortalRole, AuthProps } from "./auth.types";
import {
  loginSchema,
  signupSchema,
  studentSignupSchema,
  type LoginValues,
  type SignupValues,
  type StudentSignupValues,
} from "./auth.schemas";
import { panelVariants, fieldVariants } from "./auth.variants";
import AuthIllustration from "../../components/svg/AuthIllustration";
import StudentIllustration from "../../components/svg/StudentIllustration";
import FieldErrorMessage from "./FieldErrorMessage";
import AuthFormError from "./AuthFormError";
import AuthCheckbox from "./AuthCheckbox";
import PasswordInputWithToggle from "../../components/common/PasswordInputWithToggle";
import TextDivider from "../../components/common/TextDivider";
import GoogleAuthButton from "../../components/common/GoogleAuthButton";
import SuspendedModal from "./SuspendedModal";

const Auth: React.FC<AuthProps> = ({
  defaultTab = "login",
  defaultRole = "teacher",
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleFromUrl = parsePortalRole(searchParams.get("role"));
  const [activeTab, setActiveTab] = useState<"login" | "signup">(defaultTab);
  const [tabDir, setTabDir] = useState(0);
  const [activeRole, setActiveRole] = useState<AuthPortalRole>(
    roleFromUrl ?? defaultRole,
  );
  const requestRole = portalToUserRole(activeRole);

  // Captured once on mount: switching tabs/role rewrites the URL and would
  // otherwise strip `?redirect=`. Sent here from the join flow so we can return
  // the student to the exam lobby after they authenticate.
  const [redirectTo] = useState(() =>
    sanitizeRedirect(searchParams.get("redirect")),
  );

  useEffect(() => {
    const fromUrl = parsePortalRole(searchParams.get("role"));
    if (fromUrl) {
      setActiveRole(fromUrl);
      return;
    }
    navigate(authPath(activeTab, activeRole), { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync URL once when role query is missing
  }, [searchParams]);

  const [suspendedModal, setSuspendedModal] = useState(false);

  // Login state
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Signup state
  const [showSignupPw, setShowSignupPw] = useState(false);
  const [signupError, setSignupError] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [pwStrength, setPwStrength] = useState({
    score: 0,
    label: "",
    color: "",
  });

  // Student login state
  const [showStudentLoginPw, setShowStudentLoginPw] = useState(false);
  const [studentLoginError, setStudentLoginError] = useState("");
  const [studentRememberMe, setStudentRememberMe] = useState(false);

  // Student signup state
  const [showStudentSignupPw, setShowStudentSignupPw] = useState(false);
  const [studentSignupError, setStudentSignupError] = useState("");
  const [studentAgreedTerms, setStudentAgreedTerms] = useState(false);
  const [studentPwStrength, setStudentPwStrength] = useState({
    score: 0,
    label: "",
    color: "",
  });

  const loginForm = useForm<LoginValues>({
    mode: "onChange",
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<SignupValues>({
    mode: "onChange",
    resolver: zodResolver(signupSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  });

  const studentLoginForm = useForm<LoginValues>({
    mode: "onChange",
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const studentSignupForm = useForm<StudentSignupValues>({
    mode: "onChange",
    resolver: zodResolver(studentSignupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    },
  });

  const clearAuthErrors = () => {
    setLoginError("");
    setSignupError("");
    setStudentLoginError("");
    setStudentSignupError("");
  };

  const switchRole = (role: AuthPortalRole) => {
    if (role === activeRole) return;
    setActiveRole(role);
    clearAuthErrors();
    navigate(authPath(activeTab, role), { replace: true });
  };

  const switchTab = (tab: "login" | "signup") => {
    if (tab === activeTab) return;
    setTabDir(tab === "signup" ? 1 : -1);
    setActiveTab(tab);
    clearAuthErrors();
    navigate(authPath(tab, activeRole), { replace: true });
  };

  const handleLoginSubmit = async (data: LoginValues) => {
    const setError =
      activeRole === "student" ? setStudentLoginError : setLoginError;
    setError("");
    try {
      const { user } = await authService.login({ ...data, role: requestRole });
      const mismatch = getRoleMismatchMessage(user.role, requestRole);
      if (mismatch) {
        authService.clearSession();
        setError(mismatch);
        return;
      }
      navigate(redirectTo ?? getHomePathForRole(user.role));
    } catch (err: any) {
      if (err?.response?.status === 403) {
        setSuspendedModal(true);
        return;
      }
      setError(parseApiError(err));
    }
  };

  const handleSignupSubmit = async (
    data: SignupValues | StudentSignupValues,
  ) => {
    const setError =
      activeRole === "student" ? setStudentSignupError : setSignupError;
    setError("");
    try {
      const { user } = await authService.signup({
        name: `${data.firstName} ${data.lastName}`.trim(),
        email: data.email,
        password: data.password,
        role: requestRole,
      });
      navigate(redirectTo ?? getHomePathForRole(user.role));
    } catch (err) {
      setError(parseApiError(err));
    }
  };

  const {
    formState: {
      errors: le,
      isSubmitting: loginSubmitting,
      isValid: loginValid,
    },
  } = loginForm;
  const {
    formState: {
      errors: se,
      isSubmitting: signupSubmitting,
      isValid: signupValid,
    },
  } = signupForm;
  const {
    formState: {
      errors: sle,
      isSubmitting: stuLoginSubmitting,
      isValid: stuLoginValid,
    },
  } = studentLoginForm;
  const {
    formState: {
      errors: sse,
      isSubmitting: stuSignupSubmitting,
      isValid: stuSignupValid,
    },
  } = studentSignupForm;

  const inputBase =
    "h-[38px] bg-white text-[14px] text-[#111218] placeholder:text-[#8A8D96] placeholder:text-[13px] outline-none border-none w-full";
  const labelBase =
    "text-[13px] font-medium text-[#111218] mb-1.5 flex items-center gap-0.5";

  return (
    <div
      className="auth-shell min-h-screen grid"
      style={{ gridTemplateColumns: "46fr 54fr" }}
    >
      <SuspendedModal
        open={suspendedModal}
        onClose={() => setSuspendedModal(false)}
      />
      {/* ═══ LEFT PANEL ═══ */}
      <div
        className="auth-left-panel hidden lg:flex flex-col p-12 justify-between relative overflow-hidden"
        style={{
          background: "#0C1220",
          transition: "background 0.5s ease",
        }}
      >
        {/* Ambient glows */}
        <div
          className="pointer-events-none absolute rounded-full"
          style={{
            width: 500,
            height: 500,
            top: -140,
            left: -120,
            background:
              activeRole === "student"
                ? "radial-gradient(circle, rgba(0,188,125,0.16) 0%, transparent 70%)"
                : "radial-gradient(circle, rgba(4,133,247,0.18) 0%, transparent 70%)",
            transition: "background 0.5s ease",
          }}
        />
        <div
          className="pointer-events-none absolute rounded-full"
          style={{
            width: 360,
            height: 360,
            bottom: 60,
            right: -80,
            background:
              activeRole === "student"
                ? "radial-gradient(circle, rgba(4,133,247,0.08) 0%, transparent 70%)"
                : "radial-gradient(circle, rgba(0,188,125,0.10) 0%, transparent 70%)",
            transition: "background 0.5s ease",
          }}
        />

        {/* Brand */}
        <div className="flex items-center gap-2.5 relative z-10">
          <div
            className="w-[34px] h-[34px] rounded-[9px] flex items-center justify-center flex-shrink-0"
            style={{
              background: "#0485F7",
              boxShadow:
                "0 0 0 1px rgba(255,255,255,0.15), 0 4px 12px rgba(4,133,247,0.4)",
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
          <span
            className="font-semibold text-[15px] text-white"
            style={{ letterSpacing: "-0.3px" }}
          >
            {configs.appNameShort ?? configs.appName}
          </span>
        </div>

        {/* Role-specific content */}
        <AnimatePresence mode="wait" initial={false}>
          {activeRole === "teacher" ? (
            <motion.div
              key="lc-teacher"
              className="flex-1 flex flex-col relative z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.3 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <div className="flex-1 flex items-center justify-center py-9">
                <AuthIllustration />
              </div>
              <div>
                <h2
                  className="font-bold text-white mb-2.5"
                  style={{
                    fontFamily: "'Work Sans', Inter, sans-serif",
                    fontSize: 26,
                    lineHeight: "34px",
                    letterSpacing: "-0.5px",
                  }}
                >
                  Generate{" "}
                  <span
                    style={{
                      background: "linear-gradient(90deg,#4DAAFF,#7BC8FF)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    better exams
                  </span>
                  ,<br />
                  faster than ever.
                </h2>
                <p
                  className="text-[13px] leading-[21px] mb-6"
                  style={{ color: "rgba(255,255,255,0.44)", maxWidth: 340 }}
                >
                  Upload your material and let{" "}
                  {configs.appNameShort ?? configs.appName} build a structured,
                  high-quality assessment in seconds.
                </p>
                <div className="flex flex-col gap-3">
                  {(
                    [
                      {
                        text: "AI-powered questions from any document",
                        color: "#4DAAFF",
                      },
                      {
                        text: "Full control over difficulty and question mix",
                        color: "#4DDBAA",
                      },
                      {
                        text: "Review, edit and assign with one click",
                        color: "#FFD47E",
                      },
                    ] as const
                  ).map(({ text, color }) => (
                    <div
                      key={text}
                      className="flex items-center gap-2.5 text-[13px]"
                      style={{ color: "rgba(255,255,255,0.88)" }}
                    >
                      <div
                        className="w-[22px] h-[22px] rounded-[6px] flex items-center justify-center flex-shrink-0"
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.1)",
                        }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                        >
                          <path
                            d="M1.5 6.5l2.5 2.5L10.5 2"
                            stroke={color}
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      {text}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="lc-student"
              className="flex-1 flex flex-col relative z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.3 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <div className="flex-1 flex items-center justify-center py-9">
                <StudentIllustration />
              </div>
              <div>
                <h2
                  className="font-bold text-white mb-2.5"
                  style={{
                    fontFamily: "'Work Sans', Inter, sans-serif",
                    fontSize: 26,
                    lineHeight: "34px",
                    letterSpacing: "-0.5px",
                  }}
                >
                  Study smarter,
                  <br />
                  <span
                    style={{
                      background: "linear-gradient(90deg,#3DDFAA,#7BEECE)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    score higher.
                  </span>
                </h2>
                <p
                  className="text-[13px] leading-[21px] mb-6"
                  style={{ color: "rgba(255,255,255,0.44)", maxWidth: 340 }}
                >
                  Join your class, take assessments and see your results —
                  everything your teacher assigns, right here.
                </p>
                <div className="flex flex-col gap-3">
                  {(
                    [
                      {
                        text: "Join any class instantly with a code",
                        color: "#4DDBAA",
                      },
                      {
                        text: "Get instant feedback on every question",
                        color: "#4DAAFF",
                      },
                      {
                        text: "Track your scores and progress over time",
                        color: "#FFD47E",
                      },
                    ] as const
                  ).map(({ text, color }) => (
                    <div
                      key={text}
                      className="flex items-center gap-2.5 text-[13px]"
                      style={{ color: "rgba(255,255,255,0.88)" }}
                    >
                      <div
                        className="w-[22px] h-[22px] rounded-[6px] flex items-center justify-center flex-shrink-0"
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.1)",
                        }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                        >
                          <path
                            d="M1.5 6.5l2.5 2.5L10.5 2"
                            stroke={color}
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      {text}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ═══ RIGHT PANEL ═══ */}
      <div
        className="auth-right-panel flex items-center justify-center px-8 py-12 relative"
        style={{ background: "#F2F3F5" }}
      >
        <div
          className="auth-card w-full max-w-[420px] bg-white rounded-[20px] px-9 py-9"
          style={{
            boxShadow:
              "0 4px 6px rgba(0,0,0,0.04), 0 12px 32px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.05)",
          }}
        >
          {/* ── Role toggle — sliding underline ── */}
          <div
            className="flex relative mb-5"
            style={{ borderBottom: "1.5px solid #E4E5E9" }}
          >
            <div
              className="absolute bottom-[-1.5px] h-[2px] rounded-t-sm pointer-events-none"
              style={{
                width: "50%",
                left: 0,
                background: activeRole === "teacher" ? "#0485F7" : "#00BC7D",
                transform:
                  activeRole === "student"
                    ? "translateX(100%)"
                    : "translateX(0)",
                transition:
                  "transform 0.26s cubic-bezier(0.34,1.2,0.64,1), background 0.26s ease",
              }}
            />
            <button
              type="button"
              onClick={() => switchRole("teacher")}
              className="flex flex-1 items-center justify-center gap-[7px] h-[38px] text-[13px] font-medium transition-colors"
              style={{
                color: activeRole === "teacher" ? "#0485F7" : "#8A8D96",
                letterSpacing: "-0.1px",
              }}
            >
              <span
                className="w-[6px] h-[6px] rounded-full flex-shrink-0"
                style={{
                  background: "currentColor",
                  opacity: activeRole === "teacher" ? 1 : 0.5,
                  transition: "opacity 0.18s",
                }}
              />
              Teacher
            </button>
            <button
              type="button"
              onClick={() => switchRole("student")}
              className="flex flex-1 items-center justify-center gap-[7px] h-[38px] text-[13px] font-medium transition-colors"
              style={{
                color: activeRole === "student" ? "#00BC7D" : "#8A8D96",
                letterSpacing: "-0.1px",
              }}
            >
              <span
                className="w-[6px] h-[6px] rounded-full flex-shrink-0"
                style={{
                  background: "currentColor",
                  opacity: activeRole === "student" ? 1 : 0.5,
                  transition: "opacity 0.18s",
                }}
              />
              Student
            </button>
          </div>

          {/* ── Tab switcher ── */}
          <div
            className="relative grid grid-cols-2 rounded-[11px] p-[3px] mb-8"
            style={{ background: "#EEEFF2", gap: 2 }}
          >
            <div
              className={`auth-tab-indicator ${activeTab === "signup" ? "active-signup" : ""}`}
            />
            <button
              type="button"
              onClick={() => switchTab("login")}
              className="h-[34px] rounded-[9px] text-[13px] font-medium relative z-10 transition-colors"
              style={{
                color: activeTab === "login" ? "#111218" : "#8A8D96",
                letterSpacing: "-0.1px",
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => switchTab("signup")}
              className="h-[34px] rounded-[9px] text-[13px] font-medium relative z-10 transition-colors"
              style={{
                color: activeTab === "signup" ? "#111218" : "#8A8D96",
                letterSpacing: "-0.1px",
              }}
            >
              Create account
            </button>
          </div>

          {/* ── Form panels ── */}
          <div className="relative">
            <AnimatePresence mode="wait" custom={tabDir} initial={false}>
              {activeRole === "teacher" && activeTab === "login" ? (
                <motion.div
                  key="teacher-login"
                  custom={tabDir}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {/* ── TEACHER LOGIN ── */}
                  <motion.div variants={fieldVariants} className="mb-7">
                    <h1
                      className="font-bold text-[#111218] mb-1"
                      style={{
                        fontFamily: "'Work Sans', Inter, sans-serif",
                        fontSize: 22,
                        letterSpacing: "-0.4px",
                      }}
                    >
                      Welcome back
                    </h1>
                    <p className="text-[13px] text-[#8A8D96]">
                      No account yet?{" "}
                      <button
                        type="button"
                        onClick={() => switchTab("signup")}
                        className="text-[#0485F7] font-medium hover:text-[#0162DD] transition-colors"
                      >
                        Create one free
                      </button>
                    </p>
                  </motion.div>

                  <form
                    className="flex flex-col gap-4"
                    onSubmit={loginForm.handleSubmit(handleLoginSubmit)}
                    noValidate
                  >
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                      <label className={labelBase}>
                        Email{" "}
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                      </label>
                      <div
                        className={`auth-input-group-wrap ${le.email ? "is-error" : ""}`}
                      >
                        <Controller
                          control={loginForm.control}
                          name="email"
                          render={({ field }) => (
                            <InputGroup className="w-full">
                              <InputGroup.Prefix>
                                <Mail size={15} color="#8A8D96" />
                              </InputGroup.Prefix>
                              <InputGroup.Input
                                {...field}
                                className={inputBase}
                                placeholder="you@school.edu"
                                type="email"
                                autoComplete="email"
                              />
                            </InputGroup>
                          )}
                        />
                      </div>
                      <FieldErrorMessage message={le.email?.message} />
                    </motion.div>

                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                      <label className={labelBase}>
                        Password{" "}
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                      </label>
                      <Controller
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <PasswordInputWithToggle
                            field={field}
                            showPassword={showLoginPw}
                            onToggle={() => setShowLoginPw((v) => !v)}
                            errorMessage={le.password?.message}
                            inputClassName={inputBase}
                            autoComplete="current-password"
                          />
                        )}
                      />
                      <FieldErrorMessage message={le.password?.message} />
                    </motion.div>

                    <motion.div
                      variants={fieldVariants}
                      className="flex items-center justify-between"
                    >
                      <AuthCheckbox
                        checked={rememberMe}
                        onChange={setRememberMe}
                        accentColor="#0485F7"
                      >
                        <span className="text-[13px] text-[#5C5E64]">
                          Keep me signed in
                        </span>
                      </AuthCheckbox>
                      <Link
                        to="/forgot-password"
                        className="text-[13px] font-medium text-[#0485F7] hover:text-[#0162DD] transition-colors"
                      >
                        Forgot password?
                      </Link>
                    </motion.div>

                    <motion.div variants={fieldVariants}>
                      <Button
                        type="submit"
                        className="w-full h-[42px] text-[14px] font-semibold text-white"
                        style={{
                          background: "#0485F7",
                          borderRadius: 24,
                          boxShadow:
                            "0 1px 2px rgba(0,0,0,0.1), 0 4px 12px rgba(4,133,247,0.32)",
                          letterSpacing: "-0.1px",
                        }}
                        isPending={loginSubmitting}
                        isDisabled={!loginValid}
                      >
                        Sign in
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                        >
                          <path
                            d="M3 7h8M8 4l3 3-3 3"
                            stroke="white"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </Button>
                    </motion.div>

                    <AuthFormError message={loginError} />
                  </form>

                  <motion.div variants={fieldVariants}>
                    <TextDivider />
                  </motion.div>
                  <motion.div variants={fieldVariants}>
                    <GoogleAuthButton role={requestRole} />
                  </motion.div>
                </motion.div>
              ) : activeRole === "teacher" && activeTab === "signup" ? (
                <motion.div
                  key="teacher-signup"
                  custom={tabDir}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {/* ── TEACHER SIGN UP ── */}
                  <motion.div variants={fieldVariants} className="mb-7">
                    <h1
                      className="font-bold text-[#111218] mb-1"
                      style={{
                        fontFamily: "'Work Sans', Inter, sans-serif",
                        fontSize: 22,
                        letterSpacing: "-0.4px",
                      }}
                    >
                      Create your account
                    </h1>
                    <p className="text-[13px] text-[#8A8D96]">
                      Already have one?{" "}
                      <button
                        type="button"
                        onClick={() => switchTab("login")}
                        className="text-[#0485F7] font-medium hover:text-[#0162DD] transition-colors"
                      >
                        Sign in instead
                      </button>
                    </p>
                  </motion.div>

                  <form
                    className="flex flex-col gap-4"
                    onSubmit={signupForm.handleSubmit(handleSignupSubmit)}
                    noValidate
                  >
                    {/* First + Last name */}
                    <motion.div
                      variants={fieldVariants}
                      className="grid grid-cols-2 gap-3"
                    >
                      <div className="flex flex-col gap-1.5">
                        <label className={labelBase}>
                          First name{" "}
                          <span className="text-[#FF383C] text-[12px] ml-0.5">
                            *
                          </span>
                        </label>
                        <div
                          className={`auth-input-group-wrap ${se.firstName ? "is-error" : ""}`}
                        >
                          <Controller
                            control={signupForm.control}
                            name="firstName"
                            render={({ field }) => (
                              <InputGroup className="w-full">
                                <InputGroup.Input
                                  {...field}
                                  className={`${inputBase} px-3`}
                                  placeholder="Sarah"
                                  type="text"
                                  autoComplete="given-name"
                                />
                              </InputGroup>
                            )}
                          />
                        </div>
                        <FieldErrorMessage message={se.firstName?.message} />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className={labelBase}>
                          Last name{" "}
                          <span className="text-[#FF383C] text-[12px] ml-0.5">
                            *
                          </span>
                        </label>
                        <div
                          className={`auth-input-group-wrap ${se.lastName ? "is-error" : ""}`}
                        >
                          <Controller
                            control={signupForm.control}
                            name="lastName"
                            render={({ field }) => (
                              <InputGroup className="w-full">
                                <InputGroup.Input
                                  {...field}
                                  className={`${inputBase} px-3`}
                                  placeholder="Kim"
                                  type="text"
                                  autoComplete="family-name"
                                />
                              </InputGroup>
                            )}
                          />
                        </div>
                        <FieldErrorMessage message={se.lastName?.message} />
                      </div>
                    </motion.div>

                    {/* Email */}
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                      <label className={labelBase}>
                        Email{" "}
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                      </label>
                      <div
                        className={`auth-input-group-wrap ${se.email ? "is-error" : ""}`}
                      >
                        <Controller
                          control={signupForm.control}
                          name="email"
                          render={({ field }) => (
                            <InputGroup className="w-full">
                              <InputGroup.Prefix>
                                <Mail size={15} color="#8A8D96" />
                              </InputGroup.Prefix>
                              <InputGroup.Input
                                {...field}
                                className={inputBase}
                                placeholder="you@school.edu"
                                type="email"
                                autoComplete="email"
                              />
                            </InputGroup>
                          )}
                        />
                      </div>
                      <FieldErrorMessage message={se.email?.message} />
                    </motion.div>

                    {/* Password + strength */}
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                      <label className={labelBase}>
                        Password{" "}
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                      </label>
                      <Controller
                        control={signupForm.control}
                        name="password"
                        render={({ field }) => (
                          <PasswordInputWithToggle
                            field={field}
                            showPassword={showSignupPw}
                            onToggle={() => setShowSignupPw((v) => !v)}
                            errorMessage={se.password?.message}
                            placeholder="Min. 8 characters"
                            autoComplete="new-password"
                            inputClassName={inputBase}
                            onChangeExtra={(v) =>
                              setPwStrength(calcStrength(v))
                            }
                          />
                        )}
                      />
                      {(pwStrength.score > 0 || se.password) && (
                        <div>
                          <div className="flex gap-[3px] mb-1">
                            {[1, 2, 3, 4].map((i) => (
                              <div
                                key={i}
                                className="pw-bar"
                                style={{
                                  background:
                                    i <= pwStrength.score &&
                                    pwStrength.score > 0
                                      ? pwStrength.color
                                      : undefined,
                                }}
                              />
                            ))}
                          </div>
                          {pwStrength.label && (
                            <span
                              className="text-[11px]"
                              style={{ color: pwStrength.color }}
                            >
                              {pwStrength.label}
                            </span>
                          )}
                          {se.password && !pwStrength.label && (
                            <FieldErrorMessage
                              message={se.password?.message}
                            />
                          )}
                        </div>
                      )}
                    </motion.div>

                    {/* Terms */}
                    <motion.div variants={fieldVariants}>
                      <AuthCheckbox
                        checked={agreedTerms}
                        onChange={setAgreedTerms}
                        accentColor="#0485F7"
                        align="start"
                      >
                        <span className="text-[13px] text-[#5C5E64] leading-5">
                          I agree to the{" "}
                          <Link
                            to="/ethics"
                            className="text-[#0485F7] font-medium hover:text-[#0162DD]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            Terms of Service
                          </Link>{" "}
                          and{" "}
                          <Link
                            to="/privacy"
                            className="text-[#0485F7] font-medium hover:text-[#0162DD]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            Privacy Policy
                          </Link>
                        </span>
                      </AuthCheckbox>
                    </motion.div>

                    <motion.div variants={fieldVariants}>
                      <Button
                        type="submit"
                        className="w-full h-[42px] text-[14px] font-semibold text-white"
                        style={{
                          background: "#0485F7",
                          borderRadius: 24,
                          boxShadow:
                            "0 1px 2px rgba(0,0,0,0.1), 0 4px 12px rgba(4,133,247,0.32)",
                          letterSpacing: "-0.1px",
                        }}
                        isPending={signupSubmitting}
                        isDisabled={!signupValid || !agreedTerms}
                      >
                        Create account
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                        >
                          <path
                            d="M3 7h8M8 4l3 3-3 3"
                            stroke="white"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </Button>
                    </motion.div>

                    <AuthFormError message={signupError} />
                  </form>

                  <motion.div variants={fieldVariants}>
                    <TextDivider text="or sign up with" />
                  </motion.div>
                  <motion.div variants={fieldVariants}>
                    <GoogleAuthButton role={requestRole} />
                  </motion.div>
                </motion.div>
              ) : activeRole === "student" && activeTab === "login" ? (
                <motion.div
                  key="student-login"
                  custom={tabDir}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {/* ── STUDENT LOGIN ── */}
                  <motion.div variants={fieldVariants} className="mb-7">
                    <h1
                      className="font-bold text-[#111218] mb-1"
                      style={{
                        fontFamily: "'Work Sans', Inter, sans-serif",
                        fontSize: 22,
                        letterSpacing: "-0.4px",
                      }}
                    >
                      Welcome back
                    </h1>
                    <p className="text-[13px] text-[#8A8D96]">
                      No account yet?{" "}
                      <button
                        type="button"
                        onClick={() => switchTab("signup")}
                        className="text-[#00BC7D] font-medium hover:opacity-80 transition-opacity"
                      >
                        Create one free
                      </button>
                    </p>
                  </motion.div>

                  <form
                    className="flex flex-col gap-4"
                    onSubmit={studentLoginForm.handleSubmit(handleLoginSubmit)}
                    noValidate
                  >
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                      <label className={labelBase}>
                        Email{" "}
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                      </label>
                      <div
                        className={`auth-input-group-wrap ${sle.email ? "is-error" : ""}`}
                      >
                        <Controller
                          control={studentLoginForm.control}
                          name="email"
                          render={({ field }) => (
                            <InputGroup className="w-full">
                              <InputGroup.Prefix>
                                <Mail size={15} color="#8A8D96" />
                              </InputGroup.Prefix>
                              <InputGroup.Input
                                {...field}
                                className={inputBase}
                                placeholder="you@school.edu"
                                type="email"
                                autoComplete="email"
                              />
                            </InputGroup>
                          )}
                        />
                      </div>
                      <FieldErrorMessage message={sle.email?.message} />
                    </motion.div>

                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                      <label className={labelBase}>
                        Password{" "}
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                      </label>
                      <Controller
                        control={studentLoginForm.control}
                        name="password"
                        render={({ field }) => (
                          <PasswordInputWithToggle
                            field={field}
                            showPassword={showStudentLoginPw}
                            onToggle={() => setShowStudentLoginPw((v) => !v)}
                            errorMessage={sle.password?.message}
                            inputClassName={inputBase}
                            autoComplete="current-password"
                          />
                        )}
                      />
                      <FieldErrorMessage message={sle.password?.message} />
                    </motion.div>

                    <motion.div
                      variants={fieldVariants}
                      className="flex items-center justify-between"
                    >
                      <AuthCheckbox
                        checked={studentRememberMe}
                        onChange={setStudentRememberMe}
                        accentColor="#00BC7D"
                      >
                        <span className="text-[13px] text-[#5C5E64]">
                          Keep me signed in
                        </span>
                      </AuthCheckbox>
                      <Link
                        to="/forgot-password"
                        className="text-[13px] font-medium text-[#00BC7D] hover:opacity-80 transition-opacity"
                      >
                        Forgot password?
                      </Link>
                    </motion.div>

                    <motion.div variants={fieldVariants}>
                      <Button
                        type="submit"
                        className="w-full h-[42px] text-[14px] font-semibold text-white"
                        style={{
                          background: "#00BC7D",
                          borderRadius: 24,
                          boxShadow:
                            "0 1px 2px rgba(0,0,0,0.1), 0 4px 12px rgba(0,188,125,0.32)",
                          letterSpacing: "-0.1px",
                        }}
                        isPending={stuLoginSubmitting}
                        isDisabled={!stuLoginValid}
                      >
                        Sign in
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                        >
                          <path
                            d="M3 7h8M8 4l3 3-3 3"
                            stroke="white"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </Button>
                    </motion.div>

                    <AuthFormError message={studentLoginError} />
                  </form>

                  <motion.div variants={fieldVariants}>
                    <TextDivider />
                  </motion.div>
                  <motion.div variants={fieldVariants}>
                    <GoogleAuthButton role={requestRole} />
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key="student-signup"
                  custom={tabDir}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {/* ── STUDENT SIGN UP ── */}
                  <motion.div variants={fieldVariants} className="mb-7">
                    <h1
                      className="font-bold text-[#111218] mb-1"
                      style={{
                        fontFamily: "'Work Sans', Inter, sans-serif",
                        fontSize: 22,
                        letterSpacing: "-0.4px",
                      }}
                    >
                      Create your account
                    </h1>
                    <p className="text-[13px] text-[#8A8D96]">
                      Already have one?{" "}
                      <button
                        type="button"
                        onClick={() => switchTab("login")}
                        className="text-[#00BC7D] font-medium hover:opacity-80 transition-opacity"
                      >
                        Sign in instead
                      </button>
                    </p>
                  </motion.div>

                  <form
                    className="flex flex-col gap-4"
                    onSubmit={studentSignupForm.handleSubmit(
                      handleSignupSubmit,
                    )}
                    noValidate
                  >
                    {/* First + Last name */}
                    <motion.div
                      variants={fieldVariants}
                      className="grid grid-cols-2 gap-3"
                    >
                      <div className="flex flex-col gap-1.5">
                        <label className={labelBase}>
                          First name{" "}
                          <span className="text-[#FF383C] text-[12px] ml-0.5">
                            *
                          </span>
                        </label>
                        <div
                          className={`auth-input-group-wrap ${sse.firstName ? "is-error" : ""}`}
                        >
                          <Controller
                            control={studentSignupForm.control}
                            name="firstName"
                            render={({ field }) => (
                              <InputGroup className="w-full">
                                <InputGroup.Input
                                  {...field}
                                  className={`${inputBase} px-3`}
                                  placeholder="Alex"
                                  type="text"
                                  autoComplete="given-name"
                                />
                              </InputGroup>
                            )}
                          />
                        </div>
                        <FieldErrorMessage message={sse.firstName?.message} />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className={labelBase}>
                          Last name{" "}
                          <span className="text-[#FF383C] text-[12px] ml-0.5">
                            *
                          </span>
                        </label>
                        <div
                          className={`auth-input-group-wrap ${sse.lastName ? "is-error" : ""}`}
                        >
                          <Controller
                            control={studentSignupForm.control}
                            name="lastName"
                            render={({ field }) => (
                              <InputGroup className="w-full">
                                <InputGroup.Input
                                  {...field}
                                  className={`${inputBase} px-3`}
                                  placeholder="Chen"
                                  type="text"
                                  autoComplete="family-name"
                                />
                              </InputGroup>
                            )}
                          />
                        </div>
                        <FieldErrorMessage message={sse.lastName?.message} />
                      </div>
                    </motion.div>

                    {/* Email */}
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                      <label className={labelBase}>
                        Email{" "}
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                      </label>
                      <div
                        className={`auth-input-group-wrap ${sse.email ? "is-error" : ""}`}
                      >
                        <Controller
                          control={studentSignupForm.control}
                          name="email"
                          render={({ field }) => (
                            <InputGroup className="w-full">
                              <InputGroup.Prefix>
                                <Mail size={15} color="#8A8D96" />
                              </InputGroup.Prefix>
                              <InputGroup.Input
                                {...field}
                                className={inputBase}
                                placeholder="you@school.edu"
                                type="email"
                                autoComplete="email"
                              />
                            </InputGroup>
                          )}
                        />
                      </div>
                      <FieldErrorMessage message={sse.email?.message} />
                    </motion.div>

                    {/* Password + strength */}
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                      <label className={labelBase}>
                        Password{" "}
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                      </label>
                      <Controller
                        control={studentSignupForm.control}
                        name="password"
                        render={({ field }) => (
                          <PasswordInputWithToggle
                            field={field}
                            showPassword={showStudentSignupPw}
                            onToggle={() => setShowStudentSignupPw((v) => !v)}
                            errorMessage={sse.password?.message}
                            placeholder="Min. 8 characters"
                            autoComplete="new-password"
                            inputClassName={inputBase}
                            onChangeExtra={(v) =>
                              setStudentPwStrength(calcStrength(v))
                            }
                          />
                        )}
                      />
                      {(studentPwStrength.score > 0 || sse.password) && (
                        <div>
                          <div className="flex gap-[3px] mb-1">
                            {[1, 2, 3, 4].map((i) => (
                              <div
                                key={i}
                                className="pw-bar"
                                style={{
                                  background:
                                    i <= studentPwStrength.score &&
                                    studentPwStrength.score > 0
                                      ? studentPwStrength.color
                                      : undefined,
                                }}
                              />
                            ))}
                          </div>
                          {studentPwStrength.label && (
                            <span
                              className="text-[11px]"
                              style={{ color: studentPwStrength.color }}
                            >
                              {studentPwStrength.label}
                            </span>
                          )}
                          {sse.password && !studentPwStrength.label && (
                            <FieldErrorMessage
                              message={sse.password?.message}
                            />
                          )}
                        </div>
                      )}
                    </motion.div>

                    {/* Terms */}
                    <motion.div variants={fieldVariants}>
                      <AuthCheckbox
                        checked={studentAgreedTerms}
                        onChange={setStudentAgreedTerms}
                        accentColor="#00BC7D"
                        align="start"
                      >
                        <span className="text-[13px] text-[#5C5E64] leading-5">
                          I agree to the{" "}
                          <Link
                            to="/ethics"
                            className="text-[#00BC7D] font-medium hover:opacity-80"
                            onClick={(e) => e.stopPropagation()}
                          >
                            Terms of Service
                          </Link>{" "}
                          and{" "}
                          <Link
                            to="/privacy"
                            className="text-[#00BC7D] font-medium hover:opacity-80"
                            onClick={(e) => e.stopPropagation()}
                          >
                            Privacy Policy
                          </Link>
                        </span>
                      </AuthCheckbox>
                    </motion.div>

                    <motion.div variants={fieldVariants}>
                      <Button
                        type="submit"
                        className="w-full h-[42px] text-[14px] font-semibold text-white"
                        style={{
                          background: "#00BC7D",
                          borderRadius: 24,
                          boxShadow:
                            "0 1px 2px rgba(0,0,0,0.1), 0 4px 12px rgba(0,188,125,0.32)",
                          letterSpacing: "-0.1px",
                        }}
                        isPending={stuSignupSubmitting}
                        isDisabled={!stuSignupValid || !studentAgreedTerms}
                      >
                        Create account
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                        >
                          <path
                            d="M3 7h8M8 4l3 3-3 3"
                            stroke="white"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </Button>
                    </motion.div>

                    <AuthFormError message={studentSignupError} />
                  </form>

                  <motion.div variants={fieldVariants}>
                    <TextDivider text="or sign up with" />
                  </motion.div>
                  <motion.div variants={fieldVariants}>
                    <GoogleAuthButton role={requestRole} />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <div
          className="absolute bottom-5 left-0 right-0 flex justify-center gap-5 text-[11px]"
          style={{ color: "#8A8D96", letterSpacing: "0.3px" }}
        >
          <Link to="/privacy" className="hover:text-gray-500 transition-colors">
            Privacy
          </Link>
          <Link to="/support" className="hover:text-gray-500 transition-colors">
            Support
          </Link>
          <span>© 2024 {configs.appNameShort ?? configs.appName}</span>
        </div>
      </div>
    </div>
  );
};

export default Auth;
