"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./workspace-icons";

type NavItem = { label: string; href: string; icon: IconName };
type NavGroup = { label: string; items: NavItem[] };

/* One navigation model for every signed-in workspace screen. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/", icon: "home" },
      { label: "Task board", href: "/todo", icon: "board" },
      { label: "Backlog", href: "/todo/backlog", icon: "backlog" },
      { label: "Reports", href: "/todo/reports", icon: "reports" },
      { label: "Resources", href: "/todo/resources", icon: "resources" },
    ],
  },
  {
    label: "Project",
    items: [
      { label: "Components", href: "/todo/components", icon: "components" },
      { label: "Issues", href: "/todo/issues", icon: "issues" },
      { label: "Repository", href: "/todo/repository", icon: "repository" },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Admin overview", href: "/admin", icon: "overview" },
      { label: "Fleet", href: "/admin/fleet", icon: "fleet" },
      { label: "Navigation", href: "/admin/navigation", icon: "navigation" },
      { label: "Communications", href: "/admin/communications", icon: "communications" },
      { label: "Mission reports", href: "/admin/reports", icon: "reports" },
      { label: "Logs", href: "/admin/logs", icon: "logs" },
      { label: "Diagnostics", href: "/admin/diagnostics", icon: "diagnostics" },
      { label: "Users", href: "/admin/users", icon: "users" },
      { label: "Security", href: "/admin/security", icon: "security" },
      { label: "Settings", href: "/admin/settings", icon: "settings" },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label })));

/** Exact match for roots; prefix match for nested routes. */
function isActive(pathname: string, href: string) {
  if (href === "/" || href === "/todo" || href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const current = ALL_ITEMS.find((item) => isActive(pathname, item.href));

  const signOut = async () => {
    await fetch("/api/auth/signout", { method: "POST" });
    router.replace("/signin");
    router.refresh();
  };

  return (
    <div className="ws-shell">
      <aside className="ws-sidebar" aria-label="Workspace navigation">
        <Link href="/" className="ws-brand">
          <span className="ws-logo" aria-hidden="true">R</span>
          <span>
            <strong>REDS</strong>
            <small>Project workspace</small>
          </span>
        </Link>

        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="ws-group">
            <p className="ws-nav-label">{group.label}</p>
            <nav className="ws-nav" aria-label={group.label}>
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link key={item.href} href={item.href} title={item.label} className={`ws-link${active ? " active" : ""}`} aria-current={active ? "page" : undefined}>
                    <span className="ws-link-icon">
                      <Icon name={item.icon} size={17} />
                    </span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}

        <div className="ws-sidebar-foot">
          <button type="button" className="ws-link" onClick={signOut} title="Sign out">
            <span className="ws-link-icon">
              <Icon name="logout" size={17} />
            </span>
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="ws-main" id="main">
        <header className="ws-topbar">
          <nav className="ws-crumbs" aria-label="Breadcrumb">
            {current ? (
              <>
                <span>{current.group}</span>
                <span className="ws-crumb-sep" aria-hidden="true">/</span>
                <b aria-current="page">{current.label}</b>
              </>
            ) : (
              <b>REDS</b>
            )}
          </nav>
        </header>
        <div className="ws-content">{children}</div>
      </main>
    </div>
  );
}
