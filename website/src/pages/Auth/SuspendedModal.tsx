import { Modal, Button } from "@heroui/react";

export default function SuspendedModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal.Backdrop isOpen={open} onOpenChange={(v) => !v && onClose()}>
      <Modal.Container placement="center" size="xs">
        <Modal.Dialog>
          <Modal.Body className="flex flex-col items-center text-center pt-8 pb-2 px-8">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
              style={{ background: "rgba(239,68,68,0.08)" }}
            >
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <circle
                  cx="14"
                  cy="14"
                  r="11"
                  stroke="#EF4444"
                  strokeWidth="1.8"
                />
                <path
                  d="M14 9v6M14 17.5v1"
                  stroke="#EF4444"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <h2
              className="font-bold text-[#111218] mb-2"
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: 19,
                letterSpacing: "-0.3px",
              }}
            >
              Account Suspended
            </h2>

            <p
              className="text-[13.5px] leading-[21px]"
              style={{ color: "#5C5E64" }}
            >
              Your account has been suspended by an administrator. Please
              contact your admin to have it reactivated.
            </p>
          </Modal.Body>

          <Modal.Footer className="justify-center pb-7">
            <Button
              slot="close"
              className="px-10 h-[42px] rounded-[24px] text-[14px] font-semibold text-white"
              style={{
                background: "#EF4444",
                boxShadow: "0 2px 10px rgba(239,68,68,0.28)",
              }}
            >
              Got it
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
