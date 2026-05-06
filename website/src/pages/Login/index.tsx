import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@heroui/react";
import InputField from "../../components/common/InputField";
import { authService } from "../../services/auth.service";
import { configs } from "../../configs";
import { Input, InputGroup } from "@heroui/react";
import { Mail, Lock, Eye } from "lucide-react";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!email.trim()) {
      setError("Please enter your email");
      setIsLoading(false);
      return;
    }
    if (!password.trim()) {
      setError("Please enter your password");
      setIsLoading(false);
      return;
    }

    try {
      await authService.login({ email, password });
      navigate("/dashboard");
    } catch (err: any) {
      const response = err.response;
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
            setError(message || "Invalid request");
          }
        } else {
          setError("A server error occurred. Please try again later.");
        }
      } else {
        setError(
          "Could not connect to the server. Please check your network connection.",
        );
      }
    } finally {
      setIsLoading(false);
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

        <form onSubmit={handleSubmit} className="space-y-6">
          <InputField
            label="Email Address"
            required
            inputComponent={
              <InputGroup>
                <InputGroup.Prefix>
                  <Mail size={18} />
                </InputGroup.Prefix>
                <Input
                  placeholder="Enter your email"
                  type="email"
                  value={email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setEmail(e.target.value)
                  }
                />
              </InputGroup>
            }
          />

          <div className="space-y-1">
            <InputField
              label="Password"
              required
              inputComponent={
                <InputGroup>
                  <InputGroup.Prefix>
                    <Lock size={18} />
                  </InputGroup.Prefix>
                  <Input
                    placeholder="••••••••"
                    type="password"
                    value={password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setPassword(e.target.value)
                    }
                  />
                  <InputGroup.Suffix>
                    <Eye size={18} />
                  </InputGroup.Suffix>
                </InputGroup>
              }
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
            isPending={isLoading}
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
