"use client";

import { useState, useCallback, useEffect, createContext, useContext } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast-store";

type AdminContextValue = {
  onUnauthorized: (res: Response) => boolean;
};

const AdminContext = createContext<AdminContextValue>({
  onUnauthorized: () => false,
});

export function useAdminContext() {
  return useContext(AdminContext);
}

interface AdminGateProps {
  children: React.ReactNode;
}

export function AdminGate({ children }: AdminGateProps) {
  const [key, setKey] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [authRequired, setAuthRequired] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth/admin-status")
      .then((r) => r.json())
      .then((d: { required?: boolean }) => setAuthRequired(d.required ?? false))
      .catch(() => setAuthRequired(false));
  }, []);

  const verifyKey = useCallback(async () => {
    if (!key.trim()) return;
    setVerifying(true);
    try {
      const res = await fetch("/api/auth/admin-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: key.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Invalid key");
      setAuthenticated(true);
      setShowForm(false);
      toast({ variant: "success", title: "Authenticated" });
    } catch (e) {
      toast({
        variant: "error",
        title: "Authentication failed",
        description: e instanceof Error ? e.message : "Invalid key",
      });
    } finally {
      setVerifying(false);
    }
  }, [key]);

  const handleApiError = useCallback((res: Response) => {
    if (res.status === 401) {
      setShowForm(true);
      return true;
    }
    return false;
  }, []);

  if (authenticated || !showForm) {
    return (
      <AdminContext.Provider value={{ onUnauthorized: handleApiError }}>
        {children}
        {!authenticated && authRequired && (
          <div className="mt-4">
            <Button variant="ghost" size="sm" onClick={() => setShowForm(true)}>
              Admin login
            </Button>
          </div>
        )}
      </AdminContext.Provider>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Admin authentication required</CardTitle>
          <CardDescription>
            Enter your admin key to upload PDFs or load sample data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="admin-key" className="text-sm font-medium">
              Admin key
            </label>
            <input
              id="admin-key"
              type="password"
              placeholder="Enter admin key"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && verifyKey()}
            />
          </div>
          <Button onClick={verifyKey} disabled={verifying || !key.trim()}>
            {verifying ? "Verifying..." : "Continue"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
