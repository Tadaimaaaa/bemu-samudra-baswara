"use client";

import { useActionState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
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
    <form action={formAction} className={`space-y-5 ${className}`.trim()}>
      {children}

      {state.message && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            state.ok
              ? "border-navy-800/30 bg-navy-100/70 text-navy-950"
              : "border-navy-950/30 bg-gold-100 text-navy-950 font-medium"
          }`}
        >
          {state.ok ? (
            <CheckCircle2 className="text-navy-800 mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
          ) : (
            <AlertCircle className="text-navy-950 mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
          )}
          <span>{state.message}</span>
        </div>
      )}

      <div>
        <button
          type="submit"
          disabled={isPending}
          className="bg-gold-500 text-navy-950 hover:bg-gold-400 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold shadow-xs transition-all disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{isPending ? pendingLabel : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}
