"use client";

import { Bell } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { timeAgo } from "@/lib/utils";
import type { Notification } from "@/lib/types";

type NotificationsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notifications: Notification[];
};

export function NotificationsDialog({
  open,
  onOpenChange,
  notifications,
}: NotificationsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Notifications</DialogTitle>
        </DialogHeader>

        <div className="max-h-[24rem] space-y-2 overflow-y-auto">
          {notifications.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
              <Bell className="h-6 w-6" />
              <p className="text-sm">You&apos;re all caught up</p>
            </div>
          )}
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-lg border border-border p-3 text-sm ${
                n.read ? "bg-card" : "bg-accent/50"
              }`}
            >
              <p className="text-foreground">{n.message}</p>
              <p className="mt-1 text-xs text-muted-foreground">{timeAgo(n.createdAt)}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
