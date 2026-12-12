// Revisa que el archivo .ics del recordatorio cumpla lo que pide docs/capa-2.md.
//
// Cómo correrlo:   node scripts/check-ics.mjs      (o:  npm run check:ics)
//
// Necesita Node 22.18 o más nuevo (corre archivos .ts directamente).
// No usa dependencias: solo Node. Sale con código 0 si todo está bien y con 1 si algo falla.
//
// Los valores esperados están escritos a propósito de nuevo aquí (no se importan
// de reminder.ts): así, si alguien cambia algo por error en reminder.ts, este
// script lo detecta en vez de repetir el mismo error.

import assert from "node:assert/strict";

let reminder;
try {
  reminder = await import("../src/reminder.ts");
} catch (error) {
  console.error("No se pudo cargar src/reminder.ts. ¿Tienes Node 22.18 o más nuevo? (node --version)");
  console.error(error);
  process.exit(1);
}
const { buildReminderIcs, buildGoogleCalendarUrl, buildAndroidAlarmUrl } = reminder;

let pruebas = 0;
let fallas = 0;

function prueba(nombre, fn) {
  pruebas++;
  try {
    fn();
    console.log(`  ✓ ${nombre}`);
  } catch (error) {
    fallas++;
    console.log(`  ✗ ${nombre}`);
    console.log(`      ${String(error.message).split("\n").join("\n      ")}`);
  }
}

const bytes = (texto) => Buffer.byteLength(texto, "utf8");

/** Deshace el plegado: una línea que empieza con espacio continúa a la anterior. */
const desplegar = (ics) => ics.replace(/\r\n[ \t]/g, "");

// Fechas de prueba (texto local "YYYY-MM-DD"): cada día de la semana, fin de mes,
// fin de año y 29 de febrero. Hoy (2026-12-12) es sábado.
const FECHAS = [
  "2026-12-12", // sábado
  "2026-12-13", // domingo
  "2026-12-14", // lunes
  "2026-12-17", // jueves
  "2026-12-18", // viernes
  "2026-12-31", // fin de año
  "2027-01-01", // año nuevo
  "2028-02-29", // año bisiesto
];

