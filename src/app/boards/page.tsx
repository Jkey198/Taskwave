"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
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
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api-client";
import { getInitials, timeAgo } from "@/lib/utils";
import type { BoardSummary, BoardType } from "@/lib/types";
import { Plus, Globe, Lock, LayoutDashboard } from "lucide-react";

export default function BoardsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<{ title: string; description: string; type: BoardType }>({
    title: "",
    description: "",
    type: "PUBLIC",
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }
    if (status === "authenticated") {
      api
        .get<BoardSummary[]>("/api/boards", { toastOnError: false })
        .then(setBoards)
        .catch(() => toast.error("Failed to load boards"))
        .finally(() => setLoading(false));
    }
  }, [status, router]);

  async function createBoard() {
    if (!form.title.trim() || creating) return;
    setCreating(true);
    try {
      const board = await api.post<BoardSummary>("/api/boards", form);
      setBoards((prev) => [board, ...prev]);
      setForm({ title: "", description: "", type: "PUBLIC" });
      setOpen(false);
      toast.success("Board created");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Your boards</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {loading
              ? "Loading…"
              : `${boards.length} ${boards.length === 1 ? "board" : "boards"}`}
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New board
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create board</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Board title"
                value={form.title}
                autoFocus
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && createBoard()}
              />
              <Textarea
                placeholder="Description (optional)"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
              <Select
                value={form.type}
                onValueChange={(v) => setForm((p) => ({ ...p, type: v as BoardType }))}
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
              <Button onClick={createBoard} className="w-full" disabled={creating}>
                {creating ? "Creating…" : "Create board"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full rounded-xl" />
          ))}
        </div>
      ) : boards.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-24 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <LayoutDashboard className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-foreground">No boards yet</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Create your first board and start riding the wave of productivity.
          </p>
          <Button className="mt-6 gap-2" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> New board
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {boards.map((board) => (
            <Link key={board.id} href={`/boards/${board.id}`} className="group block">
              <div className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                <div className="mb-3 flex items-center justify-between">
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
                <div className="flex-1">
                  <h3 className="mb-1 text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                    {board.title}
                  </h3>
                  {board.description && (
                    <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {board.description}
                    </p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm text-muted-foreground">
                  <span>{board._count?.tasks ?? 0} tasks</span>
                  <div className="flex -space-x-2">
                    {board.members.slice(0, 5).map((m) => (
                      <Avatar key={m.id} className="h-7 w-7 border-2 border-card">
                        <AvatarImage src={m.user.image || ""} alt={m.user.name || ""} />
                        <AvatarFallback className="text-[10px]">
                          {getInitials(m.user.name)}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {board.members.length > 5 && (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-secondary text-[10px] font-medium text-muted-foreground">
                        +{board.members.length - 5}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
