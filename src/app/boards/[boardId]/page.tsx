"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getInitials, timeAgo, formatDate } from "@/lib/utils";
import {
  Plus,
  MoreHorizontal,
  History,
  Tag,
  Github,
  Trash2,
  Globe,
  Lock,
  Users as UsersIcon,
  Waves,
  ArrowLeft,
  X,
  Bell,
} from "lucide-react";
import Link from "next/link";

type User = { id: string; name: string | null; image: string | null; email?: string | null };

type TaskStatus = { id: string; name: string; color: string; order: number; isDone: boolean };

type Tag_t = { id: string; name: string; color: string };

type TaskTag = { tag: Tag_t };

type GitHubLink = { id: string; url: string; pullRequestId: string | null; autoClose: boolean };

type TaskHistory = {
  id: string; field: string; oldValue: string | null; newValue: string | null;
  createdAt: string; user: User;
};

type Task = {
  id: string; title: string; description: string | null; order: number;
  statusId: string; createdById: string;
  createdAt: string; updatedAt: string;
  status: TaskStatus; createdBy: User;
  tags: TaskTag[]; githubLink: GitHubLink | null;
  history?: TaskHistory[];
};

type BoardMember = { id: string; role: string; user: User };

type Board = {
  id: string; title: string; description: string | null; type: "PUBLIC" | "PRIVATE";
  statuses: TaskStatus[]; tags: Tag_t[]; tasks: Task[];
  members: BoardMember[];
  _count: { tasks: number; members: number };
};

