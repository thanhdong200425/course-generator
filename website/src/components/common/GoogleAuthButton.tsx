import { Button } from "@heroui/react";
import GoogleIcon from "@/components/svg/GoogleIcon";
import { configs } from "@/configs";
import type { UserRole } from "@/types/models/user.model";

interface GoogleAuthButtonProps {
  /**
   * Portal role the user is signing in as. Forwarded to the backend as a query
   * param so a brand-new Google account is created with the correct role.
   */
  role?: UserRole;
  label?: string;
}

export default function GoogleAuthButton({
  role,
  label,
}: GoogleAuthButtonProps) {
  const handlePress = () => {
    const base = configs.googleAuthUrl;
    const url =
      role && base && base !== "#"
        ? `${base}?role=${encodeURIComponent(role)}`
        : base;
    window.location.assign(url);
  };

  return (
    <Button
      variant="primary"
      onPress={handlePress}
      className="w-full h-[40px] text-[14px] font-medium text-[#111218] bg-white"
      style={{
        borderRadius: 24,
        boxShadow: "0 0 0 1px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)",
      }}
    >
      <span className="flex items-center justify-center gap-2">
        <GoogleIcon />
        {label ?? "Continue with Google"}
      </span>
    </Button>
  );
}
