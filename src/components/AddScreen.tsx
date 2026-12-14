// Pantalla "Agregar": formulario corto para anotar lo que piden.

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { askAi, type AiError } from "../aiClient";
import { dayName, formatLong } from "../dates";
import { TYPE_LABEL, TYPES, type Task, type TaskType } from "../types";

// Ramos sugeridos. Además se suman los que la persona ya usó antes.
const RAMOS_BASE = [
  "Matemática",
  "Lenguaje",
  "Historia",
  "Química",
  "Física",
  "Biología",
  "Inglés",
  "Educación Física",
  "Artes",
  "Música",
  "Tecnología",
  "Filosofía",
];

const MAX_QUICK = 300; // mismo tope que valida el servidor

// Mensajes amables cuando la IA no puede. En todos, el formulario de abajo sigue funcionando.
const MENSAJE_ERROR: Record<AiError, string> = {
  sin_clave: "La IA no está disponible ahora. Llénalo a mano, ahí abajo.",
  cuota: "Hoy se acabó el cupo gratis de la IA. Llénalo a mano, ahí abajo.",
  no_entendi: "No entendí ese mensaje. Prueba con otras palabras o llénalo a mano.",
  fallo: "No pude ordenarlo ahora, llénalo a mano.",
  sin_red: "No pude conectarme. Revisa tu internet o llénalo a mano.",
};

interface Props {
  tasks: Task[];
  hoy: string;
  objetivo: string; // próximo día de clases
  onSave: (datos: { subject: string; what: string; type: TaskType; due: string }) => void;
}

