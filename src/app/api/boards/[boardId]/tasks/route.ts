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

  if (!member || member.role === "VIEWER") {
    return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  const { title, description, statusId, tagIds, githubUrl } = await request.json();

  const task = await prisma.task.create({
    data: {
      title,
      description,
      boardId: params.boardId,
      statusId,
      createdById: session.user.id,
      ...(tagIds?.length && {
        tags: { create: tagIds.map((tagId: string) => ({ tagId })) },
      }),
      ...(githubUrl && {
        githubLink: { create: { url: githubUrl } },
      }),
    },
    include: {
      status: true,
      createdBy: true,
      tags: { include: { tag: true } },
      githubLink: true,
      history: { include: { user: true }, orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  // Create initial history entry
  await prisma.taskHistory.create({
    data: {
      taskId: task.id,
      field: "status",
      newValue: task.statusId,
      userId: session.user.id,
    },
  });

  // Create notification for other members
  const otherMembers = await prisma.boardMember.findMany({
    where: { boardId: params.boardId, userId: { not: session.user.id } },
  });

  await prisma.notification.createMany({
    data: otherMembers.map((m) => ({
      userId: m.userId,
      type: "task_created",
      message: `${session.user.name} created task "${title}"`,
      link: `/boards/${params.boardId}?task=${task.id}`,
    })),
  });

  return NextResponse.json(task, { status: 201 });
}
