# Capa 2 · Recordatorio de las 19:00

Objetivo: que el aviso llegue **a la noche anterior**, sin que la persona tenga que acordarse de abrir la app. Es el corazón del proyecto (ver `docs/entrevistas.md`: "lo anotado no avisa").

Se hace en dos etapas. La **2A** es el recordatorio garantizado y se hace primero. La **2B** es la notificación push y tiene tope de tiempo.

---

## Etapa 2A · Alarma en el calendario del celular (garantizada)

No necesita servidor ni base de datos. Funciona en iPhone y Android.

### Interfaz
Una tarjeta **"Recordatorio de las 19:00"** en la pantalla "Mañana", visible siempre y bien destacada (debajo del título y el contador, antes de las tarjetas por ramo; en el estado vacío, debajo de los botones). Texto breve: "Te avisamos la noche anterior para que revises tu mochila." Tiene hasta tres botones:

1. **"Agregar al calendario"** (siempre): descarga el archivo `ya-anote-recordatorio.ics`.
2. **"Abrir en Google Calendar"** (siempre): enlace a la pantalla de crear evento de Google Calendar con todo prellenado (`https://calendar.google.com/calendar/render?action=TEMPLATE&text=…&details=…&dates=…&recur=RRULE:FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH&ctz=America/Santiago`).
3. **"Crear alarma del reloj"** (solo si el navegador es Android): enlace `intent:` para la alarma del reloj a las 19:00. Es experimental; ver más abajo.

Después de tocar un botón, la tarjeta muestra un texto suave "Si lo agregaste, listo ✓. Revisa que quedó a las 19:00" y recuerda en `localStorage` (clave `yaanote.recordatorio`) que ya se ofreció, para mostrar la versión compacta en las visitas siguientes. No se puede saber si la persona guardó el evento, así que el texto no debe afirmarlo.

### Archivo `.ics` (función pura `buildReminderIcs(hoy: string): string` en `src/reminder.ts`)
- Un solo evento que se repite **de domingo a jueves a las 19:00** (la noche antes de cada día de clases).
- Hora **flotante** (sin zona horaria): `DTSTART:YYYYMMDDT190000`, para que sea las 19:00 en el calendario de cada persona. `DTSTART` usa la fecha de hoy (local); `DTEND` es 15 minutos después.
- `RRULE:FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH`
- `UID` **fijo** (`recordatorio-mochila@ya-anote`), para que si la persona lo importa dos veces se actualice y no se duplique.
- `SUMMARY:🎒 Revisa tu mochila de mañana`
- `DESCRIPTION:Abre Ya Anoté y revisa tu checklist de mañana. https://ya-anote.vercel.app`
- `URL:https://ya-anote.vercel.app`
- Una alarma `VALARM` con `ACTION:DISPLAY` y `TRIGGER:PT0M` (suena a la hora exacta).
- Saltos de línea `\r\n`, `DTSTAMP`, `PRODID` y líneas de más de 75 caracteres plegadas, como pide la norma (RFC 5545).
- Se descarga con un `Blob` de tipo `text/calendar;charset=utf-8` y un `<a download>`.

### Alarma del reloj en Android (experimental)
Un enlace con esta forma, que abre el reloj con una alarma a las 19:00 y el mensaje ya escrito:

```
intent:#Intent;action=android.intent.action.SET_ALARM;i.android.intent.extra.alarm.HOUR=19;i.android.intent.extra.alarm.MINUTES=0;S.android.intent.extra.alarm.MESSAGE=Revisa%20tu%20mochila%20de%20ma%C3%B1ana;B.android.intent.extra.alarm.SKIP_UI=false;end
```
Crea una alarma única; la persona puede dejarla repetida desde el reloj. Solo se muestra si `navigator.userAgent` contiene "Android". Si en la prueba en el celular no funciona, se quita el botón y se anota en "qué falta".

### Criterios para dar la 2A por terminada
- [ ] El `.ics` se genera sin errores y pasa una revisión básica (líneas, `\r\n`, `UID`, `RRULE`). Un pequeño script de Node que lo genere y compruebe estas cosas, en `scripts/check-ics.mjs`, sin dependencias nuevas.
- [ ] **Probado en un celular real:** al importar el evento aparece a las 19:00 de domingo a jueves y suena o notifica. Para no esperar hasta la noche, cambiar la hora del evento a unos minutos más adelante y comprobar que avisa.
- [ ] Importarlo dos veces no crea duplicados.
- [ ] Los botones se ven bien a 360 px y miden al menos 44 px.
- [ ] La tarjeta no tapa la checklist ni empuja las tareas fuera de la pantalla.
- [ ] `npm run build` sin errores y sin errores en la consola. README con el mapa de archivos actualizado.

---

## Etapa 2B · Notificación push (con tope: hoy 18:30)

Solo se empieza cuando la 2A esté probada en un celular real.

Por qué se pospone: una notificación push necesita (1) un *service worker*, (2) claves VAPID, (3) un lugar donde guardar el permiso de cada celular, y (4) algo que dispare el envío a las 19:00. Vercel Cron en el plan gratis **no sirve** para (4): corre una vez al día y en cualquier minuto de la hora programada (±59 min, solo UTC). Por eso la 2B se haría con **Supabase** (base de datos para los permisos y `pg_cron` con precisión de minuto), en un proyecto nuevo solo para Ya Anoté.

Pendiente de decisión del autor antes de empezar. La especificación detallada de la 2B se agrega aquí cuando se decida.
