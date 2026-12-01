import "dotenv/config";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3001";
if (new URL(base).hostname !== "localhost" && new URL(base).hostname !== "127.0.0.1") throw new Error("Run this verification against localhost only.");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const suffix = randomBytes(6).toString("hex");
const userIds: string[] = [];
const workspaceIds: string[] = [];
const projectIds: string[] = [];
let checks = 0;
type Client = { cookie: string; id: string; email: string };
async function call(client: Client | null, path: string, method = "GET", body?: unknown, expected = 200) {
  const response = await fetch(`${base}${path}`, { method, headers: { ...(client ? { Cookie: client.cookie } : {}), ...(body !== undefined ? { "Content-Type": "application/json" } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}), redirect: "manual" });
  const data = await response.json();
  assert.equal(response.status, expected, `${method} ${path}: ${JSON.stringify(data)}`);
  checks++;
  return { data, response };
}
async function account(name: string): Promise<Client> {
  const email = `workflow-${name}-${suffix}@example.test`;
  const { data, response } = await call(null, "/api/auth/signup", "POST", { name: `Verification ${name}`, email, password: randomBytes(20).toString("base64url") }, 201);
  userIds.push(data.id);
  return { id: data.id, email, cookie: response.headers.get("set-cookie")!.split(";")[0] };
}
const api = async (client: Client, path: string, method = "GET", body?: unknown, status = 200) => (await call(client, `/api/work/${path}`, method, body, status)).data;

