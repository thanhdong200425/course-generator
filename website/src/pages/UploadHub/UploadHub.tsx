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
  Tabs,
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
import SlideSettings from "./components/SlideSettings";

interface PdfUploadResponse {
  id: string;
  status: string;
  fileName: string;
  createdAt: string;
  extractedText: string;
  numPages: number;
  previews?: Array<{ page: number; thumbnail: string }>;
}

interface UploadStatusResponse {
  id: string;
  status: "PENDING" | "INDEXED" | "FAILED";
  currentStep: "PARSING" | "CHUNKING" | "EMBEDDING" | "STORING" | "DONE";
  progress: number;
}

interface SelectPagesModal {
  isOpen: boolean;
  cardId: string;
  uploadId: string;
  numPages: number;
  previews: Array<{ page: number; thumbnail: string }>;
  selectedPages: number[];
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
  const [selectModal, setSelectModal] = useState<SelectPagesModal>({
    isOpen: false,
    cardId: "",
    uploadId: "",
    numPages: 0,
    previews: [],
    selectedPages: [],
  });
  const [zoomImage, setZoomImage] = useState<string | null>(null);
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
            progress:
              u.status === "INDEXED"
                ? 100
                : u.currentStep === "PARSING"
                  ? 25
                  : u.progress,
            currentStep: u.currentStep,
            uploadTime: new Date(u.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          };

