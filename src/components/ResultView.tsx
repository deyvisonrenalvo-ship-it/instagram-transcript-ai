"use client";

import { useState } from "react";
import { TranscriptResult } from "@/types";

interface ResultViewProps {
  result: TranscriptResult;
  onReset: () => void;
}

export function ResultView({ result, onReset }: ResultViewProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(result.translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    const blob = new Blob([result.translatedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "transcricao.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadAudio() {
    const link = document.createElement("a");
    link.href = result.audioDataUrl;
    link.download = "audio.mp3";
    link.click();
  }

  function handleDownloadThumbnail() {
    const link = document.createElement("a");
    link.href = result.thumbnailDataUrl;
    link.download = "miniatura.jpg";
    link.click();
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-6 rounded-xl border border-white/10 bg-white/5 p-6 sm:flex-row">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={result.thumbnailDataUrl}
          alt="Miniatura do vídeo"
          className="w-full rounded-lg object-cover sm:w-48"
        />
        <div className="flex flex-col justify-center gap-3 text-sm">
          <div className="flex items-center gap-2">
            <span>🖼️</span>
            <span className="text-white/50">Miniatura do vídeo</span>
            <button
              onClick={handleDownloadThumbnail}
              className="rounded-md bg-white/10 px-2 py-1 text-xs font-medium text-white transition hover:bg-white/20"
            >
              Baixar
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span>⏱️</span>
            <span className="text-white/50">Duração:</span>
            <span className="font-medium text-white">{result.durationLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>🌐</span>
            <span className="text-white/50">Idioma original:</span>
            <span className="font-medium text-white">{result.detectedLanguageLabel}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-center gap-2 text-sm text-white/50">
          <span>🎵</span>
          <span>Arquivo de áudio extraído</span>
        </div>
        <audio controls src={result.audioDataUrl} className="w-full" />
        <button
          onClick={handleDownloadAudio}
          className="self-start rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
        >
          Baixar Áudio
        </button>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/5 p-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white/50">
          Transcrição em Português
        </h2>
        <p className="whitespace-pre-wrap leading-relaxed text-white">
          {result.translatedText}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleCopy}
          className="rounded-lg bg-white/10 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/20"
        >
          {copied ? "Copiado!" : "Copiar Transcrição"}
        </button>
        <button
          onClick={handleDownload}
          className="rounded-lg bg-white/10 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/20"
        >
          Baixar como TXT
        </button>
        <button
          onClick={onReset}
          className="ml-auto rounded-lg px-5 py-3 text-sm font-medium text-white/60 transition hover:text-white"
        >
          Transcrever outro vídeo
        </button>
      </div>
    </div>
  );
}
