"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Gamepad2, Trophy, BarChart3, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/learn", label: "Learn", icon: BookOpen },
  { href: "/game", label: "Game", icon: Gamepad2 },
  { href: "/compete", label: "Compete", icon: Trophy },
  { href: "/progress", label: "Progress", icon: BarChart3 },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant={isActive ? "secondary" : "ghost"}
              size="sm"
              className={cn(
                "gap-2",
                isActive && "bg-primary/10 text-primary hover:bg-primary/20"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Button>
          </Link>
        );
      })}
      <Link href="/admin" className="ml-auto">
        <Button variant="ghost" size="icon">
          <Settings className="h-4 w-4" />
        </Button>
      </Link>
    </nav>
  );
}
