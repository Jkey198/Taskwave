import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  HttpError,
  getMembership,
  hasAtLeast,
  parseBody,
  requireBoardAccess,
  requireBoardRole,
  requireUser,
  route,
} from "@/lib/api";
import {
  addMemberSchema,
  removeMemberSchema,
  updateMemberSchema,
} from "@/lib/validations";

type Ctx = { params: { boardId: string } };

export const GET = route(async (_request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardAccess(params.boardId, user.id);

  const members = await prisma.boardMember.findMany({
    where: { boardId: params.boardId },
    include: { user: true },
    orderBy: { joinedAt: "asc" },
  });

  return NextResponse.json(members);
});

export const POST = route(async (request, { params }: Ctx) => {
  const user = await requireUser();
  await requireBoardRole(params.boardId, user.id, "ADMIN");

  const { email, role } = await parseBody(request, addMemberSchema);

  const invitee = await prisma.user.findUnique({ where: { email } });
  if (!invitee) throw new HttpError(404, "No user with that email");

  const existing = await getMembership(params.boardId, invitee.id);
  if (existing) throw new HttpError(409, "User is already a member");

  const board = await prisma.board.findUnique({
    where: { id: params.boardId },
    select: { title: true },
  });

  const newMember = await prisma.boardMember.create({
    data: { boardId: params.boardId, userId: invitee.id, role },
    include: { user: true },
  });

  await prisma.notification.create({
    data: {
      userId: invitee.id,
      type: "member_added",
      message: `You were added to "${board?.title ?? "a board"}" as ${role}`,
      link: `/boards/${params.boardId}`,
    },
  });

  return NextResponse.json(newMember, { status: 201 });
});

export const PATCH = route(async (request, { params }: Ctx) => {
  const user = await requireUser();
  const actor = await requireBoardRole(params.boardId, user.id, "ADMIN");

  const { userId, role } = await parseBody(request, updateMemberSchema);

  const target = await getMembership(params.boardId, userId);
  if (!target) throw new HttpError(404, "Member not found");

  // Only an owner may touch another owner's role.
  if (target.role === "OWNER" && actor.role !== "OWNER") {
    throw new HttpError(403, "Cannot change the owner's role");
  }

  const updated = await prisma.boardMember.update({
    where: { boardId_userId: { boardId: params.boardId, userId } },
    data: { role },
    include: { user: true },
  });

  return NextResponse.json(updated);
});

export const DELETE = route(async (request, { params }: Ctx) => {
  const user = await requireUser();
  const { userId } = await parseBody(request, removeMemberSchema);

  const target = await getMembership(params.boardId, userId);
  if (!target) throw new HttpError(404, "Member not found");
  if (target.role === "OWNER") throw new HttpError(403, "Cannot remove the owner");

  const actor = await getMembership(params.boardId, user.id);
  const isSelf = userId === user.id;
  const isManager = actor != null && hasAtLeast(actor.role, "ADMIN");

  // Managers can remove anyone (except the owner); members can remove themselves.
  if (!isManager && !isSelf) {
    throw new HttpError(403, "Insufficient permissions");
  }

  await prisma.boardMember.delete({
    where: { boardId_userId: { boardId: params.boardId, userId } },
  });

  return NextResponse.json({ ok: true });
});
