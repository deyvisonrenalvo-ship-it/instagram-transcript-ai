export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hh = Math.floor(seconds / 3600);
  const mm = Math.floor((seconds % 3600) / 60);
  const ss = seconds % 60;

  const pad = (n: number) => n.toString().padStart(2, "0");

  return `${pad(hh)}:${pad(mm)}:${pad(ss)}`;
}
