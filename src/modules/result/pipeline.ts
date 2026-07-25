import { validateAndNormalizeInstagramUrl } from "@/modules/import";
import { extractMedia } from "@/modules/extract";
import { transcribe, translate, getLanguageLabel } from "@/modules/transcription";
import { createJobTempDir, cleanupJobTempDir } from "@/services/tempDir";
import { updateJobStep, completeJob, failJob } from "@/services/jobStore";
import { formatDuration } from "@/utils/formatDuration";
import { toPublicError } from "@/utils/errors";
import { TranscriptResult } from "@/types";

export async function runPipeline(jobId: string, rawUrl: string): Promise<void> {
  let workDir: string | null = null;

  try {
    updateJobStep(jobId, "importing");
    const url = validateAndNormalizeInstagramUrl(rawUrl);

    workDir = await createJobTempDir();

    updateJobStep(jobId, "extracting");
    const media = await extractMedia(url, workDir);

    updateJobStep(jobId, "transcribing");
    const { text, language } = await transcribe(media.audioPath);

    updateJobStep(jobId, "translating");
    const translatedText = await translate(text, language);

    const result: TranscriptResult = {
      thumbnailDataUrl: media.thumbnailDataUrl,
      audioDataUrl: media.audioDataUrl,
      durationSeconds: media.durationSeconds,
      durationLabel: formatDuration(media.durationSeconds),
      detectedLanguage: language,
      detectedLanguageLabel: getLanguageLabel(language),
      originalText: text,
      translatedText,
      sourceUrl: url,
    };

    completeJob(jobId, result);
  } catch (error) {
    failJob(jobId, toPublicError(error));
  } finally {
    if (workDir) {
      await cleanupJobTempDir(workDir);
    }
  }
}
