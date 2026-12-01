import { getCurrentUser } from "@/lib/auth";
export async function POST() { const user = await getCurrentUser(); return Response.json({ error: user ? "Use the project issue API at /api/work/issues." : "Not signed in" }, { status: user ? 410 : 401 }); }
export const PATCH = POST;
export const PUT = POST;
export const DELETE = POST;
export const GET = POST;
