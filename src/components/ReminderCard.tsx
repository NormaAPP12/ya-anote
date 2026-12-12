// Tarjeta "Recordatorio de las 19:00": le pide al calendario del celular que avise
// la noche anterior (ver docs/capa-2.md, etapa 2A y src/reminder.ts).
//
// - Primera vez: versión completa, con el texto y 2 botones.
// - Al tocar un botón: la tarjeta se compacta y muestra un texto suave. No podemos saber
//   si la persona guardó el evento, así que no lo afirmamos. Además, algunos calendarios
//   (Google Calendar) ignoran la alarma del archivo y avisan "30 minutos antes": por eso
//   el texto pide revisar que el aviso quede a la hora del evento. También se recuerda en
//   el celular que ya se ofreció.
// - Visitas siguientes: versión compacta, con un botón "Ver opciones" para volver a abrirla.

import { useState } from "react";
import { buildGoogleCalendarUrl, downloadIcs } from "../reminder";
import { loadReminderOffered, saveReminderOffered } from "../storage";

interface Props {
  hoy: string; // "YYYY-MM-DD", fecha local de hoy
}

const TEXTO_AVISO =
  "Revisa que el aviso quede 'a la hora del evento' (19:00). Si tu calendario avisa antes, cámbialo ahí.";

export default function ReminderCard({ hoy }: Props) {
  // Se lee una sola vez al abrir la pantalla: así la tarjeta no cambia de forma
  // de golpe justo cuando la persona toca un botón.
  const [yaOfrecido] = useState(loadReminderOffered);
  const [abierta, setAbierta] = useState(false);
  const [tocado, setTocado] = useState(false);

  // Al tocar un botón: se guarda que ya se ofreció, se muestra el texto y la tarjeta se compacta.
  function alTocar() {
    setTocado(true);
    setAbierta(false);
    saveReminderOffered(hoy);
  }

  // En el enlace se espera un instante: si la tarjeta se compactara en el mismo clic, el
  // enlace desaparecería de la página justo cuando el navegador lo está abriendo.
  function alTocarEnlace() {
    window.setTimeout(alTocar, 0);
  }

  // Versión compacta (visitas siguientes, o justo después de tocar un botón):
  // ocupa poco alto para no empujar la checklist fuera de la pantalla.
  if ((yaOfrecido || tocado) && !abierta) {
    return (
      <section className="reminder reminder--compact" aria-label="Recordatorio de las 19:00">
        <h2 className="reminder__title">⏰ Recordatorio de las 19:00</h2>
        {tocado && (
          <p className="reminder__done" role="status">
            {TEXTO_AVISO}
          </p>
        )}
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

      <a
        className="btn btn--ghost"
        href={buildGoogleCalendarUrl(hoy)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={alTocarEnlace}
      >
        Abrir en Google Calendar
      </a>

      {/* Si la persona vuelve a abrir las opciones, el texto sigue ahí. */}
      {tocado && <p className="reminder__done">{TEXTO_AVISO}</p>}
    </section>
  );
}
