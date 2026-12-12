// Todo lo de fechas vive aquí.
//
// IMPORTANTE: las fechas son *locales* del celular y se guardan como texto
// "YYYY-MM-DD". Nunca usamos toISOString() para sacar el día de hoy, porque
// convierte a UTC y en Chile, de noche, entrega el día siguiente.
// En su lugar armamos el texto con getFullYear(), getMonth() y getDate().

const DIAS = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];
const DIAS_CORTOS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const MESES_CORTOS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Convierte un Date a "YYYY-MM-DD" usando la hora local del celular. */
export function toDateString(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Convierte "YYYY-MM-DD" en un Date local (a las 12:00, para esquivar saltos de horario de verano). */
export function fromDateString(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

/** Es un texto "YYYY-MM-DD" válido (existe en el calendario)? */
export function isDateString(s: unknown): s is string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  return toDateString(fromDateString(s)) === s;
}

/** La fecha de hoy, local. */
export function today(): string {
  return toDateString(new Date());
}

/** Suma (o resta) días a una fecha "YYYY-MM-DD". */
export function addDays(s: string, n: number): string {
  const d = fromDateString(s);
  d.setDate(d.getDate() + n);
  return toDateString(d);
}

/** Día de la semana: 0 = domingo ... 6 = sábado. */
export function weekday(s: string): number {
  return fromDateString(s).getDay();
}

/** ¿Es sábado o domingo? */
export function isWeekend(s: string): boolean {
  const w = weekday(s);
  return w === 0 || w === 6;
}

/**
 * El próximo día de clases después de `hoy`.
 * Normalmente es mañana. Si mañana es sábado o domingo, es el lunes.
 */
export function nextSchoolDay(hoy: string): string {
  let d = addDays(hoy, 1);
  while (isWeekend(d)) d = addDays(d, 1);
  return d;
}

/** "jueves 17 de diciembre" */
export function formatLong(s: string): string {
  const d = fromDateString(s);
  return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

/** "jue 17 dic" (para listas compactas) */
export function formatShort(s: string): string {
  const d = fromDateString(s);
  return `${DIAS_CORTOS[d.getDay()]} ${d.getDate()} ${MESES_CORTOS[d.getMonth()]}`;
}

/** "lunes" (solo el nombre del día) */
export function dayName(s: string): string {
  return DIAS[weekday(s)];
}
