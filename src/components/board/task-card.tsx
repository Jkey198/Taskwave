"use client";

import { Github } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/types";

type TaskCardProps = {
  task: Task;
  draggable: boolean;
  isDragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onClick: () => void;
};

export function TaskCard({
  task,
  draggable,
  isDragging,
  onDragStart,
  onDragEnd,
  onClick,
}: TaskCardProps) {
  return (
    <button
      type="button"
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={cn(
        "group w-full rounded-lg border border-border bg-card p-3 text-left shadow-sm transition-all duration-200 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        draggable && "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-50 ring-2 ring-primary",
      )}
    >
      <p className="line-clamp-3 text-sm font-medium text-card-foreground">{task.title}</p>

      {task.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {task.tags.slice(0, 3).map((tt) => (
            <span
              key={tt.tag.id}
              className="rounded px-1.5 py-0.5 text-[10px] font-medium text-white"
              style={{ background: tt.tag.color }}
            >
              {tt.tag.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          {task.githubLink && <Github className="h-3.5 w-3.5" />}
        </div>
        <Avatar className="h-5 w-5">
          <AvatarImage src={task.createdBy.image || ""} alt={task.createdBy.name || ""} />
          <AvatarFallback className="text-[8px]">
            {getInitials(task.createdBy.name)}
          </AvatarFallback>
        </Avatar>
      </div>
    </button>
  );
}
