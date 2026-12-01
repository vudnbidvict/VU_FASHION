"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions/admin-auth";

const MESSAGES: Record<NonNullable<LoginState["error"]>, string> = {
  invalid: "Email hoặc mật khẩu chưa đúng.",
  throttled: "Bạn đã thử sai quá 5 lần. Hãy đợi 15 phút rồi thử lại.",
  config: "Máy chủ chưa cấu hình ADMIN_EMAIL, ADMIN_PASSWORD_HASH và AUTH_SECRET.",
};

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="form-grid">
      {state.error && (
        <p role="alert" className="admin-alert">
          {MESSAGES[state.error]}
        </p>
      )}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} />
      </div>
      <div className="field">
        <label htmlFor="password">Mật khẩu</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <button type="submit" className="btn btn--block" disabled={pending}>
        {pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
    </form>
  );
}
