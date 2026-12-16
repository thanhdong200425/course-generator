export type AuthPortalRole = "teacher" | "student";

export type ApiErrorResponse = {
  response?: { status: number; data: { message?: string | string[] } };
};

export interface AuthProps {
  defaultTab?: "login" | "signup";
  defaultRole?: "teacher" | "student";
}
