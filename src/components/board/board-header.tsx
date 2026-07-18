"use client";

import Link from "next/link";
import { ArrowLeft, Bell, Globe, History, Lock, Plus, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { BoardDetail } from "@/lib/types";

type BoardHeaderProps = {
  board: BoardDetail;
  unreadCount: number;
  canManage: boolean;
  isOwner: boolean;
  onOpenActivity: () => void;
  onOpenMembers: () => void;
  onOpenNotifications: () => void;
  onOpenNewStatus: () => void;
  onDeleteBoard: () => void;
};

export function BoardHeader({
  board,
  unreadCount,
  canManage,
  isOwner,
  onOpenActivity,
  onOpenMembers,
  onOpenNotifications,
  onOpenNewStatus,
  onDeleteBoard,
}: BoardHeaderProps) {
  return (
    <div className="border-b border-border bg-card/60 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/boards">
            <Button variant="ghost" size="icon" aria-label="Back to boards">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-bold text-foreground">{board.title}</h1>
              <Badge variant="outline" className="hidden shrink-0 gap-1 sm:inline-flex">
                {board.type === "PUBLIC" ? (
                  <Globe className="h-3 w-3" />
                ) : (
                  <Lock className="h-3 w-3" />
                )}
                {board.type.toLowerCase()}
              </Badge>
            </div>
            {board.description && (
              <p className="truncate text-sm text-muted-foreground">{board.description}</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Board activity" onClick={onOpenActivity}>
            <History className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label="Board members"
            onClick={onOpenMembers}
          >
            <Users className="h-4 w-4" />
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
              {board.members.length}
            </span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label="Notifications"
            onClick={onOpenNotifications}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium text-destructive-foreground">
                {unreadCount}
              </span>
            )}
          </Button>

          {canManage && (
            <Button variant="outline" size="sm" className="ml-1 gap-1" onClick={onOpenNewStatus}>
              <Plus className="h-3.5 w-3.5" /> Status
            </Button>
          )}

          {isOwner && (
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive"
              aria-label="Delete board"
              onClick={onDeleteBoard}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
