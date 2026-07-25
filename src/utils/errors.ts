export class AppError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "AppError";
  }
}

export class InvalidUrlError extends AppError {
  constructor(message = "Este link não parece ser um Reel ou vídeo válido do Instagram.") {
    super("INVALID_URL", message);
  }
}

export class PrivateOrUnavailableError extends AppError {
  constructor(
    message = "Não foi possível acessar este vídeo. Ele pode ser privado, ter sido removido ou o link está incorreto."
  ) {
    super("PRIVATE_OR_UNAVAILABLE", message);
  }
}

export class DownloadFailedError extends AppError {
  constructor(message = "Falha ao baixar o vídeo do Instagram. Tente novamente em instantes.") {
    super("DOWNLOAD_FAILED", message);
  }
}

export class ExtractionFailedError extends AppError {
  constructor(message = "Falha ao extrair áudio, miniatura ou duração do vídeo.") {
    super("EXTRACTION_FAILED", message);
  }
}

export class TranscriptionFailedError extends AppError {
  constructor(message = "Falha ao transcrever o áudio. Tente novamente.") {
    super("TRANSCRIPTION_FAILED", message);
  }
}

export class TranslationFailedError extends AppError {
  constructor(message = "Falha ao traduzir a transcrição para Português.") {
    super("TRANSLATION_FAILED", message);
  }
}

export function toPublicError(error: unknown): { message: string; code: string } {
  if (error instanceof AppError) {
    return { message: error.message, code: error.code };
  }
  return {
    message: "Ocorreu um erro inesperado ao processar o vídeo. Tente novamente.",
    code: "UNKNOWN",
  };
}
