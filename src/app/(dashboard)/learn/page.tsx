"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Layers, ChevronRight } from "lucide-react";

async function fetchLessons() {
  const res = await fetch("/api/lessons");
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export default function LearnPage() {
  const { data: lessons = [], isLoading } = useQuery({
    queryKey: ["lessons"],
    queryFn: fetchLessons,
  });

  const byChapter = lessons.reduce(
    (acc: { [key: number]: typeof lessons }, l: { chapterNumber: number }) => {
      const ch = l.chapterNumber ?? 0;
      if (!acc[ch]) acc[ch] = [];
      acc[ch].push(l);
      return acc;
    },
    {}
  );
  const chapters = Object.keys(byChapter)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Learn</h1>
        <p className="text-muted-foreground">
          Study lessons from Português a Valer 1, following the book chapters
        </p>
      </div>

      <Tabs defaultValue="lessons">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="lessons">Lessons</TabsTrigger>
          <TabsTrigger value="flashcards">Flashcards (SRS)</TabsTrigger>
        </TabsList>
        <TabsContent value="lessons" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Chapters (Português a Valer 1)
              </CardTitle>
              <CardDescription>
                Follow the book structure. Each chapter has vocabulary, quiz, and
                drag-and-drop exercises.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-sm text-muted-foreground">Loading...</p>
              ) : chapters.length === 0 ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    No lessons yet. Upload the PDF in Admin to get started.
                  </p>
                  <Button className="mt-4" variant="outline" asChild>
                    <Link href="/admin">Go to Admin</Link>
                  </Button>
                </>
              ) : (
                <div className="space-y-6">
                  {chapters.map((ch) => (
                    <div key={ch}>
                      <h3 className="font-semibold text-lg mb-2">
                        Unidade {ch}
                      </h3>
                      <div className="space-y-2">
                        {(byChapter[ch] as { id: string; title: string; _count: { exercises: number } }[]).map((lesson) => (
                          <Link key={lesson.id} href={`/learn/${lesson.id}`}>
                            <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                              <span>{lesson.title}</span>
                              <span className="text-muted-foreground text-sm flex items-center gap-1">
                                {lesson._count.exercises} exercises
                                <ChevronRight className="h-4 w-4" />
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="flashcards" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5" />
                Spaced Repetition
              </CardTitle>
              <CardDescription>
                Review vocabulary at optimal intervals. Complete lessons to add
                words to your deck.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Complete lessons to add vocabulary to your deck for review.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
