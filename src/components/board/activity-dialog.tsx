"use client";

import { History } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials, formatDate } from "@/lib/utils";
import type { HistoryEntry } from "@/lib/types";

type ActivityDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entries: HistoryEntry[];
};

export function ActivityDialog({ open, onOpenChange, entries }: ActivityDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Board activity</DialogTitle>
        </DialogHeader>

        <div className="max-h-[24rem] space-y-2 overflow-y-auto">
          {entries.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
              <History className="h-6 w-6" />
              <p className="text-sm">No activity yet</p>
            </div>
          )}
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex items-start gap-3 rounded-lg border border-border bg-card p-3 text-sm"
            >
              <Avatar className="h-7 w-7 shrink-0">
                <AvatarImage src={entry.user.image || ""} alt={entry.user.name || ""} />
                <AvatarFallback className="text-[9px]">
                  {getInitials(entry.user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-foreground">
                  <span className="font-medium">{entry.user.name}</span>{" "}
                  {entry.field === "status" ? (
                    <>
                      moved{" "}
                      <span className="font-medium">{entry.task?.title}</span> from{" "}
                      {entry.oldValue} to {entry.newValue}
                    </>
                  ) : (
                    <>
                      changed {entry.field} on{" "}
                      <span className="font-medium">{entry.task?.title}</span>
                    </>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatDate(entry.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
