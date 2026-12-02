"use client";

import { ActionForm } from "@/components/admin/ActionForm";
import { loginAdminAction } from "@/app/admin/login/actions";

export function LoginForm() {
  return (
    <ActionForm
      action={loginAdminAction}
      submitLabel="Masuk ke Dashboard"
      pendingLabel="Memeriksa..."
    >
      <div>
        <label htmlFor="login-email" className="text-label text-ink-muted block">
          Email Pengurus
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="text-label text-ink-muted block">
          Kata Sandi
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="border-line bg-paper text-ink mt-1.5 min-h-[44px] w-full rounded-sm border px-3 py-2 text-sm"
        />
      </div>
    </ActionForm>
  );
}
