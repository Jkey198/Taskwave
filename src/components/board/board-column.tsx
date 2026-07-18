"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus } from "@/lib/types";
import { TaskCard } from "./task-card";

type BoardColumnProps = {
  status: TaskStatus;
  tasks: Task[];
  canEdit: boolean;
  draggedTaskId: string | null;
  isDropTarget: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onTaskDragStart: (taskId: string) => void;
  onTaskDragEnd: () => void;
  onTaskClick: (taskId: string) => void;
  onCreateTask: (title: string, statusId: string) => Promise<void>;
};

export function BoardColumn({
  status,
  tasks,
  canEdit,
  draggedTaskId,
  isDropTarget,
  onDragOver,
  onDragLeave,
  onDrop,
  onTaskDragStart,
  onTaskDragEnd,
  onTaskClick,
  onCreateTask,
}: BoardColumnProps) {
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onCreateTask(title, status.id);
      setTitle("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        "flex max-h-full w-80 shrink-0 flex-col rounded-xl border bg-secondary/40 transition-colors",
        isDropTarget && draggedTaskId
          ? "border-primary bg-accent/40"
          : "border-border",
      )}
    >
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: status.color }}
            aria-hidden
          />
          <h3 className="text-sm font-semibold text-foreground">{status.name}</h3>
          <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
            {tasks.length}
          </span>
        </div>
      </div>

      <div className="scrollbar-thin flex flex-1 flex-col gap-2 overflow-y-auto p-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            draggable={canEdit}
            isDragging={draggedTaskId === task.id}
            onDragStart={() => onTaskDragStart(task.id)}
            onDragEnd={onTaskDragEnd}
            onClick={() => onTaskClick(task.id)}
          />
        ))}

        {tasks.length === 0 && (
          <p className="px-1 py-6 text-center text-xs text-muted-foreground">
            No tasks yet
          </p>
        )}

        {canEdit && (
          <div className="mt-1 flex gap-2">
            <Input
              placeholder="Add a task…"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void submit();
                }
              }}
              className="h-9 bg-card text-sm"
            />
            <button
              type="button"
              onClick={() => void submit()}
              disabled={!title.trim() || submitting}
              aria-label="Add task"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
