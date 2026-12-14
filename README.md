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
npm run check:parse  # revisa la validación de la IA y el servidor con un Gemini simulado (necesita Node 22.18+)
```

> `npm run dev` no ejecuta la carpeta `api/`: en tu computador la tarjeta "Escríbelo rápido" mostrará el mensaje amable de "No pude ordenarlo" y el formulario manual funciona igual. La IA se prueba en el link de Vercel (o con `vercel dev`).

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
| `src/parse.ts` | `normalizeParsed`: revisa lo que propone la IA (solo 3 tipos, fecha válida y no pasada, textos recortados) y devuelve siempre algo seguro, con `null` en lo que no sirva. |
| `src/aiClient.ts` | Llama a `/api/parse` desde el navegador (con tiempo máximo) y nunca lanza errores: devuelve éxito o un código de error para mostrar un mensaje amable. |
| `api/parse.ts` | Función de Vercel (`/api/parse`). Es lo único que habla con Gemini: usa la clave `GEMINI_API_KEY` que vive solo en Vercel, acepta solo peticiones del mismo sitio y responde siempre `{ ok, task }` o `{ ok: false, error }`. |
| `src/components/AddScreen.tsx` | Pantalla "Agregar": la tarjeta "Escríbelo rápido" (IA) y el formulario para anotar. La IA solo rellena el formulario; la persona revisa y toca "Anotar". |
| `src/components/TaskItem.tsx` | Una fila de la checklist: casilla, tipo, texto y borrar. |
| `src/styles.css` | Colores, tipografía y estilos. |
| `scripts/check-ics.mjs` | Script de Node (sin dependencias) que genera el `.ics` y comprueba las reglas de `docs/capa-2.md`. Revisa, para todos los días de la semana, que el evento empiece de domingo a jueves y no antes de hoy. Se corre con `npm run check:ics`. |

| `scripts/check-parse.mjs` | Script de Node (sin dependencias) que prueba `normalizeParsed` (respuestas buenas, vacías, tipos inválidos, fechas pasadas, textos larguísimos e inyección) y el servidor `api/parse.ts` con un Gemini falso (éxito, no entendí, cuota, sin clave, caída de red, tardanza). No usa la clave real. Se corre con `npm run check:parse`. |

Este mapa se va actualizando a medida que se agregan partes.

## IA: qué se envía a Google y qué no

La tarjeta "Escríbelo rápido" usa Gemini (modelo `gemini-3.1-flash-lite`, que se puede cambiar con la variable `GEMINI_MODEL` en Vercel) para ordenar una línea de texto.

**Se envía a Google** (solo cuando tocas "Ordenar"):
- La línea que escribiste (máx. 300 caracteres).
- La fecha de hoy y las instrucciones fijas de `api/parse.ts`, para que entienda "mañana" o "el viernes".

**No se envía:**
- Tus tareas guardadas, tu lista de mañana ni nada del formulario.
- Ningún identificador tuyo (no hay cuentas ni registro).
- La clave de Gemini nunca llega al navegador: vive solo como variable `GEMINI_API_KEY` en Vercel, nunca en el repositorio.

**Qué hacemos con el texto:** la app no lo guarda ni lo imprime en ningún registro; solo pasa por la función y vuelve ordenado. En el plan gratis, Google puede usar lo que se le envía, por eso la tarjeta pide **no escribir nombres ni datos personales**. La IA solo propone: nunca anota sola, tú revisas y tocas "Anotar". Si la IA falla o se acaba la cuota, aparece un mensaje y el formulario manual sigue funcionando.

## Respeto a la ley 21.801

Está pensada para usarse **antes o después de la jornada**, no en clases. Anotas al salir y la app te recuerda en la tarde.

## Estado

En construcción. Capa 1 (anotar + checklist de mañana) lista. Capa 2A (recordatorio de las 19:00 en el calendario del celular) construida y probada en un Android real, que mostró tres problemas ya corregidos (evento suelto el sábado, aviso "30 minutos antes" de Google Calendar y un botón de alarma del reloj que no funcionaba, que se quitó); falta repetir la prueba. Capa 3 (anotar con una línea de texto y que la IA rellene el formulario) construida y probada en el navegador con la IA simulada; falta probarla con la clave real de Vercel y en un celular. Lo que falta se listará aquí al final.
