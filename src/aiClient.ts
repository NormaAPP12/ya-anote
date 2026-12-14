// Cliente de la IA: el navegador llama SOLO a /api/parse (nuestro servidor en Vercel).
// Nunca habla directo con Google, y aquí no hay ninguna clave.
//
// Esta función nunca lanza errores: siempre devuelve { ok: true, task } o
// { ok: false, error }, para que la pantalla muestre un mensaje amable y el
// formulario manual siga funcionando pase lo que pase.
//
// Privacidad: el texto de la persona solo viaja en la petición. No se guarda
// en ningún lado ni se imprime en la consola.

import { normalizeParsed, type ParsedTask } from "./parse";

export type AiError =
  | "sin_clave" // el servidor no tiene la clave de Gemini
  | "cuota" // se acabó el cupo gratis
  | "no_entendi" // la IA no sacó nada útil
  | "fallo" // cualquier otro problema del servidor o de Google
  | "sin_red"; // el celular no pudo conectarse (modo avión, sin señal, tardó mucho)

export type AiResult = { ok: true; task: ParsedTask } | { ok: false; error: AiError };

// Un poco más que los 8 s del servidor, para que el servidor alcance a contestar su propio error.
const ESPERA_MAX_MS = 10_000;

const ERRORES_CONOCIDOS: AiError[] = ["sin_clave", "cuota", "no_entendi", "fallo"];

export async function askAi(text: string, hoy: string, senal?: AbortSignal): Promise<AiResult> {
  const corte = new AbortController();
  const reloj = window.setTimeout(() => corte.abort(), ESPERA_MAX_MS);
  // Si la pantalla se cierra antes de que llegue la respuesta, también se corta.
  senal?.addEventListener("abort", () => corte.abort());

  try {
    const res = await fetch("/api/parse", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, hoy }),
      signal: corte.signal,
    });
    // Si no es JSON (por ejemplo al probar en local, sin la función), es un fallo normal.
    const datos: unknown = await res.json().catch(() => null);
    if (typeof datos !== "object" || datos === null) return { ok: false, error: "fallo" };
    const d = datos as { ok?: unknown; task?: unknown; error?: unknown };

    if (d.ok === true) {
      // Volvemos a validar en el navegador: no confiamos ni en nuestro propio servidor.
      return { ok: true, task: normalizeParsed(d.task, hoy) };
    }
    const error = ERRORES_CONOCIDOS.find((e) => e === d.error);
    return { ok: false, error: error ?? "fallo" };
  } catch {
    // Sin internet, modo avión o demasiado lento.
    return { ok: false, error: "sin_red" };
  } finally {
    window.clearTimeout(reloj);
  }
}
