"use client";

import Link from "next/link";
import { Nav } from "./nav";
import { Flame } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="text-xl">🇵🇹</span>
          <span>Learn Portuguese</span>
        </Link>
        <Nav />
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-sm font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
            <Flame className="h-4 w-4" />
            <span>0</span>
          </div>
          <div className="text-sm text-muted-foreground">Lvl 1</div>
        </div>
      </div>
    </header>
  );
}
