import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { HttpError, parseBody, requireUser, route } from "@/lib/api";
import { createBoardSchema } from "@/lib/validations";

export const GET = route(async () => {
  const user = await requireUser();

  const boards = await prisma.board.findMany({
    where: {
      OR: [{ type: "PUBLIC" }, { members: { some: { userId: user.id } } }],
    },
    include: {
      members: { include: { user: true }, take: 10 },
      _count: { select: { tasks: true, members: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(boards);
});

export const POST = route(async (request) => {
  const user = await requireUser();
  const { title, description, type } = await parseBody(request, createBoardSchema);

  // The session user must still exist (JWT can outlive a wiped dev database).
  const exists = await prisma.user.findUnique({ where: { id: user.id } });
  if (!exists) {
    throw new HttpError(400, "Session user not found. Please sign out and sign back in.");
  }

  const board = await prisma.$transaction(async (tx) => {
    const b = await tx.board.create({
      data: { title, description: description || null, type },
    });

    await tx.taskStatus.createMany({
      data: [
        { boardId: b.id, name: "Backlog", color: "#6b7280", order: 0 },
        { boardId: b.id, name: "To Do", color: "#3b82f6", order: 1 },
        { boardId: b.id, name: "In Progress", color: "#f59e0b", order: 2 },
        { boardId: b.id, name: "In Review", color: "#8b5cf6", order: 3 },
        { boardId: b.id, name: "Done", color: "#10b981", order: 4, isDone: true },
      ],
    });

    await tx.boardMember.create({
      data: { boardId: b.id, userId: user.id, role: "OWNER" },
    });

    return tx.board.findUnique({
      where: { id: b.id },
      include: {
        members: { include: { user: true } },
        _count: { select: { tasks: true, members: true } },
      },
    });
  });

  return NextResponse.json(board, { status: 201 });
});
