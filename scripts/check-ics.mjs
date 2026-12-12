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

// Ayudas de fecha PROPIAS de este script (a propósito no usan src/dates.ts): calculan
// con UTC puro, así que no dependen de la zona horaria ni del código que se está revisando.
const diaSemana = (fecha) => new Date(`${fecha}T00:00:00Z`).getUTCDay(); // 0 = domingo ... 6 = sábado
const sumarDias = (fecha, n) => {
  const d = new Date(`${fecha}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10); // aquí toISOString es correcto: la fecha ya está en UTC
};
const esDomingoAJueves = (fecha) => diaSemana(fecha) <= 4;
/** El primer día de domingo a jueves que sea hoy o posterior (lo que debe pedir la spec). */
const inicioEsperado = (hoy) => {
  let d = hoy;
  while (!esDomingoAJueves(d)) d = sumarDias(d, 1);
  return d;
};
const compacto = (fecha) => fecha.replace(/-/g, "");
const NOMBRES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

// Fechas de prueba (texto local "YYYY-MM-DD"): 14 días seguidos, así que cae cada día de la
// semana dos veces (viernes y sábado incluidos), más fines de mes, de año y año bisiesto.
// Hoy (2026-12-12) es sábado: justo el caso que falló en el celular.
const FECHAS = [
  ...Array.from({ length: 14 }, (_, i) => sumarDias("2026-12-07", i)), // lunes 7 dic ... domingo 20 dic
  "2026-12-31", // jueves, fin de año
  "2027-01-01", // viernes: salta al domingo 3 de enero (cruza el año)
  "2027-01-02", // sábado: salta al domingo 3 de enero
  "2028-02-25", // viernes
  "2028-02-26", // sábado
  "2028-02-29", // martes, año bisiesto
  "2028-03-03", // viernes: salta al domingo 5 de marzo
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

  const esperado = inicioEsperado(hoy);
  const nombreDia = `${NOMBRES[diaSemana(hoy)]} → ${NOMBRES[diaSemana(esperado)]} ${esperado}`;

  prueba(`DTSTART cae en domingo a jueves a las 19:00 y no es anterior a hoy (${nombreDia})`, () => {
    const linea = lineasLogicas.find((l) => l.startsWith("DTSTART"));
    const m = /^DTSTART:(\d{4})(\d{2})(\d{2})T190000$/.exec(linea ?? "");
    assert.ok(m, `DTSTART mal formado: ${linea}`);
    const inicio = `${m[1]}-${m[2]}-${m[3]}`;
    assert.ok(esDomingoAJueves(inicio), `DTSTART cae en ${NOMBRES[diaSemana(inicio)]} (${inicio}): el evento solo se repite de domingo a jueves`);
    assert.ok(inicio >= hoy, `DTSTART (${inicio}) es anterior a hoy (${hoy})`);
    assert.equal(inicio, esperado, "no es el PRIMER día de domingo a jueves desde hoy");
    if (esDomingoAJueves(hoy)) assert.equal(inicio, hoy, "si hoy es domingo a jueves, empieza hoy mismo");
  });

  prueba("DTSTART es hora flotante (sin zona ni Z)", () => {
    assert.ok(!lineasLogicas.some((l) => l.startsWith("DTSTART;")), "DTSTART no debe llevar TZID ni parámetros");
    assert.ok(!/DTSTART:.*Z$/m.test(logico), "DTSTART no debe terminar en Z (UTC)");
  });

  prueba("DTEND = 15 minutos después, el mismo día que DTSTART (19:15)", () => {
    assert.ok(lineasLogicas.includes(`DTEND:${compacto(esperado)}T191500`));
  });

  prueba("Google Calendar usa el mismo día de inicio (dates=...)", () => {
    const dates = new URL(buildGoogleCalendarUrl(hoy)).searchParams.get("dates");
    assert.equal(dates, `${compacto(esperado)}T190000/${compacto(esperado)}T191500`);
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
  // Un lunes y un jueves: empiezan el mismo día, así que cambian solo las fechas.
  const a = desplegar(buildReminderIcs("2026-12-14")).replace(/20261214/g, "XXXXXXXX");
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

prueba("viernes y sábado empiezan el domingo siguiente (casos explícitos)", () => {
  const casos = [
    ["2026-12-11", "20261213"], // viernes
    ["2026-12-12", "20261213"], // sábado (el caso del celular)
    ["2027-01-01", "20270103"], // viernes, cruza el año
    ["2028-03-03", "20280305"], // viernes, cruza el mes
  ];
  for (const [hoy, inicio] of casos) {
    assert.ok(desplegar(buildReminderIcs(hoy)).includes(`\r\nDTSTART:${inicio}T190000\r\n`), `hoy=${hoy} debía empezar ${inicio}`);
    assert.ok(buildGoogleCalendarUrl(hoy).includes(`dates=${inicio}T190000`), `Google: hoy=${hoy} debía empezar ${inicio}`);
  }
});

prueba("barrido: cada día de 2026 a 2030 empieza en domingo a jueves, no antes de hoy y lo más pronto posible", () => {
  let dias = 0;
  for (let hoy = "2026-01-01"; hoy <= "2030-12-31"; hoy = sumarDias(hoy, 1)) {
    const inicio = /\nDTSTART:(\d{4})(\d{2})(\d{2})T190000\r/.exec(desplegar(buildReminderIcs(hoy)));
    assert.ok(inicio, `sin DTSTART para hoy=${hoy}`);
    const dia = `${inicio[1]}-${inicio[2]}-${inicio[3]}`;
    assert.ok(esDomingoAJueves(dia), `hoy=${hoy}: DTSTART cae en ${NOMBRES[diaSemana(dia)]}`);
    assert.ok(dia >= hoy, `hoy=${hoy}: DTSTART ${dia} es anterior a hoy`);
    assert.ok(dia <= sumarDias(hoy, 2), `hoy=${hoy}: DTSTART ${dia} se atrasa más de 2 días`);
    assert.equal(dia, inicioEsperado(hoy));
    const g = new URL(buildGoogleCalendarUrl(hoy)).searchParams.get("dates");
    assert.equal(g, `${compacto(dia)}T190000/${compacto(dia)}T191500`, `Google distinto para hoy=${hoy}`);
    dias++;
  }
  assert.equal(dias, 1826);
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
    // Hoy es sábado: el evento empieza el domingo 13.
    assert.equal(url.searchParams.get("dates"), "20261213T190000/20261213T191500");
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