          return {
            file,
            uploadId: u.id,
            isPending: u.status === "PENDING" && u.currentStep !== "PARSING",
          };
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
              const pct = Math.round((event.loaded / event.total) * 100);
              setFiles((prev) =>
                prev.map((f) =>
                  f.id === cardId ? { ...f, progress: pct } : f,
                ),
              );
            }
          },
        },
      )) as unknown as PdfUploadResponse;

      // Cập nhật trạng thái card — chờ user xác nhận
      setFiles((prev) =>
        prev.map((f) =>
          f.id === cardId
            ? {
                ...f,
                uploadId: response.id,
                status: "processing",
                progress: 25,
                currentStep: "PARSING",
              }
            : f,
        ),
      );

      // Mở modal để user chọn trang trước khi xử lý
      setSelectModal({
        isOpen: true,
        cardId,
        uploadId: response.id,
        numPages: response.numPages,
        previews: response.previews || [],
        selectedPages: Array.from(
          { length: response.numPages },
          (_, i) => i + 1,
        ),
      });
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

  /**
   * User bấm "Xác nhận & Xử lý" trong modal chọn trang.
   * Gửi danh sách trang đã chọn lên backend → bắt đầu trích xuất + Chunking + Embedding.
   */
  const confirmSelectPages = async () => {
    const { cardId, uploadId, selectedPages } = selectModal;
    setSelectModal((prev) => ({ ...prev, isOpen: false }));

    // Chuyển card sang trạng thái processing đầy đủ
    setFiles((prev) =>
      prev.map((f) =>
        f.id === cardId ? { ...f, status: "processing", progress: 30 } : f,
      ),
    );

    try {
      await axiosInstance.post(
        API_ENDPOINTS.PDF_MANIPULATION.PROCESS_TEXT(uploadId),
        {
          selectedPages,
        },
      );
      startPolling(cardId, uploadId);
    } catch {
      toast.danger("Failed to start processing. Please try again.");
      setFiles((prev) =>
        prev.map((f) => (f.id === cardId ? { ...f, status: "error" } : f)),
      );
    }
  };

  const handleCardClick = async (file: UploadedFile) => {
    if (
      file.currentStep === "PARSING" &&
      file.status !== "done" &&
      file.uploadId
    ) {
      try {
        toast.info("Retrieving PDF previews...");
        const response = (await axiosInstance.get(
          API_ENDPOINTS.PDF_MANIPULATION.TEXT(file.uploadId),
        )) as unknown as {
          numPages: number;
          previews?: Array<{ page: number; thumbnail: string }>;
        };

        const numP = response.numPages || 1;
        setSelectModal({
          isOpen: true,
          cardId: file.id,
          uploadId: file.uploadId,
          numPages: numP,
          previews: response.previews || [],
          selectedPages: Array.from({ length: numP }, (_, i) => i + 1),
        });
      } catch {
        toast.danger("Failed to retrieve previews. Please try again.");
      }
    }
  };

  const toggleSelectPage = (page: number) => {
    setSelectModal((prev) => {
      const exists = prev.selectedPages.includes(page);
      const updated = exists
        ? prev.selectedPages.filter((p) => p !== page)
        : [...prev.selectedPages, page].sort((a, b) => a - b);
      return { ...prev, selectedPages: updated };
    });
  };

  const handleSelectAll = () => {
    setSelectModal((prev) => ({
      ...prev,
      selectedPages: Array.from({ length: prev.numPages }, (_, i) => i + 1),
    }));
  };

  const handleDeselectAll = () => {
    setSelectModal((prev) => ({
      ...prev,
      selectedPages: [],
    }));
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
        toast.danger(
          `${unsupportedFiles.length} files are not supported file types.`,
        );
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
        state: {
          difficultyEasy: easyCount,
          difficultyMedium: mediumCount,
          difficultyHard: hardCount,
        },
      });
    } catch {
      toast.danger("Failed to start generation. Please try again.");
      setIsGenerating(false);
    }
  };

  const renderFileMeta = (file: UploadedFile) => {
    if (file.status === "transferring") {
      if (file.progress >= 100) {
        return (
          <span className="text-blue-500 font-bold">
            Generating previews...
          </span>
        );
      }
      return (
        <span className="text-blue-500 font-bold">
          Uploading {file.progress}%
        </span>
      );
    }
    if (file.currentStep === "PARSING" && file.status !== "done") {
      return (
        <span className="text-amber-600 font-bold flex items-center gap-1">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
          Review & Confirm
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
                    <motion.div
                      key={file.id}
                      layout
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                    >
                      <Card
                        className={`premium-file-card ${file.status === "error" ? "border-red-400 bg-red-50" : ""} ${
                          file.currentStep === "PARSING" &&
                          file.status !== "done"
                            ? "cursor-pointer hover:border-amber-400! bg-amber-50/10"
                            : ""
                        }`}
                        onClick={() => handleCardClick(file)}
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
                          <Tooltip delay={500}>
                            <Tooltip.Content>
                              <p>{file.name}</p>
                            </Tooltip.Content>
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
              <Tabs
                defaultSelectedKey="exam"
                aria-label="Creation mode"
                className="flex flex-col gap-6 w-full"
              >
                <Tabs.List className="flex w-full p-1 gap-1 rounded-[28px] bg-white border border-slate-200">
                  <Tabs.Tab
                    id="exam"
                    className="flex-1 flex items-center justify-center h-8 px-2 rounded-3xl text-[#586064] text-sm font-medium cursor-pointer outline-none transition-all data-[hovered]:text-[#18181b] data-[selected]:bg-blue-600 data-[selected]:text-white data-[selected]:shadow-[0_2px_8px_rgba(37,99,235,0.3)] data-[focus-visible]:[outline:2px_solid_#2563eb] data-[focus-visible]:[outline-offset:2px]"
                  >
                    Creating exam
                  </Tabs.Tab>
                  <Tabs.Tab
                    id="slide"
                    className="flex-1 flex items-center justify-center h-8 px-2 rounded-3xl text-[#586064] text-sm font-medium cursor-pointer outline-none transition-all data-[hovered]:text-[#18181b] data-[selected]:bg-blue-600 data-[selected]:text-white data-[selected]:shadow-[0_2px_8px_rgba(37,99,235,0.3)] data-[focus-visible]:[outline:2px_solid_#2563eb] data-[focus-visible]:[outline-offset:2px]"
                  >
                    Creating slide
                  </Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel
                  id="exam"
                  className="flex flex-col gap-6 outline-none"
                >
                  <div className="settings-group">
                    <label className="settings-label">Question Types</label>
                <CheckboxGroup
                  value={questionTypes}
                  onChange={setQuestionTypes}
                >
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
                    {numQuestions - easyCount - mediumCount - hardCount}{" "}
                    remaining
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
                </Tabs.Panel>

                <Tabs.Panel
                  id="slide"
                  className="flex flex-col gap-6 outline-none"
                >
                  <SlideSettings />
                </Tabs.Panel>
              </Tabs>
              <div className="flex flex-col gap-2 w-full">
                <Button
                  className="generate-button"
                  isDisabled={
                    isGenerating ||
                    easyCount + mediumCount + hardCount !== numQuestions
                  }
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

      {/* ─── PDF page selection modal ─────────────────────────────────── */}
      <AnimatePresence>
        {selectModal.isOpen && (
          <motion.div
            className="pdf-edit-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="pdf-edit-modal !max-w-4xl"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              {/* Header */}
              <div className="pdf-edit-header flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="pdf-edit-title">
                    Select PDF pages to process
                  </h2>
                  <p className="pdf-edit-subtitle">
                    {selectModal.numPages} pages •{" "}
                    {selectModal.selectedPages.length} selected
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="px-3 py-1.5 text-xs font-semibold bg-blue-50 text-blue-600 rounded-lg border border-blue-200 hover:bg-blue-100 transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                    onClick={handleSelectAll}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Select all
                  </button>
                  <button
                    className="px-3 py-1.5 text-xs font-semibold bg-slate-100 text-slate-600 rounded-lg border border-slate-200 hover:bg-slate-200 transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                    onClick={handleDeselectAll}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                    Deselect all
                  </button>
                  <button
                    className="pdf-edit-close ml-2"
                    onClick={() =>
                      setSelectModal((p) => ({ ...p, isOpen: false }))
                    }
                    title="Close"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Grid thumbnails */}
              <div className="pdf-edit-body !p-4 max-h-[60vh] overflow-y-auto pr-2">
                <p className="pdf-edit-hint mb-4">
                  💡 Click each page to select or deselect. Only content from
                  selected pages will be extracted.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {selectModal.previews.map((item) => {
                    const isSelected = selectModal.selectedPages.includes(
                      item.page,
                    );
                    return (
                      <div
                        key={item.page}
                        className={`border-2 rounded-xl cursor-pointer p-2 flex flex-col items-center transition-all ${
                          isSelected
                            ? "border-blue-600 bg-blue-50/50 shadow-md"
                            : "border-slate-200 opacity-60"
                        }`}
                        onClick={() => toggleSelectPage(item.page)}
                      >
                        <div className="w-full aspect-[3/4] bg-white rounded shadow-sm overflow-hidden flex items-center justify-center border border-slate-100 relative group">
                          {item.thumbnail ? (
                            <>
                              <img
                                src={item.thumbnail}
                                alt={`Page ${item.page}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                className="absolute top-2 right-2 bg-slate-900/80 text-white p-2 rounded-lg hover:bg-slate-900 flex items-center justify-center z-[100] cursor-pointer shadow-md"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setZoomImage(item.thumbnail);
                                }}
                                title="Zoom in"
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.5"
                                >
                                  <circle cx="11" cy="11" r="8" />
                                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                  <line x1="11" y1="8" x2="11" y2="14" />
                                  <line x1="8" y1="11" x2="14" y2="11" />
                                </svg>
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-slate-400">
                              No preview available
                            </span>
                          )}
                        </div>
                        <div className="flex justify-between items-center w-full mt-2 px-1">
                          <span
                            className={`text-sm font-bold ${isSelected ? "text-blue-600" : "text-slate-500"}`}
                          >
                            Page {item.page}
                          </span>
                          <div
                            className={`w-5 h-5 rounded flex items-center justify-center border ${
                              isSelected
                                ? "bg-blue-600 border-blue-600 text-white"
                                : "border-slate-300"
                            }`}
                          >
                            {isSelected && (
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="pdf-edit-actions flex items-center justify-end gap-3">
                <button
                  className="px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-2xl transition-all cursor-pointer flex items-center gap-1.5 mr-auto border border-red-200 hover:border-red-300 shadow-sm"
                  onClick={() => {
                    if (selectModal.cardId) {
                      handleDeleteFile(selectModal.cardId);
                    }
                    setSelectModal((p) => ({ ...p, isOpen: false }));
                  }}
                  title="Permanently delete the uploaded file"
                >
                  <svg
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
                  Delete uploaded file
                </button>
                <button
                  className="pdf-edit-btn-cancel"
                  onClick={() =>
                    setSelectModal((p) => ({ ...p, isOpen: false }))
                  }
                >
                  Cancel
                </button>
                <button
                  className="pdf-edit-btn-confirm"
                  onClick={confirmSelectPages}
                  disabled={selectModal.selectedPages.length === 0}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Confirm & Process ({selectModal.selectedPages.length})
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Image zoom modal ─────────────────────────────────────────── */}
      <AnimatePresence>
        {zoomImage && (
          <motion.div
            className="fixed inset-0 z-999999 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomImage(null)}
          >
            <motion.div
              className="relative max-w-5xl max-h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl p-2 flex flex-col items-center"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="absolute top-4 right-4 bg-slate-900 text-white w-9 h-9 rounded-full flex items-center justify-center shadow-lg hover:bg-slate-700 transition-all z-10 cursor-pointer text-lg font-bold"
                onClick={() => setZoomImage(null)}
                title="Close"
              >
                ✕
              </button>
              <img
                src={zoomImage}
                alt="Zoomed page"
                className="w-auto max-h-[85vh] object-contain rounded-xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default UploadHub;
