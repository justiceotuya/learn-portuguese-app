"use client";

import { useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileUp, Loader2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast-store";
import { AdminGate, useAdminContext } from "@/components/admin-gate";

async function uploadPdf(file: File, onUnauthorized?: (res: Response) => boolean) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/pdf/upload", {
    method: "POST",
    body: formData,
    credentials: "include",
  });
  if (onUnauthorized?.(res)) return null;
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Upload failed");
  }
  return res.json();
}

async function fetchSources() {
  const res = await fetch("/api/pdf/sources");
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export default function AdminPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const queryClient = useQueryClient();
  const { onUnauthorized } = useAdminContext();

  const handleSeed = useCallback(async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST", credentials: "include" });
      if (onUnauthorized?.(res)) return;
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Seed failed");
      queryClient.invalidateQueries({ queryKey: ["pdf-sources"] });
      queryClient.invalidateQueries({ queryKey: ["lessons"] });
      toast({
        variant: "success",
        title: data.message ?? "Sample data loaded",
        description: data.lessonCount != null
          ? `${data.lessonCount} lessons${data.fromCache ? " (reused from cache, no re-parse)" : " created"}`
          : undefined,
      });
    } catch (e) {
      toast({
        variant: "error",
        title: "Seed failed",
        description: e instanceof Error ? e.message : "Could not load sample data",
      });
    } finally {
      setSeeding(false);
    }
  }, [queryClient, onUnauthorized]);

  const { data: sources = [], isLoading } = useQuery({
    queryKey: ["pdf-sources"],
    queryFn: fetchSources,
  });

  const handleUpload = useCallback(async () => {
    if (!file) return;
    setUploading(true);
    try {
      const data = await uploadPdf(file, onUnauthorized);
      if (data === null) return;
      setFile(null);
      queryClient.invalidateQueries({ queryKey: ["pdf-sources"] });
      queryClient.invalidateQueries({ queryKey: ["lessons"] });
      toast({
        variant: "success",
        title: "Upload complete",
        description: `${data.lessonCount ?? 0} lessons${data.fromCache ? " (reused from cache, no re-parse)" : " created from PDF"}`,
      });
    } catch (e) {
      toast({
        variant: "error",
        title: "Upload failed",
        description: e instanceof Error ? e.message : "Could not process PDF",
      });
    } finally {
      setUploading(false);
    }
  }, [file, queryClient, onUnauthorized]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files[0];
    if (f?.type === "application/pdf") setFile(f);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback(() => setDragActive(false), []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f?.type === "application/pdf") setFile(f);
  }, []);

  return (
    <AdminGate>
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Admin</h1>
        <p className="text-muted-foreground">
          Upload PDFs to add new lessons. Português a Valer 1 is supported.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileUp className="h-5 w-5" />
            Upload PDF
          </CardTitle>
          <CardDescription>
            Drag and drop a PDF or click to select. Português a Valer 1 Livro do
            Aluno will be parsed into chapters, vocabulary, quizzes, and
            drag-and-drop exercises.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"
            }`}
          >
            <input
              type="file"
              id="pdf-upload"
              accept=".pdf"
              className="hidden"
              onChange={handleFileSelect}
            />
            <label htmlFor="pdf-upload" className="cursor-pointer">
              <p className="text-muted-foreground mb-4">
                {file
                  ? file.name
                  : "Drag and drop a PDF here, or click to browse"}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById("pdf-upload")?.click()}
              >
                Select File
              </Button>
            </label>
          </div>
          {file && (
            <div className="flex items-center gap-4">
              <span className="text-sm truncate flex-1">{file.name}</span>
              <Button
                onClick={handleUpload}
                disabled={uploading}
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Upload"
                )}
              </Button>
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            PDF is processed immediately. Chapters, vocabulary, quizzes, and
            drag-and-drop exercises are created from the book structure.
          </p>
          <div className="pt-4 border-t">
            <p className="text-sm font-medium mb-2">Quick start</p>
            <p className="text-xs text-muted-foreground mb-2">
              Load sample data from Português a Valer 1 (no file needed if the PDF
              is in the parent folder).
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSeed}
              disabled={seeding}
            >
              {seeding ? "Loading..." : "Load sample data"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>PDF Sources</CardTitle>
          <CardDescription>Previously uploaded PDFs</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : sources.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No PDFs uploaded yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {sources.map((s: { id: string; name: string; status: string; _count: { lessons: number } }) => (
                <li key={s.id} className="flex justify-between text-sm">
                  <span>{s.name}</span>
                  <span className="text-muted-foreground">
                    {s._count.lessons} lessons · {s.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
    </AdminGate>
  );
}
