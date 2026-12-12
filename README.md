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
npm run check:ics  # revisa que el archivo .ics del recordatorio esté bien armado (necesita Node 22.18+)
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
| `src/storage.ts` | Lee y guarda en el celular (`localStorage`) sin romperse si algo falla: las tareas (clave `yaanote.v1`) y si ya se ofreció el recordatorio (clave `yaanote.recordatorio`). |
| `src/reminder.ts` | Arma el recordatorio de las 19:00: el archivo `.ics` (`buildReminderIcs`: evento de domingo a jueves a las 19:00, que empieza el primer domingo-jueves desde hoy, con alarma) y el enlace de Google Calendar. |
| `src/examples.ts` | Las 4 tareas inventadas del botón "Probar con ejemplos". |
| `src/components/BottomNav.tsx` | Barra de abajo con las pestañas Mañana y Agregar. |
| `src/components/TomorrowScreen.tsx` | Pantalla "Mañana": checklist por ramo, contador, tarjeta del recordatorio, "Más adelante" y "Pendiente de antes". |
| `src/components/ReminderCard.tsx` | Tarjeta "Recordatorio de las 19:00" con los botones para agregarlo al calendario. Tras tocar un botón pide revisar que el aviso quede a la hora del evento, y queda compacta. |
| `src/components/AddScreen.tsx` | Pantalla "Agregar": el formulario para anotar. |
| `src/components/TaskItem.tsx` | Una fila de la checklist: casilla, tipo, texto y borrar. |
| `src/styles.css` | Colores, tipografía y estilos. |
| `scripts/check-ics.mjs` | Script de Node (sin dependencias) que genera el `.ics` y comprueba las reglas de `docs/capa-2.md`. Revisa, para todos los días de la semana, que el evento empiece de domingo a jueves y no antes de hoy. Se corre con `npm run check:ics`. |

Este mapa se va actualizando a medida que se agregan partes.

## Respeto a la ley 21.801

Está pensada para usarse **antes o después de la jornada**, no en clases. Anotas al salir y la app te recuerda en la tarde.

## Estado

En construcción. Capa 1 (anotar + checklist de mañana) lista. Capa 2A (recordatorio de las 19:00 en el calendario del celular) construida y probada en un Android real, que mostró tres problemas ya corregidos (evento suelto el sábado, aviso "30 minutos antes" de Google Calendar y un botón de alarma del reloj que no funcionaba, que se quitó); falta repetir la prueba. Lo que falta se listará aquí al final.
