// Pantalla "Agregar": formulario corto para anotar lo que piden.

import { useState, type FormEvent } from "react";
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
  }

  return (
    <section>
      <h1 className="title">Anotar algo</h1>
      <p className="subtitle">Lo que piden hoy, listo para mañana.</p>

      <form className="card form" onSubmit={enviar} noValidate>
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
