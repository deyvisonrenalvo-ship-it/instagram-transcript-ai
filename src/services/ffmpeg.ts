import { spawn } from "child_process";
import { readFile } from "fs/promises";
import { ExtractionFailedError } from "@/utils/errors";

const FFMPEG_CMD = process.env.FFMPEG_PATH ?? "ffmpeg";
const FFPROBE_CMD = process.env.FFPROBE_PATH ?? "ffprobe";

function run(
  cmd: string,
  args: string[]
): Promise<{ stdout: string; stderr: string; code: number | null }> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { windowsHide: true });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", reject);
    child.on("close", (code) => resolve({ stdout, stderr, code }));
  });
}

export async function getDurationSeconds(videoPath: string): Promise<number> {
  const { stdout, code } = await run(FFPROBE_CMD, [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    videoPath,
  ]);

  const seconds = parseFloat(stdout.trim());
  if (code !== 0 || Number.isNaN(seconds)) {
    throw new ExtractionFailedError();
  }
  return seconds;
}

export async function extractAudio(videoPath: string, outputPath: string): Promise<void> {
  const { code } = await run(FFMPEG_CMD, [
    "-y",
    "-i",
    videoPath,
    "-vn",
    "-acodec",
    "libmp3lame",
    "-q:a",
    "4",
    outputPath,
  ]);
  if (code !== 0) {
    throw new ExtractionFailedError();
  }
}

export async function extractThumbnail(
  videoPath: string,
  outputPath: string,
  atSeconds: number
): Promise<void> {
  const { code } = await run(FFMPEG_CMD, [
    "-y",
    "-ss",
    atSeconds.toFixed(2),
    "-i",
    videoPath,
    "-frames:v",
    "1",
    "-q:v",
    "2",
    outputPath,
  ]);
  if (code !== 0) {
    throw new ExtractionFailedError();
  }
}

export async function fileToBase64DataUrl(path: string, mime: string): Promise<string> {
  const buffer = await readFile(path);
  return `data:${mime};base64,${buffer.toString("base64")}`;
}
