"use client";

import { useState, useCallback, useRef } from "react";
import { toast } from "@/lib/toast-store";

const blobCache = new Map<string, Blob>();

async function fetchSpeech(text: string): Promise<Blob> {
  const res = await fetch("/api/speech", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Speech failed");
  }
  return res.blob();
}

function playBlob(blob: Blob): Promise<void> {
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  return new Promise((resolve, reject) => {
    audio.onended = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Playback failed"));
    };
    audio.play().catch(reject);
  });
}

export function useSpeech() {
  const [playingText, setPlayingText] = useState<string | null>(null);
  const prefetchedRef = useRef<Set<string>>(new Set());

  const prefetch = useCallback((texts: string[]) => {
    for (const text of texts) {
      if (!text.trim() || blobCache.has(text) || prefetchedRef.current.has(text)) continue;
      prefetchedRef.current.add(text);
      fetchSpeech(text)
        .then((blob) => {
          blobCache.set(text, blob);
        })
        .catch(() => {
          prefetchedRef.current.delete(text);
        });
    }
  }, []);

  const speak = useCallback(async (text: string) => {
    setPlayingText(text);
    try {
      let blob = blobCache.get(text);
      if (!blob) {
        blob = await fetchSpeech(text);
        blobCache.set(text, blob);
      }
      await playBlob(blob);
    } catch (e) {
      toast({
        variant: "error",
        title: "Speech failed",
        description: e instanceof Error ? e.message : "Could not play audio",
      });
    } finally {
      setPlayingText(null);
    }
  }, []);

  const isPlaying = (text: string) => playingText === text;
  return { speak, isPlaying, prefetch };
}
