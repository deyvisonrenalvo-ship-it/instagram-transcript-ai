import { spawn } from "child_process";
import { existsSync } from "fs";
import { copyFile, readdir } from "fs/promises";
import { join } from "path";
import { DownloadFailedError, PrivateOrUnavailableError } from "@/utils/errors";

const PYTHON_CMD = process.env.PYTHON_CMD ?? "python";
const YTDLP_MODULE_ARGS = ["-m", "yt_dlp"];

async function getAuthArgs(workDir: string): Promise<string[]> {
  const cookiesFile = process.env.YTDLP_COOKIES_FILE;
  if (cookiesFile) {
    // yt-dlp rewrites the cookies file after use (e.g. refreshed csrftoken).
    // Secret-file mounts (e.g. Render's /etc/secrets) are read-only, so copy
    // to a writable location first or the whole process crashes on exit.
    const writableCookiesPath = join(workDir, "cookies.txt");
    await copyFile(cookiesFile, writableCookiesPath);
    return ["--cookies", writableCookiesPath];
  }

  const cookiesFromBrowser = process.env.YTDLP_COOKIES_FROM_BROWSER;
  if (cookiesFromBrowser) {
    return ["--cookies-from-browser", cookiesFromBrowser];
  }

  return [];
}

const DOWNLOAD_TIMEOUT_MS = 90_000;

function runProcess(
  cmd: string,
  args: string[],
  timeoutMs: number
): Promise<{ stdout: string; stderr: string; code: number | null; timedOut: boolean }> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { windowsHide: true });
    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);

    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, code, timedOut });
    });
  });
}

export async function downloadVideo(url: string, workDir: string): Promise<string> {
  const outputTemplate = join(workDir, "video.%(ext)s");
  const authArgs = await getAuthArgs(workDir);

  const cookiesFile = process.env.YTDLP_COOKIES_FILE;
  console.error(
    `[ytdlp] starting download. authMode=${authArgs[0] ?? "none"} cookiesFile=${cookiesFile ?? "unset"} cookiesFileExists=${cookiesFile ? existsSync(cookiesFile) : "n/a"}`
  );

  const { code, stderr, timedOut } = await runProcess(
    PYTHON_CMD,
    [
      ...YTDLP_MODULE_ARGS,
      "--no-playlist",
      "--no-warnings",
      "--socket-timeout",
      "20",
      "--retries",
      "2",
      ...authArgs,
      "-f",
      "mp4/best",
      "-o",
      outputTemplate,
      url,
    ],
    DOWNLOAD_TIMEOUT_MS
  );

  if (timedOut) {
    console.error(`[ytdlp] download timed out after ${DOWNLOAD_TIMEOUT_MS}ms and was killed`);
    throw new DownloadFailedError(
      "O download demorou demais e foi cancelado. Tente novamente."
    );
  }

  if (code !== 0) {
    console.error(`[ytdlp] download failed with code=${code}. stderr:\n${stderr}`);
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
