"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CustomSelect } from "@/components/shared/CustomSelect";
import type { RoleSummary } from "@/lib/types";

interface QuickStartBoxProps {
  roles: RoleSummary[];
}

export function QuickStartBox({ roles }: QuickStartBoxProps) {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<string>(
    roles[0]?.slug ?? "data-analyst"
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(`/analyzer?role=${encodeURIComponent(selectedRole)}&level=entry`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="field-frame relative z-20 mx-auto flex w-full max-w-[560px] flex-col gap-2 p-1.5 shadow-[0_12px_32px_-20px_rgba(9,9,11,0.18)] sm:flex-row sm:items-center"
      aria-label="Pilih profesi target untuk memulai analisis"
    >
      <div className="flex-1 min-w-0">
        <label htmlFor="hero-role-select" className="sr-only">
          Target profesi
        </label>
        <CustomSelect
          id="hero-role-select"
          variant="embedded"
          menuAlign="stretch"
          value={selectedRole}
          onChange={setSelectedRole}
          options={roles.map((role) => ({
            value: role.slug,
            label: role.name,
            description: role.shortDescription,
          }))}
        />
      </div>
      <button type="submit" className="btn-primary sm:h-12 sm:px-6 shrink-0">
        Mulai Analisis
      </button>
    </form>
  );
}
