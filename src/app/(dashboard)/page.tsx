"use client";

import Link from "next/link";
import { BookOpen, Gamepad2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WordOfTheDayCard } from "@/components/word-of-the-day";
import { motion } from "framer-motion";

const modes = [
  {
    href: "/learn",
    title: "Learn",
    description: "Study lessons from PDFs with spaced repetition flashcards",
    icon: BookOpen,
    color: "from-emerald-500 to-teal-600",
  },
  {
    href: "/game",
    title: "Game",
    description: "Practice pronunciation with voice recognition",
    icon: Gamepad2,
    color: "from-amber-500 to-orange-600",
  },
  {
    href: "/compete",
    title: "Compete",
    description: "Challenge others in real-time matches",
    icon: Trophy,
    color: "from-violet-500 to-purple-600",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-4"
      >
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Master Portuguese
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Learn through lessons, test your pronunciation with games, and compete
          with others. Progress is tracked and gamified.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
      >
        <WordOfTheDayCard />
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modes.map((mode, i) => {
          const Icon = mode.icon;
          return (
            <motion.div
              key={mode.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 * (i + 1) }}
            >
              <Link href={mode.href}>
                <Card className="h-full transition-all hover:shadow-lg hover:scale-[1.02] cursor-pointer">
                  <CardHeader>
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br ${mode.color} text-white`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <CardTitle>{mode.title}</CardTitle>
                    <CardDescription>{mode.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full">
                      Start
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
