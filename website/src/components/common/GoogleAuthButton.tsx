import { Button } from "@heroui/react";
import GoogleIcon from "@/components/svg/GoogleIcon";
import { configs } from "@/configs";

export default function GoogleAuthButton() {
  return (
    <Button
      variant="primary"
      onPress={() => window.location.assign(configs.googleAuthUrl)}
      className="w-full h-[40px] text-[14px] font-medium text-[#111218] bg-white"
      style={{
        borderRadius: 24,
        boxShadow: "0 0 0 1px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)",
      }}
    >
      <span className="flex items-center justify-center gap-2">
        <GoogleIcon />
        Continue with Google
      </span>
    </Button>
  );
}
