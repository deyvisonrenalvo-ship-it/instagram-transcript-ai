export type PipelineStep =
  | "importing"
  | "extracting"
  | "transcribing"
  | "translating"
  | "done";

export type JobStatus = "pending" | "processing" | "completed" | "failed";

export interface TranscriptResult {
  thumbnailDataUrl: string;
  audioDataUrl: string;
  durationLabel: string;
  durationSeconds: number;
  detectedLanguage: string;
  detectedLanguageLabel: string;
  originalText: string;
  translatedText: string;
  sourceUrl: string;
}

export interface Job {
  id: string;
  status: JobStatus;
  step: PipelineStep;
  createdAt: number;
  result?: TranscriptResult;
  error?: {
    message: string;
    code: string;
  };
}

export interface JobPublicState {
  id: string;
  status: JobStatus;
  step: PipelineStep;
  result?: TranscriptResult;
  error?: {
    message: string;
    code: string;
  };
}
