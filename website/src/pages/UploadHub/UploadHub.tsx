import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import PdfPageSelectModal from "./components/PdfPageSelectModal";
import ImageZoomModal from "./components/ImageZoomModal";
import "../../styles/pages/upload-hub.css";

const UploadHub: React.FC = () => {
  const { isSettingsOpen } = useSettings();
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
      numSlides: 8,
      density: "balanced",
      language: "en",
    },
  });

  const {
    files,
    isLoadingFiles,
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
    if (data.mode === "slide") {
      // TODO: wire slide generation once the backend endpoint is available.
      toast.info("Slide generation is coming soon.");
      return;
    }

    const doneFiles = files.filter((f) => f.status === "done" && f.uploadId);

    setIsGenerating(true);
    try {
      const response = (await axiosInstance.post(
        API_ENDPOINTS.EXAM_GENERATION.GENERATE_QUESTIONS,
        {
          uploadIds: doneFiles.map((f) => f.uploadId!),
          numQuestions: data.numQuestions,
          difficultyDist: {
            easy: data.easyCount,
            medium: data.mediumCount,
            hard: data.hardCount,
          },
        },
      )) as unknown as { jobId: string };

      navigate(`/generating?jobId=${response.jobId}`, {
        state: {
          difficultyEasy: data.easyCount,
          difficultyMedium: data.mediumCount,
          difficultyHard: data.hardCount,
        },
      });
    } catch {
      toast.danger("Failed to start generation. Please try again.");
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
                  <div className="step-label">{step.label}</div>
                </div>
              ))}
            </div>

            <UploadDropzone onFiles={handleFiles} />

            <div className="uploaded-files-section">
              <h3 className="text-xl font-bold text-slate-800">
                Uploaded files
              </h3>
              <div className="uploaded-files-grid">
                {isLoadingFiles && (
                  <p className="text-sm text-slate-400 col-span-full py-2">
                    Loading previous uploads…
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
            />
          )}
        </div>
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
