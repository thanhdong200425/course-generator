import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, InputGroup } from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, KeyRound } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, KeyRound } from "lucide-react";
import { authService } from "../../services/auth.service";
import { configs } from "../../configs";
import type { UserRole } from "../../types/models/user.model";
import {
  getHomePathForRole,
  getRoleMismatchMessage,
} from "../../utils/auth.utils";

type AuthPortalRole = "teacher" | "student";

function parsePortalRole(value: string | null): AuthPortalRole | null {
  if (value === "teacher" || value === "student") {
    return value;
  }
  return null;
}

function portalToUserRole(portal: AuthPortalRole): UserRole {
  return portal === "student" ? "STUDENT" : "TEACHER";
}

function authPath(tab: "login" | "signup", role: AuthPortalRole): string {
  return `${tab === "login" ? "/login" : "/signup"}?role=${role}`;
}

// ── Schemas ──
const loginSchema = z.object({
  email: z.string().min(1, "Enter your email"),
  password: z.string().min(1, "Password is required"),
});

const signupSchema = z.object({
  firstName: z.string().min(1, "Required"),
  lastName: z.string().min(1, "Required"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "At least 8 characters required"),
});

const studentSignupSchema = z.object({
  firstName: z.string().min(1, "Required"),
  lastName: z.string().min(1, "Required"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "At least 8 characters required"),
});

type LoginValues = z.infer<typeof loginSchema>;
type SignupValues = z.infer<typeof signupSchema>;
type StudentSignupValues = z.infer<typeof studentSignupSchema>;
type StudentSignupValues = z.infer<typeof studentSignupSchema>;

type ApiErrorResponse = {
  response?: { status: number; data: { message?: string | string[] } };
};

interface AuthProps {
  defaultTab?: "login" | "signup";
  defaultRole?: "teacher" | "student";
  defaultRole?: "teacher" | "student";
}

function parseApiError(err: unknown): string {
  const response = (err as ApiErrorResponse).response;
  if (!response)
    return "Could not connect to the server. Please check your connection.";
  if (!response)
    return "Could not connect to the server. Please check your connection.";
  const { status, data } = response;
  if (status === 401) return "Invalid email or password.";
  if (status === 409) return "This email is already registered.";
  if (status === 400) {
    const msg = data.message;
    if (Array.isArray(msg)) {
      if (msg.some((m) => m.includes("longer than or equal to 8 characters")))
        return "Password must be at least 8 characters long.";
      if (msg.some((m) => m.includes("must be an email")))
        return "Invalid email format.";
      return msg[0] || "Invalid request.";
    }
    return msg || "Invalid request.";
  }
  return "A server error occurred. Please try again later.";
}

