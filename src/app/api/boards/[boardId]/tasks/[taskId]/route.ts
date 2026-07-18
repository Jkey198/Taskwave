import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  parseBody,
  requireBoardRole,
  requireStatusInBoard,
  requireTaskInBoard,
  requireUser,
  route,
  taskInclude,
} from "@/lib/api";
import { updateTaskSchema } from "@/lib/validations";

type Ctx = { params: { boardId: string; taskId: string } };

export const PATCH = route(async (request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardRole(params.boardId, user.id, "MEMBER");

  const oldTask = await requireTaskInBoard(params.boardId, params.taskId);
  const data = await parseBody(request, updateTaskSchema);

  let statusChange: { oldValue: string; newValue: string } | null = null;

  // Record history + validate the new status belongs to this board.
  if (data.statusId && data.statusId !== oldTask.statusId) {
    const newStatus = await requireStatusInBoard(params.boardId, data.statusId);
    statusChange = { oldValue: oldTask.status.name, newValue: newStatus.name };
    await prisma.taskHistory.create({
      data: {
        taskId: params.taskId,
        field: "status",
        oldValue: statusChange.oldValue,
        newValue: statusChange.newValue,
        userId: user.id,
      },
    });

    if (newStatus.isDone && oldTask.githubLink?.autoClose) {
      // In production this would call the GitHub API to close the linked PR.
      console.log(`Auto-closing PR ${oldTask.githubLink.pullRequestId} for task ${params.taskId}`);
    }
  }

  if (data.title && data.title !== oldTask.title) {
    await prisma.taskHistory.create({
      data: {
        taskId: params.taskId,
        field: "title",
        oldValue: oldTask.title,
        newValue: data.title,
        userId: user.id,
      },
    });
  }

  if (data.description !== undefined && data.description !== oldTask.description) {
    await prisma.taskHistory.create({
      data: {
        taskId: params.taskId,
        field: "description",
        oldValue: oldTask.description || "",
        newValue: data.description || "",
        userId: user.id,
      },
    });
  }

  const task = await prisma.task.update({
    where: { id: params.taskId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.statusId !== undefined && { statusId: data.statusId }),
      ...(data.order !== undefined && { order: data.order }),
    },
    include: taskInclude,
  });

  if (statusChange) {
    const others = await prisma.boardMember.findMany({
      where: { boardId: params.boardId, userId: { not: user.id } },
      select: { userId: true },
    });
    if (others.length > 0) {
      await prisma.notification.createMany({
        data: others.map((m) => ({
          userId: m.userId,
          type: "task_updated",
          message: `${user.name ?? "Someone"} moved "${task.title}" from ${statusChange!.oldValue} to ${statusChange!.newValue}`,
          link: `/boards/${params.boardId}?task=${task.id}`,
        })),
      });
    }
  }

  return NextResponse.json(task);
});

export const DELETE = route(async (_request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardRole(params.boardId, user.id, "MEMBER");
  await requireTaskInBoard(params.boardId, params.taskId);

  await prisma.task.delete({ where: { id: params.taskId } });
  return NextResponse.json({ ok: true });
});
