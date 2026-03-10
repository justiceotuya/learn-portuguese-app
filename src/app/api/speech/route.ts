import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { pcmToWav } from "@/lib/pcm-to-wav";
import { hashText } from "@/lib/pdf-utils";
import { getSpeechCache, setSpeechCache } from "@/lib/cache";
import { apiError } from "@/lib/api-response";
import { logError } from "@/lib/logger";

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_TTS_MODEL ?? "gemini-2.5-flash-preview-tts";

export async function POST(request: NextRequest) {
  if (!apiKey) {
    return apiError("GEMINI_API_KEY not configured", 500);
  }

  try {
    const { text } = (await request.json()) as { text?: string };
    if (!text || typeof text !== "string") {
      return apiError("Missing text", 400);
    }

    const textHash = hashText(text);
    const cached = await getSpeechCache(textHash);
    if (cached) {
      const wavBuffer = Buffer.from(cached, "base64");
      return new NextResponse(new Uint8Array(wavBuffer), {
        headers: {
          "Content-Type": "audio/wav",
        },
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Kore" },
          },
        },
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    const base64Data = part && "inlineData" in part ? part.inlineData?.data : undefined;

    if (!base64Data) {
      return apiError("No audio in response", 500);
    }

    const pcmBuffer = Buffer.from(base64Data, "base64");
    const wavBuffer = pcmToWav(pcmBuffer);
    const base64Wav = wavBuffer.toString("base64");
    await setSpeechCache(textHash, base64Wav);

    return new NextResponse(new Uint8Array(wavBuffer), {
      headers: {
        "Content-Type": "audio/wav",
      },
    });
  } catch (error) {
    logError("speech", error);
    return apiError("Speech generation failed", 500);
  }
}
