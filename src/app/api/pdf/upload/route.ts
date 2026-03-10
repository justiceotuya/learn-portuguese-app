import { NextRequest } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "@/lib/db";
import { getChaptersFromPdf } from "@/lib/pdf-parser";
import { computeFileHash } from "@/lib/pdf-utils";
import {
  getPdfHashCache,
  setPdfHashCache,
  invalidateLessons,
  invalidatePdfSources,
} from "@/lib/cache";
import { createLessonsFromChapters } from "@/services/pdf-processing.service";
import { requireAdminAuth } from "@/lib/admin-guard";
import { apiError, apiSuccess } from "@/lib/api-response";
import { logError } from "@/lib/logger";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  const authError = requireAdminAuth(request);
  if (authError) return authError;

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file || file.type !== "application/pdf") {
      return apiError("Please upload a PDF file", 400);
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return apiError("File too large. Maximum size is 50MB.", 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileHash = computeFileHash(buffer);

    const cached = await getPdfHashCache(fileHash);
    if (cached) {
      return apiSuccess({
        ok: true,
        id: cached.id,
        lessonCount: cached.lessonCount,
        fromCache: true,
      });
    }

    const existing = await prisma.pdfSource.findUnique({
      where: { fileHash },
      include: { _count: { select: { lessons: true } } },
    });
    if (existing && existing._count.lessons > 0) {
      await setPdfHashCache(fileHash, {
        id: existing.id,
        lessonCount: existing._count.lessons,
      });
      return apiSuccess({
        ok: true,
        id: existing.id,
        lessonCount: existing._count.lessons,
        fromCache: true,
      });
    }

    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }

    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const uploadPath = path.join(UPLOAD_DIR, fileName);
    fs.writeFileSync(uploadPath, buffer);

    let pdfSourceId: string | null = null;
    try {
      const pdfSource = await prisma.pdfSource.create({
        data: {
          name: file.name.replace(".pdf", ""),
          fileName,
          uploadPath,
          fileHash,
          status: "processing",
        },
      });
      pdfSourceId = pdfSource.id;

      const apiKey = process.env.GEMINI_API_KEY;
      type Chapter = Awaited<ReturnType<typeof getChaptersFromPdf>>[number];
      let chapters: Chapter[];
      if (apiKey) {
        try {
          const { parsePdfWithGemini } = await import("@/lib/gemini-pdf-parser");
          chapters = await parsePdfWithGemini(uploadPath, apiKey);
          if (chapters.length === 0) chapters = getChaptersFromPdf();
        } catch (e) {
          logError("upload-gemini", e);
          chapters = getChaptersFromPdf();
        }
      } else {
        chapters = getChaptersFromPdf();
      }

      const lessonCount = await createLessonsFromChapters(pdfSource.id, chapters);

      await prisma.pdfSource.update({
        where: { id: pdfSource.id },
        data: { status: "ready", processedAt: new Date() },
      });

      await setPdfHashCache(fileHash, {
        id: pdfSource.id,
        lessonCount,
      });
      await invalidateLessons();
      await invalidatePdfSources();

      return apiSuccess({
        ok: true,
        id: pdfSource.id,
        lessonCount,
      });
    } catch (e) {
      if (pdfSourceId) {
        await prisma.pdfSource.delete({ where: { id: pdfSourceId } }).catch(() => {});
      }
      if (fs.existsSync(uploadPath)) {
        fs.unlinkSync(uploadPath);
      }
      throw e;
    }
  } catch (error) {
    logError("upload", error);
    return apiError("Upload failed", 500);
  }
}
