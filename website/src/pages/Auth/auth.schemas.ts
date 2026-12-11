import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Enter your email"),
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z.object({
  firstName: z.string().min(1, "Required"),
  lastName: z.string().min(1, "Required"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "At least 8 characters required"),
});

export const studentSignupSchema = z.object({
  firstName: z.string().min(1, "Required"),
  lastName: z.string().min(1, "Required"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "At least 8 characters required"),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type SignupValues = z.infer<typeof signupSchema>;
export type StudentSignupValues = z.infer<typeof studentSignupSchema>;
