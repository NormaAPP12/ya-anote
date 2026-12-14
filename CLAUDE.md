# CLAUDE.md · Ya Anoté

Este archivo es el contexto fijo del proyecto. Léelo completo antes de tocar código.

## Qué es
**Ya Anoté** es una web app para el celular donde un estudiante anota lo que piden los profes (pruebas, tareas, materiales) y ve la checklist de **mañana** por ramo. Su recordatorio de las 19:00 le avisa en el momento justo.

Problema real (ver `docs/entrevistas.md`): a los estudiantes se les olvida lo que anotaron, porque lo anotado no avisa y tienen que acordarse de revisarlo. Frase guía: **"Lo que piden hoy, listo para mañana."**

Es un proyecto de práctica para un hackatón sobre "El desorden de información del colegio".

## Reglas del hackatón que no se pueden romper
- **Una sola función principal:** anotar → checklist de mañana → recordatorio. Nada de cuentas, chat, compartir con el curso, profesores ni otras funciones.
- **Web app pensada para celular**, con link público en Vercel y **sin registro** para probarla.
- **Ley 21.801:** debe poder usarse antes o después de clases, nunca depender de usarla en clases.
- Proyecto 100 % nuevo: no se usa código de otros proyectos.
- El repo es **público**: nunca subir claves, tokens, `.env` ni datos personales reales (nombres de profes o compañeros, correos, fotos con caras).
- El autor debe poder **explicar qué hace cada parte**. Por eso el código es simple, con comentarios en español que explican el porqué.

## Stack
- Vite + React + TypeScript. CSS plano (`src/styles.css`), sin librerías de UI.
- Datos en `localStorage` del celular. **Sin backend ni base de datos por ahora.**
- Despliegue: Vercel, automático al hacer push a `main` (https://ya-anote.vercel.app).
- No agregar dependencias nuevas sin avisar y justificarlo.

## Diseño
- Mobile-first: contenido centrado con `max-width: 480px`. Probar a 360×640 y a 390×844.
- Colores (ya están como variables CSS): amarillo `#FFD84D`, azul oscuro `#1B1F3B`, crema `#FFF8E7`.
- Tipografía: Nunito (redondeada, amigable). Botones y zonas táctiles de **al menos 44 px**.
- Estilo "página de cuaderno": tarjetas blancas con bordes suaves y esquinas redondeadas. Que se vea cuidado, no genérico.
- Todo el texto de la interfaz va en español de Chile, simple y cercano.

## Datos
```ts
type TaskType = "prueba" | "tarea" | "material";
interface Task {
  id: string;
  subject: string;      // ramo, ej. "Química"
  what: string;         // qué piden
  type: TaskType;
  due: string;          // fecha local "YYYY-MM-DD"
  done: boolean;
  createdAt: string;    // ISO
}
```
**Cuidado con las fechas:** son fechas *locales* del celular. No uses `toISOString()` para obtener el día de hoy: en Chile, de noche, entrega el día siguiente por la zona horaria. Arma `YYYY-MM-DD` con `getFullYear()`, `getMonth()` y `getDate()`.

## Cómo trabajar
1. Una **rama por capa** (`capa-1`, `capa-2`, …). `main` solo recibe lo que ya se probó en un celular, porque `main` se publica solo.
2. Commits pequeños, con mensaje claro en español.
3. Antes de terminar: `npm run build` sin errores y sin errores en la consola del navegador.
4. Mantener actualizado el **mapa de archivos del `README.md`**.
5. Al terminar una tarea, responder con este formato:
   - **Qué hice:** archivos creados o cambiados y qué hace cada uno, en lenguaje simple.
   - **Cómo probarlo:** pasos concretos, incluso en el celular.
   - **Qué falta o dudas.**
6. Nunca hacer merge a `main` sin que el autor lo pida.

## Capas (se construyen en orden; cada una debe funcionar sin romper las anteriores)
- [x] **Capa 0:** link público funcionando.
- [x] **Capa 1:** Agregar + Mañana con checklist, datos en el celular. Spec en `docs/capa-1.md`.
- [ ] **Capa 2:** recordatorio de las 19:00. Spec en `docs/capa-2.md`. **2A** (primero): alarma en el calendario del celular (`.ics`), garantizada. **2B** (después, tope hoy 18:30): notificación push; solo se empieza cuando el autor lo apruebe.
- [ ] **Capa 3:** anotar una línea de texto y que la IA la ordene (ramo, qué, tipo, fecha). Spec en `docs/capa-3.md`. Rama `capa-3` (sale de `capa-2` mientras ésta no esté en `main`).
- [ ] **Capa 4:** foto de pizarra o cuaderno → tarjetas.
- [ ] **Capa 5:** pulido, README final y video.

Congelamiento de funciones: **domingo 13 dic, 18:00**. Después solo se arreglan errores. Si una capa no funciona en un celular real a su hora, no se publica y pasa a "qué falta".

## Casos de prueba
Los textos de `docs/ejemplos-prueba.md` sirven para probar las capas 3 y 4. Para la capa 1, usar los datos de ejemplo que se describen en `docs/capa-1.md`.
