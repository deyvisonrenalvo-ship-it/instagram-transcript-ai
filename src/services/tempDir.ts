import { mkdtemp, rm } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";

const APP_TEMP_PREFIX = join(tmpdir(), "instagram-transcript-ai-");

export async function createJobTempDir(): Promise<string> {
  return mkdtemp(APP_TEMP_PREFIX);
}

export async function cleanupJobTempDir(dir: string): Promise<void> {
  await rm(dir, { recursive: true, force: true });
}
