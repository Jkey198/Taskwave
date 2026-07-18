import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireBoardAccess, requireUser, route } from "@/lib/api";

type Ctx = { params: { boardId: string } };

export const GET = route(async (_request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardAccess(params.boardId, user.id);

  const history = await prisma.taskHistory.findMany({
    where: { task: { boardId: params.boardId } },
    include: {
      user: { select: { id: true, name: true, image: true } },
      task: { select: { id: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(history);
});