function calcStrength(pw: string): {
  score: number;
  label: string;
  color: string;
} {
function calcStrength(pw: string): {
  score: number;
  label: string;
  color: string;
} {
  if (!pw.length) return { score: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["", "#EF4444", "#F59E0B", "#0485F7", "#00BC7D"];
  return { score, label: labels[score] ?? "", color: colors[score] ?? "" };
}

const GoogleIcon = () => (
  <svg width="17" height="17" viewBox="0 0 18 18" fill="none">
    <path
      d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908C16.658 14.253 17.64 11.945 17.64 9.2Z"
      fill="#4285F4"
    />
    <path
      d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
      fill="#34A853"
    />
    <path
      d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
      fill="#FBBC05"
    />
    <path
      d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
      fill="#EA4335"
    />
    <path
      d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908C16.658 14.253 17.64 11.945 17.64 9.2Z"
      fill="#4285F4"
    />
    <path
      d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
      fill="#34A853"
    />
    <path
      d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
      fill="#FBBC05"
    />
    <path
      d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
      fill="#EA4335"
    />
  </svg>
);

const AuthIllustration = () => (
  <svg
    viewBox="0 0 440 400"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full"
    style={{ maxWidth: 420 }}
  >
  <svg
    viewBox="0 0 440 400"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full"
    style={{ maxWidth: 420 }}
  >
    <defs>
      <linearGradient id="gc1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1E3A5F" />
        <stop offset="100%" stopColor="#162A45" />
        <stop offset="0%" stopColor="#1E3A5F" />
        <stop offset="100%" stopColor="#162A45" />
      </linearGradient>
      <linearGradient id="gc2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
        <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
      </linearGradient>
      <linearGradient id="gBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0485F7" />
        <stop offset="100%" stopColor="#1A52D9" />
        <stop offset="0%" stopColor="#0485F7" />
        <stop offset="100%" stopColor="#1A52D9" />
      </linearGradient>
      <linearGradient id="gGreen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#00BC7D" />
        <stop offset="100%" stopColor="#009966" />
        <stop offset="0%" stopColor="#00BC7D" />
        <stop offset="100%" stopColor="#009966" />
      </linearGradient>
      <filter id="authGlow">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      <filter id="authShadow">
        <feDropShadow
          dx="0"
          dy="4"
          stdDeviation="12"
          floodColor="#000"
          floodOpacity="0.3"
        />
        <feDropShadow
          dx="0"
          dy="4"
          stdDeviation="12"
          floodColor="#000"
          floodOpacity="0.3"
        />
      </filter>
    </defs>
    <ellipse
      cx="200"
      cy="200"
      rx="160"
      ry="100"
      fill="rgba(4,133,247,0.07)"
      filter="url(#authGlow)"
    />
    <ellipse
      cx="200"
      cy="200"
      rx="160"
      ry="100"
      fill="rgba(4,133,247,0.07)"
      filter="url(#authGlow)"
    />
    <g className="auth-float-a" filter="url(#authShadow)">
      <rect
        x="90"
        y="60"
        width="200"
        height="250"
        rx="14"
        fill="url(#gc1)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="90"
        y="60"
        width="200"
        height="42"
        rx="14"
        fill="rgba(4,133,247,0.18)"
      />
      <rect
        x="90"
        y="60"
        width="200"
        height="250"
        rx="14"
        fill="url(#gc1)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="90"
        y="60"
        width="200"
        height="42"
        rx="14"
        fill="rgba(4,133,247,0.18)"
      />
      <rect x="90" y="88" width="200" height="14" fill="rgba(4,133,247,0.18)" />
      <rect
        x="104"
        y="73"
        width="56"
        height="16"
        rx="8"
        fill="rgba(4,133,247,0.35)"
        stroke="rgba(4,133,247,0.5)"
        strokeWidth="0.8"
      />
      <rect
        x="109"
        y="78"
        width="32"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.4)"
      />
      <rect
        x="238"
        y="74"
        width="36"
        height="14"
        rx="7"
        fill="rgba(0,188,125,0.25)"
        stroke="rgba(0,188,125,0.4)"
        strokeWidth="0.8"
      />
      <rect
        x="104"
        y="73"
        width="56"
        height="16"
        rx="8"
        fill="rgba(4,133,247,0.35)"
        stroke="rgba(4,133,247,0.5)"
        strokeWidth="0.8"
      />
      <rect
        x="109"
        y="78"
        width="32"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.4)"
      />
      <rect
        x="238"
        y="74"
        width="36"
        height="14"
        rx="7"
        fill="rgba(0,188,125,0.25)"
        stroke="rgba(0,188,125,0.4)"
        strokeWidth="0.8"
      />
      <circle cx="246" cy="81" r="3" fill="#00BC7D" />
      <rect
        x="104"
        y="120"
        width="18"
        height="18"
        rx="5"
        fill="rgba(4,133,247,0.25)"
      />
      <rect
        x="128"
        y="123"
        width="100"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="128"
        y="132"
        width="72"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.1)"
      />
      <circle
        cx="112"
        cy="157"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="153"
        width="80"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <rect
        x="104"
        y="120"
        width="18"
        height="18"
        rx="5"
        fill="rgba(4,133,247,0.25)"
      />
      <rect
        x="128"
        y="123"
        width="100"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="128"
        y="132"
        width="72"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.1)"
      />
      <circle
        cx="112"
        cy="157"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="153"
        width="80"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <circle cx="112" cy="176" r="7" fill="url(#gBlue)" />
      <path
        d="M109 176l2 2 4-4"
        stroke="white"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="126"
        y="172"
        width="96"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.28)"
      />
      <circle
        cx="112"
        cy="195"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="191"
        width="64"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <circle
        cx="112"
        cy="214"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="210"
        width="80"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <line
        x1="104"
        y1="235"
        x2="276"
        y2="235"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="1"
      />
      <rect
        x="104"
        y="245"
        width="44"
        height="20"
        rx="10"
        fill="rgba(0,188,125,0.22)"
        stroke="rgba(0,188,125,0.3)"
        strokeWidth="0.8"
      />
      <rect
        x="108"
        y="250"
        width="36"
        height="10"
        rx="3"
        fill="rgba(0,188,125,0.4)"
      />
      <rect
        x="154"
        y="249"
        width="60"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <rect
        x="154"
        y="258"
        width="40"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.08)"
      />
      <path
        d="M109 176l2 2 4-4"
        stroke="white"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="126"
        y="172"
        width="96"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.28)"
      />
      <circle
        cx="112"
        cy="195"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="191"
        width="64"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <circle
        cx="112"
        cy="214"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="210"
        width="80"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <line
        x1="104"
        y1="235"
        x2="276"
        y2="235"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="1"
      />
      <rect
        x="104"
        y="245"
        width="44"
        height="20"
        rx="10"
        fill="rgba(0,188,125,0.22)"
        stroke="rgba(0,188,125,0.3)"
        strokeWidth="0.8"
      />
      <rect
        x="108"
        y="250"
        width="36"
        height="10"
        rx="3"
        fill="rgba(0,188,125,0.4)"
      />
      <rect
        x="154"
        y="249"
        width="60"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <rect
        x="154"
        y="258"
        width="40"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.08)"
      />
    </g>
    <g className="auth-float-b" filter="url(#authShadow)">
      <rect
        x="302"
        y="44"
        width="130"
        height="108"
        rx="12"
        fill="url(#gc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="316"
        y="58"
        width="52"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="316"
        y="72"
        width="36"
        height="22"
        rx="7"
        fill="url(#gBlue)"
        fillOpacity="0.9"
      />
      <rect
        x="358"
        y="76"
        width="28"
        height="12"
        rx="6"
        fill="rgba(0,188,125,0.25)"
      />
      <rect
        x="361"
        y="79"
        width="22"
        height="6"
        rx="3"
        fill="rgba(0,188,125,0.5)"
      />
      <polyline
        points="316,126 328,118 340,122 352,112 364,116 376,106 388,110 400,102"
        stroke="#0485F7"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M316 126L328 118L340 122L352 112L364 116L376 106L388 110L400 102L400 140L316 140Z"
        fill="url(#gBlue)"
        fillOpacity="0.12"
      />
      <rect
        x="302"
        y="44"
        width="130"
        height="108"
        rx="12"
        fill="url(#gc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="316"
        y="58"
        width="52"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="316"
        y="72"
        width="36"
        height="22"
        rx="7"
        fill="url(#gBlue)"
        fillOpacity="0.9"
      />
      <rect
        x="358"
        y="76"
        width="28"
        height="12"
        rx="6"
        fill="rgba(0,188,125,0.25)"
      />
      <rect
        x="361"
        y="79"
        width="22"
        height="6"
        rx="3"
        fill="rgba(0,188,125,0.5)"
      />
      <polyline
        points="316,126 328,118 340,122 352,112 364,116 376,106 388,110 400,102"
        stroke="#0485F7"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M316 126L328 118L340 122L352 112L364 116L376 106L388 110L400 102L400 140L316 140Z"
        fill="url(#gBlue)"
        fillOpacity="0.12"
      />
    </g>
    <g className="auth-float-c" filter="url(#authShadow)">
      <rect
        x="22"
        y="272"
        width="152"
        height="104"
        rx="12"
        fill="url(#gc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="36"
        y="286"
        width="60"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="36"
        y="304"
        width="124"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.08)"
      />
      <rect
        x="22"
        y="272"
        width="152"
        height="104"
        rx="12"
        fill="url(#gc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="36"
        y="286"
        width="60"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="36"
        y="304"
        width="124"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.08)"
      />
      <rect x="36" y="304" width="86" height="5" rx="2.5" fill="url(#gBlue)" />
      <circle cx="44" cy="324" r="5" fill="url(#gGreen)" />
      <path
        d="M41.5 324l2 2 3.5-3.5"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M41.5 324l2 2 3.5-3.5"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="62" cy="324" r="5" fill="url(#gGreen)" />
      <path
        d="M59.5 324l2 2 3.5-3.5"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M59.5 324l2 2 3.5-3.5"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="80" cy="324" r="5" fill="url(#gBlue)" />
      <circle cx="80" cy="324" r="2.5" fill="rgba(255,255,255,0.7)" />
      <circle
        cx="98"
        cy="324"
        r="5"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
      />
      <circle
        cx="116"
        cy="324"
        r="5"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
      />
      <circle
        cx="98"
        cy="324"
        r="5"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
      />
      <circle
        cx="116"
        cy="324"
        r="5"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
      />
      <circle cx="44" cy="346" r="3.5" fill="#0485F7" fillOpacity="0.6" />
      <circle cx="44" cy="346" r="2" fill="#0485F7" />
      <rect
        x="54"
        y="343"
        width="96"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.16)"
      />
      <rect
        x="54"
        y="352"
        width="64"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.08)"
      />
      <rect
        x="54"
        y="343"
        width="96"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.16)"
      />
      <rect
        x="54"
        y="352"
        width="64"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.08)"
      />
    </g>
    <circle cx="358" cy="186" r="5" fill="#0485F7" fillOpacity="0.5" />
    <circle cx="358" cy="186" r="2.5" fill="#0485F7" />
    <circle cx="52" cy="128" r="6" fill="#00BC7D" fillOpacity="0.3" />
    <circle cx="52" cy="128" r="3" fill="#00BC7D" fillOpacity="0.7" />
    <circle cx="408" cy="296" r="4" fill="#F59E0B" fillOpacity="0.5" />
    <circle cx="56" cy="248" r="3" fill="#0485F7" fillOpacity="0.4" />
    <line
      x1="290"
      y1="175"
      x2="302"
      y2="140"
      stroke="rgba(4,133,247,0.25)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
    <line
      x1="174"
      y1="310"
      x2="174"
      y2="282"
      stroke="rgba(4,133,247,0.2)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
  </svg>
);

