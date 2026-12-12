// Tareas de ejemplo para el botón "Probar con ejemplos".
// Son inventadas (sin nombres reales). Las fechas son relativas a hoy, así
// quien prueba la app ve datos coherentes sin escribir nada.

import { addDays, isWeekend, nextSchoolDay } from "./dates";
import { newId } from "./storage";
import type { Task } from "./types";

export function buildExamples(hoy: string): Task[] {
  // "Mañana" = el próximo día de clases (el lunes si mañana es fin de semana).
  const manana = nextSchoolDay(hoy);

  // "En 3 días": si cae sábado o domingo, lo corremos al lunes
  // para que el ejemplo sea un día de clases de verdad.
  let en3 = addDays(hoy, 3);
  if (isWeekend(en3)) en3 = nextSchoolDay(en3);
  // Siempre al menos un día de clases después de "mañana" (por ejemplo el viernes,
  // cuando "mañana" es el lunes y en 3 días también), para que "Más adelante" muestre algo.
  if (en3 <= manana) en3 = nextSchoolDay(manana);

  const ahora = new Date().toISOString();
  const base = [
    { subject: "Química", type: "material", what: "kit de moléculas (50 H blanco, 25 C negro, 10 O rojo)", due: manana },
    { subject: "Lenguaje", type: "prueba", what: "capítulos 1 al 3 del libro", due: en3 },
    { subject: "Matemática", type: "tarea", what: "guía de funciones, páginas 12 y 13", due: manana },
    { subject: "Educación Física", type: "material", what: "ropa de cambio y botella con agua", due: manana },
  ] as const;

  return base.map((t) => ({ ...t, id: newId(), done: false, createdAt: ahora }));
}
