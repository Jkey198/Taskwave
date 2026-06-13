import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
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

  const { name, color } = await request.json();

  const maxOrder = await prisma.taskStatus.findFirst({
    where: { boardId: params.boardId },
    orderBy: { order: "desc" },
  });

  const status = await prisma.taskStatus.create({
    data: {
      name,
      color: color || "#6b7280",
      order: (maxOrder?.order ?? -1) + 1,
      boardId: params.boardId,
    },
  });

  return NextResponse.json(status, { status: 201 });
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

  const { id, name, color, order, isDone } = await request.json();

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
}

export async function DELETE(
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

  const { id } = await request.json();
  await prisma.taskStatus.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