for (const hoy of FECHAS) {
  console.log(`\n.ics para hoy = ${hoy}`);
  const ics = buildReminderIcs(hoy);
  const diaCompacto = hoy.replace(/-/g, "");
  const logico = desplegar(ics); // texto sin plegado
  const lineasLogicas = logico.split("\r\n"); // la última queda vacía por el \r\n final

  prueba("termina con \\r\\n y no hay saltos \\n sueltos", () => {
    assert.ok(ics.endsWith("\r\n"), "no termina con \\r\\n");
    assert.equal(ics.replace(/\r\n/g, "").includes("\n"), false, "hay un \\n sin \\r");
    assert.equal(ics.replace(/\r\n/g, "").includes("\r"), false, "hay un \\r sin \\n");
  });

  prueba("ninguna línea pasa de 75 bytes (ni de 75 caracteres)", () => {
    for (const linea of ics.split("\r\n")) {
      assert.ok(bytes(linea) <= 75, `línea de ${bytes(linea)} bytes: ${linea}`);
      assert.ok([...linea].length <= 75, `línea de más de 75 caracteres: ${linea}`);
    }
  });

  prueba("las líneas plegadas empiezan con un espacio y no cortan letras", () => {
    // Si el plegado cortara una letra por la mitad, aparecería el carácter de reemplazo.
    assert.equal(ics.includes("�"), false);
    const plegadas = ics.split("\r\n").filter((l) => l.startsWith(" "));
    assert.ok(plegadas.length > 0, "se esperaba al menos una línea plegada (DESCRIPTION es larga)");
    // Al desplegar, la descripción debe quedar completa.
    assert.ok(
      logico.includes("DESCRIPTION:Abre Ya Anoté y revisa tu checklist de mañana. https://ya-anote.vercel.app\r\n"),
    );
  });

  prueba("estructura: VCALENDAR 2.0 con PRODID, un VEVENT y un VALARM", () => {
    assert.equal(lineasLogicas[0], "BEGIN:VCALENDAR");
    assert.equal(lineasLogicas[lineasLogicas.length - 2], "END:VCALENDAR");
    assert.equal(lineasLogicas[lineasLogicas.length - 1], "");
    assert.ok(lineasLogicas.includes("VERSION:2.0"));
    assert.ok(lineasLogicas.some((l) => l.startsWith("PRODID:")));
    for (const bloque of ["VCALENDAR", "VEVENT", "VALARM"]) {
      const inicios = lineasLogicas.filter((l) => l === `BEGIN:${bloque}`).length;
      const finales = lineasLogicas.filter((l) => l === `END:${bloque}`).length;
      assert.equal(inicios, 1, `debe haber un solo BEGIN:${bloque}`);
      assert.equal(finales, 1, `debe haber un solo END:${bloque}`);
    }
    // Un solo evento: el VALARM va dentro del VEVENT.
    const iVevent = lineasLogicas.indexOf("BEGIN:VEVENT");
    const iValarm = lineasLogicas.indexOf("BEGIN:VALARM");
    const fValarm = lineasLogicas.indexOf("END:VALARM");
    const fVevent = lineasLogicas.indexOf("END:VEVENT");
    assert.ok(iVevent < iValarm && iValarm < fValarm && fValarm < fVevent, "VALARM debe ir dentro de VEVENT");
  });

  prueba("UID fijo: recordatorio-mochila@ya-anote", () => {
    assert.ok(lineasLogicas.includes("UID:recordatorio-mochila@ya-anote"));
    assert.equal(lineasLogicas.filter((l) => l.startsWith("UID:")).length, 1);
  });

  prueba("DTSTART = hoy a las 19:00, hora flotante (sin zona ni Z)", () => {
    assert.ok(lineasLogicas.includes(`DTSTART:${diaCompacto}T190000`));
    assert.ok(!lineasLogicas.some((l) => l.startsWith("DTSTART;")), "DTSTART no debe llevar TZID ni parámetros");
    assert.ok(!/DTSTART:.*Z$/m.test(logico), "DTSTART no debe terminar en Z (UTC)");
  });

  prueba("DTEND = 15 minutos después (19:15 del mismo día)", () => {
    assert.ok(lineasLogicas.includes(`DTEND:${diaCompacto}T191500`));
  });

  prueba("DTSTAMP en formato UTC válido", () => {
    const dtstamp = lineasLogicas.find((l) => l.startsWith("DTSTAMP:"));
    assert.ok(dtstamp, "falta DTSTAMP");
    assert.match(dtstamp, /^DTSTAMP:\d{8}T\d{6}Z$/);
  });

  prueba("RRULE semanal de domingo a jueves", () => {
    assert.ok(lineasLogicas.includes("RRULE:FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH"));
  });

  prueba("SUMMARY, DESCRIPTION y URL del evento", () => {
    assert.ok(lineasLogicas.includes("SUMMARY:🎒 Revisa tu mochila de mañana"));
    assert.ok(
      lineasLogicas.includes("DESCRIPTION:Abre Ya Anoté y revisa tu checklist de mañana. https://ya-anote.vercel.app"),
    );
    assert.ok(lineasLogicas.includes("URL:https://ya-anote.vercel.app"));
  });

  prueba("VALARM: ACTION:DISPLAY y TRIGGER:PT0M (suena a la hora exacta)", () => {
    const alarma = lineasLogicas.slice(lineasLogicas.indexOf("BEGIN:VALARM"), lineasLogicas.indexOf("END:VALARM") + 1);
    assert.ok(alarma.includes("ACTION:DISPLAY"));
    assert.ok(alarma.includes("TRIGGER:PT0M"));
    assert.ok(alarma.some((l) => l.startsWith("DESCRIPTION:")), "una alarma DISPLAY necesita DESCRIPTION");
  });

  prueba("es una función pura: dos llamadas dan exactamente lo mismo", () => {
    assert.equal(buildReminderIcs(hoy), ics);
  });
}

