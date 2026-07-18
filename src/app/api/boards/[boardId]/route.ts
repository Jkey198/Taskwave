import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  parseBody,
  requireBoardAccess,
  requireBoardRole,
  requireUser,
  route,
  taskInclude,
} from "@/lib/api";
import { updateBoardSchema } from "@/lib/validations";

type Ctx = { params: { boardId: string } };

export const GET = route(async (_request, { params }: Ctx) => {
  const user = await requireUser();
  // 404 if missing, 403 if private and the user is not a member.
  await requireBoardAccess(params.boardId, user.id);

  const board = await prisma.board.findUnique({
    where: { id: params.boardId },
    include: {
      members: { include: { user: true } },
      statuses: { orderBy: { order: "asc" } },
      tags: true,
      tasks: { include: taskInclude, orderBy: { order: "asc" } },
      _count: { select: { tasks: true, members: true } },
    },
  });

  return NextResponse.json(board);
});

export const PATCH = route(async (request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardRole(params.boardId, user.id, "ADMIN");

  const data = await parseBody(request, updateBoardSchema);
  const board = await prisma.board.update({ where: { id: params.boardId }, data });

  return NextResponse.json(board);
});

export const DELETE = route(async (_request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardRole(params.boardId, user.id, "OWNER");

  await prisma.board.delete({ where: { id: params.boardId } });
  return NextResponse.json({ ok: true });
});
