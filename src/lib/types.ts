/**
 * Client-facing domain types.
 *
 * These describe the JSON shapes returned by the API routes (dates arrive as
 * ISO strings after serialization), so they are the single source of truth for
 * every client component — no more per-page re-declarations.
 */

export type Role = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
export type BoardType = "PUBLIC" | "PRIVATE";

export interface User {
  id: string;
  name: string | null;
  image: string | null;
  email?: string | null;
}

export interface TaskStatus {
  id: string;
  name: string;
  color: string;
  order: number;
  isDone: boolean;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface TaskTag {
  tag: Tag;
}

export interface GitHubLink {
  id: string;
  url: string;
  pullRequestId: string | null;
  autoClose: boolean;
}

export interface HistoryEntry {
  id: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
  user: User;
  task?: { id: string; title: string };
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  order: number;
  statusId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  status: TaskStatus;
  createdBy: User;
  tags: TaskTag[];
  githubLink: GitHubLink | null;
  history?: HistoryEntry[];
}

export interface BoardMember {
  id: string;
  role: Role;
  user: User;
}

/** Board summary as returned by `GET /api/boards` (list view). */
export interface BoardSummary {
  id: string;
  title: string;
  description: string | null;
  type: BoardType;
  createdAt: string;
  members: BoardMember[];
  _count: { tasks: number; members: number };
}

/** Full board as returned by `GET /api/boards/[boardId]` (detail view). */
export interface BoardDetail extends BoardSummary {
  statuses: TaskStatus[];
  tags: Tag[];
  tasks: Task[];
}

export interface Notification {
  id: string;
  type: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}
