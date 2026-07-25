import { NextRequest, NextResponse } from "next/server";
import { getJob, toPublicState } from "@/services/jobStore";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params;
  const job = getJob(jobId);

  if (!job) {
    return NextResponse.json({ message: "Job não encontrado ou expirado." }, { status: 404 });
  }

  return NextResponse.json(toPublicState(job));
}
