import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const boards = await prisma.board.findMany({
    where: {
      OR: [
        { type: "PUBLIC" },
        { members: { some: { userId: session.user.id } } },
      ],
    },
    include: {
      members: {
        include: { user: true },
        take: 10,
      },
      _count: { select: { tasks: true, members: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(boards);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { title, description, type } = await request.json();

  const board = await prisma.board.create({
    data: {
      title,
      description,
      type: type || "PUBLIC",
      statuses: {
        create: [
          { name: "Backlog", color: "#6b7280", order: 0 },
          { name: "To Do", color: "#3b82f6", order: 1 },
          { name: "In Progress", color: "#f59e0b", order: 2 },
          { name: "In Review", color: "#8b5cf6", order: 3 },
          { name: "Done", color: "#10b981", order: 4, isDone: true },
        ],
      },
      members: {
        create: {
          userId: session.user.id,
          role: "OWNER",
        },
      },
    },
    include: {
      members: { include: { user: true } },
      _count: { select: { tasks: true, members: true } },
    },
  });

  return NextResponse.json(board, { status: 201 });
}
