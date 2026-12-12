# Capa 1 · Agregar + Mañana (el núcleo)

Objetivo: que una persona abra el link en su celular, anote lo que le pidieron y vea la checklist de mañana, sin registrarse. Los datos se quedan en el celular.

## Navegación
Barra inferior fija con 2 pestañas: **Mañana** (inicio) y **Agregar**. Encabezado con el nombre "Ya Anoté" y el ícono.

## Pantalla "Mañana"

**Título según el día.** "Para mañana" más la fecha (ej. "jueves 17 de diciembre"). Si mañana es sábado o domingo, el título es "Para el lunes" con su fecha, porque el siguiente día de clases es el lunes. Función `nextSchoolDay(hoy)` en `src/dates.ts`.

**Checklist por ramo.** Las tareas de esa fecha, agrupadas por ramo. Cada ítem muestra:
- casilla para marcar como hecho (zona táctil grande),
- etiqueta de tipo con color: **Prueba**, **Tarea** o **Material**,
- el texto de lo que piden,
- botón para borrar (con confirmación simple).

Al marcar, el ítem se tacha y se atenúa. Un contador arriba: "2 de 5 listo". Si todo está hecho, mensaje de felicitación breve.

**Más adelante.** Sección plegable (cerrada por defecto) con lo de los próximos 14 días, ordenado por fecha, en formato compacto.

**Pendiente de antes.** Si hay cosas con fecha pasada sin marcar, una sección pequeña con aviso visible para no perderlas.

**Estado vacío.** Si no hay nada para mañana: mensaje amable, botón "Anotar algo" (lleva a Agregar) y botón **"Probar con ejemplos"**. Este último carga 4 tareas de ejemplo con fechas relativas a hoy, para que quien prueba la app (por ejemplo el jurado) vea cómo funciona sin escribir nada. Los ejemplos van en `src/examples.ts`, son inventados y no usan nombres reales:
- Química · Material · kit de moléculas (50 H blanco, 25 C negro, 10 O rojo) · mañana
- Lenguaje · Prueba · capítulos 1 al 3 del libro · en 3 días
- Matemática · Tarea · guía de funciones, páginas 12 y 13 · mañana
- Educación Física · Material · ropa de cambio y botella con agua · mañana

**Pie.** Texto pequeño: "Tus datos se guardan solo en este celular." y "Úsala antes o después de clases."

## Pantalla "Agregar"

Formulario simple, pensado para llenarse en pocos segundos con una mano:
- **Ramo:** campo de texto con sugerencias (`datalist`): Matemática, Lenguaje, Historia, Química, Física, Biología, Inglés, Educación Física, Artes, Música, Tecnología, Filosofía, más los ramos que la persona ya usó antes.
- **Qué piden:** campo de texto (puede ser largo).
- **Tipo:** 3 botones tipo chip (Prueba, Tarea, Material). Por defecto, Tarea.
- **Para cuándo:** botón "Mañana" (o "Lunes" si mañana no es día de clases) activo por defecto, más un selector de fecha nativo del celular.
- Botón grande **"Anotar"**. Ramo y "qué piden" son obligatorios; si falta algo, mensaje claro junto al campo.
- Al guardar: aviso breve "Anotado ✓", se limpia el formulario y se vuelve a "Mañana" si la fecha es la de mañana; si no, se queda en Agregar para anotar otra.

## Guardado de datos
- `localStorage`, clave `yaanote.v1`, con la lista de tareas.
- Leer con `try/catch`: si el dato está dañado o `localStorage` no está disponible, la app sigue funcionando con la lista vacía (sin romperse).
- Id con `crypto.randomUUID()`, con alternativa si no existe.
- Al recargar la página, los datos siguen ahí.

## Estructura de archivos sugerida
```
src/
  types.ts           // Task y TaskType
  dates.ts           // hoy local, mañana, nextSchoolDay, formatear fechas en español
  storage.ts         // leer y guardar en localStorage
  examples.ts        // tareas de ejemplo
  App.tsx            // navegación entre pantallas y estado
  components/
    BottomNav.tsx
    TomorrowScreen.tsx
    AddScreen.tsx
    TaskItem.tsx
```

## Criterios para dar la capa por terminada
- [ ] Se ve bien a 360×640 y a 390×844, sin scroll horizontal.
- [ ] Todas las zonas táctiles miden al menos 44 px.
- [ ] Se puede anotar una tarea, verla en "Mañana", marcarla y borrarla.
- [ ] Al recargar, los datos siguen.
- [ ] "Probar con ejemplos" funciona y muestra datos coherentes con la fecha de hoy.
- [ ] Probado a las 22:00 (hora local) y el viernes: las fechas de "mañana" siguen correctas.
- [ ] `npm run build` sin errores y sin errores en la consola del navegador.
- [ ] README con el mapa de archivos actualizado.
- [ ] Probado en un celular real (con `npm run dev` y el celular en el mismo Wi-Fi, o con la rama desplegada).

## Fuera de esta capa
Notificaciones y alarmas (capa 2), IA y fotos (capas 3 y 4), edición de tareas ya guardadas, cuentas, compartir.
