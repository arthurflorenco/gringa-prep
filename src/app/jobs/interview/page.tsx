import type { Metadata } from "next";
import { Suspense } from "react";
import { MockInterview } from "@/components/jobs/mock-interview";

export const metadata: Metadata = { title: "Mock interview — Gringa Prep" };

export default function MockInterviewPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-surface-2/60" />}>
      <MockInterview />
    </Suspense>
  );
}
