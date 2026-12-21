import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isAdminRequest()) redirect("/login");

  const nav = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/keys", label: "Chaves" },
    { href: "/admin/keys/new", label: "Gerar chaves" },
    { href: "/admin/events", label: "Auditoria" },
  ];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          MANEGER LOVABLE <span style={{ color: "var(--accent)" }}>∞</span>
        </div>
        <nav>
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="navlink">
              {n.label}
            </Link>
          ))}
        </nav>
        <div style={{ marginTop: "auto" }}>
          <LogoutButton />
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
