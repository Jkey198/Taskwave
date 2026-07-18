"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "@/lib/api-client";
import { can } from "@/lib/permissions";
import type {
  BoardDetail,
  HistoryEntry,
  Notification,
  Role,
  Task,
} from "@/lib/types";

/**
 * Owns all board data + mutations for the board detail page.
 * Keeps the page/components purely presentational.
 */
export function useBoard(boardId: string) {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();

  const [board, setBoard] = useState<BoardDetail | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const currentUserId = session?.user?.id;

  const loadBoard = useCallback(async () => {
    try {
      const data = await api.get<BoardDetail>(`/api/boards/${boardId}`, {
        toastOnError: false,
      });
      setBoard(data);
      const mine = data.members.find((m) => m.user.id === currentUserId);
      setRole(mine?.role ?? null);
    } catch {
      router.push("/boards");
    } finally {
      setLoading(false);
    }
  }, [boardId, currentUserId, router]);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await api.get<{ notifications: Notification[]; unreadCount: number }>(
        "/api/notifications",
        { toastOnError: false },
      );
      setNotifications(data.notifications ?? []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch {
      /* non-critical */
    }
  }, []);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }
    if (authStatus === "authenticated") {
      loadBoard();
      loadNotifications();
    }
  }, [authStatus, loadBoard, loadNotifications, router]);

  /* ----------------------------- mutations ------------------------------ */

  const createTask = useCallback(
    async (title: string, statusId: string) => {
      if (!title.trim()) return;
      await api.post(`/api/boards/${boardId}/tasks`, { title: title.trim(), statusId });
      await loadBoard();
    },
    [boardId, loadBoard],
  );

  const moveTask = useCallback(
    async (taskId: string, statusId: string) => {
      // Optimistic move for a snappy board.
      setBoard((prev) => {
        if (!prev) return prev;
        const status = prev.statuses.find((s) => s.id === statusId);
        if (!status) return prev;
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === taskId ? { ...t, statusId, status } : t,
          ),
        };
      });
      try {
        await api.patch(`/api/boards/${boardId}/tasks/${taskId}`, { statusId });
        await loadBoard();
      } catch {
        await loadBoard(); // revert to server truth
      }
    },
    [boardId, loadBoard],
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      await api.delete(`/api/boards/${boardId}/tasks/${taskId}`);
      toast.success("Task deleted");
      await loadBoard();
    },
    [boardId, loadBoard],
  );

  const loadTaskHistory = useCallback(
    (taskId: string) =>
      api.get<HistoryEntry[]>(`/api/tasks/${taskId}/history`, { toastOnError: false }),
    [],
  );

  const createStatus = useCallback(
    async (name: string, color: string) => {
      await api.post(`/api/boards/${boardId}/statuses`, { name, color });
      toast.success("Status created");
      await loadBoard();
    },
    [boardId, loadBoard],
  );

  const addMember = useCallback(
    async (email: string, memberRole: string) => {
      await api.post(`/api/boards/${boardId}/members`, { email, role: memberRole });
      toast.success("Member added");
      await loadBoard();
    },
    [boardId, loadBoard],
  );

  const changeMemberRole = useCallback(
    async (userId: string, memberRole: string) => {
      await api.patch(`/api/boards/${boardId}/members`, { userId, role: memberRole });
      await loadBoard();
    },
    [boardId, loadBoard],
  );

  const removeMember = useCallback(
    async (userId: string) => {
      await api.delete(`/api/boards/${boardId}/members`, { userId });
      await loadBoard();
    },
    [boardId, loadBoard],
  );

  const loadActivity = useCallback(
    () => api.get<HistoryEntry[]>(`/api/boards/${boardId}/history`, { toastOnError: false }),
    [boardId],
  );

  const markNotificationsRead = useCallback(async () => {
    setUnreadCount(0);
    await api.patch("/api/notifications", undefined, { toastOnError: false });
  }, []);

  const deleteBoard = useCallback(async () => {
    await api.delete(`/api/boards/${boardId}`);
    toast.success("Board deleted");
    router.push("/boards");
  }, [boardId, router]);

  return {
    board,
    role,
    permissions: can(role),
    loading: loading || authStatus === "loading",
    currentUserId,
    notifications,
    unreadCount,
    actions: {
      reload: loadBoard,
      createTask,
      moveTask,
      deleteTask,
      loadTaskHistory,
      createStatus,
      addMember,
      changeMemberRole,
      removeMember,
      loadActivity,
      markNotificationsRead,
      deleteBoard,
    },
  };
}

export type UseBoardReturn = ReturnType<typeof useBoard>;
export type BoardTasksByStatus = { status: Task["status"]; tasks: Task[] };
