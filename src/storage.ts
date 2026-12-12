// Guardado de datos en el celular (localStorage).
// Si algo falla (dato dañado, modo privado, sin espacio), la app NO se rompe:
// simplemente sigue con lo que tenga en memoria.

import { isDateString } from "./dates";
import type { Task, TaskType } from "./types";

const KEY = "yaanote.v1";

const TIPOS_VALIDOS: TaskType[] = ["prueba", "tarea", "material"];

// Revisa que un dato suelto tenga forma de Task, por si el guardado se dañó.
function esTask(x: unknown): x is Task {
  if (typeof x !== "object" || x === null) return false;
  const t = x as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.subject === "string" &&
    typeof t.what === "string" &&
    TIPOS_VALIDOS.includes(t.type as TaskType) &&
    isDateString(t.due) &&
    typeof t.done === "boolean" &&
    typeof t.createdAt === "string"
  );
}

/** Lee las tareas guardadas. Si no hay nada o está dañado, devuelve lista vacía. */
export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(esTask);
  } catch {
    return [];
  }
}

/** Guarda la lista completa de tareas. Devuelve false si no se pudo guardar. */
export function saveTasks(tasks: Task[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Recordatorio de las 19:00: solo recordamos QUE YA SE OFRECIÓ (no si la persona
// lo guardó de verdad: eso el navegador no lo puede saber). Guardamos la fecha
// local en que se tocó un botón. Con eso, las visitas siguientes muestran la
// tarjeta en versión compacta.
const KEY_RECORDATORIO = "yaanote.recordatorio";

/** ¿Ya se ofreció el recordatorio en este celular? */
export function loadReminderOffered(): boolean {
  try {
    return isDateString(localStorage.getItem(KEY_RECORDATORIO));
  } catch {
    return false;
  }
}

/** Anota que el recordatorio ya se ofreció (con la fecha local de hoy). */
export function saveReminderOffered(hoy: string): void {
  try {
    localStorage.setItem(KEY_RECORDATORIO, hoy);
  } catch {
    // Si no se puede guardar, no pasa nada: la tarjeta seguirá mostrándose completa.
  }
}

/** Crea un id único. Usa crypto.randomUUID si existe; si no, una alternativa simple. */
export function newId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // seguimos con la alternativa
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}
