"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { QUIZ_PASS_PERCENT, type SkillQuiz } from "@/data/skill-quizzes";
import type { SkillVerificationRecord } from "@/lib/verification-store";

interface SkillQuizModalProps {
  quiz: SkillQuiz;
  onClose: () => void;
  onFinished: (record: SkillVerificationRecord) => void;
}

export function SkillQuizModal({
  quiz,
  onClose,
  onFinished,
}: SkillQuizModalProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  const total = quiz.questions.length;
  const current = quiz.questions[questionIndex];
  const answered = selectedOption !== null;
  const isCorrect = answered && selectedOption === current.correctIndex;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    dialogRef.current?.scrollTo?.({ top: 0 });
  }, [questionIndex, finished]);

  function handleChooseOption(optionIndex: number) {
    if (answered) return;
    setSelectedOption(optionIndex);
    if (optionIndex === current.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  }

  function handleNext() {
    if (questionIndex < total - 1) {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    const scorePercent = Math.round((correctCount / total) * 100);
    const passed = scorePercent >= QUIZ_PASS_PERCENT;
    setFinished(true);
    onFinished({
      skillId: quiz.skillId,
      bestScore: scorePercent,
      correctCount,
      totalQuestions: total,
      passed,
      verifiedAt: new Date().toISOString(),
    });
  }

  function handleRetry() {
    setQuestionIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setFinished(false);
  }

  const finalPercent = Math.round((correctCount / total) * 100);
  const finalPassed = finalPercent >= QUIZ_PASS_PERCENT;

  const modalNode = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[3px] ka-fade-in"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="skill-quiz-title"
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="surface-card-elevated max-h-[90vh] w-full max-w-xl overflow-y-auto ka-subtle-scroll p-6 sm:p-8 space-y-6 ka-popover-enter"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div className="space-y-1">
            <p className="font-mono text-xs font-semibold text-[var(--color-accent)]">
              Uji Skill · {quiz.skillName}
            </p>
            <h2
              id="skill-quiz-title"
              className="text-xl font-semibold tracking-[-0.015em] text-[var(--color-ink)]"
            >
              {finished
                ? finalPassed
                  ? "Selamat, skill terverifikasi!"
                  : "Belum lolos, coba lagi ya"
                : `Soal ${questionIndex + 1} dari ${total}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kuis"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink-secondary)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
          >
            <svg
              viewBox="0 0 16 16"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              <line x1="4" y1="4" x2="12" y2="12" />
              <line x1="12" y1="4" x2="4" y2="12" />
            </svg>
          </button>
        </div>

        {finished ? (
          <div className="space-y-5 text-center">
            <div
              className={`mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 ${
                finalPassed
                  ? "border-[var(--color-status-done)] bg-[var(--color-status-done-bg)] text-[var(--color-status-done-ink)]"
                  : "border-[#f3cbbd] bg-[var(--color-accent-soft)] text-[var(--color-accent-soft-ink)]"
              }`}
            >
              <span className="font-mono text-2xl font-semibold tabular-nums">
                {finalPercent}%
              </span>
              <span className="text-[11px] font-medium">
                {correctCount}/{total} benar
              </span>
            </div>

            <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              {finalPassed ? (
                <>
                  Pemahamanmu untuk <strong>{quiz.skillName}</strong> lolos
                  ujian. Modul ini otomatis ditandai <strong>Selesai</strong>{" "}
                  dan mendapat lencana <strong>Terverifikasi</strong>.
                </>
              ) : (
                <>
                  Kamu butuh minimal <strong>2 dari {total}</strong> jawaban
                  benar untuk lulus. Pelajari kembali materinya lalu ulangi kuis
                  ini.
                </>
              )}
            </p>

            <div className="flex flex-wrap justify-center gap-3 pt-1">
              {!finalPassed && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="btn-secondary"
                >
                  Coba Lagi
                </button>
              )}
              <button type="button" onClick={onClose} className="btn-primary">
                {finalPassed ? "Selesai & Lanjut" : "Tutup & Pelajari Dulu"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Slim step bar */}
            <div className="flex gap-1.5" aria-hidden="true">
              {quiz.questions.map((q, idx) => (
                <span
                  key={q.id}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    idx < questionIndex
                      ? "bg-[var(--color-status-done)]"
                      : idx === questionIndex
                        ? "bg-[var(--color-accent)]"
                        : "bg-[var(--color-surface-recessed)]"
                  }`}
                />
              ))}
            </div>

            <p className="text-base font-medium leading-snug text-[var(--color-ink)]">
              {current.prompt}
            </p>

            <div className="space-y-2.5" role="group" aria-label="Pilihan jawaban">
              {current.options.map((opt, idx) => {
                const chosen = selectedOption === idx;
                const rightOption = idx === current.correctIndex;
                let styleClass =
                  "border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink)] hover:border-[var(--color-ink)] hover:bg-[var(--color-surface)]";
                if (answered) {
                  if (rightOption) {
                    styleClass =
                      "border-[var(--color-status-done)] bg-[var(--color-status-done-bg)] text-[var(--color-status-done-ink)]";
                  } else if (chosen) {
                    styleClass =
                      "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent-soft-ink)]";
                  } else {
                    styleClass =
                      "border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink-muted)] opacity-75";
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={answered}
                    onClick={() => handleChooseOption(idx)}
                    className={`flex min-h-[48px] w-full items-center gap-3 rounded-[14px] border px-4 py-3 text-left text-sm font-medium transition-colors ${styleClass}`}
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current/25 font-mono text-xs">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {answered && (
              <div
                role="status"
                className={`rounded-[14px] border p-4 text-xs leading-relaxed ${
                  isCorrect
                    ? "border-[#b9e0cc] bg-[var(--color-status-done-bg)] text-[var(--color-status-done-ink)]"
                    : "border-[#f3cbbd] bg-[var(--color-accent-soft)] text-[var(--color-accent-soft-ink)]"
                }`}
              >
                <p className="font-semibold">
                  {isCorrect ? "Jawaban tepat!" : "Kurang tepat."}
                </p>
                <p className="mt-1">{current.explanation}</p>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                disabled={!answered}
                onClick={handleNext}
                className="btn-primary"
              >
                {questionIndex < total - 1 ? "Soal Berikutnya" : "Lihat Skor Kuis"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (typeof document === "undefined") {
    return modalNode;
  }
  return createPortal(modalNode, document.body);
}
