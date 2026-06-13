import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { boardId, name, color } = await request.json();

  const member = await prisma.boardMember.findUnique({
    where: { boardId_userId: { boardId, userId: session.user.id } },
  });

  if (!member || (member.role !== "OWNER" && member.role !== "ADMIN" && member.role !== "MEMBER")) {
    return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  const tag = await prisma.tag.create({
    data: { name, color: color || "#3b82f6", boardId },
  });

  return NextResponse.json(tag, { status: 201 });
}
