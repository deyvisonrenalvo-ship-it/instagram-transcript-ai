import { join } from "path";
import { downloadVideo } from "@/services/ytdlp";
import {
  extractAudio,
  extractThumbnail,
  fileToBase64DataUrl,
  getDurationSeconds,
} from "@/services/ffmpeg";

export interface ExtractedMedia {
  audioPath: string;
  audioDataUrl: string;
  thumbnailDataUrl: string;
  durationSeconds: number;
}

export async function extractMedia(url: string, workDir: string): Promise<ExtractedMedia> {
  const videoPath = await downloadVideo(url, workDir);
  const durationSeconds = await getDurationSeconds(videoPath);

  const audioPath = join(workDir, "audio.mp3");
  await extractAudio(videoPath, audioPath);
  const audioDataUrl = await fileToBase64DataUrl(audioPath, "audio/mpeg");

  const thumbnailPath = join(workDir, "thumbnail.jpg");
  const thumbnailAt = Math.min(1, durationSeconds / 2);
  await extractThumbnail(videoPath, thumbnailPath, thumbnailAt);
  const thumbnailDataUrl = await fileToBase64DataUrl(thumbnailPath, "image/jpeg");

  return { audioPath, audioDataUrl, thumbnailDataUrl, durationSeconds };
}
