"use client";

import React, { useRef, useState } from "react";
import { MAX_CV_BYTES } from "@/lib/cv-parser-constants";

interface CvDropzoneProps {
  onSkillsExtracted: (payload: {
    skills: string[];
    fileName: string;
    extractedCharCount: number;
    warnings: string[];
  }) => void;
}

export function CvDropzone({ onSkillsExtracted }: CvDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function processFile(file: File | null | undefined) {
    if (!file) return;
    setError(null);
    setStatusMessage(null);

    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".docx")) {
      setError("Format file tidak didukung. Pilih file CV berformat PDF atau DOCX.");
      return;
    }

    if (file.size > MAX_CV_BYTES) {
      setError(
        "Ukuran file melebihi batas maksimal 4 MB. Kompres CV terlebih dahulu atau masukkan skill secara manual."
      );
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/parse-cv", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as {
        skills?: string[];
        fileName?: string;
        extractedCharCount?: number;
        warnings?: string[];
        error?: string;
      };

      if (!response.ok) {
        setError(
          data.error ??
            "Gagal memproses file CV. Coba unggah ulang atau masukkan skill secara manual."
        );
        return;
      }

      const skills = data.skills ?? [];
      const warnings = data.warnings ?? [];
      setStatusMessage(
        `Terbaca ${data.extractedCharCount ?? 0} karakter dari ${data.fileName ?? file.name}. Ditemukan ${skills.length} skill.`
      );
      onSkillsExtracted({
        skills,
        fileName: data.fileName ?? file.name,
        extractedCharCount: data.extractedCharCount ?? 0,
        warnings,
      });
    } catch {
      setError(
        "Tidak dapat menghubungi pemindai CV. Periksa koneksi lalu coba lagi atau masukkan skill manual."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void processFile(e.dataTransfer.files?.[0]);
        }}
        className={`rounded-[20px] border border-dashed p-5 text-center transition-colors ${
          dragging
            ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
            : "border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)]"
        }`}
      >
        <input
          ref={inputRef}
          id="cv-file-input"
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          onChange={(e) => void processFile(e.target.files?.[0])}
        />
        <div className="space-y-2.5">
          <div
            aria-hidden="true"
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)]"
          >
            <svg
              viewBox="0 0 20 20"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 13V4" />
              <polyline points="6.5 7.5 10 4 13.5 7.5" />
              <path d="M4 13.5v1.5a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 16 15v-1.5" />
            </svg>
          </div>
          <p className="text-sm font-medium text-[var(--color-ink)]">
            {uploading
              ? "Mengekstrak skill dari CV..."
              : "Tarik CV ke sini atau pilih file"}
          </p>
          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            Format PDF berbasis teks atau DOCX, maksimal 4 MB.
          </p>
          <div className="pt-1">
            <label
              htmlFor="cv-file-input"
              className={`btn-secondary ${uploading ? "opacity-60 pointer-events-none" : ""}`}
            >
              {uploading ? "Memproses..." : "Unggah CV (PDF/DOCX)"}
            </label>
          </div>
        </div>
      </div>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--color-ink-muted)]">
        <svg
          viewBox="0 0 20 20"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[var(--color-ink)]"
        >
          <rect x="4" y="9" width="12" height="8" rx="2" />
          <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
        </svg>
        <span>
          Privasi: CV hanya dibaca sementara untuk mendeteksi daftar skill dan
          tidak pernah disimpan.
        </span>
      </p>

      {error && (
        <div
          role="alert"
          className="rounded-[14px] border border-[#f3cbbd] bg-[var(--color-accent-soft)] px-4 py-3 text-xs leading-relaxed text-[var(--color-accent-soft-ink)]"
        >
          {error}
        </div>
      )}

      {statusMessage && !error && (
        <div
          role="status"
          className="rounded-[14px] border border-[#b9e0cc] bg-[var(--color-status-done-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--color-status-done-ink)]"
        >
          {statusMessage}
        </div>
      )}
    </div>
  );
}
