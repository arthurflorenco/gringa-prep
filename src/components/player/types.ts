import type { Grade } from "ts-fsrs";
import type { Day } from "@/lib/date";
import type { Lang } from "@/lib/content/schema";

export interface DoneResult {
  rating: Grade;
  correct: boolean;
  answer?: string;
  /** false = só regista que foi feito, sem agendar revisão (aulas). */
  schedule?: boolean;
}

export interface PlayerProps<T> {
  data: T;
  itemId: string;
  day: Day;
  onDone: (r: DoneResult) => void;
  lang: Lang;
  /** Muda o idioma deste item (botão EN | PT dentro dos vídeos). */
  onLangChange?: (lang: Lang) => void;
  /** "Refazer exercício": grava esta tentativa e recomeça o exercício do zero (ausente = sem botão). */
  onRetry?: (r: DoneResult) => void;
}