const StudentIllustration = () => (
  <svg
    viewBox="0 0 440 400"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full"
    style={{ maxWidth: 420 }}
  >
    <defs>
      <linearGradient id="sgc1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#122B20" />
        <stop offset="100%" stopColor="#0D2018" />
      </linearGradient>
      <linearGradient id="sgc2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
      </linearGradient>
      <linearGradient id="sgBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0485F7" />
        <stop offset="100%" stopColor="#1A52D9" />
      </linearGradient>
      <linearGradient id="sgGreen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#00BC7D" />
        <stop offset="100%" stopColor="#009966" />
      </linearGradient>
      <filter id="sglow">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      <filter id="sshadow">
        <feDropShadow
          dx="0"
          dy="4"
          stdDeviation="12"
          floodColor="#000"
          floodOpacity="0.3"
        />
      </filter>
    </defs>
    <ellipse
      cx="200"
      cy="200"
      rx="160"
      ry="100"
      fill="rgba(0,188,125,0.07)"
      filter="url(#sglow)"
    />
    <g className="auth-float-a" filter="url(#sshadow)">
      <rect
        x="90"
        y="60"
        width="200"
        height="255"
        rx="14"
        fill="url(#sgc1)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="90"
        y="60"
        width="200"
        height="42"
        rx="14"
        fill="rgba(0,188,125,0.18)"
      />
      <rect x="90" y="88" width="200" height="14" fill="rgba(0,188,125,0.18)" />
      <rect
        x="104"
        y="73"
        width="48"
        height="16"
        rx="8"
        fill="rgba(0,188,125,0.35)"
        stroke="rgba(0,188,125,0.5)"
        strokeWidth="0.8"
      />
      <rect
        x="109"
        y="78"
        width="30"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.4)"
      />
      <rect
        x="236"
        y="74"
        width="38"
        height="14"
        rx="7"
        fill="rgba(4,133,247,0.22)"
        stroke="rgba(4,133,247,0.4)"
        strokeWidth="0.8"
      />
      <rect
        x="241"
        y="78"
        width="28"
        height="6"
        rx="3"
        fill="rgba(4,133,247,0.5)"
      />
      <rect
        x="104"
        y="104"
        width="172"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.07)"
      />
      <rect x="104" y="104" width="52" height="4" rx="2" fill="url(#sgGreen)" />
      <rect
        x="104"
        y="118"
        width="152"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.22)"
      />
      <rect
        x="104"
        y="128"
        width="112"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <circle
        cx="112"
        cy="150"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="146"
        width="90"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <circle cx="112" cy="170" r="7" fill="url(#sgBlue)" />
      <path
        d="M109 170l2 2 4-4"
        stroke="white"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="126"
        y="166"
        width="100"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.30)"
      />
      <circle
        cx="112"
        cy="190"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="186"
        width="76"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <circle
        cx="112"
        cy="210"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="206"
        width="86"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <line
        x1="104"
        y1="230"
        x2="276"
        y2="230"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth="1"
      />
      <rect
        x="104"
        y="240"
        width="60"
        height="24"
        rx="12"
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="0.8"
      />
      <rect
        x="112"
        y="248"
        width="28"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.18)"
      />
      <rect
        x="176"
        y="240"
        width="80"
        height="24"
        rx="12"
        fill="url(#sgBlue)"
        fillOpacity="0.9"
      />
      <rect
        x="190"
        y="248"
        width="36"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.5)"
      />
      <path
        d="M238 253l3 3-3 3"
        stroke="white"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <g className="auth-float-b" filter="url(#sshadow)">
      <rect
        x="302"
        y="44"
        width="130"
        height="112"
        rx="12"
        fill="url(#sgc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="316"
        y="58"
        width="54"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="316"
        y="72"
        width="44"
        height="28"
        rx="8"
        fill="url(#sgBlue)"
        fillOpacity="0.9"
      />
      <rect
        x="321"
        y="78"
        width="34"
        height="16"
        rx="4"
        fill="rgba(255,255,255,0.28)"
      />
      <rect
        x="366"
        y="72"
        width="28"
        height="16"
        rx="8"
        fill="rgba(0,188,125,0.28)"
        stroke="rgba(0,188,125,0.45)"
        strokeWidth="0.8"
      />
      <rect
        x="371"
        y="77"
        width="18"
        height="6"
        rx="3"
        fill="rgba(0,188,125,0.6)"
      />
      <rect
        x="366"
        y="93"
        width="26"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.16)"
      />
      <polyline
        points="316,126 328,118 340,122 352,112 364,116 376,106 388,110 400,104"
        stroke="#00BC7D"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M316 126L328 118L340 122L352 112L364 116L376 106L388 110L400 104L400 144L316 144Z"
        fill="url(#sgGreen)"
        fillOpacity="0.10"
      />
    </g>
    <g className="auth-float-c" filter="url(#sshadow)">
      <rect
        x="22"
        y="272"
        width="158"
        height="108"
        rx="12"
        fill="url(#sgc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="36"
        y="286"
        width="58"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <circle cx="40" cy="312" r="7" fill="url(#sgGreen)" />
      <path
        d="M37.5 312l2 2 3-3"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="312" r="7" fill="url(#sgGreen)" />
      <path
        d="M57.5 312l2 2 3-3"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="80" cy="312" r="7" fill="url(#sgGreen)" />
      <path
        d="M77.5 312l2 2 3-3"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="312" r="7" fill="url(#sgBlue)" />
      <circle cx="100" cy="312" r="2.5" fill="rgba(255,255,255,0.8)" />
      <circle
        cx="120"
        cy="312"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.2"
      />
      <circle
        cx="140"
        cy="312"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.2"
      />
      <circle
        cx="160"
        cy="312"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.2"
      />
      <circle cx="36" cy="336" r="3.5" fill="#00BC7D" fillOpacity="0.6" />
      <circle cx="36" cy="336" r="2" fill="#00BC7D" />
      <rect
        x="46"
        y="333"
        width="90"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.16)"
      />
      <rect
        x="46"
        y="342"
        width="60"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.08)"
      />
    </g>
    <circle cx="358" cy="186" r="5" fill="#00BC7D" fillOpacity="0.5" />
    <circle cx="358" cy="186" r="2.5" fill="#00BC7D" />
    <circle cx="52" cy="128" r="6" fill="#0485F7" fillOpacity="0.3" />
    <circle cx="52" cy="128" r="3" fill="#0485F7" fillOpacity="0.7" />
    <circle cx="408" cy="296" r="4" fill="#F59E0B" fillOpacity="0.5" />
    <line
      x1="290"
      y1="175"
      x2="302"
      y2="140"
      stroke="rgba(0,188,125,0.2)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
    <line
      x1="180"
      y1="315"
      x2="180"
      y2="288"
      stroke="rgba(0,188,125,0.2)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
    <line
      x1="290"
      y1="175"
      x2="302"
      y2="140"
      stroke="rgba(4,133,247,0.25)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
    <line
      x1="174"
      y1="310"
      x2="174"
      y2="282"
      stroke="rgba(4,133,247,0.2)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
  </svg>
);