export default function BoardPage({ params }: { params: { boardId: string } }) {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskStatus, setNewTaskStatus] = useState("");
  const [showActivity, setShowActivity] = useState(false);
  const [activityLog, setActivityLog] = useState<any[]>([]);
  const [showMembers, setShowMembers] = useState(false);
  const [memberEmail, setMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("MEMBER");
  const [showNewStatus, setShowNewStatus] = useState(false);
  const [newStatusName, setNewStatusName] = useState("");
  const [newStatusColor, setNewStatusColor] = useState("#3b82f6");
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const canEdit = currentUserRole && currentUserRole !== "VIEWER";
  const canManage = currentUserRole === "OWNER" || currentUserRole === "ADMIN";

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }
    if (authStatus === "authenticated") {
      fetchBoard();
      fetchNotifications();
    }
  }, [authStatus]);

  useEffect(() => {
    const taskId = searchParams.get("task");
    if (taskId && board) {
      const task = board.tasks.find((t) => t.id === taskId);
      if (task) openTask(task.id);
    }
  }, [searchParams, board]);

  async function openTask(taskId: string) {
    const task = board?.tasks.find((t) => t.id === taskId);
    if (!task) return;
    setSelectedTask(task);
    try {
      const res = await fetch(`/api/tasks/${taskId}/history`);
      const history = await res.json();
      setSelectedTask((prev) => prev ? { ...prev, history } : null);
    } catch {}
  }

  async function fetchBoard() {
    try {
      const res = await fetch(`/api/boards/${params.boardId}`);
      if (res.status === 404) { router.push("/boards"); return; }
      const data = await res.json();
      setBoard(data);
      const myMembership = data.members.find(
        (m: BoardMember) => m.user.id === session?.user?.id
      );
      setCurrentUserRole(myMembership?.role || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchActivity() {
    const res = await fetch(`/api/boards/${params.boardId}/history`);
    const data = await res.json();
    setActivityLog(data);
  }

  async function fetchNotifications() {
    const res = await fetch("/api/notifications");
    const data = await res.json();
    setNotifications(data.notifications || []);
    setUnreadCount(data.unreadCount || 0);
  }

  async function createTask() {
    if (!newTaskTitle.trim() || !newTaskStatus) return;
    const statusId = newTaskStatus || board?.statuses[0]?.id;
    const res = await fetch(`/api/boards/${params.boardId}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTaskTitle, statusId }),
    });
    if (res.ok) {
      setNewTaskTitle("");
      fetchBoard();
    }
  }

  async function moveTask(taskId: string, newStatusId: string) {
    const res = await fetch(`/api/boards/${params.boardId}/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statusId: newStatusId }),
    });
    if (res.ok) fetchBoard();
  }

  async function deleteTask(taskId: string) {
    const res = await fetch(`/api/boards/${params.boardId}/tasks/${taskId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSelectedTask(null);
      fetchBoard();
    }
  }

  async function addMember() {
    if (!memberEmail) return;
    const res = await fetch(`/api/boards/${params.boardId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: memberEmail, role: newMemberRole }),
    });
    if (res.ok) {
      setMemberEmail("");
      fetchBoard();
    }
  }

  async function createStatus() {
    if (!newStatusName) return;
    const res = await fetch(`/api/boards/${params.boardId}/statuses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newStatusName, color: newStatusColor }),
    });
    if (res.ok) {
      setNewStatusName("");
      setShowNewStatus(false);
      fetchBoard();
    }
  }

  async function markNotificationsRead() {
    await fetch("/api/notifications", { method: "PATCH" });
    setUnreadCount(0);
  }

  if (loading || authStatus === "loading") {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Waves className="h-8 w-8 animate-wave-pulse text-primary" />
      </div>
    );
  }

  if (!board) return null;

  const tasksByStatus = board.statuses.map((status) => ({
    ...status,
    tasks: board.tasks.filter((t) => t.statusId === status.id),
  }));

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Board Header */}
      <div className="border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/boards">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold">{board.title}</h1>
                  <Badge variant="outline" className="gap-1">
                    {board.type === "PUBLIC" ? (
                      <Globe className="h-3 w-3" />
                    ) : (
                      <Lock className="h-3 w-3" />
                    )}
                    {board.type.toLowerCase()}
                  </Badge>
                </div>
                {board.description && (
                  <p className="text-sm text-muted-foreground">{board.description}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Activity */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => { fetchActivity(); setShowActivity(true); }}
              >
                <History className="h-4 w-4" />
              </Button>

              {/* Members */}
              <Dialog open={showMembers} onOpenChange={setShowMembers}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <UsersIcon className="h-4 w-4" />
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                      {board.members.length}
                    </span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Board Members</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    {canManage && (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Email address"
                          value={memberEmail}
                          onChange={(e) => setMemberEmail(e.target.value)}
                        />
                        <Select value={newMemberRole} onValueChange={setNewMemberRole}>
                          <SelectTrigger className="w-28">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ADMIN">Admin</SelectItem>
                            <SelectItem value="MEMBER">Member</SelectItem>
                            <SelectItem value="VIEWER">Viewer</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button onClick={addMember}>Add</Button>
                      </div>
                    )}
                    <div className="space-y-2">
                      {board.members.map((m) => (
                        <div key={m.id} className="flex items-center justify-between rounded-lg border p-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={m.user.image || ""} />
                              <AvatarFallback>{getInitials(m.user.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{m.user.name}</p>
                              <p className="text-xs text-muted-foreground">{m.role}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Notifications */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative" onClick={markNotificationsRead}>
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] text-destructive-foreground">
                        {unreadCount}
                      </span>
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Notifications</DialogTitle>
                  </DialogHeader>
                  <div className="max-h-80 space-y-2 overflow-y-auto pt-4">
                    {notifications.length === 0 && (
                      <p className="text-sm text-muted-foreground">No notifications</p>
                    )}
                    {notifications.map((n: any) => (
                      <div key={n.id} className={`rounded-lg border p-3 text-sm ${!n.read ? "bg-accent" : ""}`}>
                        <p>{n.message}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{timeAgo(n.createdAt)}</p>
                      </div>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>

              {/* New Status */}
              {canManage && (
                <Dialog open={showNewStatus} onOpenChange={setShowNewStatus}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-1">
                      <Plus className="h-3 w-3" /> Status
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Custom Status</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                      <Input
                        placeholder="Status name (e.g. 'Blocked', 'Review')"
                        value={newStatusName}
                        onChange={(e) => setNewStatusName(e.target.value)}
                      />
                      <div className="flex items-center gap-3">
                        <label className="text-sm text-muted-foreground">Color:</label>
                        <input
                          type="color"
                          value={newStatusColor}
                          onChange={(e) => setNewStatusColor(e.target.value)}
                          className="h-8 w-16 rounded border"
                        />
                        <span
                          className="rounded px-2 py-1 text-xs text-white"
                          style={{ background: newStatusColor }}
                        >
                          Preview
                        </span>
                      </div>
                      <Button onClick={createStatus} className="w-full">
                        Create Status
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex gap-4 overflow-x-auto pb-4">
          {tasksByStatus.map((status) => (
            <div key={status.id} className="w-72 shrink-0">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ background: status.color }} />
                  <h3 className="font-semibold">{status.name}</h3>
                  <span className="text-xs text-muted-foreground">({status.tasks.length})</span>
                </div>
              </div>

              <div className="flex flex-col gap-px">
                {status.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="group flex cursor-pointer items-center gap-2 border-b border-border/40 py-1.5 text-sm transition-colors hover:bg-accent/50"
                    onClick={() => openTask(task.id)}
                  >
                    <p className="min-w-0 flex-1 truncate">{task.title}</p>
                    {task.tags.length > 0 && (
                      <div className="flex shrink-0 gap-1">
                        {task.tags.slice(0, 2).map((tt) => (
                          <span
                            key={tt.tag.id}
                            className="rounded px-1 py-0.5 text-[10px] text-white"
                            style={{ background: tt.tag.color }}
                          >
                            {tt.tag.name}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex shrink-0 items-center gap-1">
                      {task.githubLink && (
                        <Github className="h-3 w-3 text-muted-foreground" />
                      )}
                      <Avatar className="h-4 w-4">
                        <AvatarImage src={task.createdBy.image || ""} />
                        <AvatarFallback className="text-[6px]">
                          {getInitials(task.createdBy.name)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </div>
                ))}

                {/* Add Task */}
                {canEdit && (
                  <div className="rounded-lg border border-dashed p-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="New task..."
                        value={status.id === newTaskStatus ? newTaskTitle : ""}
                        onChange={(e) => {
                          setNewTaskStatus(status.id);
                          setNewTaskTitle(e.target.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            setNewTaskStatus(status.id);
                            createTask();
                          }
                        }}
                        className="h-8 text-sm"
                      />
                      <Button
                        size="sm"
                        className="h-8"
                        onClick={() => {
                          setNewTaskStatus(status.id);
                          createTask();
                        }}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Task Detail Dialog */}
      <Dialog open={!!selectedTask} onOpenChange={(o) => { if (!o) setSelectedTask(null); }}>
        <DialogContent className="max-w-2xl">
          {selectedTask && board && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 pr-8">
                  <div className="h-3 w-3 rounded-full" style={{ background: selectedTask.status.color }} />
                  {canEdit ? (
                    <Select
                      value={selectedTask.statusId}
                      onValueChange={(v) => moveTask(selectedTask.id, v)}
                    >
                      <SelectTrigger className="h-7 w-auto border-0 p-0 text-sm font-medium">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {board.statuses.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            <span className="flex items-center gap-2">
                              <div className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                              {s.name}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <span
                      className="rounded px-2 py-0.5 text-xs text-white"
                      style={{ background: selectedTask.status.color }}
                    >
                      {selectedTask.status.name}
                    </span>
                  )}
                </div>
                <DialogTitle className="mt-2">{selectedTask.title}</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                {selectedTask.description && (
                  <div>
                    <h4 className="mb-1 text-sm font-medium">Description</h4>
                    <p className="text-sm text-muted-foreground">{selectedTask.description}</p>
                  </div>
                )}

                {selectedTask.tags.length > 0 && (
                  <div>
                    <h4 className="mb-1 flex items-center gap-1 text-sm font-medium">
                      <Tag className="h-3 w-3" /> Tags
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {selectedTask.tags.map((tt) => (
                        <span
                          key={tt.tag.id}
                          className="inline-block rounded px-2 py-0.5 text-xs text-white"
                          style={{ background: tt.tag.color }}
                        >
                          {tt.tag.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTask.githubLink && (
                  <div>
                    <h4 className="mb-1 flex items-center gap-1 text-sm font-medium">
                      <Github className="h-3 w-3" /> GitHub
                    </h4>
                    <a
                      href={selectedTask.githubLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary underline underline-offset-2"
                    >
                      {selectedTask.githubLink.url}
                    </a>
                    {selectedTask.githubLink.autoClose && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Auto-close on PR merge enabled
                      </p>
                    )}
                  </div>
                )}

                {/* Creator */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Avatar className="h-5 w-5">
                    <AvatarImage src={selectedTask.createdBy.image || ""} />
                    <AvatarFallback className="text-[8px]">
                      {getInitials(selectedTask.createdBy.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span>
                    Created by {selectedTask.createdBy.name} {timeAgo(selectedTask.createdAt)}
                  </span>
                </div>

                {/* Activity Log */}
                <div>
                  <button
                    className="mb-2 flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      fetch(`/api/tasks/${selectedTask.id}/history`)
                        .then((r) => r.json())
                        .then(setActivityLog);
                      fetchActivity();
                    }}
                  >
                    <History className="h-3 w-3" /> Activity Log
                  </button>
                  {(selectedTask.history?.length ?? 0) > 0 && (
                    <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border p-3">
                      {(selectedTask.history ?? []).map((h) => (
                        <div key={h.id} className="flex items-center gap-2 text-xs">
                          <Avatar className="h-4 w-4">
                            <AvatarImage src={h.user.image || ""} />
                            <AvatarFallback className="text-[6px]">
                              {getInitials(h.user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-muted-foreground">{h.user.name}</span>
                          {h.field === "status" ? (
                            <span>
                              moved from <span className="font-medium">{h.oldValue}</span> to{" "}
                              <span className="font-medium">{h.newValue}</span>
                            </span>
                          ) : (
                            <span>
                              changed {h.field}
                              {h.oldValue && ` from "${h.oldValue}"`}
                              {h.newValue && ` to "${h.newValue}"`}
                            </span>
                          )}
                          <span className="text-muted-foreground">{timeAgo(h.createdAt)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Delete */}
                {canEdit && (
                  <div className="flex justify-end border-t pt-4">
                    <Button
                      variant="destructive"
                      size="sm"
                      className="gap-1"
                      onClick={() => deleteTask(selectedTask.id)}
                    >
                      <Trash2 className="h-3 w-3" /> Delete Task
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Activity Dialog */}
      <Dialog open={showActivity} onOpenChange={setShowActivity}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Board Activity</DialogTitle>
          </DialogHeader>
          <div className="max-h-96 space-y-2 overflow-y-auto pt-4">
            {activityLog.length === 0 && (
              <p className="text-sm text-muted-foreground">No activity yet</p>
            )}
            {activityLog.map((entry: any) => (
              <div key={entry.id} className="rounded-lg border p-3 text-sm">
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={entry.user.image || ""} />
                    <AvatarFallback className="text-[8px]">
                      {getInitials(entry.user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p>
                      <span className="font-medium">{entry.user.name}</span>
                      {entry.field === "status" ? (
                        <> moved <span className="font-medium">{entry.task?.title}</span> from {entry.oldValue} to {entry.newValue}</>
                      ) : (
                        <> changed {entry.field} on <span className="font-medium">{entry.task?.title}</span></>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(entry.createdAt)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
