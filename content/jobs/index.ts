import type { JobPackInput } from "@/lib/jobs/schema";
import { gbtSolutions } from "./gbt-solutions";
import { primeIt } from "./prime-it";

export { SKILLS } from "./skills";

/** Pacotes de vaga feitos à mão. Para adicionar um, crie content/jobs/<empresa>.ts e registe-o aqui. */
export const jobPacks: JobPackInput[] = [primeIt, gbtSolutions];
