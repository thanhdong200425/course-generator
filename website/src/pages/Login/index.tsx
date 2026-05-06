import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, InputGroup } from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import InputField from "../../components/common/InputField";
import { authService } from "../../services/auth.service";
import { configs } from "../../configs";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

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
    <div className="min-h-screen bg-bg-app flex flex-col items-center justify-center p-4 font-sans">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-200">
          <svg
            width="28"
            height="28"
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
        <h1 className="text-3xl font-bold text-[#001D45] mb-1">
          {configs.appName}
        </h1>
        <p className="text-gray-500">Digital Academic Portal</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 w-full max-w-[480px] p-8 border border-gray-100">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome Back
          </h2>
          <p className="text-gray-500 text-sm">
            Please enter your academic credentials to continue.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit, () => setError(""))}
          className="space-y-6"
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

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="remember"
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="remember" className="text-sm text-gray-600">
              Keep me logged in on this device
            </label>
          </div>

          <Button
            type="submit"
            className="w-full h-12 rounded-xl text-base font-bold shadow-lg shadow-blue-100"
            isPending={isSubmitting}
            isDisabled={!isValid}
            onPress={() => handleSubmit(onSubmit)()}
          >
            Sign In →
          </Button>

          {error && <p className="text-center text-red-500 text-sm">{error}</p>}
        </form>

        <div className="mt-8 space-y-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-400 font-medium tracking-widest">
                Or sign in with
              </span>
            </div>
          </div>

          <a
            href={configs.googleAuthUrl}
            className="w-full h-12 border border-gray-200 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-50 transition-colors font-semibold text-gray-700"
          >
            <img
              src="https://www.google.com/favicon.ico"
              className="w-5 h-5"
              alt="Google"
            />
            Continue with Google
          </a>

          <p className="text-center text-sm text-gray-500 pt-2">
            New to Graduation?{" "}
            <Link
              to="/signup"
              className="text-primary font-bold border-b-2 border-blue-100 hover:border-primary transition-colors pb-0.5 ml-1"
            >
              Create an account
            </Link>
          </p>
        </div>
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
    </div>
  );
};

export default Login;
