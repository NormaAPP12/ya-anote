// Tarjeta "Recordatorio de las 19:00": le pide al calendario del celular que avise
// la noche anterior (ver docs/capa-2.md, etapa 2A y src/reminder.ts).
//
// - Primera vez: versión completa, con el texto y hasta 3 botones.
// - Después de tocar un botón: texto suave (no podemos saber si la persona guardó
//   el evento, así que no lo afirmamos) y se recuerda en el celular que ya se ofreció.
// - Visitas siguientes: versión compacta, con un botón "Ver opciones" para volver a abrirla.

import { useState } from "react";
import { buildAndroidAlarmUrl, buildGoogleCalendarUrl, downloadIcs, isAndroid } from "../reminder";
import { loadReminderOffered, saveReminderOffered } from "../storage";

interface Props {
  hoy: string; // "YYYY-MM-DD", fecha local de hoy
}

export default function ReminderCard({ hoy }: Props) {
  // Se lee una sola vez al abrir la pantalla: así la tarjeta no cambia de forma
  // de golpe justo cuando la persona toca un botón.
  const [yaOfrecido] = useState(loadReminderOffered);
  const [abierta, setAbierta] = useState(false);
  const [tocado, setTocado] = useState(false);
  const [android] = useState(isAndroid);

  function alTocar() {
    setTocado(true);
    saveReminderOffered(hoy);
  }

  // Versión compacta: una sola fila, para no empujar la checklist hacia abajo.
  if (yaOfrecido && !abierta) {
    return (
      <section className="reminder reminder--compact" aria-label="Recordatorio de las 19:00">
        <h2 className="reminder__title">⏰ Recordatorio de las 19:00</h2>
        <button type="button" className="btn-small" onClick={() => setAbierta(true)}>
          Ver opciones
        </button>
      </section>
    );
  }

  return (
    <section className="reminder" aria-label="Recordatorio de las 19:00">
      <h2 className="reminder__title">⏰ Recordatorio de las 19:00</h2>
      <p className="reminder__text">Te avisamos la noche anterior para que revises tu mochila.</p>

      <button
        type="button"
        className="btn btn--primary"
        onClick={() => {
          downloadIcs(hoy);
          alTocar();
        }}
      >
        Agregar al calendario
      </button>

      {/* Los botones secundarios van en una fila (si hay dos, uno al lado del otro) para que la
          tarjeta ocupe poco alto y no empuje la checklist fuera de la pantalla. */}
      <div className="reminder__row">
        <a
          className="btn btn--ghost"
          href={buildGoogleCalendarUrl(hoy)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={alTocar}
        >
          Abrir en Google Calendar
        </a>

        {/* Experimental: solo en Android. Si no funciona en el celular de prueba, se quita. */}
        {android && (
          <a className="btn btn--ghost" href={buildAndroidAlarmUrl()} onClick={alTocar}>
            Crear alarma del reloj
          </a>
        )}
      </div>

      {tocado && (
        <p className="reminder__done" role="status">
          Si lo agregaste, listo ✓. Revisa que quedó a las 19:00
        </p>
      )}
    </section>
  );
}
