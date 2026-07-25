import { PipelineStep } from "@/types";

const STEPS: { key: PipelineStep; label: string }[] = [
  { key: "importing", label: "Importando link" },
  { key: "extracting", label: "Baixando vídeo e extraindo mídia" },
  { key: "transcribing", label: "Transcrevendo áudio" },
  { key: "translating", label: "Traduzindo para Português" },
];

export function LoadingSteps({ currentStep }: { currentStep: PipelineStep }) {
  const currentIndex = STEPS.findIndex((step) => step.key === currentStep);

  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-6">
      {STEPS.map((step, index) => {
        const isDone = currentStep === "done" || index < currentIndex;
        const isActive = !isDone && index === currentIndex;

        return (
          <div key={step.key} className="flex items-center gap-3">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                isDone
                  ? "bg-emerald-500 text-white"
                  : isActive
                    ? "animate-pulse bg-violet-500 text-white"
                    : "bg-white/10 text-white/40"
              }`}
            >
              {isDone ? "✓" : index + 1}
            </span>
            <span
              className={
                isActive ? "text-white" : isDone ? "text-white/70" : "text-white/40"
              }
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
