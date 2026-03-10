import fs from "fs";
import { PDFParse } from "pdf-parse";
import { GoogleGenAI } from "@google/genai";
import { withRetry } from "./gemini-retry";
import { logWarn } from "./logger";

export interface ParsedChapter {
  chapterNumber: number;
  title: string;
  content: string;
  vocabulary: { word: string; translation: string }[];
  quizQuestions: { question: string; options: string[]; correctIndex: number }[];
  dragDropItems: { sentence: string; words: string[] }[];
}

const MAX_CHARS_PER_CHUNK = 120000;
const GEMINI_PROMPT = `You are parsing a Portuguese language textbook PDF for a learning app. Extract structured content for each chapter/unit (Unidade).

Return a JSON object with a "chapters" array. Each chapter has:
- chapterNumber: number (0-based)
- title: string (unit title, e.g. "Olá! Eu sou a Ana.")
- content: string (2-4 sentence summary in English of what the chapter covers)
- vocabulary: array of { word: string, translation: string } - key Portuguese terms with English meanings (5-15 per chapter)
- quizQuestions: array of { question: string, options: string[4], correctIndex: number } - 2-4 multiple choice questions, correctIndex 0-3
- dragDropItems: array of { sentence: string, words: string[] } - Portuguese sentences split into words for reordering practice (1-3 per chapter)

Rules: Use European Portuguese (pt-PT). correctIndex is 0-based. For drag-drop, "words" = sentence split into correct order.
Return ONLY valid JSON. Example format: {"chapters":[{"chapterNumber":0,"title":"...","content":"...","vocabulary":[{"word":"Olá","translation":"Hello"}],"quizQuestions":[{"question":"How do you say Hello?","options":["Adeus","Olá","Bom dia","Obrigado"],"correctIndex":1}],"dragDropItems":[{"sentence":"Bom dia!","words":["Bom","dia","!"]}]}]}`;

function extractTextFromPdf(filePath: string): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      const buffer = fs.readFileSync(filePath);
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      await parser.destroy();
      resolve(result.text);
    } catch (e) {
      reject(e);
    }
  });
}

function parseJsonResponse(text: string): ParsedChapter[] {
  let cleaned = text.trim();
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }
  cleaned = cleaned.replace(/```json\s*/g, "").replace(/```\s*/g, "");
  const parsed = JSON.parse(cleaned) as { chapters?: ParsedChapter[] };
  if (!parsed.chapters || !Array.isArray(parsed.chapters)) {
    throw new Error("Invalid response: missing chapters array");
  }
  return parsed.chapters;
}

export async function parsePdfWithGemini(
  filePath: string,
  apiKey: string
): Promise<ParsedChapter[]> {
  const fullText = await extractTextFromPdf(filePath);
  const chunks: string[] = [];
  if (fullText.length <= MAX_CHARS_PER_CHUNK) {
    chunks.push(fullText);
  } else {
    for (let i = 0; i < fullText.length; i += MAX_CHARS_PER_CHUNK) {
      chunks.push(fullText.slice(i, i + MAX_CHARS_PER_CHUNK));
    }
  }

  const ai = new GoogleGenAI({ apiKey });
  const allChapters: ParsedChapter[] = [];
  const seenNumbers = new Set<number>();

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const userContent = `${GEMINI_PROMPT}\n\n--- PDF TEXT (chunk ${i + 1}/${chunks.length}) ---\n\n${chunk}`;
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: userContent,
        config: {
          responseMimeType: "application/json",
        },
      })
    );

    const text = response.candidates?.[0]?.content?.parts
      ?.map((p) => ("text" in p ? p.text : ""))
      .join("");
    if (!text) continue;

    try {
      const chapters = parseJsonResponse(text);
      for (const ch of chapters) {
        if (!seenNumbers.has(ch.chapterNumber)) {
          seenNumbers.add(ch.chapterNumber);
          allChapters.push({
            chapterNumber: ch.chapterNumber,
            title: ch.title ?? `Chapter ${ch.chapterNumber}`,
            content: ch.content ?? "",
            vocabulary: Array.isArray(ch.vocabulary) ? ch.vocabulary : [],
            quizQuestions: Array.isArray(ch.quizQuestions) ? ch.quizQuestions : [],
            dragDropItems: Array.isArray(ch.dragDropItems) ? ch.dragDropItems : [],
          });
        }
      }
    } catch {
      logWarn("gemini-pdf-parser", "Chunk parse failed");
    }
  }

  allChapters.sort((a, b) => a.chapterNumber - b.chapterNumber);
  return allChapters;
}
