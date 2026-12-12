// Recordatorio de las 19:00 (Capa 2, etapa 2A).
//
// Idea: en vez de que la app tenga que avisar (eso necesita servidor), le
// pedimos al CALENDARIO del celular que avise. Creamos un evento que se repite
// de domingo a jueves a las 19:00 (la noche antes de cada día de clases) con una
// alarma a esa hora. Este archivo arma los tres "ingredientes":
//   1. el archivo .ics (funciona en iPhone y Android),
//   2. el enlace para crear el evento en Google Calendar,
//   3. el enlace para crear una alarma en el reloj de Android (experimental).
//
// Nada aquí toca el DOM al cargarse, así el script `scripts/check-ics.mjs`
// puede importar este archivo desde Node para revisar el .ics.
//
// Ojo con las fechas: `hoy` llega como texto local "YYYY-MM-DD" (viene de
// `today()` en dates.ts). Nunca usamos toISOString() para sacar el día.

// Con extensión ".ts" a propósito: así Node puede importar este archivo
// directamente en el script de revisión (Vite y tsc también lo aceptan).
import { isDateString } from "./dates.ts";

export const ICS_FILENAME = "ya-anote-recordatorio.ics";

const APP_URL = "https://ya-anote.vercel.app";

// UID FIJO: si la persona importa el archivo dos veces, el calendario ve el mismo
// UID y actualiza el evento en vez de duplicarlo.
const UID = "recordatorio-mochila@ya-anote";

const TITULO = "🎒 Revisa tu mochila de mañana";
const DESCRIPCION = `Abre Ya Anoté y revisa tu checklist de mañana. ${APP_URL}`;
// Texto corto que muestra la alarma al sonar (y la alarma del reloj de Android).
const MENSAJE_ALARMA = "Revisa tu mochila de mañana";

// Se repite cada semana de domingo a jueves: la noche antes de cada día de clases.
const RRULE = "FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH";

const INICIO = "190000"; // 19:00:00
const FIN = "191500"; // 15 minutos después

// ---------------------------------------------------------------------------
// Pequeñas ayudas para escribir .ics (formato iCalendar, RFC 5545)
// ---------------------------------------------------------------------------

/** "2026-12-12" -> "20261212". */
function diaCompacto(hoy: string): string {
  if (!isDateString(hoy)) {
    throw new Error(`Fecha inválida para el recordatorio: ${String(hoy)}`);
  }
  return hoy.replace(/-/g, "");
}

