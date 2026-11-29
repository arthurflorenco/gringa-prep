/**
 * Só deixa passar URLs http(s). Links escritos pelo utilizador (ou vindos de um backup importado)
 * vão para `href`; um `javascript:` executaria código.
 */
export function safeUrl(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}
