import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: { boardId: string } },
) {
  const members = await prisma.boardMember.findMany({
    where: { boardId: params.boardId },
    include: { user: true },
    orderBy: { joinedAt: "asc" },
  });

  return NextResponse.json(members);
}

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

  const { email, role } = await request.json();

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const existing = await prisma.boardMember.findUnique({
    where: { boardId_userId: { boardId: params.boardId, userId: user.id } },
  });

  if (existing) {
    return NextResponse.json({ error: "User is already a member" }, { status: 409 });
  }

  const newMember = await prisma.boardMember.create({
    data: {
      boardId: params.boardId,
      userId: user.id,
      role: role || "MEMBER",
    },
    include: { user: true },
  });

  await prisma.notification.create({
    data: {
      userId: user.id,
      type: "member_added",
      message: `You were added to board "${params.boardId}" as ${role || "MEMBER"}`,
      link: `/boards/${params.boardId}`,
    },
  });

  return NextResponse.json(newMember, { status: 201 });
}

export async function PATCH(
  request: Request,
  { params }: { params: { boardId: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const actor = await prisma.boardMember.findUnique({
    where: { boardId_userId: { boardId: params.boardId, userId: session.user.id } },
  });

  if (!actor || (actor.role !== "OWNER" && actor.role !== "ADMIN")) {
    return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  const { userId, role } = await request.json();

  const target = await prisma.boardMember.findUnique({
    where: { boardId_userId: { boardId: params.boardId, userId } },
  });

  if (!target) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  if (target.role === "OWNER" && actor.role !== "OWNER") {
    return NextResponse.json({ error: "Cannot change owner's role" }, { status: 403 });
  }

  const updated = await prisma.boardMember.update({
    where: { boardId_userId: { boardId: params.boardId, userId } },
    data: { role },
    include: { user: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  request: Request,
  { params }: { params: { boardId: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const actor = await prisma.boardMember.findUnique({
    where: { boardId_userId: { boardId: params.boardId, userId: session.user.id } },
  });

  const { userId } = await request.json();

  const target = await prisma.boardMember.findUnique({
    where: { boardId_userId: { boardId: params.boardId, userId } },
  });

  if (!target) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  if (target.role === "OWNER") {
    return NextResponse.json({ error: "Cannot remove the owner" }, { status: 403 });
  }

  if (!actor || (actor.role !== "OWNER" && actor.role !== "ADMIN")) {
    if (actor?.userId !== userId) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }
  }

  await prisma.boardMember.delete({
    where: { boardId_userId: { boardId: params.boardId, userId } },
  });

  return NextResponse.json({ ok: true });
}
