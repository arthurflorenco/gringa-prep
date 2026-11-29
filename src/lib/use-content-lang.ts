"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "@/lib/content/schema";

const KEY = "contentLang";
const EVENT = "content-lang-change";

/** Idioma padrão do conteúdo: inglês (a app prepara para entrevistas lá fora). O PT fica como tradução opcional. */
export const DEFAULT_LANG: Lang = "en";

function read(): Lang {
  const v = localStorage.getItem(KEY);
  return v === "en" || v === "pt" ? v : DEFAULT_LANG;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function setContentLang(lang: Lang) {
  localStorage.setItem(KEY, lang);
  window.dispatchEvent(new Event(EVENT));
}

/** Preferência global de idioma do conteúdo (sincronizada entre abas). */
export function useContentLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_LANG);
}

/** Migração única: a app passou a ser em inglês por omissão — quem tinha PT guardado passa a EN (pode voltar a mudar nos Ajustes). */
export function migrateToEnglish() {
  if (localStorage.getItem("langMigratedEn")) return;
  localStorage.setItem("langMigratedEn", "1");
  if (localStorage.getItem(KEY) === "pt") setContentLang("en");
}
