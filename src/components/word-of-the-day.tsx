"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Volume2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWordsOfTheDay, type WordOfTheDay } from "@/lib/words-of-the-day";
import { useSpeech } from "@/hooks/use-speech";

export function WordOfTheDayCard() {
  const [words] = useState<WordOfTheDay[]>(() => getWordsOfTheDay());
  const { speak, isPlaying, prefetch } = useSpeech();

  useEffect(() => {
    prefetch(words.map((w) => w.examplePhrase));
  }, [words, prefetch]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Words of the Day (10)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {words.map((word, i) => (
            <div
              key={`${word.wordPortuguese}-${i}`}
              className="space-y-1 rounded-lg border p-3"
            >
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-bold">{word.wordPortuguese}</span>
                <span className="text-sm text-muted-foreground">
                  {word.wordEnglish}
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-mono">
                {word.pronunciation}
              </p>
              <div className="space-y-1 pt-2 border-t">
                <div className="flex items-start gap-2">
                  <span className="text-xs flex-1">{word.examplePhrase}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={() => speak(word.examplePhrase)}
                    disabled={isPlaying(word.examplePhrase)}
                    aria-label="Listen to phrase (Gemini)"
                  >
                    {isPlaying(word.examplePhrase) ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground italic">
                  {word.exampleMeaning}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
