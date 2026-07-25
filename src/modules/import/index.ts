import { InvalidUrlError } from "@/utils/errors";

const INSTAGRAM_URL_PATTERN =
  /^https?:\/\/(www\.)?instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(reel|reels|p|tv)\/[A-Za-z0-9_-]+\/?/i;

export function validateAndNormalizeInstagramUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();

  if (!trimmed) {
    throw new InvalidUrlError("Cole um link do Instagram para continuar.");
  }

  if (!INSTAGRAM_URL_PATTERN.test(trimmed)) {
    throw new InvalidUrlError();
  }

  return trimmed.split("?")[0];
}
