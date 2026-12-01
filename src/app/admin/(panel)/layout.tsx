import Link from "next/link";
import { logout } from "@/app/actions/admin-auth";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "./AdminNav";

// The back office always shows live data for a signed-in user; navigations
// are allowed to wait for the server instead of showing a prerendered shell.
export const instant = false;

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const { email } = await requireAdmin();
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link href="/admin" className="admin-brand">
          VU
        </Link>
        <AdminNav />
        <div className="admin-side-foot">
          <span>{email}</span>
          <ThemeToggle className="admin-theme" labels={{ toDark: "Giao diện tối", toLight: "Giao diện sáng" }} />
          <Link href="/vi" target="_blank">
            Xem website
          </Link>
          <form action={logout}>
            <button type="submit">Đăng xuất</button>
          </form>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
