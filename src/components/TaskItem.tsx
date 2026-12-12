// Una fila de la checklist: casilla, etiqueta de tipo, texto y botón de borrar.

import { useState } from "react";
import { formatShort } from "../dates";
import { TYPE_LABEL, type Task } from "../types";

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  /** Muestra "vie 18 dic" (para las listas "Más adelante" y "Pendiente de antes"). */
  showDate?: boolean;
  /** Muestra el ramo dentro de la fila (cuando la lista no está agrupada por ramo). */
  showSubject?: boolean;
}

export default function TaskItem({ task, onToggle, onDelete, showDate, showSubject }: Props) {
  // Borrar pide confirmación en la misma fila: primero "Borrar", luego "¿Seguro? Sí / No".
  const [confirming, setConfirming] = useState(false);

  return (
    <li className={"task" + (task.done ? " task--done" : "")}>
      <label className="check">
        <input
          type="checkbox"
          checked={task.done}
          onChange={() => onToggle(task.id)}
          aria-label={`Marcar como hecho: ${task.what}`}
        />
        <span className="check__box" aria-hidden="true" />
      </label>

      <div className="task__body">
        <div className="task__meta">
          <span className={`tag tag--${task.type}`}>{TYPE_LABEL[task.type]}</span>
          {showDate && <span className="task__date">{formatShort(task.due)}</span>}
        </div>
        <p className="task__what">
          {showSubject && <strong>{task.subject}: </strong>}
          {task.what}
        </p>
      </div>

      {confirming ? (
        <div className="confirm" role="group" aria-label="Confirmar borrado">
          <button type="button" className="btn-small btn-small--danger" onClick={() => onDelete(task.id)}>
            Sí, borrar
          </button>
          <button type="button" className="btn-small" onClick={() => setConfirming(false)}>
            No
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="icon-btn"
          onClick={() => setConfirming(true)}
          aria-label={`Borrar: ${task.what}`}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path
              d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </li>
  );
}
