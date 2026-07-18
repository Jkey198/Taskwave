import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ZodError, type ZodSchema } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/* -------------------------------------------------------------------------- */
/*  Roles                                                                      */
/* -------------------------------------------------------------------------- */

export const ROLES = {
  OWNER: "OWNER",
  ADMIN: "ADMIN",
  MEMBER: "MEMBER",
  VIEWER: "VIEWER",
} as const;

export type Role = keyof typeof ROLES;

/** Higher number = more privilege. Used for `>=` comparisons. */
const RANK: Record<string, number> = {
  VIEWER: 0,
  MEMBER: 1,
  ADMIN: 2,
  OWNER: 3,
};

export function hasAtLeast(role: string, min: Role): boolean {
  return (RANK[role] ?? -1) >= RANK[min];
}

/* -------------------------------------------------------------------------- */
/*  HTTP errors + handler wrapper                                             */
/* -------------------------------------------------------------------------- */

/** Throw this anywhere inside a wrapped handler to return a clean JSON error. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

function toErrorResponse(error: unknown): NextResponse {
  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Validation failed", issues: error.flatten().fieldErrors },
      { status: 422 },
    );
  }
  console.error("Unhandled API error:", error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}

/**
 * Wraps a route handler so thrown `HttpError` / `ZodError` become proper JSON
 * responses instead of unhandled 500s. Preserves the handler's context typing.
 */
export function route<Ctx>(
  fn: (request: Request, context: Ctx) => Promise<NextResponse>,
) {
  return async (request: Request, context: Ctx): Promise<NextResponse> => {
    try {
      return await fn(request, context);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

/** Parse + validate a JSON request body, throwing a ZodError on failure. */
export async function parseBody<T>(request: Request, schema: ZodSchema<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new HttpError(400, "Invalid JSON body");
  }
  return schema.parse(raw);
}

/* -------------------------------------------------------------------------- */
/*  Auth + access guards                                                      */
/* -------------------------------------------------------------------------- */

export type SessionUser = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
};

/** Require a signed-in user, or throw 401. */
export async function requireUser(): Promise<SessionUser> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new HttpError(401, "Unauthorized");
  }
  return {
    id: session.user.id,
    name: session.user.name ?? null,
    email: session.user.email ?? null,
    image: (session.user.image as string | null) ?? null,
  };
}

export function getMembership(boardId: string, userId: string) {
  return prisma.boardMember.findUnique({
    where: { boardId_userId: { boardId, userId } },
  });
}

/**
 * Ensure the user may *view* a board:
 *   - public boards: any signed-in user
 *   - private boards: members only
 * Returns the board and the user's membership (null on a public board).
 */
export async function requireBoardAccess(boardId: string, userId: string) {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    select: { id: true, type: true },
  });
  if (!board) throw new HttpError(404, "Board not found");

  const membership = await getMembership(boardId, userId);
  if (board.type !== "PUBLIC" && !membership) {
    throw new HttpError(403, "You do not have access to this board");
  }
  return { board, membership };
}

/** Ensure the user holds at least `min` role on the board, or throw 403. */
export async function requireBoardRole(boardId: string, userId: string, min: Role) {
  const membership = await getMembership(boardId, userId);
  if (!membership || !hasAtLeast(membership.role, min)) {
    throw new HttpError(403, "Insufficient permissions");
  }
  return membership;
}

/** Ensure a task exists and actually belongs to the given board (guards against IDOR). */
export async function requireTaskInBoard(boardId: string, taskId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { status: true, githubLink: true },
  });
  if (!task || task.boardId !== boardId) {
    throw new HttpError(404, "Task not found");
  }
  return task;
}

/** Ensure a status exists and belongs to the given board (guards against IDOR). */
export async function requireStatusInBoard(boardId: string, statusId: string) {
  const status = await prisma.taskStatus.findUnique({ where: { id: statusId } });
  if (!status || status.boardId !== boardId) {
    throw new HttpError(404, "Status not found");
  }
  return status;
}

/* -------------------------------------------------------------------------- */
/*  Shared prisma includes                                                    */
/* -------------------------------------------------------------------------- */

/** Full task payload used by task-returning endpoints. */
export const taskInclude = {
  status: true,
  createdBy: true,
  tags: { include: { tag: true } },
  githubLink: true,
  history: { include: { user: true }, orderBy: { createdAt: "desc" }, take: 20 },
} as const;
