import { ApiError } from "./access";
export const ISSUE_TYPES = ["EPIC", "STORY", "BUG", "TASK", "SUBTASK"] as const;
export const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export function text(value: unknown, name: string, max = 200, required = true) {
  if (typeof value !== "string" || (required && !value.trim()) || value.length > max) throw new ApiError(400, `${name} must be ${required ? "non-empty and " : ""}at most ${max} characters.`);
  return value.trim();
}
export function choice(value: unknown, values: readonly string[], name: string): string {
  if (typeof value !== "string" || !values.includes(value)) throw new ApiError(400, `Invalid ${name}.`);
  return value;
}
export function integer(value: unknown, name: string, max = 10000) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > max) throw new ApiError(400, `Invalid ${name}.`);
  return value;
}
export function date(value: unknown) {
  if (value === null || value === "") return null;
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) throw new ApiError(400, "Invalid date.");
  return new Date(value);
}
