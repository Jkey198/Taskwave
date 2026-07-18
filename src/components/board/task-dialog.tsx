"use client";

import { useEffect, useState } from "react";
import { Github, History, Tag as TagIcon, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getInitials, timeAgo } from "@/lib/utils";
import type { HistoryEntry, Task, TaskStatus } from "@/lib/types";

type TaskDialogProps = {
  task: Task | null;
  statuses: TaskStatus[];
  canEdit: boolean;
  onClose: () => void;
  onMove: (taskId: string, statusId: string) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
  loadHistory: (taskId: string) => Promise<HistoryEntry[]>;
};

export function TaskDialog({
  task,
  statuses,
  canEdit,
  onClose,
  onMove,
  onDelete,
  loadHistory,
}: TaskDialogProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (!task) {
      setHistory([]);
      setShowHistory(false);
      return;
    }
    loadHistory(task.id).then(setHistory).catch(() => setHistory([]));
  }, [task, loadHistory]);

  return (
    <Dialog open={!!task} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        {task && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2 pr-8">
                {canEdit ? (
                  <Select value={task.statusId} onValueChange={(v) => onMove(task.id, v)}>
                    <SelectTrigger
                      className="h-7 w-auto gap-2 border-0 px-2.5 text-xs font-medium text-white shadow-sm"
                      style={{ background: task.status.color }}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          <span className="flex items-center gap-2">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ background: s.color }}
                            />
                            {s.name}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <span
                    className="rounded-md px-2.5 py-1 text-xs font-medium text-white"
                    style={{ background: task.status.color }}
                  >
                    {task.status.name}
                  </span>
                )}
              </div>
              <DialogTitle className="mt-2 text-xl">{task.title}</DialogTitle>
            </DialogHeader>

            <div className="space-y-5">
              {task.description && (
                <div>
                  <h4 className="mb-1 text-sm font-medium text-foreground">Description</h4>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {task.description}
                  </p>
                </div>
              )}

              {task.tags.length > 0 && (
                <div>
                  <h4 className="mb-1.5 flex items-center gap-1 text-sm font-medium text-foreground">
                    <TagIcon className="h-3.5 w-3.5" /> Tags
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {task.tags.map((tt) => (
                      <span
                        key={tt.tag.id}
                        className="rounded px-2 py-0.5 text-xs font-medium text-white"
                        style={{ background: tt.tag.color }}
                      >
                        {tt.tag.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {task.githubLink && (
                <div>
                  <h4 className="mb-1 flex items-center gap-1 text-sm font-medium text-foreground">
                    <Github className="h-3.5 w-3.5" /> GitHub
                  </h4>
                  <a
                    href={task.githubLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all text-sm text-primary underline underline-offset-2"
                  >
                    {task.githubLink.url}
                  </a>
                  {task.githubLink.autoClose && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Auto-close on PR merge enabled
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={task.createdBy.image || ""} alt={task.createdBy.name || ""} />
                  <AvatarFallback className="text-[8px]">
                    {getInitials(task.createdBy.name)}
                  </AvatarFallback>
                </Avatar>
                <span>
                  Created by {task.createdBy.name} {timeAgo(task.createdAt)}
                </span>
              </div>

              <div>
                <button
                  type="button"
                  className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setShowHistory((s) => !s)}
                >
                  <History className="h-3.5 w-3.5" /> Activity log
                  {history.length > 0 && (
                    <span className="text-xs">({history.length})</span>
                  )}
                </button>
                {showHistory && (
                  <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto rounded-lg border border-border bg-card p-3">
                    {history.length === 0 && (
                      <p className="text-xs text-muted-foreground">No changes recorded</p>
                    )}
                    {history.map((h) => (
                      <div key={h.id} className="flex items-center gap-2 text-xs">
                        <Avatar className="h-4 w-4">
                          <AvatarImage src={h.user.image || ""} alt={h.user.name || ""} />
                          <AvatarFallback className="text-[6px]">
                            {getInitials(h.user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground">{h.user.name}</span>
                        {h.field === "status" ? (
                          <span className="text-muted-foreground">
                            moved to <span className="text-foreground">{h.newValue}</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground">changed {h.field}</span>
                        )}
                        <span className="ml-auto text-muted-foreground">
                          {timeAgo(h.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {canEdit && (
                <div className="flex justify-end border-t border-border pt-4">
                  <Button
                    variant="destructive"
                    size="sm"
                    className="gap-1"
                    onClick={() => onDelete(task.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete task
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
