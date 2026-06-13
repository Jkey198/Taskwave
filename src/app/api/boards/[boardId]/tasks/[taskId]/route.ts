import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: { boardId: string; taskId: string } },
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

  const data = await request.json();
  const oldTask = await prisma.task.findUnique({
    where: { id: params.taskId },
    include: { status: true, githubLink: true },
  });

  if (!oldTask) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const updated: Record<string, string> = {};

  if (data.statusId && data.statusId !== oldTask.statusId) {
    const oldStatus = oldTask.status;
    const newStatus = await prisma.taskStatus.findUnique({ where: { id: data.statusId } });
    if (newStatus) {
      await prisma.taskHistory.create({
        data: {
          taskId: params.taskId,
          field: "status",
          oldValue: oldStatus.name,
          newValue: newStatus.name,
          userId: session.user.id,
        },
      });
      updated.field = "status";
      updated.oldValue = oldStatus.name;
      updated.newValue = newStatus.name;

      // Auto-close if moved to "Done" status and has github link
      if (newStatus.isDone && oldTask.githubLink?.autoClose) {
        // In production, this would call GitHub API to close the PR
        console.log(`Auto-closing PR ${oldTask.githubLink.pullRequestId} for task ${params.taskId}`);
      }
    }
  }

  if (data.title && data.title !== oldTask.title) {
    await prisma.taskHistory.create({
      data: {
        taskId: params.taskId,
        field: "title",
        oldValue: oldTask.title,
        newValue: data.title,
        userId: session.user.id,
      },
    });
  }

  if (data.description !== undefined && data.description !== oldTask.description) {
    await prisma.taskHistory.create({
      data: {
        taskId: params.taskId,
        field: "description",
        oldValue: oldTask.description || "",
        newValue: data.description || "",
        userId: session.user.id,
      },
    });
  }

  const task = await prisma.task.update({
    where: { id: params.taskId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.statusId !== undefined && { statusId: data.statusId }),
      ...(data.order !== undefined && { order: data.order }),
    },
    include: {
      status: true,
      createdBy: true,
      tags: { include: { tag: true } },
      githubLink: true,
      history: { include: { user: true }, orderBy: { createdAt: "desc" }, take: 20 },
    },
  });

  // Notify other members
  if (updated.field) {
    const otherMembers = await prisma.boardMember.findMany({
      where: { boardId: params.boardId, userId: { not: session.user.id } },
    });

    await prisma.notification.createMany({
      data: otherMembers.map((m) => ({
        userId: m.userId,
        type: "task_updated",
        message: `${session.user.name} moved "${task.title}" from ${updated.oldValue} to ${updated.newValue}`,
        link: `/boards/${params.boardId}?task=${task.id}`,
      })),
    });
  }

  return NextResponse.json(task);
}

export async function DELETE(
  _request: Request,
  { params }: { params: { boardId: string; taskId: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const member = await prisma.boardMember.findUnique({
    where: { boardId_userId: { boardId: params.boardId, userId: session.user.id } },
  });

  if (!member || (member.role !== "OWNER" && member.role !== "ADMIN" && member.role !== "MEMBER")) {
    return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  await prisma.task.delete({ where: { id: params.taskId } });
  return NextResponse.json({ ok: true });
}
