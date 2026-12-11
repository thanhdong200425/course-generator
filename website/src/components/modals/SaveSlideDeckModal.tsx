import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast, Modal, Button, Input } from "@heroui/react";
import {
  useSaveSlideDeckMutation,
  type SaveCompleteSlideDeckPayload,
} from "../../services/slide.service";
import type {
  SlideDensity,
  SlideLanguage,
} from "../../types/dtos/generate-slides.dto";
import type { Slide } from "../../types/models/slide-deck.model";
import InputField from "../common/InputField";
import { cn } from "@/utils/cn";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  slides: Slide[];
  density: SlideDensity;
  language: SlideLanguage;
  subjectId?: string;
  chapterId?: string;
}

interface ModalFormValues {
  title: string;
}

const SaveSlideDeckModal: React.FC<Props> = ({
  isOpen,
  onClose,
  slides,
  density,
  language,
  subjectId,
  chapterId,
}) => {
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ModalFormValues>({ defaultValues: { title: "" } });

  const saveDeck = useSaveSlideDeckMutation({
    onSuccess: () => {
      toast.success("Slide deck saved successfully!");
      navigate("/generated-slides");
    },
    onError: (err) => {
      setApiError(err.message ?? "Failed to save slide deck. Please try again.");
    },
  });

  const onSubmit = (values: ModalFormValues) => {
    setApiError(null);
    const payload: SaveCompleteSlideDeckPayload = {
      title: values.title,
      numSlides: slides.length,
      density,
      language,
      slides,
      ...(subjectId ? { subjectId } : {}),
      ...(chapterId ? { chapterId } : {}),
    };
    saveDeck.mutate(payload);
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Modal.Backdrop variant="blur" isDismissable={!saveDeck.isPending}>
        <Modal.Container size="lg">
          <Modal.Dialog aria-labelledby="save-deck-heading" className="gap-2">
            <Modal.Header>
              <Modal.Heading id="save-deck-heading" className="text-xl">
                Save Slide Deck
              </Modal.Heading>
              <Modal.CloseTrigger />
            </Modal.Header>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Modal.Body>
                <InputField
                  label="Deck title"
                  required
                  containerClassName="gap-1.5 px-1 py-2"
                  labelClassName="font-['Inter',system-ui,sans-serif] text-[13px] font-medium text-slate-700"
                  errorMessage={errors.title?.message}
                  inputComponent={
                    <Input
                      {...register("title", { required: "Title is required" })}
                      className={cn(
                        "w-full box-border font-['Inter',system-ui,sans-serif] text-[14px] px-3.5 py-2.5 rounded-[10px] border border-slate-200 bg-white text-slate-800 outline-none transition-colors shadow-none",
                        errors.title && "border-red-500",
                      )}
                      placeholder="e.g. Chapter 3 — Lecture Slides"
                    />
                  }
                />

                {apiError && (
                  <p className="m-0 font-['Inter',system-ui,sans-serif] text-[13px] text-red-500 bg-red-50 px-3.5 py-2.5 rounded-lg border border-red-300">
                    {apiError}
                  </p>
                )}
              </Modal.Body>

              <Modal.Footer>
                <Button
                  type="button"
                  variant="ghost"
                  onPress={onClose}
                  isDisabled={saveDeck.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isDisabled={saveDeck.isPending}
                >
                  {saveDeck.isPending ? "Saving…" : "Save Deck"}
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
};

export default SaveSlideDeckModal;
