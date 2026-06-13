import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: { boardId: string } },
) {
  const board = await prisma.board.findUnique({
    where: { id: params.boardId },
    include: {
      members: { include: { user: true } },
      statuses: { orderBy: { order: "asc" } },
      tags: true,
      tasks: {
        include: {
          status: true,
          createdBy: true,
          tags: { include: { tag: true } },
          githubLink: true,
          history: { include: { user: true }, orderBy: { createdAt: "desc" }, take: 20 },
        },
        orderBy: { order: "asc" },
      },
      _count: { select: { tasks: true, members: true } },
    },
  });

  if (!board) {
    return NextResponse.json({ error: "Board not found" }, { status: 404 });
  }

  return NextResponse.json(board);
}

export async function PATCH(
  request: Request,
  { params }: { params: { boardId: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const member = await prisma.boardMember.findUnique({
    where: { boardId_userId: { boardId: params.boardId, userId: session.user.id } },
  });

  if (!member || (member.role !== "OWNER" && member.role !== "ADMIN")) {
    return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  const data = await request.json();
  const board = await prisma.board.update({
    where: { id: params.boardId },
    data,
  });

  return NextResponse.json(board);
}

export async function DELETE(
  _request: Request,
  { params }: { params: { boardId: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const member = await prisma.boardMember.findUnique({
    where: { boardId_userId: { boardId: params.boardId, userId: session.user.id } },
  });

  if (!member || member.role !== "OWNER") {
    return NextResponse.json({ error: "Only the owner can delete a board" }, { status: 403 });
  }

  await prisma.board.delete({ where: { id: params.boardId } });
  return NextResponse.json({ ok: true });
}
