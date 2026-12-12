# Ya Anoté

**Lo que piden hoy, listo para mañana.**

Web app para el celular donde anotas lo que piden los profes (pruebas, tareas y materiales) y te muestra la checklist de mañana, por ramo. Sin registro: tus datos se guardan en tu propio celular.

> Proyecto hecho para una práctica de hackatón sobre "El desorden de información del colegio".

## El problema

A los estudiantes se les olvidan pruebas, tareas y materiales que piden los profes, incluso cuando los anotan, porque nada les avisa en el momento justo. Dos compañeros entrevistados lo confirmaron (ver [`docs/entrevistas.md`](docs/entrevistas.md)).

## Cómo correrlo

```bash
npm install
npm run dev      # abre la app en tu computador y en tu red local
npm run build    # compila para producción
```

## Mapa de archivos (qué hace cada parte)

| Archivo | Qué hace |
|---|---|
| `index.html` | La página base. Carga la fuente, el ícono y la app. |
| `public/manifest.webmanifest` | Permite instalar la app en la pantalla de inicio del celular. |
| `public/icon.svg` | El ícono de la app. |
| `src/main.tsx` | Punto de entrada: monta la app en la página. |
| `src/App.tsx` | El "cerebro": guarda la lista de tareas, sabe qué día es hoy y cambia entre pantallas. |
| `src/types.ts` | Define qué es una tarea (ramo, qué piden, tipo, fecha, si está hecha). |
| `src/dates.ts` | Todo lo de fechas: hoy, mañana, el próximo día de clases (lunes si mañana es fin de semana) y fechas en español. |
| `src/storage.ts` | Lee y guarda las tareas en el celular (`localStorage`, clave `yaanote.v1`) sin romperse si algo falla. |
| `src/examples.ts` | Las 4 tareas inventadas del botón "Probar con ejemplos". |
| `src/components/BottomNav.tsx` | Barra de abajo con las pestañas Mañana y Agregar. |
| `src/components/TomorrowScreen.tsx` | Pantalla "Mañana": checklist por ramo, contador, "Más adelante" y "Pendiente de antes". |
| `src/components/AddScreen.tsx` | Pantalla "Agregar": el formulario para anotar. |
| `src/components/TaskItem.tsx` | Una fila de la checklist: casilla, tipo, texto y borrar. |
| `src/styles.css` | Colores, tipografía y estilos. |

Este mapa se va actualizando a medida que se agregan partes.

## Respeto a la ley 21.801

Está pensada para usarse **antes o después de la jornada**, no en clases. Anotas al salir y la app te recuerda en la tarde.

## Estado

En construcción. Capa 1 (anotar + checklist de mañana) lista para probar en un celular. Lo que falta se listará aquí al final.
