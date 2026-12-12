// Pantalla "Mañana": la checklist del próximo día de clases, agrupada por ramo.

import { addDays, formatLong } from "../dates";
import { TYPES, type Task } from "../types";
import ReminderCard from "./ReminderCard";
import TaskItem from "./TaskItem";

interface Props {
  tasks: Task[];
  hoy: string; // "YYYY-MM-DD"
  objetivo: string; // próximo día de clases (mañana, o el lunes)
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onGoAdd: () => void;
  onLoadExamples: () => void;
}

// Ordena: primero pruebas, luego tareas, luego materiales; a igual tipo, por orden de creación.
function porTipo(a: Task, b: Task) {
  return TYPES.indexOf(a.type) - TYPES.indexOf(b.type) || a.createdAt.localeCompare(b.createdAt);
}

export default function TomorrowScreen({ tasks, hoy, objetivo, onToggle, onDelete, onGoAdd, onLoadExamples }: Props) {
  const esLunes = objetivo !== addDays(hoy, 1);

  // Lo de la fecha objetivo, agrupado por ramo (sin distinguir mayúsculas).
  const delDia = tasks.filter((t) => t.due === objetivo);
  const grupos = new Map<string, Task[]>();
  for (const t of delDia) {
    const clave = t.subject.toLocaleLowerCase("es");
    grupos.set(clave, [...(grupos.get(clave) ?? []), t]);
  }
  const ramos = [...grupos.values()]
    .map((lista) => ({ nombre: lista[0].subject, lista: lista.sort(porTipo) }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const hechas = delDia.filter((t) => t.done).length;

  // Fecha pasada (o de hoy) sin marcar: que no se pierda.
  const pendientes = tasks
    .filter((t) => !t.done && t.due <= hoy)
    .sort((a, b) => a.due.localeCompare(b.due) || porTipo(a, b));

  // Lo que viene en los próximos 14 días, sin contar lo de la fecha objetivo.
  const limite = addDays(hoy, 14);
  const masAdelante = tasks
    .filter((t) => t.due > hoy && t.due !== objetivo && t.due <= limite)
    .sort((a, b) => a.due.localeCompare(b.due) || porTipo(a, b));

  return (
    <section>
      <h1 className="title">{esLunes ? "Para el lunes" : "Para mañana"}</h1>
      <p className="subtitle">{formatLong(objetivo)}</p>

      {pendientes.length > 0 && (
        <div className="alert" role="region" aria-label="Pendiente de antes">
          <h2 className="alert__title">⚠️ Pendiente de antes</h2>
          <p className="alert__text">De hoy o de días anteriores y sin marcar. ¡No lo pierdas!</p>
          <ul className="list">
            {pendientes.map((t) => (
              <TaskItem key={t.id} task={t} onToggle={onToggle} onDelete={onDelete} showDate showSubject />
            ))}
          </ul>
        </div>
      )}

      {delDia.length > 0 ? (
        <>
          <p className="counter" aria-live="polite">
            {hechas} de {delDia.length} listo
          </p>
          {hechas === delDia.length && (
            <p className="congrats">🎉 ¡Todo listo para {esLunes ? "el lunes" : "mañana"}! Descansa tranquilo.</p>
          )}
          <ReminderCard hoy={hoy} />
          {ramos.map((r) => (
            <div className="card" key={r.nombre}>
              <h2 className="card__subject">{r.nombre}</h2>
              <ul className="list">
                {r.lista.map((t) => (
                  <TaskItem key={t.id} task={t} onToggle={onToggle} onDelete={onDelete} />
                ))}
              </ul>
            </div>
          ))}
        </>
      ) : (
        <div className="card empty">
          <p className="empty__emoji" aria-hidden="true">📒</p>
          <p className="empty__title">No hay nada anotado para {esLunes ? "el lunes" : "mañana"}.</p>
          <p className="empty__text">Cuando te pidan algo, anótalo y aparecerá aquí.</p>
          <button type="button" className="btn btn--primary" onClick={onGoAdd}>
            Anotar algo
          </button>
          <button type="button" className="btn btn--ghost" onClick={onLoadExamples}>
            Probar con ejemplos
          </button>
        </div>
      )}

      {/* En el estado vacío va debajo de los botones (ver docs/capa-2.md). */}
      {delDia.length === 0 && <ReminderCard hoy={hoy} />}

      {masAdelante.length > 0 && (
        <details className="later">
          <summary>
            Más adelante <span className="later__count">({masAdelante.length})</span>
          </summary>
          <ul className="list">
            {masAdelante.map((t) => (
              <TaskItem key={t.id} task={t} onToggle={onToggle} onDelete={onDelete} showDate showSubject />
            ))}
          </ul>
        </details>
      )}

      <footer className="footer">
        <p>Tus datos se guardan solo en este celular.</p>
        <p>Úsala antes o después de clases.</p>
      </footer>
    </section>
  );
}

