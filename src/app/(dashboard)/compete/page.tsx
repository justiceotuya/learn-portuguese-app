import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Users } from "lucide-react";

export default function CompetePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Compete</h1>
        <p className="text-muted-foreground">
          Challenge others in real-time matches. Scores sync via Pusher.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Quick Match
            </CardTitle>
            <CardDescription>
              Get matched with another player. Same word, who answers correctly
              first wins the round.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button>Find Match</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Leaderboard
            </CardTitle>
            <CardDescription>
              Weekly and all-time rankings by XP and competitive wins.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Leaderboard will appear here once matches are played.
            </p>
            <Button variant="outline">View Leaderboard</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
