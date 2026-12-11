import { useState } from "react";
import { Modal, Button } from "@heroui/react";
import { useTranslation, Trans } from "react-i18next";

const SELECT_BG_IMG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%238A8D96' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")";

interface InviteModalProps {
  open: boolean;
  onClose: () => void;
}

export default function InviteModal({ open, onClose }: InviteModalProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Student");
  const [sent, setSent] = useState(false);

  const ROLE_LABEL_KEY: Record<string, string> = {
    Student: "adminUsers.role.student",
    Teacher: "adminUsers.role.teacher",
    Admin: "adminUsers.role.admin",
  };

  function handleClose() {
    setEmail("");
    setRole("Student");
    setSent(false);
    onClose();
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  }

  return (
    <Modal.Root
      isOpen={open}
      onOpenChange={(v: boolean) => {
        if (!v) handleClose();
      }}
    >
      <Modal.Backdrop isDismissable className="bg-black/[0.28]">
        <Modal.Container size="md" placement="center">
          <Modal.Dialog className="p-0! rounded-[20px]!bg-white!shadow-[0_8px_40px_rgba(0,0,0,0.18)] max-w-[440px]">
            {/* Head */}
            <div className="pt-6 px-6 flex justify-between items-start">
              <div>
                <div
                  className="font-bold text-[18px] tracking-[-0.3px] text-[#111218]"
                  style={{ fontFamily: "'Work Sans', sans-serif" }}
                >
                  {t("adminUsers.invite.title")}
                </div>
                {!sent && (
                  <div className="text-[13px] text-[#8A8D96] mt-1 leading-[1.55]">
                    {t("adminUsers.invite.subtitle")}
                  </div>
                )}
              </div>
              <CloseBtn onClick={handleClose} />
            </div>

            {sent ? (
              <>
                <div className="py-5 px-6 flex flex-col gap-3">
                  <div className="flex flex-col items-center gap-3 pt-1 pb-2 text-center">
                    <div className="w-[54px] h-[54px] rounded-full bg-[rgba(0,188,125,0.10)] grid place-items-center">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M5 12l5 5L19 7"
                          stroke="#00BC7D"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <h3
                      className="font-bold text-[16px] text-[#111218]"
                      style={{ fontFamily: "'Work Sans', sans-serif" }}
                    >
                      {t("adminUsers.invite.sentTitle")}
                    </h3>
                    <p className="text-[13px] text-[#8A8D96] max-w-[290px] leading-[1.65]">
                      <Trans
                        i18nKey="adminUsers.invite.sentMessage"
                        values={{
                          email,
                          role: t(ROLE_LABEL_KEY[role] ?? ROLE_LABEL_KEY.Student),
                        }}
                        components={[<strong />, <strong />]}
                      />
                    </p>
                  </div>
                </div>
                <div className="pb-6 px-6 flex justify-end">
                  <PrimaryBtn onClick={handleClose}>
                    {t("adminUsers.invite.done")}
                  </PrimaryBtn>
                </div>
              </>
            ) : (
              <form onSubmit={handleSend}>
                <div className="py-5 px-6 flex flex-col gap-[15px]">
                  <div>
                    <label className="text-[12px] font-semibold text-[#5C5E64] block mb-[6px]">
                      {t("adminUsers.invite.emailLabel")}
                    </label>
                    <input
                      type="email"
                      placeholder={t("adminUsers.invite.emailPlaceholder")}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoFocus
                      className="w-full h-10 px-[13px] border-[1.5px] border-[#E4E5E9] rounded-[10px] text-[13.5px] text-[#111218] outline-none focus:border-[#0485F7] transition-[border-color] duration-150"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-[#5C5E64] block mb-[6px]">
                      {t("adminUsers.invite.roleLabel")}
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full h-10 pl-[13px] pr-9 border-[1.5px] border-[#E4E5E9] rounded-[10px] text-[13.5px] text-[#111218] outline-none focus:border-[#0485F7] appearance-none cursor-pointer bg-white bg-no-repeat bg-[right_12px_center] transition-[border-color] duration-150"
                      style={{ backgroundImage: SELECT_BG_IMG }}
                    >
                      <option value="Student">{t("adminUsers.role.student")}</option>
                      <option value="Teacher">{t("adminUsers.role.teacher")}</option>
                      <option value="Admin">{t("adminUsers.role.admin")}</option>
                    </select>
                  </div>
                </div>
                <div className="pb-6 px-6 flex gap-[10px] justify-end">
                  <GhostBtn onClick={handleClose}>
                    {t("adminUsers.invite.cancel")}
                  </GhostBtn>
                  <PrimaryBtn type="submit">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M2 7h10M8 3l4 4-4 4"
                        stroke="white"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {t("adminUsers.invite.send")}
                  </PrimaryBtn>
                </div>
              </form>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

function CloseBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-[30px] h-[30px] rounded-lg grid place-items-center text-[#8A8D96] shrink-0 cursor-pointer border-none bg-transparent transition-[background,color] duration-[140ms] hover:bg-[#F2F3F5] hover:text-[#111218]"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path
          d="M2 2l10 10M12 2L2 12"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}

function PrimaryBtn({
  children,
  onClick,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <Button
      type={type}
      onPress={onClick}
      className="h-[38px] px-[18px] text-white rounded-[10px] text-[13.5px] font-semibold flex items-center gap-[7px] bg-[#0485F7] shadow-[0_2px_8px_rgba(4,133,247,0.28)]"
    >
      {children}
    </Button>
  );
}

function GhostBtn({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      onPress={onClick}
      className="h-[38px] px-[18px] rounded-[10px] text-[13.5px] font-medium text-[#5C5E64] border-[1.5px] border-[#E4E5E9] bg-transparent hover:bg-[#F2F3F5] hover:text-[#111218] transition-all duration-[140ms]"
    >
      {children}
    </Button>
  );
}
