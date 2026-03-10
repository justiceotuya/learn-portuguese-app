import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLessonsListCache } from "@/lib/cache";

async function fetchLessons() {
  return prisma.lesson.findMany({
    orderBy: [{ chapterNumber: "asc" }, { order: "asc" }],
    include: {
      vocabulary: true,
      _count: { select: { exercises: true } },
    },
  });
}

export async function GET() {
  const lessons = await getLessonsListCache(fetchLessons) ?? await fetchLessons();
  return NextResponse.json(lessons);
}
