"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, Volume2, Loader2 } from "lucide-react";
import { usePostHog } from "posthog-js/react";
import { useSpeech } from "@/hooks/use-speech";

const SAMPLE_WORD = "Olá";

export default function GamePage() {
  const [isListening, setIsListening] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const posthog = usePostHog();
  const { speak, isPlaying, prefetch } = useSpeech();

  useEffect(() => {
    prefetch([SAMPLE_WORD]);
  }, [prefetch]);

  const sampleWord = SAMPLE_WORD;

  const handleStartListening = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      setResult("Speech recognition not supported in this browser. Try Chrome.");
      return;
    }

    const win = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    const Recognition = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new (Recognition as new () => {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      start: () => void;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onresult: ((e: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => void) | null;
      onerror: ((e: Event) => void) | null;
    })();
    recognition.lang = "pt-PT";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => {
      const transcript = event.results[0][0].transcript;
      setResult(transcript);
      posthog?.capture("pronunciation_practiced", { word: sampleWord, said: transcript });
    };
    recognition.onerror = () => {
      setResult("Error. Please try again.");
      setIsListening(false);
    };

    setResult(null);
    recognition.start();
  };

  const speakWord = () => speak(sampleWord);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Game Mode</h1>
        <p className="text-muted-foreground">
          Practice pronunciation with voice recognition. Listen, then speak.
        </p>
      </div>

      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Pronunciation Practice</CardTitle>
          <CardDescription>
            Click the speaker to hear the word, then click the mic to say it
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="icon"
              className="h-16 w-16"
              onClick={speakWord}
              disabled={isPlaying(sampleWord)}
            >
              {isPlaying(sampleWord) ? (
                <Loader2 className="h-8 w-8 animate-spin" />
              ) : (
                <Volume2 className="h-8 w-8" />
              )}
            </Button>
            <span className="text-3xl font-bold">{sampleWord}</span>
            <Button
              variant={isListening ? "destructive" : "default"}
              size="icon"
              className="h-16 w-16"
              onClick={handleStartListening}
              disabled={isListening}
            >
              <Mic className="h-8 w-8" />
            </Button>
          </div>
          {result && (
            <p className="text-center text-sm text-muted-foreground">
              You said: <span className="font-medium text-foreground">{result}</span>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
