import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "@heroui/react";
import { AnimatePresence } from "framer-motion";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { useSettings } from "../../contexts/SettingsContext";
import axiosInstance from "../../api/axios.instance";
import { API_ENDPOINTS } from "../../api/endpoints";
import { EXAM_STEPS } from "../../constants/steps";
import { uploadHubSchema, type UploadHubFormValues } from "./upload-hub.schemas";
import { useFileUploads } from "./hooks/useFileUploads";
import UploadDropzone from "./components/UploadDropzone";
import UploadedFileCard from "./components/UploadedFileCard";
import GeneratorSettingsPanel from "./components/GeneratorSettingsPanel";
import GeneratorSettingsHandle from "./components/GeneratorSettingsHandle";
import PdfPageSelectModal from "./components/PdfPageSelectModal";
import ImageZoomModal from "./components/ImageZoomModal";
import "../../styles/pages/upload-hub.css";

const UploadHub: React.FC = () => {
  const { t } = useTranslation();
  const { isSettingsOpen, toggleSettings } = useSettings();
  const navigate = useNavigate();
  const [activeStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<UploadHubFormValues>({
    mode: "onChange",
    // The schema is a discriminated union; the form is typed flat (see schema
    // file), so the resolver is cast to the flat form type.
    resolver: zodResolver(
      uploadHubSchema,
    ) as unknown as Resolver<UploadHubFormValues>,
    defaultValues: {
      mode: "exam",
      sourceReady: false,
      questionTypes: ["multiple"],
      numQuestions: 10,
      easyCount: 0,
      mediumCount: 0,
      hardCount: 0,
      focus: "",
      numSlides: 8,
      density: "balanced",
      language: "en",
    },
  });

  const {
    files,
    isLoadingFiles,
    quotaLimit,
    usedSlots,
    filesReady,
    selectModal,
    setSelectModal,
    zoomImage,
    setZoomImage,
    handleFiles,
    handleCardClick,
    handleDeleteFile,
    confirmSelectPages,
    toggleSelectPage,
    handleSelectAll,
    handleDeselectAll,
  } = useFileUploads();

  // Mirror source-file readiness into the form so it participates in
  // `formState.isValid` via the shared `sourceReady` schema rule.
  useEffect(() => {
    form.setValue("sourceReady", filesReady, { shouldValidate: true });
  }, [filesReady, form]);

  const onValid = async (data: UploadHubFormValues) => {
    const doneFiles = files.filter((f) => f.status === "done" && f.uploadId);
    const uploadIds = doneFiles.map((f) => f.uploadId!);

    setIsGenerating(true);

    if (data.mode === "slide") {
      try {
        const response = (await axiosInstance.post(
          API_ENDPOINTS.SLIDE_GENERATION.GENERATE_SLIDES,
          {
            uploadIds,
            numSlides: data.numSlides,
            density: data.density,
            language: data.language,
          },
        )) as unknown as { jobId: string };

        navigate(`/generating?jobId=${response.jobId}`, {
          state: {
            jobKind: "slide",
            numSlides: data.numSlides,
            density: data.density,
            language: data.language,
          },
        });
      } catch {
        toast.danger(t("uploadHub.toasts.slideStartFailed"));
        setIsGenerating(false);
      }
      return;
    }

    try {
      const response = (await axiosInstance.post(
        API_ENDPOINTS.EXAM_GENERATION.GENERATE_QUESTIONS,
        {
          uploadIds,
          numQuestions: data.numQuestions,
          difficultyDist: {
            easy: data.easyCount,
            medium: data.mediumCount,
            hard: data.hardCount,
          },
          // Omit when blank so the backend uses its generic fallback query.
          focus: data.focus?.trim() || undefined,
        },
      )) as unknown as { jobId: string };

      navigate(`/generating?jobId=${response.jobId}`, {
        state: {
          jobKind: "exam",
          difficultyEasy: data.easyCount,
          difficultyMedium: data.mediumCount,
          difficultyHard: data.hardCount,
        },
      });
    } catch {
      toast.danger(t("uploadHub.toasts.startFailed"));
      setIsGenerating(false);
    }
  };

  const closeSelectModal = () =>
    setSelectModal((p) => ({ ...p, isOpen: false }));

  return (
    <>
      <DashboardLayout backgroundColor="#F8F9FA">
        <div
          className={`upload-hub-container ${!isSettingsOpen ? "settings-hidden" : ""}`}
        >
          <div className="upload-hub-main">
            <div className="upload-hub-stepper">
              {EXAM_STEPS.map((step, index) => (
                <div
                  key={step.id}
                  className={`step-item ${index === activeStep ? "step-active" : "step-inactive"}`}
                >
                  <div className="step-number">{step.id}</div>
                  <div className="step-label">{t(step.key)}</div>
                </div>
              ))}
            </div>

            <UploadDropzone
              onFiles={handleFiles}
              quotaLimit={quotaLimit}
              usedCount={usedSlots}
            />

            <div className="uploaded-files-section">
              <h3 className="text-xl font-bold text-slate-800">
                {t("uploadHub.uploadedFiles")}
              </h3>
              <div className="uploaded-files-grid">
                {isLoadingFiles && (
                  <p className="text-sm text-slate-400 col-span-full py-2">
                    {t("uploadHub.loadingUploads")}
                  </p>
                )}
                <AnimatePresence mode="popLayout">
                  {files.map((file) => (
                    <UploadedFileCard
                      key={file.id}
                      file={file}
                      onCardClick={handleCardClick}
                      onDelete={handleDeleteFile}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {isSettingsOpen && (
            <GeneratorSettingsPanel
              form={form}
              isGenerating={isGenerating}
              onGenerate={form.handleSubmit(onValid)}
              onCollapse={toggleSettings}
            />
          )}
        </div>

        {!isSettingsOpen && <GeneratorSettingsHandle onOpen={toggleSettings} />}
      </DashboardLayout>

      <PdfPageSelectModal
        modal={selectModal}
        onClose={closeSelectModal}
        onSelectAll={handleSelectAll}
        onDeselectAll={handleDeselectAll}
        onTogglePage={toggleSelectPage}
        onConfirm={confirmSelectPages}
        onDeleteFile={handleDeleteFile}
        onZoom={setZoomImage}
      />

      <ImageZoomModal image={zoomImage} onClose={() => setZoomImage(null)} />
    </>
  );
};

export default UploadHub;
