import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Input, InputGroup, Button } from "@heroui/react";
import InputField from "../../components/common/InputField";
import { authService } from "../../services/auth.service";
import { configs } from "../../configs";
import { Sparkles, CheckCircle, User, Mail, Lock } from "lucide-react";

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!formData.name.trim()) {
      setError("Full name is required");
      setIsLoading(false);
      return;
    }
    if (!formData.email.trim()) {
      setError("Please enter your email");
      setIsLoading(false);
      return;
    }
    if (!formData.password.trim()) {
      setError("Please enter your password");
      setIsLoading(false);
      return;
    }

    try {
      await authService.signup(formData);
      navigate("/dashboard");
    } catch (err: any) {
      const response = err.response;
      if (response) {
        const { status, data } = response;
        if (status === 409) {
          setError("This email is already registered");
        } else if (status === 400) {
          const message = data.message;
          if (Array.isArray(message)) {
            if (
              message.some((m) =>
                m.includes("longer than or equal to 8 characters"),
              )
            ) {
              setError("Password must be at least 8 characters long");
            } else if (message.some((m) => m.includes("must be an email"))) {
              setError("Invalid email format");
            } else {
              setError(message[0] || "Invalid registration data");
            }
          } else {
            setError(message || "Invalid registration data");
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
    <div id="signup-page" className="font-sans">
      {/* Left side - Editorial / Brand */}
      <div id="signup-editorial">
        <div id="signup-logo-row">
          <div id="signup-logo-icon">
            <svg
              width="24"
              height="24"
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
            {configs.appNameShort}
          </h1>
        </div>

        <div id="signup-editorial-content">
          <h2 id="signup-main-title">
            Elevating the Standards of{" "}
            <span className="text-primary">Academic Assessment.</span>
          </h2>
          <p id="signup-main-desc">
            Join thousands of instructors using {configs.appName} to create
            high-quality exams with scholarly precision and modern efficiency.
          </p>

          <div id="signup-features">
            <div className="signup-feature-card">
              <div className="signup-feature-icon-wrapper bg-orange-50 text-orange-600">
                <Sparkles size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">
                  Intelligent Question Bank
                </h4>
                <p className="text-sm text-gray-500">
                  Securely stored cloud assets, categorized by curriculum
                  objectives.
                </p>
              </div>
            </div>

            <div className="signup-feature-card">
              <div className="signup-feature-icon-wrapper bg-blue-50 text-blue-600">
                <CheckCircle size={20} />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">
                  Editorial Excellence
                </h4>
                <p className="text-sm text-gray-500">
                  Automatic formatting that meets professional manuscript
                  standards.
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
      <div id="signup-form-side">
        <div id="signup-form-container">
          <div id="signup-form-header">
            <h2 className="text-xl font-bold text-gray-900 mb-1">
              Create Portal Account
            </h2>
            <p className="text-gray-500 text-sm">
              Access your scholarly workspace. Already have an account?
              <Link
                to="/login"
                className="text-primary font-bold border-b border-blue-100 hover:border-primary ml-1"
              >
                Sign in here
              </Link>
            </p>
          </div>

          <form id="signup-form" onSubmit={handleSubmit}>
            <InputField
              label="Full Name"
              required
              inputComponent={
                <InputGroup>
                  <InputGroup.Prefix>
                    <User size={18} />
                  </InputGroup.Prefix>
                  <Input
                    placeholder="Prof. John Doe"
                    value={formData.name}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </InputGroup>
              }
            />

            <InputField
              label="Institutional Email"
              required
              inputComponent={
                <InputGroup>
                  <InputGroup.Prefix>
                    <Mail size={18} />
                  </InputGroup.Prefix>
                  <Input
                    placeholder="john.doe@university.edu"
                    type="email"
                    value={formData.email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                </InputGroup>
              }
            />

            <InputField
              label="Password"
              required
              inputComponent={
                <InputGroup>
                  <InputGroup.Prefix>
                    <Lock size={18} />
                  </InputGroup.Prefix>
                  <Input
                    placeholder="Minimum 8 characters"
                    type="password"
                    value={formData.password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                  />
                </InputGroup>
              }
            />

            <div id="signup-terms-row">
              <input
                type="checkbox"
                id="terms"
                required
                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="terms" className="text-sm text-gray-500">
                I agree to the{" "}
                <Link to="/ethics" className="text-primary font-semibold">
                  Academic Ethics Agreement
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-primary font-semibold">
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            <Button
              type="submit"
              className="w-full h-12 rounded-xl text-base font-bold shadow-lg shadow-blue-100"
              isPending={isLoading}
            >
              Start Registration →
            </Button>

            {error && (
              <p className="text-center text-red-500 text-sm mt-4">{error}</p>
            )}
          </form>

          <div id="signup-divider-row">
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-100"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-400 font-medium tracking-widest uppercase">
                  Or authenticate with
                </span>
              </div>
            </div>

            <div id="signup-google-btn-wrapper">
              <a
                href={configs.googleAuthUrl}
                className="google-signup-btn h-12 rounded-xl border border-gray-200 flex items-center justify-center gap-3 font-semibold text-gray-700 hover:bg-gray-50 transition-all"
              >
                <img
                  src="https://www.google.com/favicon.ico"
                  className="w-4 h-4"
                  alt="Google"
                />
                Continue with Google
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
