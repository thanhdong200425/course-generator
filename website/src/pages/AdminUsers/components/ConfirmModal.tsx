import { Modal, Button } from "@heroui/react";
import { useTranslation } from "react-i18next";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  danger: boolean;
  onConfirm: () => void;
  onClose: () => void;
  isLoading?: boolean;
  isSuccess?: boolean;
}

export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  danger,
  onConfirm,
  onClose,
  isLoading = false,
  isSuccess = false,
}: ConfirmModalProps) {
  const { t } = useTranslation();
  const canDismiss = !isLoading;

  return (
    <Modal.Root
      isOpen={open}
      onOpenChange={(v: boolean) => {
        if (!v && canDismiss) onClose();
      }}
    >
      <Modal.Backdrop isDismissable={canDismiss} className="bg-black/[0.28]">
        <Modal.Container size="md" placement="center">
          <Modal.Dialog className="!p-0 !rounded-[20px] !bg-white !shadow-[0_8px_40px_rgba(0,0,0,0.18)] max-w-[440px]">
            {/* Head */}
            <div className="pt-6 px-6 flex justify-between items-start">
              <div>
                <div
                  className="font-bold text-[18px] tracking-[-0.3px] text-[#111218]"
                  style={{ fontFamily: "'Work Sans', sans-serif" }}
                >
                  {title}
                </div>
                <div className="text-[13px] text-[#8A8D96] mt-1 leading-[1.55]">
                  {description}
                </div>
              </div>
              <button
                type="button"
                onClick={isLoading ? undefined : onClose}
                disabled={isLoading}
                className="w-[30px] h-[30px] rounded-lg grid place-items-center text-[#8A8D96] shrink-0 border-none bg-transparent transition-[background,color] duration-[140ms] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer hover:bg-[#F2F3F5] hover:text-[#111218] disabled:hover:bg-transparent disabled:hover:text-[#8A8D96]"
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
            </div>

            {/* Footer */}
            <div className="p-6 flex gap-[10px] justify-end">
              {!isSuccess && (
                <Button
                  type="button"
                  isDisabled={isLoading}
                  onPress={onClose}
                  className="h-[38px] px-[18px] rounded-[10px] text-[13.5px] font-medium text-[#5C5E64] border-[1.5px] border-[#E4E5E9] bg-transparent transition-all duration-[140ms] disabled:opacity-40"
                >
                  {t("adminUsers.confirm.cancel")}
                </Button>
              )}

              {isSuccess ? (
                <Button
                  type="button"
                  onPress={onClose}
                  className="h-[38px] px-[18px] rounded-[10px] text-[13.5px] font-semibold text-white bg-[#00BC7D] shadow-[0_2px_8px_rgba(0,188,125,0.28)] flex items-center gap-[6px] transition-all duration-[140ms]"
                >
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <path
                      d="M2 6.5l3.5 3.5 5.5-6"
                      stroke="white"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {t("adminUsers.confirm.done")}
                </Button>
              ) : (
                <Button
                  type="button"
                  isPending={isLoading}
                  isDisabled={isLoading}
                  onPress={onConfirm}
                  className={
                    danger
                      ? "h-[38px] px-[18px] rounded-[10px] text-[13.5px] font-semibold text-white bg-[#EF4444] shadow-[0_2px_8px_rgba(239,68,68,0.28)] transition-all duration-[140ms]"
                      : "h-[38px] px-[18px] rounded-[10px] text-[13.5px] font-semibold text-white bg-[#0485F7] shadow-[0_2px_8px_rgba(4,133,247,0.28)] transition-all duration-[140ms]"
                  }
                >
                  {confirmLabel}
                </Button>
              )}
            </div>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
