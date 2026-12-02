"use client";

import { ActionForm } from "@/components/admin/ActionForm";
import { loginAdminAction } from "@/app/admin/login/actions";

export function LoginForm() {
  return (
    <ActionForm
      action={loginAdminAction}
      submitLabel="Masuk ke Dashboard"
      pendingLabel="Memeriksa akun..."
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
          placeholder="admin@contoh.com"
          required
          className="border-line bg-paper text-ink focus:border-navy-800 mt-1.5 min-h-[44px] w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none"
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
          placeholder="Masukkan kata sandi"
          required
          className="border-line bg-paper text-ink focus:border-navy-800 mt-1.5 min-h-[44px] w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none"
        />
      </div>
    </ActionForm>
  );
}
