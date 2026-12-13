export interface PdfUploadResponse {
  id: string;
  status: string;
  fileName: string;
  createdAt: string;
  extractedText: string;
  numPages: number;
  previews?: Array<{ page: number; thumbnail: string }>;
}

export interface UploadQuota {
  limit: number;
  used: number;
  remaining: number;
}

export interface UploadStatusResponse {
  id: string;
  status: "PENDING" | "INDEXED" | "FAILED";
  currentStep:
    | "PARSING"
    | "EXTRACTING"
    | "CHUNKING" | "EMBEDDING" | "STORING" | "DONE";
  progress: number;
}

export interface SelectPagesModal {
  isOpen: boolean;
  cardId: string;
  uploadId: string;
  numPages: number;
  previews: Array<{ page: number; thumbnail: string }>;
  selectedPages: number[];
}

export interface UploadedFile {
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
