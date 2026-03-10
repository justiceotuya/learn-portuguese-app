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

const DEFAULT_SEED_PATH = path.join(process.cwd(), "..", "portugues_a_valer_1_livro_do_aluno.pdf");

export const maxDuration = 120;

function getSeedPdfPath(): string {
  const envPath = process.env.SEED_PDF_PATH;
  return envPath ?? DEFAULT_SEED_PATH;
}

export async function POST(_request: NextRequest) {
  const authError = requireAdminAuth(_request);
  if (authError) return authError;

  try {
    const uploadDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const pdfPath = getSeedPdfPath();
    const pdfExists = fs.existsSync(pdfPath);
    const buffer = pdfExists ? fs.readFileSync(pdfPath) : Buffer.alloc(0);
    const fileHash = buffer.length > 0 ? computeFileHash(buffer) : null;

    if (fileHash) {
      const cached = await getPdfHashCache(fileHash);
      if (cached) {
        return apiSuccess({
          ok: true,
          message: "Sample data already loaded",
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
          message: "Sample data already loaded",
          id: existing.id,
          lessonCount: existing._count.lessons,
          fromCache: true,
        });
      }
    } else {
      const existing = await prisma.pdfSource.findFirst({
        where: { name: { contains: "Português a Valer" } },
        include: { _count: { select: { lessons: true } } },
      });
      if (existing && existing._count.lessons > 0) {
        return apiSuccess({
          ok: true,
          message: "Sample data already loaded",
          id: existing.id,
          lessonCount: existing._count.lessons,
          fromCache: true,
        });
      }
    }

    const fileName = `portugues_a_valer_1-${Date.now()}.pdf`;
    const uploadPath = path.join(uploadDir, fileName);
    if (pdfExists) {
      fs.copyFileSync(pdfPath, uploadPath);
    }

    const pdfSource = await prisma.pdfSource.create({
      data: {
        name: "Português a Valer 1 - Livro do Aluno",
        fileName: pdfExists ? fileName : "sample",
        uploadPath: pdfExists ? uploadPath : uploadDir,
        fileHash,
        status: "processing",
      },
    });

    type Chapter = Awaited<ReturnType<typeof getChaptersFromPdf>>[number];
    let chapters: Chapter[];
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && pdfExists) {
      try {
        const { parsePdfWithGemini } = await import("@/lib/gemini-pdf-parser");
        chapters = await parsePdfWithGemini(uploadPath, apiKey);
        if (chapters.length === 0) chapters = getChaptersFromPdf();
      } catch (e) {
        logError("seed-gemini", e);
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

    if (fileHash) {
      await setPdfHashCache(fileHash, {
        id: pdfSource.id,
        lessonCount,
      });
    }
    await invalidateLessons();
    await invalidatePdfSources();

    return apiSuccess({
      ok: true,
      message: "Sample data loaded",
      id: pdfSource.id,
      lessonCount,
    });
  } catch (error) {
    logError("seed", error);
    return apiError("Seed failed", 500);
  }
}
