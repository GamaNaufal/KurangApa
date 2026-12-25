"use client";

import React, { useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AuthPanelProps {
  user: User | null;
  authEnabled: boolean;
  syncMessage: string | null;
  redirectNext?: string;
  onSignOut: () => Promise<void>;
}

export function AuthPanel({
  user,
  authEnabled,
  syncMessage,
  redirectNext = "/history",
  onSignOut,
}: AuthPanelProps) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!authEnabled) {
    return (
      <p className="rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink-muted)]">
        Data riwayat dan progres belajarmu{" "}
        <strong className="font-semibold text-[var(--color-ink)]">
          tersimpan di browser perangkat ini
        </strong>{" "}
        tanpa perlu login.
      </p>
    );
  }

  async function handleMagicLinkSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes("@")) {
      setErrorMessage("Masukkan alamat email yang valid.");
      return;
    }

    setSubmitting(true);
    setSentMessage(null);
    setErrorMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const callbackUrl = new URL("/auth/callback", window.location.origin);
      callbackUrl.searchParams.set("next", redirectNext);

      const { error } = await supabase.auth.signInWithOtp({
        email: cleaned,
        options: {
          emailRedirectTo: callbackUrl.toString(),
        },
      });

      if (error) {
        setErrorMessage(
          `Gagal mengirim tautan masuk: ${error.message}`
        );
      } else {
        setSentMessage(
          `Tautan masuk sudah dikirim ke ${cleaned}. Cek inbox atau folder spam, lalu buka tautannya di browser ini.`
        );
        setEmail("");
      }
    } catch {
      setErrorMessage("Tidak dapat terhubung ke layanan login saat ini.");
    } finally {
      setSubmitting(false);
    }
  }

  if (user) {
    return (
      <div className="surface-card-elevated p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              Tersambung ke akun Supabase
            </p>
            <p className="text-xs text-[var(--color-ink-muted)]">
              {user.email} · riwayat & progres belajar tersinkron lintas perangkat.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="btn-secondary min-h-[38px] px-3.5 text-xs"
          >
            Keluar
          </button>
        </div>

        {syncMessage && (
          <p className="rounded-[12px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] px-3.5 py-2 text-xs font-medium text-[var(--color-status-done-ink)]">
            {syncMessage}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="surface-card-elevated p-4 sm:p-5 space-y-3">
      <div className="space-y-0.5">
        <p className="text-sm font-semibold text-[var(--color-ink)]">
          Mode Tamu (opsional: masuk tanpa password)
        </p>
        <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
          Saat ini riwayat tersimpan di browser perangkat ini. Masukkan email
          untuk mengirim tautan masuk (Magic Link) supaya riwayat dan progres
          belajarmu tersinkron di Supabase.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleMagicLinkSubmit(e)}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        <label htmlFor="auth-magic-email" className="sr-only">
          Alamat email
        </label>
        <input
          id="auth-magic-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@email.com"
          autoComplete="email"
          required
          className="field-frame min-h-[42px] flex-1 px-3.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]"
        />
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary min-h-[42px] shrink-0"
        >
          {submitting ? "Mengirim..." : "Kirim Tautan Masuk"}
        </button>
      </form>

      {sentMessage && (
        <p
          role="status"
          className="rounded-[12px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] px-3.5 py-2 text-xs font-medium text-[var(--color-status-done-ink)]"
        >
          {sentMessage}
        </p>
      )}
      {errorMessage && (
        <p
          role="alert"
          className="rounded-[12px] border border-[#f3cbbd] bg-[var(--color-accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--color-accent-soft-ink)]"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}
