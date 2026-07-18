import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { HttpError, requireBoardAccess, requireUser, route } from "@/lib/api";

type Ctx = { params: { taskId: string } };

export const GET = route(async (_request, { params }: Ctx) => {
  const user = await requireUser();

  const task = await prisma.task.findUnique({
    where: { id: params.taskId },
    select: { boardId: true },
  });
  if (!task) throw new HttpError(404, "Task not found");

  // Only users who can see the board may read its task history.
  await requireBoardAccess(task.boardId, user.id);

  const history = await prisma.taskHistory.findMany({
    where: { taskId: params.taskId },
    include: { user: { select: { id: true, name: true, image: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(history);
});
