// Tipos de datos de la app. Una "tarea" es cualquier cosa que piden los profes.

export type TaskType = "prueba" | "tarea" | "material";

export interface Task {
  id: string;
  subject: string; // ramo, ej. "Química"
  what: string; // qué piden
  type: TaskType;
  due: string; // fecha local "YYYY-MM-DD"
  done: boolean;
  createdAt: string; // ISO
}

// Nombre que se muestra en pantalla para cada tipo.
export const TYPE_LABEL: Record<TaskType, string> = {
  prueba: "Prueba",
  tarea: "Tarea",
  material: "Material",
};

export const TYPES: TaskType[] = ["prueba", "tarea", "material"];