/** En los textos del .ics hay que escapar \ ; , y los saltos de línea. */
function escaparTexto(texto: string): string {
  return texto
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

const codificador = new TextEncoder();

/**
 * La norma pide que ninguna línea pase de 75 bytes. Si una pasa, se corta y la
 * continuación empieza con un espacio. Se cuenta en BYTES (no letras): "ñ", "é"
 * y el emoji 🎒 ocupan 2 a 4 bytes, y nunca se corta una letra por la mitad.
 */
function plegarLinea(linea: string): string {
  if (codificador.encode(linea).length <= 75) return linea;

  const partes: string[] = [];
  let actual = "";
  let bytes = 0;
  let limite = 75; // las siguientes líneas llevan un espacio al inicio, así que caben 74
  for (const letra of linea) {
    const n = codificador.encode(letra).length;
    if (bytes + n > limite) {
      partes.push(actual);
      actual = "";
      bytes = 0;
      limite = 74;
    }
    actual += letra;
    bytes += n;
  }
  partes.push(actual);
  return partes.join("\r\n ");
}

// ---------------------------------------------------------------------------
// 1. El archivo .ics
// ---------------------------------------------------------------------------

/**
 * Arma el contenido del archivo .ics. Es una función PURA: con la misma `hoy`
 * siempre devuelve exactamente el mismo texto (no mira la hora del reloj).
 *
 * - DTSTART usa la fecha de hoy y las 19:00 como hora FLOTANTE (sin zona
 *   horaria), para que sea las 19:00 en el calendario de cada persona.
 * - DTSTAMP es el único dato que la norma pide en UTC. Lo derivamos de `hoy`
 *   (a medianoche UTC) en vez de leer el reloj, para mantener la función pura.
 */
export function buildReminderIcs(hoy: string): string {
  const dia = diaCompacto(hoy);

  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ya Anote//Recordatorio 19h//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${UID}`,
    `DTSTAMP:${dia}T000000Z`,
    `DTSTART:${dia}T${INICIO}`,
    `DTEND:${dia}T${FIN}`,
    `RRULE:${RRULE}`,
    `SUMMARY:${escaparTexto(TITULO)}`,
    `DESCRIPTION:${escaparTexto(DESCRIPCION)}`,
    `URL:${APP_URL}`,
    // La alarma: PT0M = "0 minutos antes", o sea suena justo a las 19:00.
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escaparTexto(MENSAJE_ALARMA)}`, // la norma exige descripción en alarmas DISPLAY
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  // Saltos de línea \r\n (lo pide la norma), también después de la última línea.
  return lineas.map(plegarLinea).join("\r\n") + "\r\n";
}

/**
 * Descarga el .ics: lo guarda en un Blob y simula un clic en un <a download>.
 * En el celular, al abrir el archivo descargado el calendario ofrece importarlo.
 * Solo se llama desde un botón (necesita el navegador).
 */
export function downloadIcs(hoy: string): void {
  const blob = new Blob([buildReminderIcs(hoy)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = ICS_FILENAME;
  document.body.appendChild(a); // algunos navegadores necesitan el enlace dentro de la página
  a.click();
  a.remove();
  // Soltamos la memoria un rato después (si se hace antes, algunos navegadores cancelan la descarga).
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// ---------------------------------------------------------------------------
// 2. Enlace de Google Calendar
// ---------------------------------------------------------------------------

/**
 * Abre la pantalla "crear evento" de Google Calendar con todo prellenado:
 * título, detalle, hora de hoy a las 19:00 y repetición de domingo a jueves.
 * Aquí sí va la zona horaria (ctz) porque este enlace no usa hora flotante.
 */
export function buildGoogleCalendarUrl(hoy: string): string {
  const dia = diaCompacto(hoy);
  const params: [string, string][] = [
    ["action", "TEMPLATE"],
    ["text", TITULO],
    ["details", DESCRIPCION],
    ["dates", `${dia}T${INICIO}/${dia}T${FIN}`],
    ["recur", `RRULE:${RRULE}`],
    ["ctz", "America/Santiago"],
  ];
  const query = params.map(([clave, valor]) => `${clave}=${encodeURIComponent(valor)}`).join("&");
  return `https://calendar.google.com/calendar/render?${query}`;
}

// ---------------------------------------------------------------------------
// 3. Alarma del reloj de Android (experimental)
// ---------------------------------------------------------------------------

/**
 * Enlace "intent:" que abre la app Reloj de Android con una alarma a las 19:00
 * y el mensaje ya escrito. Crea una alarma única; la persona puede dejarla
 * repetida desde el reloj. Solo funciona en Android (Chrome y similares).
 */
export function buildAndroidAlarmUrl(): string {
  const mensaje = encodeURIComponent(MENSAJE_ALARMA);
  return (
    "intent:#Intent;action=android.intent.action.SET_ALARM;" +
    "i.android.intent.extra.alarm.HOUR=19;" +
    "i.android.intent.extra.alarm.MINUTES=0;" +
    `S.android.intent.extra.alarm.MESSAGE=${mensaje};` +
    "B.android.intent.extra.alarm.SKIP_UI=false;end"
  );
}

/** ¿Es un navegador de Android? Solo ahí se muestra el botón de la alarma del reloj. */
export function isAndroid(): boolean {
  return typeof navigator !== "undefined" && navigator.userAgent.includes("Android");
}
