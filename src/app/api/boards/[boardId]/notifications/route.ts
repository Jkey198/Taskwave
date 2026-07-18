import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, route } from "@/lib/api";

type Ctx = { params: { boardId: string } };

export const GET = route(async (_request, { params }: Ctx) => {
  const user = await requireUser();

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id, link: { contains: params.boardId } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json(notifications);
});
