"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getInitials } from "@/lib/utils";
import type { BoardMember } from "@/lib/types";

type MembersDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members: BoardMember[];
  currentUserId?: string;
  canManage: boolean;
  isOwner: boolean;
  onAdd: (email: string, role: string) => Promise<void>;
  onChangeRole: (userId: string, role: string) => Promise<void>;
  onRemove: (userId: string) => Promise<void>;
};

const ASSIGNABLE = ["ADMIN", "MEMBER", "VIEWER"] as const;

export function MembersDialog({
  open,
  onOpenChange,
  members,
  currentUserId,
  canManage,
  isOwner,
  onAdd,
  onChangeRole,
  onRemove,
}: MembersDialogProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [submitting, setSubmitting] = useState(false);

  async function add() {
    if (!email.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onAdd(email.trim(), role);
      setEmail("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Board members</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {canManage && (
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && add()}
              />
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="w-32 shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASSIGNABLE.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r.charAt(0) + r.slice(1).toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={add} disabled={submitting}>
                Add
              </Button>
            </div>
          )}

          <div className="space-y-2">
            {members.map((m) => {
              const isSelf = m.user.id === currentUserId;
              const canModify = isOwner || (canManage && m.role !== "OWNER");
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-lg border border-border bg-card p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={m.user.image || ""} alt={m.user.name || ""} />
                      <AvatarFallback>{getInitials(m.user.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {m.user.name}
                        {isSelf && (
                          <span className="ml-1 text-xs text-muted-foreground">(you)</span>
                        )}
                      </p>
                      {canModify && !isSelf ? (
                        <Select
                          value={m.role}
                          onValueChange={(v) => onChangeRole(m.user.id, v)}
                        >
                          <SelectTrigger className="h-6 w-auto border-0 bg-transparent p-0 text-xs text-muted-foreground shadow-none hover:text-foreground">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ASSIGNABLE.map((r) => (
                              <SelectItem key={r} value={r}>
                                {r.charAt(0) + r.slice(1).toLowerCase()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <p className="text-xs capitalize text-muted-foreground">
                          {m.role.toLowerCase()}
                        </p>
                      )}
                    </div>
                  </div>
                  {canModify && !isSelf && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                      aria-label={`Remove ${m.user.name}`}
                      onClick={() => onRemove(m.user.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
