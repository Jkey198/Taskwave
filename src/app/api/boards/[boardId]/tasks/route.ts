import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  parseBody,
  requireBoardRole,
  requireStatusInBoard,
  requireUser,
  route,
  taskInclude,
} from "@/lib/api";
import { createTaskSchema } from "@/lib/validations";

type Ctx = { params: { boardId: string } };

export const POST = route(async (request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardRole(params.boardId, user.id, "MEMBER");

  const { title, description, statusId, tagIds, githubUrl } = await parseBody(
    request,
    createTaskSchema,
  );

  // The target status must belong to this board.
  await requireStatusInBoard(params.boardId, statusId);

  const task = await prisma.task.create({
    data: {
      title,
      description,
      boardId: params.boardId,
      statusId,
      createdById: user.id,
      ...(tagIds?.length && {
        tags: { create: tagIds.map((tagId) => ({ tagId })) },
      }),
      ...(githubUrl && { githubLink: { create: { url: githubUrl } } }),
    },
    include: taskInclude,
  });

  // Seed the history timeline with the initial status.
  await prisma.taskHistory.create({
    data: {
      taskId: task.id,
      field: "status",
      newValue: task.status.name,
      userId: user.id,
    },
  });

  await notifyOtherMembers(params.boardId, user.id, {
    type: "task_created",
    message: `${user.name ?? "Someone"} created task "${title}"`,
    link: `/boards/${params.boardId}?task=${task.id}`,
  });

  return NextResponse.json(task, { status: 201 });
});

async function notifyOtherMembers(
  boardId: string,
  actorId: string,
  payload: { type: string; message: string; link: string },
) {
  const others = await prisma.boardMember.findMany({
    where: { boardId, userId: { not: actorId } },
    select: { userId: true },
  });
  if (others.length === 0) return;
  await prisma.notification.createMany({
    data: others.map((m) => ({ userId: m.userId, ...payload })),
  });
}
