import { randomUUID } from "crypto";
import { Job, JobPublicState, PipelineStep, TranscriptResult } from "@/types";

const jobs = new Map<string, Job>();
const JOB_TTL_MS = 30 * 60 * 1000;

export function createJob(): Job {
  const job: Job = {
    id: randomUUID(),
    status: "pending",
    step: "importing",
    createdAt: Date.now(),
  };
  jobs.set(job.id, job);
  scheduleCleanup(job.id);
  return job;
}

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function updateJobStep(id: string, step: PipelineStep): void {
  const job = jobs.get(id);
  if (!job) return;
  job.status = "processing";
  job.step = step;
}

export function completeJob(id: string, result: TranscriptResult): void {
  const job = jobs.get(id);
  if (!job) return;
  job.status = "completed";
  job.step = "done";
  job.result = result;
}

export function failJob(id: string, error: { message: string; code: string }): void {
  const job = jobs.get(id);
  if (!job) return;
  job.status = "failed";
  job.error = error;
}

export function toPublicState(job: Job): JobPublicState {
  return {
    id: job.id,
    status: job.status,
    step: job.step,
    result: job.result,
    error: job.error,
  };
}

function scheduleCleanup(id: string): void {
  setTimeout(() => {
    jobs.delete(id);
  }, JOB_TTL_MS).unref();
}
