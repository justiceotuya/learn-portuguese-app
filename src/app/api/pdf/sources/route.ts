import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getPdfSourcesCache } from "@/lib/cache";

async function fetchSources() {
  return prisma.pdfSource.findMany({
    orderBy: { uploadedAt: "desc" },
    include: { _count: { select: { lessons: true } } },
  });
}

export async function GET() {
  const sources = await getPdfSourcesCache(fetchSources) ?? await fetchSources();
  return NextResponse.json(sources);
}
