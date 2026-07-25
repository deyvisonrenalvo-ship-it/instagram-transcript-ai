import { transcribeAudio, translateToPortuguese } from "@/services/openai";

const LANGUAGE_LABELS: Record<string, string> = {
  english: "Inglês",
  portuguese: "Português",
  spanish: "Espanhol",
  french: "Francês",
  german: "Alemão",
  italian: "Italiano",
  japanese: "Japonês",
  korean: "Coreano",
  chinese: "Chinês",
  russian: "Russo",
  arabic: "Árabe",
  hindi: "Hindi",
};

export interface TranscriptionOutput {
  text: string;
  language: string;
}

export async function transcribe(audioPath: string): Promise<TranscriptionOutput> {
  return transcribeAudio(audioPath);
}

export async function translate(text: string, language: string): Promise<string> {
  if (language.toLowerCase().startsWith("portuguese")) {
    return text;
  }
  return translateToPortuguese(text);
}

export function getLanguageLabel(language: string): string {
  const normalized = language.toLowerCase();
  if (LANGUAGE_LABELS[normalized]) {
    return LANGUAGE_LABELS[normalized];
  }
  if (!language || normalized === "unknown") {
    return "Desconhecido";
  }
  return language.charAt(0).toUpperCase() + language.slice(1);
}
