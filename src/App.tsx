// La app: guarda la lista de tareas y decide qué pantalla mostrar.
// Cada vez que la lista cambia, se guarda en el celular (localStorage).

import { useEffect, useRef, useState } from "react";
import AddScreen from "./components/AddScreen";
import BottomNav, { type Screen } from "./components/BottomNav";
import TomorrowScreen from "./components/TomorrowScreen";
import { nextSchoolDay, today } from "./dates";
import { buildExamples } from "./examples";
import { loadTasks, newId, saveTasks } from "./storage";
import type { Task, TaskType } from "./types";

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [screen, setScreen] = useState<Screen>("manana");
  const [aviso, setAviso] = useState<string | null>(null);
  const timerAviso = useRef<number | undefined>(undefined);

  // "Hoy" se vuelve a calcular si la app queda abierta y cambia el día
  // (o al volver a abrirla), para que "mañana" nunca quede desfasado.
  const [hoy, setHoy] = useState(today);
  useEffect(() => {
    const revisar = () => setHoy(today());
    const id = window.setInterval(revisar, 60_000);
    document.addEventListener("visibilitychange", revisar);
    window.addEventListener("focus", revisar);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", revisar);
      window.removeEventListener("focus", revisar);
    };
  }, []);

  const objetivo = nextSchoolDay(hoy);

  // Cambia la lista y la guarda en el celular. Si no se puede guardar, avisa.
  function cambiar(hacer: (prev: Task[]) => Task[]): boolean {
    const siguiente = hacer(tasks);
    setTasks(siguiente);
    const guardado = saveTasks(siguiente);
    if (!guardado) mostrarAviso("No se pudo guardar en este celular.");
    return guardado;
  }

  function mostrarAviso(texto: string) {
    setAviso(texto);
    window.clearTimeout(timerAviso.current);
    timerAviso.current = window.setTimeout(() => setAviso(null), 2200);
  }

  function anotar(datos: { subject: string; what: string; type: TaskType; due: string }) {
    // Si el ramo ya existe (aunque con otras mayúsculas), usamos su escritura para agruparlos.
    const existente = tasks.find((t) => t.subject.toLocaleLowerCase("es") === datos.subject.toLocaleLowerCase("es"));
    const nueva: Task = {
      id: newId(),
      ...datos,
      subject: existente ? existente.subject : datos.subject,
      done: false,
      createdAt: new Date().toISOString(),
    };
    if (cambiar((prev) => [...prev, nueva])) mostrarAviso("Anotado ✓");
    // Si es para mañana, mostramos la checklist; si no, queda el formulario para anotar otra.
    if (datos.due === objetivo) setScreen("manana");
  }

  function marcar(id: string) {
    cambiar((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function borrar(id: string) {
    cambiar((prev) => prev.filter((t) => t.id !== id));
  }

  function cargarEjemplos() {
    cambiar((prev) => {
      // No repetir ejemplos si ya estaban cargados.
      const nuevos = buildExamples(hoy).filter(
        (e) => !prev.some((t) => t.subject === e.subject && t.what === e.what && t.due === e.due),
      );
      return [...prev, ...nuevos];
    });
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header__inner">
          <img src="/icon.svg" alt="" width="36" height="36" className="header__icon" />
          <span className="header__name">Ya Anoté</span>
        </div>
      </header>

      <main className="main">
        {screen === "manana" ? (
          <TomorrowScreen
            tasks={tasks}
            hoy={hoy}
            objetivo={objetivo}
            onToggle={marcar}
            onDelete={borrar}
            onGoAdd={() => setScreen("agregar")}
            onLoadExamples={cargarEjemplos}
          />
        ) : (
          <AddScreen tasks={tasks} hoy={hoy} objetivo={objetivo} onSave={anotar} />
        )}
      </main>

      {aviso && (
        <div className="toast" role="status">
          {aviso}
        </div>
      )}

      <BottomNav current={screen} onChange={setScreen} />
    </div>
  );
}