async function main() {
try {
  await call(null, "/api/work/bootstrap", "GET", undefined, 401);
  await call({ id: "", email: "", cookie: "reds_session=forged" }, "/api/tasks", "GET", undefined, 401);
  const owner = await account("owner"), member = await account("member"), outsider = await account("outsider");
  await call(owner, "/api/users", "GET", undefined, 403);
  const workspace = await api(owner, "workspaces", "POST", { name: `Workflow verification ${suffix}` }, 201);
  workspaceIds.push(workspace.id);
  const project = await api(owner, "projects", "POST", { workspaceId: workspace.id, key: "TEST", name: "Verification project" }, 201);
  projectIds.push(project.id);
  await api(outsider, `projects/${project.id}/issues`, "GET", undefined, 404);
  const invite = await api(owner, `workspaces/${workspace.id}/invitations`, "POST", { email: member.email }, 201);
  const token = new URL(invite.link).searchParams.get("invite");
  await api(outsider, "invitations", "POST", { token }, 400);
  await api(member, "invitations", "POST", { token });
  await api(member, "invitations", "POST", { token }, 400);
  await api(member, "projects", "POST", { workspaceId: workspace.id, key: "NO", name: "Forbidden" }, 403);
  await api(member, `projects/${project.id}/issues`, "GET", undefined, 404);
  await api(owner, `projects/${project.id}/members`, "POST", { userId: member.id });
  await api(member, `projects/${project.id}/sprints`, "POST", { name: "Forbidden" }, 403);
  const created = await Promise.all(Array.from({ length: 4 }, (_, index) => api(member, "issues", "POST", { projectId: project.id, title: `Issue ${index}`, type: index === 0 ? "EPIC" : index === 1 ? "STORY" : "BUG" }, 201)));
  assert.equal(new Set(created.map(i => i.number)).size, 4); checks++;
  await api(member, `projects/${project.id}/members`, "PATCH", { userId: owner.id, role: "MEMBER" }, 403);
  await api(owner, `projects/${project.id}/members`, "PATCH", { userId: member.id, role: "ADMIN" });
  await api(owner, `projects/${project.id}/members`, "PATCH", { userId: member.id, role: "MEMBER" });
  await api(member, `projects/${project.id}/reorder`, "POST", { taskId: created[3].id, beforeId: created[0].id, version: created[3].version, mode: "backlog" });
  const ordered = await api(member, `projects/${project.id}/issues`);
  assert.ok(ordered.issues.findIndex((i: { id: string }) => i.id === created[3].id) < ordered.issues.findIndex((i: { id: string }) => i.id === created[0].id)); checks++;
  for (const item of created) Object.assign(item, ordered.issues.find((i: { id: string }) => i.id === item.id));
  let issue = created[1];
  await api(outsider, `issues/${issue.id}`, "GET", undefined, 404);
  issue = await api(member, `issues/${issue.id}`, "PATCH", { version: issue.version, parentId: created[0].id, assigneeId: member.id, estimate: 5, priority: "HIGH", labels: ["release"], dueDate: "2026-12-20" });
  await api(member, `issues/${issue.id}`, "PATCH", { version: 0, title: "Stale write" }, 409);
  await api(member, `issues/${created[0].id}`, "PATCH", { version: created[0].version, parentId: issue.id }, 400);
  await api(member, `issues/${issue.id}`, "PATCH", { version: issue.version, assigneeId: outsider.id }, 404);
  const child = await api(member, "issues", "POST", { projectId: project.id, title: "Child", type: "SUBTASK", parentId: issue.id }, 201);
  assert.equal(child.parentId, issue.id); checks++;
  await api(member, "issues", "POST", { projectId: project.id, title: "Invalid child", type: "SUBTASK" }, 400);
  await api(owner, `issues/${issue.id}/comments`, "POST", { body: `Please review @${member.email}` }, 201);
  const notice = await api(member, "notifications"); assert.ok(notice.some((n: { taskId: string }) => n.taskId === issue.id)); checks++;
  const file = await api(member, `issues/${issue.id}/attachments`, "POST", { name: "verification.txt", data: Buffer.from("workflow attachment").toString("base64") }, 201);
  const download = await fetch(`${base}/api/work/attachments/${file.id}`, { headers: { Cookie: member.cookie } });
  assert.equal(await download.text(), "workflow attachment"); assert.match(download.headers.get("content-disposition")!, /^attachment/); checks++;
  await api(outsider, `attachments/${file.id}`, "GET", undefined, 404);
  const filtered = await api(member, `projects/${project.id}/issues?priority=HIGH&label=release`); assert.equal(filtered.total, 1); checks++;
  const sprint = await api(owner, `projects/${project.id}/sprints`, "POST", { name: "Sprint 1", goal: "Verify delivery", endsAt: "2026-12-31" }, 201);
  issue = await api(member, `issues/${issue.id}`, "PATCH", { version: issue.version, sprintId: sprint.id });
  let other = created[2]; other = await api(member, `issues/${other.id}`, "PATCH", { version: other.version, sprintId: sprint.id, estimate: 3 });
  await api(owner, `sprints/${sprint.id}`, "PATCH", { status: "ACTIVE" });
  await api(owner, `sprints/${sprint.id}`, "PATCH", { status: "ACTIVE" }, 409);
  issue = await api(member, `issues/${issue.id}`, "PATCH", { version: issue.version, status: "COMPLETED" });
  assert.ok(issue.resolvedAt); checks++;
  await api(owner, `sprints/${sprint.id}`, "PATCH", { status: "COMPLETED" });
  const unfinished = await api(member, `issues/${other.id}`); assert.equal(unfinished.sprintId, null); checks++;
  const report = await api(member, `projects/${project.id}/reports`);
  assert.equal(report.sprints[0].baseline.reduce((sum: number, item: { estimate: number }) => sum + item.estimate, 0), 8);
  assert.equal(report.sprints[0].result.filter((item: { status: string }) => item.status === "COMPLETED").length, 1); checks++;
  await api(member, `issues/${issue.id}`, "PATCH", { version: issue.version, sprintId: sprint.id, title: "Completed sprint issue can still be edited" });
  await api(member, "preferences", "PATCH", { preferences: { defaultView: "Board", savedFilters: [{ name: "High", filters: { priority: "HIGH" } }] } });
  const boot = await api(member, "bootstrap"); assert.equal(boot.preferences.defaultView, "Board"); checks++;
  await api(owner, `projects/${project.id}/members?userId=${member.id}`, "DELETE");
  await api(member, `issues/${issue.id}`, "GET", undefined, 404);
  const visible = await call(member, "/api/tasks"); assert.equal(visible.data.length, 0); checks++;
  await api(owner, `workspaces/${workspace.id}/members?userId=${member.id}`, "DELETE");
  const memberships = await api(member, "bootstrap"); assert.equal(memberships.workspaces.length, 0); checks++;
  console.log(`PASS: ${checks} HTTP and workflow assertions (sessions, isolation, invitations, permissions, concurrent keys, hierarchy, version conflicts, assignment, comments, files, filters, sprint history, preferences).`);
} finally {
  // Delete only IDs created by this run. Existing user records are never selected.
  if (projectIds.length) {
    await db.task.updateMany({ where: { projectId: { in: projectIds } }, data: { parentId: null } });
    await db.task.deleteMany({ where: { projectId: { in: projectIds } } });
    await db.sprint.deleteMany({ where: { projectId: { in: projectIds } } });
    await db.project.deleteMany({ where: { id: { in: projectIds } } });
  }
  await db.workspace.deleteMany({ where: { id: { in: workspaceIds } } });
  await db.user.deleteMany({ where: { id: { in: userIds } } });
  await db.$disconnect();
}

}
main().catch(error => { console.error(error); process.exitCode = 1; });
