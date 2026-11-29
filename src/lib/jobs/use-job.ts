"use client";

import { useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { getContent } from "@/lib/content";
import { db, type JobRow } from "@/lib/db";
import { getJobPacks } from "./index";
import { buildGenericPlan, planFromPack, type MockPlan } from "./mock";
import type { JobPack } from "./schema";

export interface JobInfo {
  id: string;
  company: string;
  role: string;
  skills: string[];
  pack?: JobPack;
  row?: JobRow;
  plan: MockPlan;
}

/** Uma vaga: pacote do conteúdo (`prime-it`) ou vaga colada (`job-…`). `undefined` a carregar, `null` se não existe. */
export function useJob(id: string | null): JobInfo | null | undefined {
  const pack = useMemo(() => (id ? getJobPacks(getContent()).find((p) => p.id === id) : undefined), [id]);
  const row = useLiveQuery(async () => (id && !pack ? ((await db.jobs.get(id)) ?? null) : null), [id, pack]);
  return useMemo(() => {
    if (!id) return null;
    if (pack) return { id, company: pack.company, role: pack.role, skills: pack.skills, pack, plan: planFromPack(pack) };
    if (row === undefined) return undefined;
    if (row === null) return null;
    return { id, company: row.company, role: row.role, skills: row.skills, row, plan: buildGenericPlan(id, row.skills, getContent()) };
  }, [id, pack, row]);
}
