import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <main className="login">
      <div className="login-box">
        <h1>VU</h1>
        <p className="admin-hint">Đăng nhập trang quản trị</p>
        <LoginForm />
      </div>
    </main>
  );
}
