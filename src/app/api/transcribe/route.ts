import { NextRequest, NextResponse } from "next/server";
import { createJob } from "@/services/jobStore";
import { runPipeline } from "@/modules/result/pipeline";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url : "";

  const job = createJob();
  void runPipeline(job.id, url);

  return NextResponse.json({ jobId: job.id });
}