export default function AddScreen({ tasks, hoy, objetivo, onSave }: Props) {
  const [subject, setSubject] = useState("");
  const [what, setWhat] = useState("");
  const [type, setType] = useState<TaskType>("tarea");
  // null = "usar el próximo día de clases"; si no, la fecha que eligió la persona.
  const [fechaElegida, setFechaElegida] = useState<string | null>(null);
  const [errores, setErrores] = useState<{ subject?: string; what?: string }>({});

  // --- "Escríbelo rápido" (IA) ---
  const [quick, setQuick] = useState("");
  const [ordenando, setOrdenando] = useState(false);
  const [errorIa, setErrorIa] = useState<string | null>(null);
  // Qué datos no encontró la IA (para avisar "elígela tú"). null = no se usó la IA.
  const [faltantes, setFaltantes] = useState<string[] | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // Si la persona cambia de pantalla mientras la IA piensa, se corta la espera.
  const cortarIa = useRef<AbortController | null>(null);
  useEffect(() => () => cortarIa.current?.abort(), []);

  const due = fechaElegida ?? objetivo;
  const nombreBoton = dayName(objetivo) === "lunes" ? "Lunes" : "Mañana";

  // Sugerencias: ramos base + los ya usados (sin repetir, sin distinguir mayúsculas).
  const vistos = new Set<string>();
  const sugerencias: string[] = [];
  for (const r of [...RAMOS_BASE, ...tasks.map((t) => t.subject)]) {
    const clave = r.toLocaleLowerCase("es");
    if (!vistos.has(clave)) {
      vistos.add(clave);
      sugerencias.push(r);
    }
  }

  // Pide a la IA que ordene la línea y RELLENA el formulario. No anota nada sola:
  // la persona revisa los campos y toca "Anotar".
  async function ordenar() {
    if (ordenando) return;
    const texto = quick.trim();
    setErrorIa(null);
    setFaltantes(null);
    if (!texto) {
      setErrorIa("Escribe primero lo que te pidieron.");
      return;
    }

    setOrdenando(true);
    cortarIa.current = new AbortController();
    const respuesta = await askAi(texto, hoy, cortarIa.current.signal);
    if (cortarIa.current.signal.aborted) return; // la pantalla ya se cerró
    setOrdenando(false);

    if (!respuesta.ok) {
      setErrorIa(MENSAJE_ERROR[respuesta.error]);
      return;
    }

    const t = respuesta.task;
    // Lo que la IA no supo queda vacío o con el valor de siempre (tarea, próximo día de clases).
    setSubject(t.subject ?? "");
    setWhat(t.what ?? "");
    setType(t.type ?? "tarea");
    setFechaElegida(t.due && t.due !== objetivo ? t.due : null);
    setErrores({});

    const falta: string[] = [];
    if (!t.subject) falta.push("No encontré el ramo: escríbelo tú.");
    if (!t.what) falta.push("No encontré qué piden: escríbelo tú.");
    if (!t.type) falta.push("No supe si es prueba, tarea o material: elígelo tú.");
    if (!t.due) falta.push("No encontré la fecha: elígela tú.");
    setFaltantes(falta);

    // En pantallas chicas el formulario queda bajo la tarjeta: lo mostramos ya rellenado.
    const sinMovimiento = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    formRef.current?.scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth", block: "start" });
  }

  // Enter ordena (como un buscador); Shift+Enter hace un salto de línea.
  function alTeclear(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void ordenar();
    }
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    const nuevosErrores: { subject?: string; what?: string } = {};
    if (!subject.trim()) nuevosErrores.subject = "Escribe el ramo.";
    if (!what.trim()) nuevosErrores.what = "Escribe qué te piden.";
    setErrores(nuevosErrores);
    if (nuevosErrores.subject || nuevosErrores.what) return;

    onSave({ subject: subject.trim(), what: what.trim(), type, due });
    // Limpiamos el formulario para anotar otra cosa.
    setSubject("");
    setWhat("");
    setType("tarea");
    setFechaElegida(null);
    setQuick("");
    setErrorIa(null);
    setFaltantes(null);
  }

  return (
    <section>
      <h1 className="title">Anotar algo</h1>
      <p className="subtitle">Lo que piden hoy, listo para mañana.</p>

      <div className="card quick">
        <label className="quick__title" htmlFor="rapido">
          Escríbelo rápido
        </label>
        <textarea
          id="rapido"
          className="quick__input"
          rows={2}
          maxLength={MAX_QUICK}
          value={quick}
          onChange={(e) => setQuick(e.target.value)}
          onKeyDown={alTeclear}
          enterKeyHint="send"
          placeholder="Ej: mañana prueba de química, unidad 3"
          aria-describedby="rapido-nota"
          disabled={ordenando}
        />
        <div className="quick__row">
          <span className="quick__count" aria-hidden="true">
            {quick.length}/{MAX_QUICK}
          </span>
          <button type="button" className="btn btn--primary quick__btn" onClick={() => void ordenar()} disabled={ordenando}>
            {ordenando ? "Ordenando…" : "Ordenar"}
          </button>
        </div>
        <p className="quick__note" id="rapido-nota">
          El texto se envía a Google para ordenarlo. No escribas nombres ni datos personales.
        </p>
        {/* Aviso de error: aparece solo cuando algo falla y nunca bloquea el formulario. */}
        <p className="error quick__error" role="alert" hidden={!errorIa}>
          {errorIa}
        </p>
      </div>

      <form className="card form" onSubmit={enviar} noValidate ref={formRef}>
        {faltantes && (
          <div className="ai-review" role="status">
            <strong>Revisa los datos antes de anotar</strong>
            {faltantes.map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
        )}

        <div className="field">
          <label htmlFor="ramo">Ramo</label>
          <input
            id="ramo"
            type="text"
            list="ramos"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ej. Química"
            autoComplete="off"
            aria-invalid={!!errores.subject}
            aria-describedby={errores.subject ? "ramo-error" : undefined}
          />
          <datalist id="ramos">
            {sugerencias.map((r) => (
              <option key={r} value={r} />
            ))}
          </datalist>
          {errores.subject && (
            <p className="error" id="ramo-error" role="alert">
              {errores.subject}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="que">Qué piden</label>
          <textarea
            id="que"
            rows={3}
            value={what}
            onChange={(e) => setWhat(e.target.value)}
            placeholder="Ej. Guía de funciones, páginas 12 y 13"
            aria-invalid={!!errores.what}
            aria-describedby={errores.what ? "que-error" : undefined}
          />
          {errores.what && (
            <p className="error" id="que-error" role="alert">
              {errores.what}
            </p>
          )}
        </div>

        <fieldset className="field">
          <legend>Tipo</legend>
          <div className="chips">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                className={`chip chip--${t}` + (type === t ? " is-active" : "")}
                aria-pressed={type === t}
                onClick={() => setType(t)}
              >
                {TYPE_LABEL[t]}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>Para cuándo</legend>
          <div className="chips">
            <button
              type="button"
              className={"chip" + (due === objetivo ? " is-active" : "")}
              aria-pressed={due === objetivo}
              onClick={() => setFechaElegida(null)}
            >
              {nombreBoton}
            </button>
            <input
              type="date"
              className={"date-input" + (due !== objetivo ? " is-active" : "")}
              aria-label="Elegir otra fecha"
              value={due}
              min={hoy}
              onChange={(e) => setFechaElegida(e.target.value || null)}
            />
          </div>
          {/* Confirma en palabras la fecha elegida; se actualiza sola al cambiarla. */}
          <p className="due-note" aria-live="polite">
            Se anotará para el {formatLong(due)}
          </p>
        </fieldset>

        <button type="submit" className="btn btn--primary btn--big">
          Anotar
        </button>
      </form>
    </section>
  );
}
