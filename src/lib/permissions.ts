import type { Role } from "@/lib/types";

/** Client-side role helpers mirroring the server's role ranking. */
export function can(role: Role | null | undefined) {
  return {
    /** Create / move / delete tasks (MEMBER and up). */
    edit: role != null && role !== "VIEWER",
    /** Manage members, statuses, board settings (ADMIN and up). */
    manage: role === "OWNER" || role === "ADMIN",
    /** Delete the board (OWNER only). */
    own: role === "OWNER",
  };
}
