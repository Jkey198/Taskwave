"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useBoard } from "@/hooks/use-board";
import { BoardHeader } from "@/components/board/board-header";
import { BoardColumn } from "@/components/board/board-column";
import { BoardSkeleton } from "@/components/board/board-skeleton";
import { TaskDialog } from "@/components/board/task-dialog";
import { MembersDialog } from "@/components/board/members-dialog";
import { ActivityDialog } from "@/components/board/activity-dialog";
import { NotificationsDialog } from "@/components/board/notifications-dialog";
import { NewStatusDialog } from "@/components/board/new-status-dialog";
import { DeleteBoardDialog } from "@/components/board/delete-board-dialog";
import type { HistoryEntry } from "@/lib/types";

export default function BoardPage({ params }: { params: { boardId: string } }) {
  const searchParams = useSearchParams();
  const {
    board,
    permissions,
    loading,
    currentUserId,
    notifications,
    unreadCount,
    actions,
  } = useBoard(params.boardId);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<string | null>(null);

  const [activity, setActivity] = useState<HistoryEntry[]>([]);
  const [dialog, setDialog] = useState<
    "members" | "activity" | "notifications" | "newStatus" | "deleteBoard" | null
  >(null);

  // Deep-link to a task via ?task=<id>
  useEffect(() => {
    const taskId = searchParams.get("task");
    if (taskId && board?.tasks.some((t) => t.id === taskId)) {
      setSelectedTaskId(taskId);
    }
  }, [searchParams, board]);

  if (loading) return <BoardSkeleton />;
  if (!board) return null;

  const selectedTask = board.tasks.find((t) => t.id === selectedTaskId) ?? null;
  const columns = board.statuses.map((status) => ({
    status,
    tasks: board.tasks.filter((t) => t.statusId === status.id),
  }));

  async function handleDrop(e: React.DragEvent, statusId: string) {
    e.preventDefault();
    setDragOverStatus(null);
    const taskId = draggedTaskId;
    setDraggedTaskId(null);
    if (taskId) await actions.moveTask(taskId, statusId);
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      <BoardHeader
        board={board}
        unreadCount={unreadCount}
        canManage={permissions.manage}
        isOwner={permissions.own}
        onOpenActivity={async () => {
          setActivity(await actions.loadActivity());
          setDialog("activity");
        }}
        onOpenMembers={() => setDialog("members")}
        onOpenNotifications={() => {
          setDialog("notifications");
          void actions.markNotificationsRead();
        }}
        onOpenNewStatus={() => setDialog("newStatus")}
        onDeleteBoard={() => setDialog("deleteBoard")}
      />

      <div className="scrollbar-thin flex-1 overflow-x-auto">
        <div className="mx-auto flex h-full max-w-[1600px] gap-4 px-4 py-6 sm:px-6 lg:px-8">
          {columns.map(({ status, tasks }) => (
            <BoardColumn
              key={status.id}
              status={status}
              tasks={tasks}
              canEdit={permissions.edit}
              draggedTaskId={draggedTaskId}
              isDropTarget={dragOverStatus === status.id}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStatus(status.id);
              }}
              onDragLeave={() => setDragOverStatus(null)}
              onDrop={(e) => handleDrop(e, status.id)}
              onTaskDragStart={setDraggedTaskId}
              onTaskDragEnd={() => setDraggedTaskId(null)}
              onTaskClick={setSelectedTaskId}
              onCreateTask={actions.createTask}
            />
          ))}
        </div>
      </div>

      <TaskDialog
        task={selectedTask}
        statuses={board.statuses}
        canEdit={permissions.edit}
        onClose={() => setSelectedTaskId(null)}
        onMove={actions.moveTask}
        onDelete={async (id) => {
          await actions.deleteTask(id);
          setSelectedTaskId(null);
        }}
        loadHistory={actions.loadTaskHistory}
      />

      <MembersDialog
        open={dialog === "members"}
        onOpenChange={(o) => setDialog(o ? "members" : null)}
        members={board.members}
        currentUserId={currentUserId}
        canManage={permissions.manage}
        isOwner={permissions.own}
        onAdd={actions.addMember}
        onChangeRole={actions.changeMemberRole}
        onRemove={actions.removeMember}
      />

      <ActivityDialog
        open={dialog === "activity"}
        onOpenChange={(o) => setDialog(o ? "activity" : null)}
        entries={activity}
      />

      <NotificationsDialog
        open={dialog === "notifications"}
        onOpenChange={(o) => setDialog(o ? "notifications" : null)}
        notifications={notifications}
      />

      <NewStatusDialog
        open={dialog === "newStatus"}
        onOpenChange={(o) => setDialog(o ? "newStatus" : null)}
        onCreate={actions.createStatus}
      />

      <DeleteBoardDialog
        open={dialog === "deleteBoard"}
        onOpenChange={(o) => setDialog(o ? "deleteBoard" : null)}
        boardTitle={board.title}
        onConfirm={actions.deleteBoard}
      />
    </div>
  );
}
