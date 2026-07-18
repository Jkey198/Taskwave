import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  parseBody,
  requireBoardRole,
  requireStatusInBoard,
  requireUser,
  route,
} from "@/lib/api";
import {
  createStatusSchema,
  deleteStatusSchema,
  updateStatusSchema,
} from "@/lib/validations";

type Ctx = { params: { boardId: string } };

export const POST = route(async (request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardRole(params.boardId, user.id, "ADMIN");

  const { name, color } = await parseBody(request, createStatusSchema);

  const last = await prisma.taskStatus.findFirst({
    where: { boardId: params.boardId },
    orderBy: { order: "desc" },
  });

  const status = await prisma.taskStatus.create({
    data: {
      name,
      color: color || "#6b7280",
      order: (last?.order ?? -1) + 1,
      boardId: params.boardId,
    },
  });

  return NextResponse.json(status, { status: 201 });
});

export const PATCH = route(async (request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardRole(params.boardId, user.id, "ADMIN");

  const { id, name, color, order, isDone } = await parseBody(request, updateStatusSchema);
  await requireStatusInBoard(params.boardId, id);

  const status = await prisma.taskStatus.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(color !== undefined && { color }),
      ...(order !== undefined && { order }),
      ...(isDone !== undefined && { isDone }),
    },
  });

  return NextResponse.json(status);
});

export const DELETE = route(async (request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardRole(params.boardId, user.id, "ADMIN");

  const { id } = await parseBody(request, deleteStatusSchema);
  await requireStatusInBoard(params.boardId, id);

  await prisma.taskStatus.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
