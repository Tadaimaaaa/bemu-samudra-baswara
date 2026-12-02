"use client";

import { useState, type ReactNode } from "react";
import { Pencil, X } from "lucide-react";

interface AdminEditableRowProps {
  summary: ReactNode;
  deleteAction: ReactNode;
  editForm: ReactNode;
  extraContent?: ReactNode;
}

/**
 * Baris kartu daftar di Dashboard Admin yang mendukung panel edit inline serta tombol Hapus.
 */
export function AdminEditableRow({
  summary,
  deleteAction,
  editForm,
  extraContent,
}: AdminEditableRowProps) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="border-line bg-paper rounded-2xl border p-4 transition-colors sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">{summary}</div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            aria-expanded={editing}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              editing
                ? "border-navy-950 bg-navy-950 text-paper"
                : "border-line bg-paper-2 text-navy-950 hover:border-navy-800"
            }`}
          >
            {editing ? (
              <>
                <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Tutup</span>
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Edit</span>
              </>
            )}
          </button>

          {deleteAction}
        </div>
      </div>

      {editing && (
        <div className="border-line bg-paper-2 mt-4 rounded-xl border p-4 sm:p-5">{editForm}</div>
      )}

      {extraContent && <div className="mt-4">{extraContent}</div>}
    </div>
  );
}
