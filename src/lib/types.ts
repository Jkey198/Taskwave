export type BoardWithMembers = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  createdAt: Date;
  updatedAt: Date;
  members: (BoardMember & { user: User })[];
  _count?: { tasks: number; members: number };
};

export type TaskWithDetails = {
  id: string;
  title: string;
  description: string | null;
  order: number;
  boardId: string;
  statusId: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  status: { id: string; name: string; color: string; order: number; isDone: boolean; boardId: string };
  createdBy: { id: string; name: string | null; image: string | null; email: string | null };
  tags: { tag: { id: string; name: string; color: string; boardId: string } }[];
  githubLink: { id: string; url: string; pullRequestId: string | null; autoClose: boolean; taskId: string } | null;
  history: { id: string; field: string; oldValue: string | null; newValue: string | null; createdAt: Date; taskId: string; userId: string; user: { id: string; name: string | null; image: string | null } }[];
};

interface User {
  id: string;
  name: string | null;
  image: string | null;
  email?: string | null;
}

interface BoardMember {
  id: string;
  role: string;
  joinedAt: Date;
  boardId: string;
  userId: string;
  user: User;
}
