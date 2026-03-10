"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { ArrowLeft, Check, GripVertical } from "lucide-react";

async function fetchLesson(id: string) {
  const res = await fetch(`/api/lessons/${id}`);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

interface Exercise {
  id: string;
  type: string;
  content: Record<string, unknown>;
  order: number;
}

export default function LessonDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: lesson, isLoading } = useQuery({
    queryKey: ["lesson", id],
    queryFn: () => fetchLesson(id),
    enabled: !!id,
  });

  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizChecked, setQuizChecked] = useState<Record<number, boolean>>({});
  const [dragOrder, setDragOrder] = useState<Record<number, string[]>>({});
  const [dragChecked, setDragChecked] = useState<Record<number, boolean>>({});
  const initializedLesson = useRef<string | null>(null);

  const exercises = (lesson?.exercises ?? []) as Exercise[];
  const dragExs = exercises.filter((e) => e.type === "drag_drop");

  useEffect(() => {
    if (!lesson?.id || initializedLesson.current === lesson.id) return;
    initializedLesson.current = lesson.id;
    const initial: Record<number, string[]> = {};
    dragExs.forEach((ex, idx) => {
      const content = ex.content as { words?: string[] };
      const words = content.words ?? [];
      if (words.length > 0) {
        initial[idx] = [...words].sort(() => Math.random() - 0.5);
      }
    });
    if (Object.keys(initial).length > 0) {
      setDragOrder(initial);
      setDragChecked({});
      setQuizAnswers({});
      setQuizChecked({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only init when lesson changes
  }, [lesson?.id]);

  if (isLoading || !lesson) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  const vocab = lesson.vocabulary ?? [];
  const quizExs = exercises.filter((e) => e.type === "quiz");

  const handleQuizSelect = (exIndex: number, optionIndex: number) => {
    setQuizAnswers((prev) => ({ ...prev, [exIndex]: optionIndex }));
    setQuizChecked((prev) => ({ ...prev, [exIndex]: false }));
  };

  const checkQuiz = (exIndex: number) => {
    setQuizChecked((prev) => ({ ...prev, [exIndex]: true }));
  };

  const handleDragEnd = (result: { destination?: { index: number } | null; source: { droppableId: string; index: number } }) => {
    if (!result.destination) return;
    const exIndex = parseInt(result.source.droppableId.replace("drag-", ""), 10);
    if (isNaN(exIndex)) return;
    const current = dragOrder[exIndex] ?? [];
    const copy = [...current];
    const [removed] = copy.splice(result.source.index, 1);
    copy.splice(result.destination.index, 0, removed);
    setDragOrder((prev) => ({ ...prev, [exIndex]: copy }));
    setDragChecked((prev) => ({ ...prev, [exIndex]: false }));
  };

  const checkDrag = (exIndex: number) => {
    setDragChecked((prev) => ({ ...prev, [exIndex]: true }));
  };

  const isDragCorrect = (exIndex: number, correctWords: string[]) => {
    const order = dragOrder[exIndex];
    if (!order) return false;
    return JSON.stringify(order) === JSON.stringify(correctWords);
  };

  return (
    <div className="space-y-6">
      <Link href="/learn" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back to Lessons
      </Link>

      <div>
        <h1 className="text-3xl font-bold">
          Unidade {lesson.chapterNumber ?? "?"}: {lesson.title}
        </h1>
        <p className="text-muted-foreground">{lesson.cefrLevel} · {lesson.topic}</p>
      </div>

      <Tabs defaultValue="content">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="quiz">Quiz</TabsTrigger>
          <TabsTrigger value="drag">Drag & Drop</TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Lesson Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground whitespace-pre-wrap">
                {lesson.content || "No content."}
              </p>
              {vocab.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Vocabulary</h4>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {vocab.map((v: { word: string; translation: string }) => (
                      <div
                        key={v.word}
                        className="flex justify-between p-2 rounded bg-muted/50"
                      >
                        <span className="font-medium">{v.word}</span>
                        <span className="text-muted-foreground">{v.translation}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quiz" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Quiz</CardTitle>
              <p className="text-sm text-muted-foreground">
                Select the correct answer for each question.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {quizExs.length === 0 ? (
                <p className="text-muted-foreground">No quiz for this chapter.</p>
              ) : (
                quizExs.map((ex, idx) => {
                  const content = ex.content as { question: string; options: string[]; correctIndex: number };
                  const selected = quizAnswers[idx];
                  const checked = quizChecked[idx];
                  const correct = selected === content.correctIndex;
                  return (
                    <div key={ex.id} className="space-y-3">
                      <p className="font-medium">{content.question}</p>
                      <div className="flex flex-col gap-2">
                        {content.options.map((opt, oi) => (
                          <button
                            key={oi}
                            type="button"
                            onClick={() => handleQuizSelect(idx, oi)}
                            className={`text-left p-3 rounded border transition-colors ${
                              selected === oi
                                ? "border-primary bg-primary/10"
                                : "border-muted"
                            } ${
                              checked
                                ? oi === content.correctIndex
                                  ? "border-green-500 bg-green-500/10"
                                  : selected === oi && !correct
                                    ? "border-red-500 bg-red-500/10"
                                    : ""
                                : ""
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {!checked && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => checkQuiz(idx)}
                          disabled={selected === undefined}
                        >
                          Check
                        </Button>
                      )}
                      {checked && (
                        <p className={`text-sm flex items-center gap-2 ${correct ? "text-green-600" : "text-red-600"}`}>
                          <Check className="h-4 w-4" />
                          {correct ? "Correct!" : "Incorrect. Try again."}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drag" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Drag & Drop</CardTitle>
              <p className="text-sm text-muted-foreground">
                Drag the words to complete the sentence in the correct order.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {dragExs.length === 0 ? (
                <p className="text-muted-foreground">No drag-and-drop for this chapter.</p>
              ) : (
                <DragDropContext onDragEnd={handleDragEnd}>
                  {dragExs.map((ex, idx) => {
                    const content = ex.content as { sentence: string; words: string[] };
                    const words = content.words ?? [];
                    const order = dragOrder[idx] ?? words;
                    const checked = dragChecked[idx];
                    const correct = isDragCorrect(idx, words);
                    return (
                      <div key={ex.id} className="space-y-3">
                        <p className="font-medium">{content.sentence}</p>
                        <Droppable droppableId={`drag-${idx}`}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.droppableProps}
                              className="flex flex-wrap gap-2 p-3 rounded border bg-muted/30 min-h-[48px]"
                            >
                              {order.map((w, wi) => (
                                <Draggable
                                  key={`${idx}-${w}-${wi}`}
                                  draggableId={`${idx}-${w}-${wi}`}
                                  index={wi}
                                >
                                  {(p) => (
                                    <div
                                      ref={p.innerRef}
                                      {...p.draggableProps}
                                      {...p.dragHandleProps}
                                      className="flex items-center gap-1 px-3 py-2 rounded bg-background border shadow-sm"
                                    >
                                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                                      {w}
                                    </div>
                                  )}
                                </Draggable>
                              ))}
                              {provided.placeholder}
                            </div>
                          )}
                        </Droppable>
                        {!checked && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => checkDrag(idx)}
                          >
                            Check
                          </Button>
                        )}
                        {checked && (
                          <p className={`text-sm flex items-center gap-2 ${correct ? "text-green-600" : "text-red-600"}`}>
                            <Check className="h-4 w-4" />
                            {correct ? "Correct!" : "Wrong order. Try again."}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </DragDropContext>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
