import type { Metadata } from "next";
import { Suspense } from "react";
import { JobView } from "@/components/jobs/job-view";

export const metadata: Metadata = { title: "Job — Gringa Prep" };

/** `?id=` = pacote (ex.: prime-it) ou vaga colada (job-…). As vagas vivem no browser, por isso a página é client. */
export default function JobPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-surface-2/60" />}>
      <JobView />
    </Suspense>
  );
}
