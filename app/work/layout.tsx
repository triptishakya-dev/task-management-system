import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import "./work.css";

export default async function WorkLayout({ children }: { children: React.ReactNode }) {
  if (!await getCurrentUser()) redirect("/signin");
  return children;
}
