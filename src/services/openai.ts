import OpenAI from "openai";
import { createReadStream } from "fs";
import { TranscriptionFailedError, TranslationFailedError } from "@/utils/errors";

let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY não configurada no ambiente.");
    }
    client = new OpenAI({ apiKey });
  }
  return client;
}

export interface TranscriptionOutput {
  text: string;
  language: string;
}

export async function transcribeAudio(audioPath: string): Promise<TranscriptionOutput> {
  try {
    const openai = getClient();
    const response = await openai.audio.transcriptions.create({
      file: createReadStream(audioPath),
      model: "whisper-1",
      response_format: "verbose_json",
    });

    return {
      text: response.text,
      language: (response as { language?: string }).language ?? "unknown",
    };
  } catch {
    throw new TranscriptionFailedError();
  }
}

export async function translateToPortuguese(text: string): Promise<string> {
  if (!text.trim()) {
    return "";
  }

  try {
    const openai = getClient();
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "Você é um tradutor profissional. Traduza o texto do usuário para Português do Brasil, mantendo o sentido, tom e formatação original. Responda apenas com a tradução, sem comentários adicionais.",
        },
        {
          role: "user",
          content: text,
        },
      ],
    });

    return completion.choices[0]?.message?.content?.trim() ?? "";
  } catch {
    throw new TranslationFailedError();
  }
}
