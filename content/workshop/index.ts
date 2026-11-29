import type { WorkshopProjectInput } from "@/lib/workshop/schema";
import { projects as html } from "./html";
import { projects as js } from "./js";
import { projects as interview } from "./interview";
import { projects as react } from "./react";
import { projects as sql } from "./sql";
import { projects as next } from "./next";

/** Projetos da Oficina. Dentro de cada trilha, a ordem é a ordem de desbloqueio. */
export const workshopProjects: WorkshopProjectInput[] = [...html, ...js, ...interview, ...react, ...next, ...sql];
