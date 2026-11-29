"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "@/lib/content/schema";

const KEY = "uiLang";
const EVENT = "ui-lang-change";

/** Idioma da interface. Inglês por omissão: a app prepara para entrevistas lá fora. */
export const DEFAULT_UI_LANG: Lang = "en";

function read(): Lang {
  const v = localStorage.getItem(KEY);
  return v === "en" || v === "pt" ? v : DEFAULT_UI_LANG;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function setUiLang(lang: Lang) {
  localStorage.setItem(KEY, lang);
  document.documentElement.lang = lang === "pt" ? "pt" : "en";
  window.dispatchEvent(new Event(EVENT));
}

export function useUiLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_UI_LANG);
}

export type Tr = (en: string, pt: string) => string;
export const trFor = (lang: Lang): Tr => (en, pt) => (lang === "pt" ? pt : en);

/** `tr("Check", "Verificar")` — texto da interface no idioma escolhido. */
export function useTr(): Tr {
  return trFor(useUiLang());
}
