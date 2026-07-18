import { z } from "zod";

/* Reusable primitives */
const hexColor = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a hex color");

export const boardType = z.enum(["PUBLIC", "PRIVATE"]);
export const memberRole = z.enum(["OWNER", "ADMIN", "MEMBER", "VIEWER"]);
/** Roles that can be *assigned* to a member (OWNER is not assignable). */
export const assignableRole = z.enum(["ADMIN", "MEMBER", "VIEWER"]);

/* Auth */
export const registerSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  email: z.string().trim().email(),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

/* Boards */
export const createBoardSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  type: boardType.default("PUBLIC"),
});

export const updateBoardSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    type: boardType.optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "No fields to update");

/* Tasks */
export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().max(5000).optional(),
  statusId: z.string().min(1),
  tagIds: z.array(z.string()).optional(),
  githubUrl: z.string().url().optional(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    statusId: z.string().min(1).optional(),
    order: z.number().int().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "No fields to update");

/* Statuses */
export const createStatusSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(40),
  color: hexColor.optional(),
});

export const updateStatusSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(40).optional(),
  color: hexColor.optional(),
  order: z.number().int().optional(),
  isDone: z.boolean().optional(),
});

export const deleteStatusSchema = z.object({ id: z.string().min(1) });

/* Tags */
export const createTagSchema = z.object({
  boardId: z.string().min(1),
  name: z.string().trim().min(1).max(40),
  color: hexColor.optional(),
});

/* Members */
export const addMemberSchema = z.object({
  email: z.string().trim().email(),
  role: assignableRole.default("MEMBER"),
});

export const updateMemberSchema = z.object({
  userId: z.string().min(1),
  role: memberRole,
});

export const removeMemberSchema = z.object({
  userId: z.string().min(1),
});
