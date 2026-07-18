import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseBody, requireBoardRole, requireUser, route } from "@/lib/api";
import { createTagSchema } from "@/lib/validations";

export const POST = route(async (request) => {
  const user = await requireUser();
  const { boardId, name, color } = await parseBody(request, createTagSchema);

  await requireBoardRole(boardId, user.id, "MEMBER");

  const tag = await prisma.tag.create({
    data: { name, color: color || "#3b82f6", boardId },
  });

  return NextResponse.json(tag, { status: 201 });
});