const StudentIllustration = () => (
  <svg
    viewBox="0 0 440 400"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full"
    style={{ maxWidth: 420 }}
  >
    <defs>
      <linearGradient id="sgc1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#122B20" />
        <stop offset="100%" stopColor="#0D2018" />
      </linearGradient>
      <linearGradient id="sgc2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
      </linearGradient>
      <linearGradient id="sgBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0485F7" />
        <stop offset="100%" stopColor="#1A52D9" />
      </linearGradient>
      <linearGradient id="sgGreen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#00BC7D" />
        <stop offset="100%" stopColor="#009966" />
      </linearGradient>
      <filter id="sglow">
        <feGaussianBlur stdDeviation="8" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      <filter id="sshadow">
        <feDropShadow
          dx="0"
          dy="4"
          stdDeviation="12"
          floodColor="#000"
          floodOpacity="0.3"
        />
      </filter>
    </defs>
    <ellipse
      cx="200"
      cy="200"
      rx="160"
      ry="100"
      fill="rgba(0,188,125,0.07)"
      filter="url(#sglow)"
    />
    <g className="auth-float-a" filter="url(#sshadow)">
      <rect
        x="90"
        y="60"
        width="200"
        height="255"
        rx="14"
        fill="url(#sgc1)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="90"
        y="60"
        width="200"
        height="42"
        rx="14"
        fill="rgba(0,188,125,0.18)"
      />
      <rect x="90" y="88" width="200" height="14" fill="rgba(0,188,125,0.18)" />
      <rect
        x="104"
        y="73"
        width="48"
        height="16"
        rx="8"
        fill="rgba(0,188,125,0.35)"
        stroke="rgba(0,188,125,0.5)"
        strokeWidth="0.8"
      />
      <rect
        x="109"
        y="78"
        width="30"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.4)"
      />
      <rect
        x="236"
        y="74"
        width="38"
        height="14"
        rx="7"
        fill="rgba(4,133,247,0.22)"
        stroke="rgba(4,133,247,0.4)"
        strokeWidth="0.8"
      />
      <rect
        x="241"
        y="78"
        width="28"
        height="6"
        rx="3"
        fill="rgba(4,133,247,0.5)"
      />
      <rect
        x="104"
        y="104"
        width="172"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.07)"
      />
      <rect x="104" y="104" width="52" height="4" rx="2" fill="url(#sgGreen)" />
      <rect
        x="104"
        y="118"
        width="152"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.22)"
      />
      <rect
        x="104"
        y="128"
        width="112"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <circle
        cx="112"
        cy="150"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="146"
        width="90"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <circle cx="112" cy="170" r="7" fill="url(#sgBlue)" />
      <path
        d="M109 170l2 2 4-4"
        stroke="white"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="126"
        y="166"
        width="100"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.30)"
      />
      <circle
        cx="112"
        cy="190"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="186"
        width="76"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <circle
        cx="112"
        cy="210"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.2"
      />
      <rect
        x="126"
        y="206"
        width="86"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.12)"
      />
      <line
        x1="104"
        y1="230"
        x2="276"
        y2="230"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth="1"
      />
      <rect
        x="104"
        y="240"
        width="60"
        height="24"
        rx="12"
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="0.8"
      />
      <rect
        x="112"
        y="248"
        width="28"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.18)"
      />
      <rect
        x="176"
        y="240"
        width="80"
        height="24"
        rx="12"
        fill="url(#sgBlue)"
        fillOpacity="0.9"
      />
      <rect
        x="190"
        y="248"
        width="36"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.5)"
      />
      <path
        d="M238 253l3 3-3 3"
        stroke="white"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <g className="auth-float-b" filter="url(#sshadow)">
      <rect
        x="302"
        y="44"
        width="130"
        height="112"
        rx="12"
        fill="url(#sgc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="316"
        y="58"
        width="54"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="316"
        y="72"
        width="44"
        height="28"
        rx="8"
        fill="url(#sgBlue)"
        fillOpacity="0.9"
      />
      <rect
        x="321"
        y="78"
        width="34"
        height="16"
        rx="4"
        fill="rgba(255,255,255,0.28)"
      />
      <rect
        x="366"
        y="72"
        width="28"
        height="16"
        rx="8"
        fill="rgba(0,188,125,0.28)"
        stroke="rgba(0,188,125,0.45)"
        strokeWidth="0.8"
      />
      <rect
        x="371"
        y="77"
        width="18"
        height="6"
        rx="3"
        fill="rgba(0,188,125,0.6)"
      />
      <rect
        x="366"
        y="93"
        width="26"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.16)"
      />
      <polyline
        points="316,126 328,118 340,122 352,112 364,116 376,106 388,110 400,104"
        stroke="#00BC7D"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M316 126L328 118L340 122L352 112L364 116L376 106L388 110L400 104L400 144L316 144Z"
        fill="url(#sgGreen)"
        fillOpacity="0.10"
      />
    </g>
    <g className="auth-float-c" filter="url(#sshadow)">
      <rect
        x="22"
        y="272"
        width="158"
        height="108"
        rx="12"
        fill="url(#sgc2)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <rect
        x="36"
        y="286"
        width="58"
        height="6"
        rx="3"
        fill="rgba(255,255,255,0.2)"
      />
      <circle cx="40" cy="312" r="7" fill="url(#sgGreen)" />
      <path
        d="M37.5 312l2 2 3-3"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="312" r="7" fill="url(#sgGreen)" />
      <path
        d="M57.5 312l2 2 3-3"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="80" cy="312" r="7" fill="url(#sgGreen)" />
      <path
        d="M77.5 312l2 2 3-3"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="312" r="7" fill="url(#sgBlue)" />
      <circle cx="100" cy="312" r="2.5" fill="rgba(255,255,255,0.8)" />
      <circle
        cx="120"
        cy="312"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.2"
      />
      <circle
        cx="140"
        cy="312"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.2"
      />
      <circle
        cx="160"
        cy="312"
        r="7"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.2"
      />
      <circle cx="36" cy="336" r="3.5" fill="#00BC7D" fillOpacity="0.6" />
      <circle cx="36" cy="336" r="2" fill="#00BC7D" />
      <rect
        x="46"
        y="333"
        width="90"
        height="5"
        rx="2.5"
        fill="rgba(255,255,255,0.16)"
      />
      <rect
        x="46"
        y="342"
        width="60"
        height="4"
        rx="2"
        fill="rgba(255,255,255,0.08)"
      />
    </g>
    <circle cx="358" cy="186" r="5" fill="#00BC7D" fillOpacity="0.5" />
    <circle cx="358" cy="186" r="2.5" fill="#00BC7D" />
    <circle cx="52" cy="128" r="6" fill="#0485F7" fillOpacity="0.3" />
    <circle cx="52" cy="128" r="3" fill="#0485F7" fillOpacity="0.7" />
    <circle cx="408" cy="296" r="4" fill="#F59E0B" fillOpacity="0.5" />
    <line
      x1="290"
      y1="175"
      x2="302"
      y2="140"
      stroke="rgba(0,188,125,0.2)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
    <line
      x1="180"
      y1="315"
      x2="180"
      y2="288"
      stroke="rgba(0,188,125,0.2)"
      strokeWidth="1"
      strokeDasharray="3 5"
    />
  </svg>
);

const panelVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 24 : -24, opacity: 0 }),
  center: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.2,
      ease: "easeOut",
      staggerChildren: 0.055,
      delayChildren: 0.04,
    },
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -24 : 24,
    opacity: 0,
    transition: { duration: 0.14, ease: "easeIn" },
  }),
} satisfies Variants;
} satisfies Variants;

const fieldVariants = {
  enter: { opacity: 0, y: 10 },
  center: { opacity: 1, y: 0, transition: { duration: 0.22, ease: "easeOut" } },
} satisfies Variants;
} satisfies Variants;

const Auth: React.FC<AuthProps> = ({
  defaultTab = "login",
  defaultRole = "teacher",
}) => {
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

  useEffect(() => {
    const fromUrl = parsePortalRole(searchParams.get("role"));
    if (fromUrl) {
      setActiveRole(fromUrl);
      return;
    }
    navigate(authPath(activeTab, activeRole), { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync URL once when role query is missing
  }, [searchParams]);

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
      classCode: "",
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
      navigate(getHomePathForRole(user.role));
    } catch (err) {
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
      navigate(getHomePathForRole(user.role));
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
      {/* ═══ LEFT PANEL ═══ */}
      <div
        className="auth-left-panel hidden lg:flex flex-col p-12 justify-between relative overflow-hidden"
        style={{
          background: "#0C1220",
          transition: "background 0.5s ease",
        }}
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

        {/* Teacher content */}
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
        {/* Teacher content */}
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
            {/* sliding indicator */}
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

          {/* ── Panels ── */}
          <div className="relative">
            <AnimatePresence mode="wait" custom={tabDir} initial={false}>
              {activeRole === "teacher" && activeTab === "login" ? (
              {activeRole === "teacher" && activeTab === "login" ? (
                <motion.div
                  key="teacher-login"
                  key="teacher-login"
                  custom={tabDir}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {/* ── LOGIN ── */}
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
                    {/* Email */}
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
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
                      {le.email && (
                        <p className="text-[12px] text-[#EF4444] flex items-center gap-1">
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <circle
                              cx="6"
                              cy="6"
                              r="5"
                              stroke="currentColor"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M6 4v3M6 8.5v.5"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <circle
                              cx="6"
                              cy="6"
                              r="5"
                              stroke="currentColor"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M6 4v3M6 8.5v.5"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                          {le.email.message}
                        </p>
                      )}
                    </motion.div>

                    {/* Password */}
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                      <label className={labelBase}>
                        Password{" "}
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                      </label>
                      <div
                        className={`auth-input-group-wrap ${le.password ? "is-error" : ""}`}
                      >
                        <Controller
                          control={loginForm.control}
                          name="password"
                          render={({ field }) => (
                            <InputGroup className="w-full">
                              <InputGroup.Prefix>
                                <Lock size={15} color="#8A8D96" />
                              </InputGroup.Prefix>
                              <InputGroup.Input
                                {...field}
                                className={inputBase}
                                placeholder="Your password"
                                type={showLoginPw ? "text" : "password"}
                                autoComplete="current-password"
                              />
                              <InputGroup.Suffix>
                                <button
                                  type="button"
                                  className="w-[22px] h-[22px] rounded-[5px] flex items-center justify-center text-[#8A8D96] hover:text-[#111218] hover:bg-[#F4F5F7] transition-colors"
                                  onClick={() => setShowLoginPw((v) => !v)}
                                  aria-label={
                                    showLoginPw
                                      ? "Hide password"
                                      : "Show password"
                                  }
                                  aria-label={
                                    showLoginPw
                                      ? "Hide password"
                                      : "Show password"
                                  }
                                >
                                  {showLoginPw ? (
                                    <Eye size={14} />
                                  ) : (
                                    <EyeOff size={14} />
                                  )}
                                  {showLoginPw ? (
                                    <Eye size={14} />
                                  ) : (
                                    <EyeOff size={14} />
                                  )}
                                </button>
                              </InputGroup.Suffix>
                            </InputGroup>
                          )}
                        />
                      </div>
                      {le.password && (
                        <p className="text-[12px] text-[#EF4444] flex items-center gap-1">
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <circle
                              cx="6"
                              cy="6"
                              r="5"
                              stroke="currentColor"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M6 4v3M6 8.5v.5"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <circle
                              cx="6"
                              cy="6"
                              r="5"
                              stroke="currentColor"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M6 4v3M6 8.5v.5"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                          {le.password.message}
                        </p>
                      )}
                    </motion.div>

                    {/* Remember + Forgot */}
                    <motion.div
                      variants={fieldVariants}
                      className="flex items-center justify-between"
                    >
                    <motion.div
                      variants={fieldVariants}
                      className="flex items-center justify-between"
                    >
                      <label
                        className="flex items-center gap-2 cursor-pointer select-none"
                        onClick={() => setRememberMe((v) => !v)}
                      >
                        <div
                          className="w-4 h-4 rounded-[4px] flex items-center justify-center flex-shrink-0 transition-all duration-150"
                          style={{
                            background: rememberMe ? "#0485F7" : "#fff",
                            boxShadow: rememberMe
                              ? "none"
                              : "0 0 0 1px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)",
                          }}
                        >
                          {rememberMe && (
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 10 10"
                              fill="none"
                            >
                              <path
                                d="M2 5l2 2 4-4"
                                stroke="white"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 10 10"
                              fill="none"
                            >
                              <path
                                d="M2 5l2 2 4-4"
                                stroke="white"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </div>
                        <span className="text-[13px] text-[#5C5E64]">
                          Keep me signed in
                        </span>
                        <span className="text-[13px] text-[#5C5E64]">
                          Keep me signed in
                        </span>
                      </label>
                      <Link
                        to="/forgot-password"
                        className="text-[13px] font-medium text-[#0485F7] hover:text-[#0162DD] transition-colors"
                      >
                        Forgot password?
                      </Link>
                    </motion.div>

                    {/* Submit */}
                    <motion.div variants={fieldVariants}>
                      <Button
                        type="submit"
                        className="w-full h-[42px] text-[14px] font-semibold text-white"
                        style={{
                          background: "#0485F7",
                          borderRadius: 24,
                          boxShadow:
                            "0 1px 2px rgba(0,0,0,0.1), 0 4px 12px rgba(4,133,247,0.32)",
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

                    {/* Error */}
                    <AnimatePresence mode="popLayout">
                      {loginError && (
                        <motion.p
                          key="login-err"
                          className="text-center text-[13px] text-[#EF4444]"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                        >
                          {loginError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </form>

                  {/* Divider */}
                  <motion.div
                    variants={fieldVariants}
                    className="flex items-center gap-2.5 my-5 text-[11px] font-medium uppercase"
                    style={{ color: "#8A8D96", letterSpacing: "0.5px" }}
                  >
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                    or continue with
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                  </motion.div>

                  {/* Google */}
                  <motion.div variants={fieldVariants}>
                    <Button
                      as="a"
                      href={configs.googleAuthUrl}
                      variant="primary"
                      variant="primary"
                      className="w-full h-[40px] text-[14px] font-medium text-[#111218] bg-white"
                      style={{
                        borderRadius: 24,
                        boxShadow:
                          "0 0 0 1px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)",
                        boxShadow:
                          "0 0 0 1px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)",
                      }}
                      startContent={<GoogleIcon />}
                    >
                      Continue with Google
                    </Button>
                  </motion.div>
                </motion.div>
              ) : activeRole === "teacher" && activeTab === "signup" ? (
              ) : activeRole === "teacher" && activeTab === "signup" ? (
                <motion.div
                  key="teacher-signup"
                  key="teacher-signup"
                  custom={tabDir}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {/* ── TEACHER SIGN UP ── */}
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
                    {/* First + Last name row */}
                    <motion.div
                      variants={fieldVariants}
                      className="grid grid-cols-2 gap-3"
                    >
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
                        {se.firstName && (
                          <p className="text-[12px] text-[#EF4444]">
                            {se.firstName.message}
                          </p>
                          <p className="text-[12px] text-[#EF4444]">
                            {se.firstName.message}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className={labelBase}>
                          Last name{" "}
                          <span className="text-[#FF383C] text-[12px] ml-0.5">
                            *
                          </span>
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
                        {se.lastName && (
                          <p className="text-[12px] text-[#EF4444]">
                            {se.lastName.message}
                          </p>
                          <p className="text-[12px] text-[#EF4444]">
                            {se.lastName.message}
                          </p>
                        )}
                      </div>
                    </motion.div>

                    {/* Email */}
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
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
                      {se.email && (
                        <p className="text-[12px] text-[#EF4444] flex items-center gap-1">
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <circle
                              cx="6"
                              cy="6"
                              r="5"
                              stroke="currentColor"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M6 4v3M6 8.5v.5"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <circle
                              cx="6"
                              cy="6"
                              r="5"
                              stroke="currentColor"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M6 4v3M6 8.5v.5"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                          {se.email.message}
                        </p>
                      )}
                    </motion.div>

                    {/* Password + strength */}
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                    <motion.div
                      variants={fieldVariants}
                      className="flex flex-col gap-1.5"
                    >
                      <label className={labelBase}>
                        Password{" "}
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                        <span className="text-[#FF383C] text-[12px] ml-0.5">
                          *
                        </span>
                      </label>
                      <div
                        className={`auth-input-group-wrap ${se.password ? "is-error" : ""}`}
                      >
                        <Controller
                          control={signupForm.control}
                          name="password"
                          render={({ field }) => (
                            <InputGroup className="w-full">
                              <InputGroup.Prefix>
                                <Lock size={15} color="#8A8D96" />
                              </InputGroup.Prefix>
                              <InputGroup.Input
                                {...field}
                                className={inputBase}
                                placeholder="Min. 8 characters"
                                type={showSignupPw ? "text" : "password"}
                                autoComplete="new-password"
                                onChange={(e) => {
                                  field.onChange(e);
                                  setPwStrength(calcStrength(e.target.value));
                                }}
                              />
                              <InputGroup.Suffix>
                                <button
                                  type="button"
                                  className="w-[22px] h-[22px] rounded-[5px] flex items-center justify-center text-[#8A8D96] hover:text-[#111218] hover:bg-[#F4F5F7] transition-colors"
                                  onClick={() => setShowSignupPw((v) => !v)}
                                  aria-label={
                                    showSignupPw
                                      ? "Hide password"
                                      : "Show password"
                                  }
                                  aria-label={
                                    showSignupPw
                                      ? "Hide password"
                                      : "Show password"
                                  }
                                >
                                  {showSignupPw ? (
                                    <Eye size={14} />
                                  ) : (
                                    <EyeOff size={14} />
                                  )}
                                  {showSignupPw ? (
                                    <Eye size={14} />
                                  ) : (
                                    <EyeOff size={14} />
                                  )}
                                </button>
                              </InputGroup.Suffix>
                            </InputGroup>
                          )}
                        />
                      </div>
                      {/* Password strength meter */}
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
                            <p className="text-[12px] text-[#EF4444] flex items-center gap-1">
                              <svg
                                width="11"
                                height="11"
                                viewBox="0 0 12 12"
                                fill="none"
                              >
                                <circle
                                  cx="6"
                                  cy="6"
                                  r="5"
                                  stroke="currentColor"
                                  strokeWidth="1.2"
                                />
                                <path
                                  d="M6 4v3M6 8.5v.5"
                                  stroke="currentColor"
                                  strokeWidth="1.3"
                                  strokeLinecap="round"
                                />
                              <svg
                                width="11"
                                height="11"
                                viewBox="0 0 12 12"
                                fill="none"
                              >
                                <circle
                                  cx="6"
                                  cy="6"
                                  r="5"
                                  stroke="currentColor"
                                  strokeWidth="1.2"
                                />
                                <path
                                  d="M6 4v3M6 8.5v.5"
                                  stroke="currentColor"
                                  strokeWidth="1.3"
                                  strokeLinecap="round"
                                />
                              </svg>
                              {se.password.message}
                            </p>
                          )}
                        </div>
                      )}
                    </motion.div>

                    {/* Terms agreement */}
                    <motion.div variants={fieldVariants}>
                      <label
                        className="flex items-start gap-2 py-1 cursor-pointer select-none"
                        onClick={() => setAgreedTerms((v) => !v)}
                      >
                        <div
                          className="w-4 h-4 rounded-[4px] flex items-center justify-center flex-shrink-0 mt-0.5 transition-all duration-150"
                          style={{
                            background: agreedTerms ? "#0485F7" : "#fff",
                            boxShadow: agreedTerms
                              ? "none"
                              : "0 0 0 1px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)",
                          }}
                        >
                          {agreedTerms && (
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 10 10"
                              fill="none"
                            >
                              <path
                                d="M2 5l2 2 4-4"
                                stroke="white"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 10 10"
                              fill="none"
                            >
                              <path
                                d="M2 5l2 2 4-4"
                                stroke="white"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </div>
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
                      </label>
                    </motion.div>

                    {/* Submit */}
                    <motion.div variants={fieldVariants}>
                      <Button
                        type="submit"
                        className="w-full h-[42px] text-[14px] font-semibold text-white"
                        style={{
                          background: "#0485F7",
                          borderRadius: 24,
                          boxShadow:
                            "0 1px 2px rgba(0,0,0,0.1), 0 4px 12px rgba(4,133,247,0.32)",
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

                    {/* Error */}
                    <AnimatePresence mode="popLayout">
                      {signupError && (
                        <motion.p
                          key="signup-err"
                          className="text-center text-[13px] text-[#EF4444]"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                        >
                          {signupError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </form>

                  {/* Divider */}
                  <motion.div
                    variants={fieldVariants}
                    className="flex items-center gap-2.5 my-5 text-[11px] font-medium uppercase"
                    style={{ color: "#8A8D96", letterSpacing: "0.5px" }}
                  >
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                    or sign up with
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                  </motion.div>

                  {/* Google */}
                  <motion.div variants={fieldVariants}>
                    <Button
                      as="a"
                      href={configs.googleAuthUrl}
                      variant="primary"
                      variant="primary"
                      className="w-full h-[40px] text-[14px] font-medium text-[#111218] bg-white"
                      style={{
                        borderRadius: 24,
                        boxShadow:
                          "0 0 0 1px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)",
                        boxShadow:
                          "0 0 0 1px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)",
                      }}
                      startContent={<GoogleIcon />}
                    >
                      Continue with Google
                    </Button>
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
                      {sle.email && (
                        <p className="text-[12px] text-[#EF4444] flex items-center gap-1">
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <circle
                              cx="6"
                              cy="6"
                              r="5"
                              stroke="currentColor"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M6 4v3M6 8.5v.5"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                          {sle.email.message}
                        </p>
                      )}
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
                      <div
                        className={`auth-input-group-wrap ${sle.password ? "is-error" : ""}`}
                      >
                        <Controller
                          control={studentLoginForm.control}
                          name="password"
                          render={({ field }) => (
                            <InputGroup className="w-full">
                              <InputGroup.Prefix>
                                <Lock size={15} color="#8A8D96" />
                              </InputGroup.Prefix>
                              <InputGroup.Input
                                {...field}
                                className={inputBase}
                                placeholder="Your password"
                                type={showStudentLoginPw ? "text" : "password"}
                                autoComplete="current-password"
                              />
                              <InputGroup.Suffix>
                                <button
                                  type="button"
                                  className="w-[22px] h-[22px] rounded-[5px] flex items-center justify-center text-[#8A8D96] hover:text-[#111218] hover:bg-[#F4F5F7] transition-colors"
                                  onClick={() =>
                                    setShowStudentLoginPw((v) => !v)
                                  }
                                  aria-label={
                                    showStudentLoginPw ? "Hide" : "Show"
                                  }
                                >
                                  {showStudentLoginPw ? (
                                    <Eye size={14} />
                                  ) : (
                                    <EyeOff size={14} />
                                  )}
                                </button>
                              </InputGroup.Suffix>
                            </InputGroup>
                          )}
                        />
                      </div>
                      {sle.password && (
                        <p className="text-[12px] text-[#EF4444] flex items-center gap-1">
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <circle
                              cx="6"
                              cy="6"
                              r="5"
                              stroke="currentColor"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M6 4v3M6 8.5v.5"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                          {sle.password.message}
                        </p>
                      )}
                    </motion.div>

                    <motion.div
                      variants={fieldVariants}
                      className="flex items-center justify-between"
                    >
                      <label
                        className="flex items-center gap-2 cursor-pointer select-none"
                        onClick={() => setStudentRememberMe((v) => !v)}
                      >
                        <div
                          className="w-4 h-4 rounded-[4px] flex items-center justify-center flex-shrink-0 transition-all duration-150"
                          style={{
                            background: studentRememberMe ? "#00BC7D" : "#fff",
                            boxShadow: studentRememberMe
                              ? "none"
                              : "0 0 0 1px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)",
                          }}
                        >
                          {studentRememberMe && (
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 10 10"
                              fill="none"
                            >
                              <path
                                d="M2 5l2 2 4-4"
                                stroke="white"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </div>
                        <span className="text-[13px] text-[#5C5E64]">
                          Keep me signed in
                        </span>
                      </label>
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

                    <AnimatePresence mode="popLayout">
                      {studentLoginError && (
                        <motion.p
                          key="stu-login-err"
                          className="text-center text-[13px] text-[#EF4444]"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                        >
                          {studentLoginError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </form>

                  <motion.div
                    variants={fieldVariants}
                    className="flex items-center gap-2.5 my-5 text-[11px] font-medium uppercase"
                    style={{ color: "#8A8D96", letterSpacing: "0.5px" }}
                  >
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                    or continue with
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                  </motion.div>
                  <motion.div variants={fieldVariants}>
                    <Button
                      as="a"
                      href={configs.googleAuthUrl}
                      variant="primary"
                      className="w-full h-[40px] text-[14px] font-medium text-[#111218] bg-white"
                      style={{
                        borderRadius: 24,
                        boxShadow:
                          "0 0 0 1px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)",
                      }}
                      startContent={<GoogleIcon />}
                    >
                      Continue with Google
                    </Button>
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
                    onSubmit={studentSignupForm.handleSubmit(handleSignupSubmit)}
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
                        {sse.firstName && (
                          <p className="text-[12px] text-[#EF4444]">
                            {sse.firstName.message}
                          </p>
                        )}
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
                        {sse.lastName && (
                          <p className="text-[12px] text-[#EF4444]">
                            {sse.lastName.message}
                          </p>
                        )}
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
                      {sse.email && (
                        <p className="text-[12px] text-[#EF4444] flex items-center gap-1">
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <circle
                              cx="6"
                              cy="6"
                              r="5"
                              stroke="currentColor"
                              strokeWidth="1.2"
                            />
                            <path
                              d="M6 4v3M6 8.5v.5"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                          {sse.email.message}
                        </p>
                      )}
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
                      <div
                        className={`auth-input-group-wrap ${sse.password ? "is-error" : ""}`}
                      >
                        <Controller
                          control={studentSignupForm.control}
                          name="password"
                          render={({ field }) => (
                            <InputGroup className="w-full">
                              <InputGroup.Prefix>
                                <Lock size={15} color="#8A8D96" />
                              </InputGroup.Prefix>
                              <InputGroup.Input
                                {...field}
                                className={inputBase}
                                placeholder="Min. 8 characters"
                                type={showStudentSignupPw ? "text" : "password"}
                                autoComplete="new-password"
                                onChange={(e) => {
                                  field.onChange(e);
                                  setStudentPwStrength(
                                    calcStrength(e.target.value),
                                  );
                                }}
                              />
                              <InputGroup.Suffix>
                                <button
                                  type="button"
                                  className="w-[22px] h-[22px] rounded-[5px] flex items-center justify-center text-[#8A8D96] hover:text-[#111218] hover:bg-[#F4F5F7] transition-colors"
                                  onClick={() =>
                                    setShowStudentSignupPw((v) => !v)
                                  }
                                  aria-label={
                                    showStudentSignupPw ? "Hide" : "Show"
                                  }
                                >
                                  {showStudentSignupPw ? (
                                    <Eye size={14} />
                                  ) : (
                                    <EyeOff size={14} />
                                  )}
                                </button>
                              </InputGroup.Suffix>
                            </InputGroup>
                          )}
                        />
                      </div>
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
                            <p className="text-[12px] text-[#EF4444] flex items-center gap-1">
                              <svg
                                width="11"
                                height="11"
                                viewBox="0 0 12 12"
                                fill="none"
                              >
                                <circle
                                  cx="6"
                                  cy="6"
                                  r="5"
                                  stroke="currentColor"
                                  strokeWidth="1.2"
                                />
                                <path
                                  d="M6 4v3M6 8.5v.5"
                                  stroke="currentColor"
                                  strokeWidth="1.3"
                                  strokeLinecap="round"
                                />
                              </svg>
                              {sse.password.message}
                            </p>
                          )}
                        </div>
                      )}
                    </motion.div>

                    {/* Terms */}
                    <motion.div variants={fieldVariants}>
                      <label
                        className="flex items-start gap-2 py-1 cursor-pointer select-none"
                        onClick={() => setStudentAgreedTerms((v) => !v)}
                      >
                        <div
                          className="w-4 h-4 rounded-[4px] flex items-center justify-center flex-shrink-0 mt-0.5 transition-all duration-150"
                          style={{
                            background: studentAgreedTerms ? "#00BC7D" : "#fff",
                            boxShadow: studentAgreedTerms
                              ? "none"
                              : "0 0 0 1px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)",
                          }}
                        >
                          {studentAgreedTerms && (
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 10 10"
                              fill="none"
                            >
                              <path
                                d="M2 5l2 2 4-4"
                                stroke="white"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </div>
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
                      </label>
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

                    <AnimatePresence mode="popLayout">
                      {studentSignupError && (
                        <motion.p
                          key="stu-signup-err"
                          className="text-center text-[13px] text-[#EF4444]"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                        >
                          {studentSignupError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </form>

                  <motion.div
                    variants={fieldVariants}
                    className="flex items-center gap-2.5 my-5 text-[11px] font-medium uppercase"
                    style={{ color: "#8A8D96", letterSpacing: "0.5px" }}
                  >
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                    or sign up with
                    <div
                      className="flex-1 h-px"
                      style={{ background: "#E4E5E9" }}
                    />
                  </motion.div>
                  <motion.div variants={fieldVariants}>
                    <Button
                      as="a"
                      href={configs.googleAuthUrl}
                      variant="primary"
                      className="w-full h-[40px] text-[14px] font-medium text-[#111218] bg-white"
                      style={{
                        borderRadius: 24,
                        boxShadow:
                          "0 0 0 1px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)",
                      }}
                      startContent={<GoogleIcon />}
                    >
                      Continue with Google
                    </Button>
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
