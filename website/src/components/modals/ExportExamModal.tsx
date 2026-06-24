import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { Modal, Button, Input } from "@heroui/react";
import InputField from "../common/InputField";
import { cn } from "@/utils/cn";

interface Props {
  isOpen: boolean;
  isExporting: boolean;
  defaultTitle: string;
  onClose: () => void;
  onConfirm: (title: string) => void;
}

interface ExportFormValues {
  title: string;
}

/**
 * Prompts for the file name before running an export. The actual export is run
 * by the parent (Review) so it can drive the off-screen capture sheet.
 */
const ExportExamModal: React.FC<Props> = ({
  isOpen,
  isExporting,
  defaultTitle,
  onClose,
  onConfirm,
}) => {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExportFormValues>({ defaultValues: { title: defaultTitle } });

  useEffect(() => {
    if (isOpen) reset({ title: defaultTitle });
  }, [isOpen, defaultTitle, reset]);

  const onSubmit = (values: ExportFormValues) =>
    onConfirm(values.title.trim() || defaultTitle);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Modal.Backdrop variant="blur" isDismissable={!isExporting}>
        <Modal.Container size="lg">
          <Modal.Dialog aria-labelledby="export-exam-heading" className="gap-2">
            <Modal.Header>
              <Modal.Heading id="export-exam-heading" className="text-xl">
                {t("review.exportModalHeading")}
              </Modal.Heading>
              <Modal.CloseTrigger />
            </Modal.Header>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Modal.Body>
                <InputField
                  label={t("review.exportTitleLabel")}
                  required
                  containerClassName="gap-1.5 px-1 py-2"
                  labelClassName="font-['Inter',system-ui,sans-serif] text-[13px] font-medium text-slate-700"
                  errorMessage={
                    errors.title?.message ? t(errors.title.message) : undefined
                  }
                  inputComponent={
                    <Input
                      {...register("title", {
                        required: "review.exportValidationRequired",
                      })}
                      className={cn(
                        "w-full box-border font-['Inter',system-ui,sans-serif] text-[14px] px-3.5 py-2.5 rounded-[10px] border border-slate-200 bg-white text-slate-800 outline-none transition-colors shadow-none",
                        errors.title && "border-red-500",
                      )}
                      placeholder={t("review.exportTitlePlaceholder")}
                    />
                  }
                />
              </Modal.Body>

              <Modal.Footer>
                <Button
                  type="button"
                  variant="ghost"
                  onPress={onClose}
                  isDisabled={isExporting}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" variant="primary" isDisabled={isExporting}>
                  {isExporting
                    ? t("review.exporting")
                    : t("review.exportConfirm")}
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
};

export default ExportExamModal;
