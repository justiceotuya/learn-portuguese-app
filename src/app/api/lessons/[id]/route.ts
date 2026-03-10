import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getLessonDetailCache } from "@/lib/cache";
import { apiError, apiSuccess } from "@/lib/api-response";

async function fetchLesson(id: string) {
  return prisma.lesson.findUnique({
    where: { id },
    include: {
      vocabulary: true,
      exercises: { orderBy: { order: "asc" } },
    },
  });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lesson = await getLessonDetailCache(id, () => fetchLesson(id));
  if (!lesson) {
    return apiError("Not found", 404);
  }
  return apiSuccess(lesson);
}
