import type { Metadata } from "next";
import { Suspense } from "react";
import { themeInitScript } from "@/lib/theme";
import "../fonts.css";
import "../globals.css";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s — Quản trị VU FASHION" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html suppressHydrationWarning lang="vi">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="admin">
        <Suspense fallback={<div className="admin-loading" aria-busy="true" />}>{children}</Suspense>
      </body>
    </html>
  );
}
