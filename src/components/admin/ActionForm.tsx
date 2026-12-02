"use client";

import { useActionState, type ReactNode } from "react";
import type { ActionState } from "@/lib/admin-upload";

interface ActionFormProps {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
  pendingLabel?: string;
  children: ReactNode;
  className?: string;
}

const INITIAL_STATE: ActionState = { ok: false, message: "" };

export function ActionForm({
  action,
  submitLabel,
  pendingLabel = "Menyimpan...",
  children,
  className = "",
}: ActionFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE);

  return (
    <form action={formAction} className={`space-y-4 ${className}`.trim()}>
      {children}

      {state.message && (
        <div
          role="status"
          aria-live="polite"
          className={`border px-4 py-3 text-sm ${
            state.ok
              ? "border-navy-800 bg-navy-100 text-navy-950"
              : "border-navy-950 bg-gold-100 text-navy-950 font-medium"
          }`}
        >
          {state.message}
        </div>
      )}

      <div>
        <button
          type="submit"
          disabled={isPending}
          className="bg-gold-500 text-navy-950 hover:bg-gold-400 disabled:opacity-60 inline-flex min-h-[44px] items-center justify-center rounded-sm px-5 py-2.5 text-sm font-semibold transition-colors"
        >
          {isPending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
