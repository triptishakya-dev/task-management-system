/** Shared status labels, colours and avatar tints for task screens. */
export type UiStatus = "pending" | "progress" | "review" | "completed";

export const STATUS_META: Record<UiStatus, { label: string; dot: string; soft: string; ink: string }> = {
  pending: { label: "Pending", dot: "#6e7691", soft: "#eef0f5", ink: "#4a5070" },
  progress: { label: "In progress", dot: "#2563eb", soft: "#e0ecff", ink: "#1d4ed8" },
  review: { label: "In review", dot: "#d97706", soft: "#fef3c7", ink: "#92400e" },
  completed: { label: "Completed", dot: "#059669", soft: "#d1fae5", ink: "#047857" },
};

export const STATUS_ORDER: UiStatus[] = ["pending", "progress", "review", "completed"];

export const API_TO_UI: Record<"PENDING" | "IN_PROGRESS" | "REVIEW" | "COMPLETED", UiStatus> = {
  PENDING: "pending",
  IN_PROGRESS: "progress",
  REVIEW: "review",
  COMPLETED: "completed",
};

export const AVATAR_COLORS = ["#4f46e5", "#0369a1", "#047857", "#b45309", "#be185d", "#6d28d9"];

export function avatarColor(initials: string, index: number) {
  return AVATAR_COLORS[(initials.charCodeAt(0) + index) % AVATAR_COLORS.length];
}

export const UI_TO_API: Record<UiStatus, keyof typeof API_TO_UI> = {
  pending: "PENDING",
  progress: "IN_PROGRESS",
  review: "REVIEW",
  completed: "COMPLETED",
};
