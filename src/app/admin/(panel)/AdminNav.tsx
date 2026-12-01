"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Tổng quan", exact: true },
  { href: "/admin/orders", label: "Đơn hàng" },
  { href: "/admin/appointments", label: "Lịch hẹn" },
  { href: "/admin/products", label: "Sản phẩm" },
  { href: "/admin/collections", label: "Bộ sưu tập" },
];

export function AdminNav() {
  const pathname = usePathname() ?? "";
  return (
    <nav className="admin-nav" aria-label="Quản trị">
      {LINKS.map((l) => {
        const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
