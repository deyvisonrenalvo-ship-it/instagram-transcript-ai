"use client";

import { useCallback, useRef, useState } from "react";
import { UrlForm } from "@/components/UrlForm";
import { LoadingSteps } from "@/components/LoadingSteps";
import { ErrorAlert } from "@/components/ErrorAlert";
import { ResultView } from "@/components/ResultView";
import { JobPublicState, PipelineStep, TranscriptResult } from "@/types";

type ViewState =
  | { phase: "idle" }
  | { phase: "loading"; step: PipelineStep }
  | { phase: "success"; result: TranscriptResult }
  | { phase: "error"; message: string };

const POLL_INTERVAL_MS = 1500;

export default function Home() {
  const [state, setState] = useState<ViewState>({ phase: "idle" });
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollTimer.current) {
      clearTimeout(pollTimer.current);
      pollTimer.current = null;
    }
  }, []);

  const pollJob = useCallback((jobId: string) => {
    const poll = async () => {
      try {
        const response = await fetch(`/api/transcribe/${jobId}`);
        if (!response.ok) {
          setState({
            phase: "error",
            message: "Não foi possível consultar o andamento do processamento.",
          });
          return;
        }

        const data: JobPublicState = await response.json();

        if (data.status === "completed" && data.result) {
          setState({ phase: "success", result: data.result });
          return;
        }

        if (data.status === "failed") {
          setState({
            phase: "error",
            message: data.error?.message ?? "Ocorreu um erro ao processar o vídeo.",
          });
          return;
        }

        setState({ phase: "loading", step: data.step });
        pollTimer.current = setTimeout(poll, POLL_INTERVAL_MS);
      } catch {
        setState({ phase: "error", message: "Falha de conexão ao consultar o andamento." });
      }
    };

    poll();
  }, []);

  const handleSubmit = useCallback(
    async (url: string) => {
      stopPolling();
      setState({ phase: "loading", step: "importing" });

      try {
        const response = await fetch("/api/transcribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });

        if (!response.ok) {
          setState({ phase: "error", message: "Não foi possível iniciar o processamento." });
          return;
        }

        const data: { jobId: string } = await response.json();
        pollJob(data.jobId);
      } catch {
        setState({ phase: "error", message: "Falha de conexão com o servidor." });
      }
    },
    [pollJob, stopPolling]
  );

  const handleReset = useCallback(() => {
    stopPolling();
    setState({ phase: "idle" });
  }, [stopPolling]);

  return (
    <main className="min-h-screen bg-[#0b0b12] px-4 py-16 text-white">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-10">
        <div className="text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">Instagram Transcript AI</h1>
          <p className="mt-2 text-white/50">
            Cole o link de um Reel ou vídeo público e receba a transcrição traduzida em
            Português
          </p>
        </div>

        {state.phase !== "success" && (
          <UrlForm onSubmit={handleSubmit} isLoading={state.phase === "loading"} />
        )}

        {state.phase === "loading" && <LoadingSteps currentStep={state.step} />}

        {state.phase === "error" && (
          <ErrorAlert message={state.message} onRetry={handleReset} />
        )}

        {state.phase === "success" && (
          <ResultView result={state.result} onReset={handleReset} />
        )}
      </div>
    </main>
  );
}
