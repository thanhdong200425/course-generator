import { Modal, Button } from '@heroui/react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  danger: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmModal({ open, title, description, confirmLabel, danger, onConfirm, onClose }: ConfirmModalProps) {
  return (
    <Modal.Root
      isOpen={open}
      onOpenChange={(v: boolean) => { if (!v) onClose(); }}
    >
      <Modal.Backdrop isDismissable className="bg-black/[0.28]">
        <Modal.Container size="md" placement="center">
          <Modal.Dialog className="!p-0 !rounded-[20px] !bg-white !shadow-[0_8px_40px_rgba(0,0,0,0.18)] max-w-[440px]">
            {/* Head */}
            <div className="pt-6 px-6 flex justify-between items-start">
              <div>
                <div className="font-bold text-[18px] tracking-[-0.3px] text-[#111218]" style={{ fontFamily: "'Work Sans', sans-serif" }}>
                  {title}
                </div>
                <div className="text-[13px] text-[#8A8D96] mt-1 leading-[1.55]">{description}</div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-[30px] h-[30px] rounded-lg grid place-items-center text-[#8A8D96] shrink-0 cursor-pointer border-none bg-transparent transition-[background,color] duration-[140ms] hover:bg-[#F2F3F5] hover:text-[#111218]"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Footer */}
            <div className="p-6 flex gap-[10px] justify-end">
              <Button
                type="button"
                onPress={onClose}
                className="h-[38px] px-[18px] rounded-[10px] text-[13.5px] font-medium text-[#5C5E64] border-[1.5px] border-[#E4E5E9] bg-transparent hover:bg-[#F2F3F5] hover:text-[#111218] transition-all duration-[140ms]"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onPress={onConfirm}
                className={
                  danger
                    ? 'h-[38px] px-[18px] rounded-[10px] text-[13.5px] font-semibold text-white bg-[#EF4444] shadow-[0_2px_8px_rgba(239,68,68,0.28)] transition-all duration-[140ms]'
                    : 'h-[38px] px-[18px] rounded-[10px] text-[13.5px] font-semibold text-white bg-[#0485F7] shadow-[0_2px_8px_rgba(4,133,247,0.28)] transition-all duration-[140ms]'
                }
              >
                {confirmLabel}
              </Button>
            </div>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