console.log("\nCasos especiales");

prueba("la fecha cambia el resultado solo en las líneas de fecha", () => {
  const a = desplegar(buildReminderIcs("2026-12-12")).replace(/20261212/g, "XXXXXXXX");
  const b = desplegar(buildReminderIcs("2027-03-04")).replace(/20270304/g, "XXXXXXXX");
  assert.equal(a, b);
});

prueba("una fecha inválida se rechaza en vez de generar un archivo roto", () => {
  for (const mala of ["", "hoy", "2026-13-01", "2026-02-30", "26-12-12", "2026-12-12T10:00"]) {
    assert.throws(() => buildReminderIcs(mala), undefined, `debía rechazar "${mala}"`);
    assert.throws(() => buildGoogleCalendarUrl(mala), undefined, `debía rechazar "${mala}"`);
  }
});

prueba("el resultado no depende de la zona horaria del computador", () => {
  // La fecha llega como texto, así que no debe haber conversiones a UTC.
  const antes = process.env.TZ;
  const resultados = new Set();
  for (const tz of ["America/Santiago", "UTC", "Pacific/Auckland", "Pacific/Pago_Pago"]) {
    process.env.TZ = tz;
    resultados.add(buildReminderIcs("2026-12-12"));
  }
  if (antes === undefined) delete process.env.TZ;
  else process.env.TZ = antes;
  assert.equal(resultados.size, 1);
});

console.log("\nEnlace de Google Calendar");
{
  const url = new URL(buildGoogleCalendarUrl("2026-12-12"));

  prueba("apunta a la pantalla de crear evento", () => {
    assert.equal(url.origin + url.pathname, "https://calendar.google.com/calendar/render");
    assert.equal(url.searchParams.get("action"), "TEMPLATE");
  });
  prueba("título, detalle, fechas, repetición y zona horaria", () => {
    assert.equal(url.searchParams.get("text"), "🎒 Revisa tu mochila de mañana");
    assert.equal(
      url.searchParams.get("details"),
      "Abre Ya Anoté y revisa tu checklist de mañana. https://ya-anote.vercel.app",
    );
    assert.equal(url.searchParams.get("dates"), "20261212T190000/20261212T191500");
    assert.equal(url.searchParams.get("recur"), "RRULE:FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH");
    assert.equal(url.searchParams.get("ctz"), "America/Santiago");
  });
  prueba("no quedan espacios ni letras sueltas sin codificar", () => {
    assert.equal(/[\s"<>]/.test(buildGoogleCalendarUrl("2026-12-12")), false);
  });
}

console.log("\nEnlace de alarma del reloj (Android)");
{
  const intent = buildAndroidAlarmUrl();

  prueba("es exactamente el enlace intent: de la spec", () => {
    assert.equal(
      intent,
      "intent:#Intent;action=android.intent.action.SET_ALARM;" +
        "i.android.intent.extra.alarm.HOUR=19;i.android.intent.extra.alarm.MINUTES=0;" +
        "S.android.intent.extra.alarm.MESSAGE=Revisa%20tu%20mochila%20de%20ma%C3%B1ana;" +
        "B.android.intent.extra.alarm.SKIP_UI=false;end",
    );
  });
  prueba("hora 19 y minutos 0, con mensaje legible al decodificar", () => {
    assert.ok(intent.includes("alarm.HOUR=19;"));
    assert.ok(intent.includes("alarm.MINUTES=0;"));
    const mensaje = /MESSAGE=([^;]*);/.exec(intent)?.[1];
    assert.equal(decodeURIComponent(mensaje), "Revisa tu mochila de mañana");
  });
}

console.log(`\n${pruebas - fallas} de ${pruebas} comprobaciones bien.`);
if (fallas > 0) {
  console.log(`${fallas} fallaron.`);
  process.exit(1);
}
console.log("Todo bien ✓");
