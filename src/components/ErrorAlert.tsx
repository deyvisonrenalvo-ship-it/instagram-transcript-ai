interface ErrorAlertProps {
  message: string;
  onRetry: () => void;
}

export function ErrorAlert({ message, onRetry }: ErrorAlertProps) {
  return (
    <div className="w-full rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center">
      <p className="text-red-200">{message}</p>
      <button
        onClick={onRetry}
        className="mt-4 rounded-lg bg-red-500/20 px-4 py-2 text-sm font-medium text-red-100 transition hover:bg-red-500/30"
      >
        Tentar novamente
      </button>
    </div>
  );
}
