import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Checkbox, InputGroup } from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import InputField from "../../components/common/InputField";
import { authService } from "../../services/auth.service";
import { configs } from "../../configs";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";

const loginSchema = z.object({
  email: z.string().refine((value) => value.trim().length > 0, {
    message: "Please enter your email",
  }),
  password: z.string().refine((value) => value.trim().length > 0, {
    message: "Please enter your password",
  }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

type LoginErrorResponse = {
  response?: {
    status: number;
    data: {
      message?: string | string[];
    };
  };
};

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm<LoginFormValues>({
    mode: "onChange",
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setError("");

    try {
      await authService.login(data);
      navigate("/dashboard");
    } catch (err: unknown) {
      const response = (err as LoginErrorResponse).response;
      if (response) {
        const { status, data } = response;
        if (status === 401) {
          setError("Invalid email or password");
        } else if (status === 400) {
          const message = data.message;
          if (
            Array.isArray(message) &&
            message.some((m) =>
              m.includes("longer than or equal to 8 characters"),
            )
          ) {
            setError("Password must be at least 8 characters long");
          } else {
            setError(
              Array.isArray(message)
                ? message[0] || "Invalid request"
                : message || "Invalid request",
            );
          }
        } else {
          setError("A server error occurred. Please try again later.");
        }
      } else {
        setError(
          "Could not connect to the server. Please check your network connection.",
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex p-0 font-sans">
      {/* Left side - Editorial / Brand */}
      <div className="hidden lg:flex flex-1 bg-[#F8F9FA] flex-col p-12 justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#0056D2] rounded-lg flex items-center justify-center text-white">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
              </svg>
            </div>
            <h1 className="text-xl font-bold text-[#001D45]">
              {configs.appNameShort ?? configs.appName}
            </h1>
          </div>
        </div>

        <div className="max-w-lg">
          <h2 className="text-4xl font-extrabold text-[#001D45] leading-tight mb-4">
            Sign In to Your <span className="text-primary">Academic</span>{" "}
            Workspace.
          </h2>
          <p className="text-base text-gray-500 leading-relaxed mb-8">
            Continue building high-quality assessments with modern tools and
            editorial-grade formatting.
          </p>

          <div className="space-y-4">
            <div className="flex gap-3 items-start p-4 rounded-2xl bg-white shadow-sm border border-gray-100">
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                <BookOpen size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">
                  Smart Exam Generation
                </h4>
                <p className="text-sm text-gray-500">
                  Create structured exams faster with curated question flows.
                </p>
              </div>
            </div>

            <div className="flex gap-3 items-start p-4 rounded-2xl bg-white shadow-sm border border-gray-100">
              <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Secure by Default</h4>
                <p className="text-sm text-gray-500">
                  Your sessions and academic assets stay protected.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-gray-400 text-sm font-medium">
          Digital design studio for educators © 2024
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 bg-white lg:rounded-l-[40px] shadow-2xl flex flex-col items-center justify-center p-6 lg:p-12 overflow-y-auto">
        <motion.div
          className="w-full max-w-[400px]"
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <motion.div
            className="mb-6 text-right lg:text-left"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <h2 className="text-xl font-bold text-gray-900 mb-1">
              Welcome Back
            </h2>
            <p className="text-gray-500 text-sm">
              Please enter your academic credentials to continue. New here?
              <Link
                to="/signup"
                className="text-primary font-bold border-b border-blue-100 hover:border-primary ml-1"
              >
                Create an account
              </Link>
            </p>
          </motion.div>

          <form
            className="space-y-6"
            onSubmit={handleSubmit(onSubmit, () => setError(""))}
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
            >
              <Controller
                control={control}
                name="email"
                render={({ field }) => (
                  <InputField
                    label="Email Address"
                    required
                    errorMessage={errors.email?.message}
                    inputComponent={
                      <InputGroup>
                        <InputGroup.Prefix>
                          <Mail size={18} />
                        </InputGroup.Prefix>
                        <InputGroup.Input
                          {...field}
                          className={"w-full"}
                          placeholder="Enter your email"
                          type="email"
                        />
                      </InputGroup>
                    }
                  />
                )}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
            >
              <div className="space-y-1">
                <Controller
                  control={control}
                  name="password"
                  render={({ field }) => (
                    <InputField
                      label="Password"
                      required
                      errorMessage={errors.password?.message}
                      inputComponent={
                        <InputGroup className={"w-full"}>
                          <InputGroup.Prefix>
                            <Lock size={18} />
                          </InputGroup.Prefix>
                          <InputGroup.Input
                            {...field}
                            className={"w-full"}
                            placeholder="••••••••"
                            type={showPassword ? "text" : "password"}
                          />
                          <InputGroup.Suffix>
                            <Button
                              type="button"
                              isIconOnly
                              aria-label={
                                showPassword ? "Hide password" : "Show password"
                              }
                              variant="ghost"
                              size="sm"
                              onPress={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? (
                                <Eye size={18} />
                              ) : (
                                <EyeOff size={18} />
                              )}
                            </Button>
                          </InputGroup.Suffix>
                        </InputGroup>
                      }
                    />
                  )}
                />

                <div className="flex justify-end">
                  <Link
                    to="/forgot-password"
                    title="Forgot password?"
                    className="text-sm text-primary font-semibold hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="flex items-center gap-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15, ease: "easeOut" }}
            >
              <Checkbox
                isSelected={rememberMe}
                onValueChange={setRememberMe}
                size="sm"
              >
                <span className="text-sm text-gray-600">
                  Keep me logged in on this device
                </span>
              </Checkbox>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.2, ease: "easeOut" }}
            >
              <Button
                type="submit"
                className="w-full h-12 rounded-xl text-base font-bold shadow-lg shadow-blue-100"
                isPending={isSubmitting}
                isDisabled={!isValid}
                onPress={() => handleSubmit(onSubmit)()}
              >
                Sign In →
              </Button>
            </motion.div>

            <AnimatePresence mode="popLayout">
              {error ? (
                <motion.p
                  className="text-center text-red-500 text-sm"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  key="login-error"
                >
                  {error}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </form>

          <div className="mt-8 space-y-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-100" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-400 font-medium tracking-widest uppercase">
                  Or sign in with
                </span>
              </div>
            </div>

            <Button
              as="a"
              href={configs.googleAuthUrl}
              variant="bordered"
              className="w-full h-12 rounded-xl font-semibold border-gray-200 text-gray-700 hover:bg-gray-50"
              startContent={
                <img
                  src="https://www.google.com/favicon.ico"
                  className="w-5 h-5"
                  alt="Google"
                />
              }
            >
              Continue with Google
            </Button>
          </div>

          <footer className="mt-12 flex gap-8 text-xs text-gray-400 font-medium uppercase tracking-widest">
            <Link to="/privacy" className="hover:text-gray-600">
              Privacy Policy
            </Link>
            <Link to="/support" className="hover:text-gray-600">
              Faculty Support
            </Link>
            <span>EST. 2024</span>
          </footer>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
