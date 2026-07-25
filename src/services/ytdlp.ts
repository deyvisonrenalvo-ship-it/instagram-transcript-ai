import { spawn } from "child_process";
import { readdir } from "fs/promises";
import { join } from "path";
import { DownloadFailedError, PrivateOrUnavailableError } from "@/utils/errors";

const PYTHON_CMD = process.env.PYTHON_CMD ?? "python";
const YTDLP_MODULE_ARGS = ["-m", "yt_dlp"];

function getAuthArgs(): string[] {
  const cookiesFile = process.env.YTDLP_COOKIES_FILE;
  if (cookiesFile) {
    return ["--cookies", cookiesFile];
  }

  const cookiesFromBrowser = process.env.YTDLP_COOKIES_FROM_BROWSER;
  if (cookiesFromBrowser) {
    return ["--cookies-from-browser", cookiesFromBrowser];
  }

  return [];
}

function runProcess(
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

export async function downloadVideo(url: string, workDir: string): Promise<string> {
  const outputTemplate = join(workDir, "video.%(ext)s");

  const { code, stderr } = await runProcess(PYTHON_CMD, [
    ...YTDLP_MODULE_ARGS,
    "--no-playlist",
    "--no-warnings",
    ...getAuthArgs(),
    "-f",
    "mp4/best",
    "-o",
    outputTemplate,
    url,
  ]);

  if (code !== 0) {
    if (/private|login required|not available|unavailable|does not exist/i.test(stderr)) {
      throw new PrivateOrUnavailableError();
    }
    throw new DownloadFailedError();
  }

  const files = await readdir(workDir);
  const videoFile = files.find((f) => f.startsWith("video."));
  if (!videoFile) {
    throw new DownloadFailedError();
  }

  return join(workDir, videoFile);
}
