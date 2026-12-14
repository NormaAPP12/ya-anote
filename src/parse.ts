// Validación de lo que devuelve la IA (Capa 3).
//
// Regla de oro: NO confiamos en el modelo. Lo que responda puede venir raro,
// incompleto o incluso manipulado por el texto de la persona (inyección de
// instrucciones). Por eso todo pasa por normalizeParsed(), que es una función
// "pura" (sin red ni efectos): recibe cualquier cosa y devuelve siempre un
// objeto con la forma correcta, usando null en lo que no sirva.
//
// Se importa con ".ts" explícito para que también lo puedan cargar el servidor
// (api/parse.ts) y el script de pruebas (scripts/check-parse.mjs) sin pasos extra.

import { isDateString } from "./dates.ts";
import type { TaskType } from "./types.ts";

/** Lo que la IA propone. Cada campo puede ser null si no se supo. */
export interface ParsedTask {
  subject: string | null;
  what: string | null;
  type: TaskType | null;
  due: string | null; // "YYYY-MM-DD"
}

export const MAX_SUBJECT = 30;
export const MAX_WHAT = 200;

const TIPOS_VALIDOS: readonly string[] = ["prueba", "tarea", "material"];

/** Deja un texto limpio: lo recorta, junta espacios y lo corta al máximo. Vacío → null. */
function limpiarTexto(valor: unknown, max: number): string | null {
  if (typeof valor !== "string") return null;
  // Saltos de línea, tabulaciones y espacios repetidos pasan a un solo espacio.
  const limpio = valor.replace(/\s+/g, " ").trim();
  if (!limpio) return null;
  return limpio.slice(0, max).trim();
}

/**
 * Convierte la respuesta cruda del modelo en una propuesta segura.
 * Nunca lanza errores: con datos raros devuelve campos null.
 *
 * @param raw  lo que dijo el modelo (ya convertido de JSON, pero de tipo desconocido)
 * @param hoy  "YYYY-MM-DD" local; una fecha anterior a hoy se descarta
 */
export function normalizeParsed(raw: unknown, hoy: string): ParsedTask {
  const vacio: ParsedTask = { subject: null, what: null, type: null, due: null };
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return vacio;
  const r = raw as Record<string, unknown>;

  const subject = limpiarTexto(r.subject, MAX_SUBJECT);
  const what = limpiarTexto(r.what, MAX_WHAT);

  // Solo los 3 tipos permitidos (en minúsculas, sin espacios). Cualquier otra cosa → null.
  const tipoCrudo = typeof r.type === "string" ? r.type.trim().toLowerCase() : "";
  const type = TIPOS_VALIDOS.includes(tipoCrudo) ? (tipoCrudo as TaskType) : null;

  // La fecha debe existir en el calendario y no ser anterior a hoy.
  // Comparar textos "YYYY-MM-DD" funciona porque ordenados alfabéticamente
  // quedan en orden cronológico.
  let due: string | null = null;
  if (isDateString(r.due) && (!isDateString(hoy) || r.due >= hoy)) due = r.due;

  return { subject, what, type, due };
}
