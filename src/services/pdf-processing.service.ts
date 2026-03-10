import { prisma } from "@/lib/db";
import type { ParsedChapter } from "@/lib/pdf-parser";

const TOPIC = "Português a Valer 1";
const CEFR_LEVEL = "A1";

function buildLessonContent(ch: ParsedChapter): string {
  const vocabSummary = ch.vocabulary.map((v) => `${v.word} (${v.translation})`).join(", ");
  return (
    ch.content ??
    `Unidade ${ch.chapterNumber}: ${ch.title}.\n\nCompetências lexicais: ${vocabSummary}`
  );
}

export async function createLessonsFromChapters(
  pdfSourceId: string,
  chapters: ParsedChapter[]
): Promise<number> {
  await prisma.$transaction(async (tx) => {
    for (let i = 0; i < chapters.length; i++) {
      const ch = chapters[i];
      const lesson = await tx.lesson.create({
        data: {
          pdfSourceId,
          order: i,
          chapterNumber: ch.chapterNumber,
          title: ch.title,
          content: buildLessonContent(ch),
          cefrLevel: CEFR_LEVEL,
          topic: TOPIC,
        },
      });

      if (ch.vocabulary.length > 0) {
        await tx.vocabulary.createMany({
          data: ch.vocabulary.map((v) => ({
            lessonId: lesson.id,
            word: v.word,
            translation: v.translation,
          })),
        });
      }

      const exercises: { lessonId: string; type: string; content: object; order: number }[] = [];
      let order = 0;
      for (const q of ch.quizQuestions) {
        exercises.push({
          lessonId: lesson.id,
          type: "quiz",
          content: {
            question: q.question,
            options: q.options,
            correctIndex: q.correctIndex,
          },
          order: order++,
        });
      }
      for (const d of ch.dragDropItems) {
        exercises.push({
          lessonId: lesson.id,
          type: "drag_drop",
          content: { sentence: d.sentence, words: d.words },
          order: order++,
        });
      }
      if (exercises.length > 0) {
        await tx.exercise.createMany({
          data: exercises,
        });
      }
    }
  });

  return chapters.length;
}
