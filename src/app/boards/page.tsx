"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials, timeAgo } from "@/lib/utils";
import { Plus, LayoutGrid, Globe, Lock, Waves } from "lucide-react";
import Link from "next/link";

type BoardMember = {
  id: string;
  role: string;
  user: { id: string; name: string | null; image: string | null };
};

type Board = {
  id: string;
  title: string;
  description: string | null;
  type: "PUBLIC" | "PRIVATE";
  createdAt: string;
  members: BoardMember[];
  _count: { tasks: number; members: number };
};

export default function BoardsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [newBoard, setNewBoard] = useState<{ title: string; description: string; type: "PUBLIC" | "PRIVATE" }>({ title: "", description: "", type: "PUBLIC" });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }
    if (status === "authenticated") {
      fetchBoards();
    }
  }, [status]);

  async function fetchBoards() {
    try {
      const res = await fetch("/api/boards");
      const data = await res.json();
      setBoards(data);
    } catch (err) {
      console.error("Failed to fetch boards", err);
    } finally {
      setLoading(false);
    }
  }

  async function createBoard() {
    if (!newBoard.title.trim()) return;
    const res = await fetch("/api/boards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBoard),
    });
    if (res.ok) {
      const board = await res.json();
      setNewBoard({ title: "", description: "", type: "PUBLIC" });
      setBoards((prev) => [board, ...prev]);
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Waves className="h-8 w-8 animate-wave-pulse text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Your Boards</h1>
          <p className="mt-1 text-muted-foreground">
            {boards.length} {boards.length === 1 ? "board" : "boards"}
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Board
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Board</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Board title"
                value={newBoard.title}
                onChange={(e) => setNewBoard((p) => ({ ...p, title: e.target.value }))}
              />
              <Textarea
                placeholder="Description (optional)"
                value={newBoard.description}
                onChange={(e) => setNewBoard((p) => ({ ...p, description: e.target.value }))}
              />
              <Select
                value={newBoard.type}
                onValueChange={(v) => setNewBoard((p) => ({ ...p, type: v as "PUBLIC" | "PRIVATE" }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PUBLIC">
                    <span className="flex items-center gap-2">
                      <Globe className="h-4 w-4" /> Public
                    </span>
                  </SelectItem>
                  <SelectItem value="PRIVATE">
                    <span className="flex items-center gap-2">
                      <Lock className="h-4 w-4" /> Private
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={createBoard} className="w-full">
                Create Board
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {boards.map((board) => (
          <Link key={board.id} href={`/boards/${board.id}`}>
            <div className="group cursor-pointer rounded-lg border bg-card p-6 transition-all hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <Badge variant="outline" className="gap-1">
                  {board.type === "PUBLIC" ? (
                    <Globe className="h-3 w-3" />
                  ) : (
                    <Lock className="h-3 w-3" />
                  )}
                  {board.type.toLowerCase()}
                </Badge>
                <span className="text-xs text-muted-foreground">{timeAgo(board.createdAt)}</span>
              </div>
              <h3 className="mb-2 text-lg font-semibold group-hover:text-primary">
                {board.title}
              </h3>
              {board.description && (
                <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
                  {board.description}
                </p>
              )}
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{board._count?.tasks ?? 0} tasks</span>
                <div className="flex -space-x-2">
                  {board.members.slice(0, 5).map((m) => (
                    <Avatar key={m.id} className="h-7 w-7 border-2 border-card">
                      <AvatarImage src={m.user.image || ""} />
                      <AvatarFallback className="text-[10px]">
                        {getInitials(m.user.name)}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                  {board.members.length > 5 && (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] font-medium">
                      +{board.members.length - 5}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {boards.length === 0 && (
        <div className="py-24 text-center">
          <LayoutGrid className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-medium">No boards yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Create your first board and start riding the wave
          </p>
        </div>
      )}
    </div>
  );
}
