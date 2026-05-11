import React, { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Slider,
  Checkbox,
  CheckboxGroup,
  Chip,
  Card,
  Dropdown,
  Label,
  Tooltip,
  toast,
} from "@heroui/react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { useSettings } from "../../contexts/SettingsContext";
import axios from "axios";
import axiosInstance from "../../api/axios.instance";
import { API_ENDPOINTS } from "../../api/endpoints";
import { EXAM_STEPS } from "../../constants/steps";

interface PdfUploadResponse {
  id: string;
  status: string;
  fileName: string;
  createdAt: string;
}

interface UploadStatusResponse {
  id: string;
  status: "PENDING" | "INDEXED" | "FAILED";
  currentStep: "PARSING" | "CHUNKING" | "EMBEDDING" | "STORING" | "DONE";
  progress: number;
}
import "../../styles/pages/upload-hub.css";

interface UploadedFile {
  id: string;
  uploadId?: string;
  name: string;
  size: string;
  type: string;
  status: "transferring" | "processing" | "done" | "error";
  progress: number;
  currentStep?: string;
  uploadTime: string;
}


const UploadHub: React.FC = () => {
  const { isSettingsOpen } = useSettings();
  const navigate = useNavigate();
  const [activeStep] = useState(0);
  const [numQuestions, setNumQuestions] = useState(10);
  const [easyCount, setEasyCount] = useState(0);
  const [mediumCount, setMediumCount] = useState(0);
  const [hardCount, setHardCount] = useState(0);
  const [questionTypes, setQuestionTypes] = useState(["multiple"]);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollingIntervals = useRef<Map<string, ReturnType<typeof setInterval>>>(
    new Map(),
  );

  useEffect(() => {
    const intervals = pollingIntervals.current;
    return () => {
      intervals.forEach((interval) => clearInterval(interval));
    };
  }, []);

  useEffect(() => {
    axiosInstance
      .get(API_ENDPOINTS.PDF_MANIPULATION.LIST)
      .then((data) => {
        const existing = (
          data as unknown as Array<{
            id: string;
            fileName: string;
            status: "PENDING" | "INDEXED" | "FAILED";
            progress: number;
            currentStep: string;
            createdAt: string;
          }>
        ).map((u) => {
          const cardId = Math.random().toString(36).substr(2, 9);
          const frontendStatus =
            u.status === "INDEXED"
              ? "done"
              : u.status === "FAILED"
                ? "error"
                : "processing";

          const file: UploadedFile = {
            id: cardId,
            uploadId: u.id,
            name: u.fileName,
            size: "—",
            type: u.fileName.split(".").pop() || "unknown",
            status: frontendStatus,
            progress: u.status === "INDEXED" ? 100 : u.progress,
            currentStep: u.currentStep,
            uploadTime: new Date(u.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          };

          return { file, uploadId: u.id, isPending: u.status === "PENDING" };
        });

        setFiles(existing.map((e) => e.file));

        existing
          .filter((e) => e.isPending)
          .forEach((e) => startPolling(e.file.id, e.uploadId));
      })
      .catch(() => {
        // silently fail — user can still upload new files
      })
      .finally(() => setIsLoadingFiles(false));
  }, []);

  const startPolling = (cardId: string, uploadId: string) => {
    const interval = setInterval(async () => {
      try {
        const data = (await axiosInstance.get(
          API_ENDPOINTS.PDF_MANIPULATION.STATUS(uploadId),
        )) as unknown as UploadStatusResponse;
        const combinedProgress = 50 + Math.round(data.progress / 2);

        if (data.status === "INDEXED") {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === cardId
                ? { ...f, status: "done", progress: 100, currentStep: "DONE" }
                : f,
            ),
          );
          clearInterval(interval);
          pollingIntervals.current.delete(cardId);
        } else if (data.status === "FAILED") {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === cardId
                ? { ...f, status: "error", progress: combinedProgress }
                : f,
            ),
          );
          clearInterval(interval);
          pollingIntervals.current.delete(cardId);
        } else {
          setFiles((prev) =>
            prev.map((f) =>
              f.id === cardId
                ? {
                    ...f,
                    progress: combinedProgress,
                    currentStep: data.currentStep,
                  }
                : f,
            ),
          );
        }
      } catch {
        // swallow transient network errors; keep polling
      }
    }, 2000);

    pollingIntervals.current.set(cardId, interval);
  };

  const uploadFile = async (cardId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = (await axiosInstance.post(
        API_ENDPOINTS.PDF_MANIPULATION.UPLOAD(),
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (event) => {
            if (event.total) {
              const pct = Math.round((event.loaded / event.total) * 50);
              setFiles((prev) =>
                prev.map((f) =>
                  f.id === cardId ? { ...f, progress: pct } : f,
                ),
              );
            }
          },
        },
      )) as unknown as PdfUploadResponse;

      setFiles((prev) =>
        prev.map((f) =>
          f.id === cardId
            ? {
                ...f,
                uploadId: response.id,
                status: "processing",
                progress: 50,
              }
            : f,
        ),
      );

      startPolling(cardId, response.id);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        setFiles((prev) => prev.filter((f) => f.id !== cardId));
        toast.danger("This file has already been uploaded.");
      } else {
        setFiles((prev) =>
          prev.map((f) => (f.id === cardId ? { ...f, status: "error" } : f)),
        );
      }
    }
  };

  const handleDeleteFile = async (id: string) => {
    const file = files.find((f) => f.id === id);

    const interval = pollingIntervals.current.get(id);
    if (interval) {
      clearInterval(interval);
      pollingIntervals.current.delete(id);
    }
    setFiles((prev) => prev.filter((f) => f.id !== id));

    if (file?.uploadId) {
      try {
        await axiosInstance.delete(
          API_ENDPOINTS.PDF_MANIPULATION.DELETE(file.uploadId),
        );
        toast.success("File deleted successfully.");
      } catch {
        toast.danger("Failed to delete file from server.");
      }
    }
  };

  const handleFiles = (newFiles: FileList | null) => {
    if (!newFiles) return;
    const allowedTypes = [
      "application/pdf",
      // "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      // "text/markdown",
      // "text/plain",
    ];

    const unsupportedFiles: string[] = [];
    const validFiles: File[] = [];

    Array.from(newFiles).forEach((file) => {
      if (!allowedTypes.includes(file.type) && !file.name.endsWith(".md")) {
        unsupportedFiles.push(file.name);
      } else {
        validFiles.push(file);
      }
    });

    if (unsupportedFiles.length > 0) {
      if (unsupportedFiles.length === 1) {
        toast.danger(`${unsupportedFiles[0]} is not a supported file type.`);
      } else {
        toast.danger(`${unsupportedFiles.length} files are not supported file types.`);
      }
    }

    validFiles.forEach((file) => {
      const id = Math.random().toString(36).substr(2, 9);
      const newFile: UploadedFile = {
        id,
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + " MB",
        type: file.name.split(".").pop() || "unknown",
        status: "transferring",
        progress: 0,
        uploadTime: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setFiles((prev) => [newFile, ...prev]);
      uploadFile(id, file);
    });
  };

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      handleFiles(e.dataTransfer.files);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const getFileIcon = (type: string) => {
    const isPdf = type.toLowerCase().includes("pdf");
    const isDocx =
      type.toLowerCase().includes("docx") ||
      type.toLowerCase().includes("word");

    let iconClass = "file-icon-container ";
    if (isPdf) iconClass += "file-icon-pdf";
    else if (isDocx) iconClass += "file-icon-docx";
    else iconClass += "file-icon-md";

    return (
      <div className={iconClass}>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
        </svg>
      </div>
    );
  };

  useEffect(() => {
    setEasyCount(0);
    setMediumCount(0);
    setHardCount(0);
  }, [numQuestions]);

  const handleGenerate = async () => {
    const doneFiles = files.filter((f) => f.status === "done" && f.uploadId);
    if (doneFiles.length === 0) {
      toast.danger("Please wait for at least one file to finish processing.");
      return;
    }
    const pendingFiles = files.filter(
      (f) => f.status === "transferring" || f.status === "processing",
    );
    if (pendingFiles.length > 0) {
      toast.danger("Some files are still processing. Please wait.");
      return;
    }
    if (easyCount + mediumCount + hardCount === 0) {
      toast.danger("Please allocate questions across difficulty levels.");
      return;
    }

    setIsGenerating(true);
    try {
      const response = (await axiosInstance.post(
        API_ENDPOINTS.EXAM_GENERATION.GENERATE_QUESTIONS,
        {
          uploadIds: doneFiles.map((f) => f.uploadId!),
          numQuestions,
          difficultyDist: {
            easy: easyCount,
            medium: mediumCount,
            hard: hardCount,
          },
        },
      )) as unknown as { jobId: string };

      navigate(`/generating?jobId=${response.jobId}`, {
        state: { difficultyEasy: easyCount, difficultyMedium: mediumCount, difficultyHard: hardCount },
      });
    } catch {
      toast.danger("Failed to start generation. Please try again.");
      setIsGenerating(false);
    }
  };

  const renderFileMeta = (file: UploadedFile) => {
    if (file.status === "transferring") {
      return (
        <span className="text-blue-500 font-bold">
          Uploading {file.progress}%
        </span>
      );
    }
    if (file.status === "processing") {
      return (
        <span className="text-blue-500 font-bold">
          Processing {file.progress}%
        </span>
      );
    }
    if (file.status === "error") {
      return <span className="text-red-500 font-bold">Processing failed</span>;
    }
    return (
      <>
        {file.size} • Uploaded {file.uploadTime}
      </>
    );
  };

  return (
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

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div
              className="upload-dropzone group"
              onDrop={onDrop}
              onDragOver={onDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => handleFiles(e.target.files)}
                className="hidden"
                multiple
                accept=".pdf,.docx,.md"
              />
              <div className="upload-icon-wrapper group-hover:scale-110 transition-transform duration-300">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="12" y1="18" x2="12" y2="12"></line>
                  <polyline points="9 15 12 12 15 15"></polyline>
                </svg>
              </div>
              <h2 className="dropzone-title">Architect Your Curriculum</h2>
              <p className="dropzone-desc">
                Drop your lecture notes, textbooks, or research papers here to
                begin the synthesis.
              </p>
              <div className="type-badges">
                <Chip size="sm" className="file-type-badge">
                  PDF
                </Chip>
                <Chip size="sm" className="file-type-badge">
                  DOCX
                </Chip>
                <Chip size="sm" className="file-type-badge">
                  MD
                </Chip>
              </div>
            </div>
          </motion.div>

          <div className="uploaded-files-section">
            <h3 className="text-xl font-bold text-slate-800">Uploaded files</h3>
            <div className="uploaded-files-grid">
              {isLoadingFiles && (
                <p className="text-sm text-slate-400 col-span-full py-2">
                  Loading previous uploads…
                </p>
              )}
              <AnimatePresence mode="popLayout">
                {files.map((file) => (
                  <motion.div
                    key={file.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    <Card
                      className={`premium-file-card ${file.status === "error" ? "border-red-400 bg-red-50" : ""}`}
                    >
                      <div className="card-top-row">
                        <div className="flex items-center">
                          <AnimatePresence mode="wait">
                            {file.status === "transferring" ||
                            file.status === "processing" ? (
                              <div
                                key="loading"
                                className="dotted-circle-icon animating"
                              />
                            ) : (
                              <motion.div
                                key="icon"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                              >
                                {getFileIcon(file.type)}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        <div className="flex items-center gap-[12px] p-[1.5px]">
                          <AnimatePresence>
                            {file.status === "done" && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="status-check-circle"
                              >
                                <svg
                                  width="12"
                                  height="12"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                >
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              </motion.div>
                            )}
                          </AnimatePresence>
                          <Dropdown>
                            <Dropdown.Trigger
                              className={`min-w-0 w-8 h-8 text-slate-400 flex items-center justify-center rounded-lg transition-all ${
                                file.status === "transferring" ||
                                file.status === "processing"
                                  ? "opacity-25 cursor-not-allowed pointer-events-none"
                                  : "opacity-60 hover:opacity-100 hover:bg-slate-100 cursor-pointer"
                              }`}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <circle cx="12" cy="12" r="1" />
                                <circle cx="19" cy="12" r="1" />
                                <circle cx="5" cy="12" r="1" />
                              </svg>
                            </Dropdown.Trigger>
                            <Dropdown.Popover className="bg-white border border-slate-200 rounded-xl shadow-xl p-1 overflow-hidden min-w-[120px]">
                              <Dropdown.Menu>
                                <Dropdown.Item
                                  key="delete-file"
                                  textValue="Delete file"
                                  className="px-3 py-2 rounded-lg hover:bg-red-50 cursor-pointer text-sm font-bold text-red-600 transition-colors"
                                  onPress={() => handleDeleteFile(file.id)}
                                >
                                  <div className="flex items-center gap-2">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                                      <path d="M3 6h18" />
                                      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                    </svg>
                                    <Label className="cursor-pointer">
                                      Delete file
                                    </Label>
                                  </div>
                                </Dropdown.Item>
                              </Dropdown.Menu>
                            </Dropdown.Popover>
                          </Dropdown>
                        </div>
                      </div>
                      <div className="card-info-section">
                        <Tooltip content={file.name} delay={500}>
                          <h4 className="file-name">{file.name}</h4>
                        </Tooltip>
                        <p className="file-meta">{renderFileMeta(file)}</p>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {isSettingsOpen && (
          <div className="settings-sidebar">
            <div className="settings-header">
              <h3>Generator Settings</h3>
            </div>
            <div className="settings-group">
              <label className="settings-label">Material Type</label>
              <Button className="material-type-trigger">
                <span>Assessment</span>
              </Button>
            </div>
            <div className="settings-group">
              <label className="settings-label">Question Types</label>
              <CheckboxGroup value={questionTypes} onChange={setQuestionTypes}>
                <Checkbox value="multiple" id="q-multiple">
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <Checkbox.Content>
                    <Label htmlFor="q-multiple" className="checkbox-label">
                      Multiple choices
                    </Label>
                  </Checkbox.Content>
                </Checkbox>
                <Checkbox value="single" id="q-single">
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <Checkbox.Content>
                    <Label htmlFor="q-single" className="checkbox-label">
                      Single answer
                    </Label>
                  </Checkbox.Content>
                </Checkbox>
              </CheckboxGroup>
            </div>
            <div className="settings-group">
              <div className="flex justify-between items-center w-full mb-1">
                <label className="settings-label">Number of Questions</label>
                <Chip size="sm" className="font-bold text-[10px]">
                  {numQuestions}
                </Chip>
              </div>
              <Slider
                step={5}
                maxValue={50}
                minValue={5}
                value={numQuestions}
                onChange={(val) => setNumQuestions(val as number)}
                className="max-w-md"
              >
                <Slider.Track className="h-2 bg-slate-200 rounded-full">
                  <Slider.Fill className="bg-blue-600!" />
                  <Slider.Thumb className="bg-white border-2 border-blue-600 w-5 h-5 shadow-lg" />
                </Slider.Track>
              </Slider>
            </div>
            <div className="settings-group">
              <div className="flex justify-between items-center w-full">
                <label className="settings-label">
                  Difficulty Distribution
                </label>
                <span
                  className={`diff-remaining-badge ${easyCount + mediumCount + hardCount === numQuestions ? "allocated" : ""}`}
                >
                  {numQuestions - easyCount - mediumCount - hardCount} remaining
                </span>
              </div>
              {(
                [
                  {
                    label: "Easy",
                    value: easyCount,
                    set: setEasyCount,
                    others: mediumCount + hardCount,
                    cls: "diff-easy",
                  },
                  {
                    label: "Medium",
                    value: mediumCount,
                    set: setMediumCount,
                    others: easyCount + hardCount,
                    cls: "diff-medium",
                  },
                  {
                    label: "Hard",
                    value: hardCount,
                    set: setHardCount,
                    others: easyCount + mediumCount,
                    cls: "diff-hard",
                  },
                ] as const
              ).map(({ label, value, set, others, cls }) => {
                const max = numQuestions - others;
                return (
                  <div key={label} className="diff-row">
                    <span className={`diff-label ${cls}`}>{label}</span>
                    <div className="diff-stepper">
                      <button
                        className="diff-btn"
                        disabled={value === 0}
                        onClick={() => set(value - 1)}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        className="diff-input"
                        value={value}
                        min={0}
                        max={max}
                        onChange={(e) => {
                          const parsed = parseInt(e.target.value) || 0;
                          set(Math.min(Math.max(0, parsed), max));
                        }}
                      />
                      <button
                        className="diff-btn"
                        disabled={value >= max}
                        onClick={() => set(value + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
              {easyCount + mediumCount + hardCount === numQuestions && (
                <p className="diff-allocated-msg">
                  All {numQuestions} questions allocated
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2 w-full">
              <Button
                className="generate-button"
                isDisabled={isGenerating || easyCount + mediumCount + hardCount !== numQuestions}
                onClick={handleGenerate}
              >
                <span>{isGenerating ? "Starting…" : "Generate"}</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
                </svg>
              </Button>
              <p className="estimated-processing-text">
                Estimated Processing:{" "}
                <span className="estimated-time-value">45 seconds</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default UploadHub;
