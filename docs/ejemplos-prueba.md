# Ejemplos de prueba · Ya Anoté

Textos adaptados de mensajes reales de un colegio, con nombres, correos y datos personales **inventados o eliminados**. Se pueden publicar en el repo.

Fecha de referencia para las pruebas: **sábado 12 de diciembre de 2026** (hoy). Cada ejemplo trae la *fecha del mensaje*, que la app necesita para convertir palabras como "mañana", "el lunes" o "la próxima semana" en fechas reales.

Calendario de referencia: lun 14 · mar 15 · mié 16 · jue 17 · vie 18 dic 2026.

---

## E1a · Material para Química (Classroom)

**Fecha del mensaje:** lunes 14 dic 2026

```
Estimados estudiantes:

Les recuerdo que para la próxima clase deben traer materiales para armar
un kit de moléculas (como el que les mostré en clases). Cada uno hace el
suyo. Lleven algo donde guardarlo, porque se usará en más de una clase.

Necesitarán:
50 átomos de hidrógeno (blanco)
25 átomos de carbono (negro)
10 átomos de oxígeno (rojo)
5 átomos de nitrógeno (azul)
5 átomos de halógeno (verde)

Los colores son los oficiales, pero pueden elegir los suyos.
Cualquier duda, escriban.
```

**Resultado esperado**
- Química · **Material** · para "la próxima clase" (la fecha exacta no se sabe: la app debe **preguntar** qué día es la próxima clase de Química).
- Detalle: kit de moléculas con las cantidades por color + algo para guardarlo.

---

## E1b · Recordatorio posterior (comentario en Classroom)

**Fecha del mensaje:** martes 15 dic 2026

```
Les recuerdo que MAÑANA deben traer sus modelos TERMINADOS para ser
evaluados y armar compuestos químicos.
```

**Resultado esperado**
- Química · **Evaluación** · **miércoles 16 dic 2026** · modelos terminados.
- Ideal: relacionarlo con E1a (es el mismo kit).

---

## E2 · Entrega de guías y atrasos

**Fecha del mensaje:** lunes 14 dic 2026

```
Estimados y estimadas:

Les recuerdo que hasta mañana hay plazo para entregar las guías
acumulativas: la guía en parejas sobre modelos moleculares y la guía
individual de nomenclatura orgánica.

Lo que se entregue después tendrá descuento por atraso, y recibiré
atrasos solo hasta el jueves 17/12. Todo lo posterior tendrá nota mínima.

Las notas que tenemos son:
- 3 acumulativas
- Guía de nomenclatura orgánica
- Prueba de química orgánica

La próxima semana (espero que el miércoles) entregaré las pruebas y
guías corregidas, y ahí podrán hacer sus preguntas y reclamos.
```

**Resultado esperado**
- Química · **Entrega** · guía en parejas · **martes 15 dic**.
- Química · **Entrega** · guía individual de nomenclatura · **martes 15 dic**.
- Aviso: atrasos con descuento hasta el **jueves 17 dic**; después, nota mínima.
- Devolución de pruebas ≈ **miércoles 23 dic** (marcada como *estimada*).

---

## E3 · Circular larga: salida a terreno

**Fecha del mensaje:** viernes 11 dic 2026 · **Origen:** correo del colegio a las familias

```
Estimadas familias:

El centro de montaña nos confirma que este lunes 14 de diciembre las
condiciones serán óptimas, por lo que confirmamos el Día de Nieve.

Sube el grupo de II, III y IV medio. I medio irá con otro grupo, en una
fecha por confirmar.

La salida es desde el colegio a las 07:00. Los estudiantes deben llegar
al colegio a las 06:50 para alcanzar a gestionar el arriendo de equipo.
Si alguien llega atrasado, debe ir directamente al centro de montaña.

Cada estudiante debe llevar:
- Zapatos para nieve
- Chaqueta para nieve
- Pantalón para nieve
- Antiparras (obligatorio)
- Guantes
- Cuello o bufanda
- Gorro
- Mochila pequeña con snack, o dinero para la cafetería
- Muda de ropa (recomendado, en un bolso adicional que queda en el bus)
- Botella con agua
- Bloqueador

La salida está sujeta al clima: si el tiempo cambia, se suspende y se
reagenda. Estén atentos a los canales oficiales.
```

**Resultado esperado**
- **Evento** · lunes 14 dic · llegar **06:50** (salida 07:00).
- **Checklist de 11 ítems**, con "antiparras" marcado como obligatorio y "muda de ropa" como recomendado.
- **Condición:** sujeta al clima. Mostrarla como aviso.
- Aplica solo a II, III y IV medio (la app podría preguntar el curso).

---

## E4 · Evaluación con trabajo escrito y práctica

**Fecha del mensaje:** viernes 11 dic 2026 · **Origen:** correo del profe de Educación Física

```
Estimados/as estudiantes:

Les comparto lo visto en la última clase para que repasen antes de la
evaluación.

El lunes se abrirá un espacio de práctica desde las 14:15 en el patio
techado, con supervisión. Lleven ropa de cambio.

Los estudiantes justificados para no hacer la prueba práctica tendrán
dos evaluaciones:

1) Trabajo escrito sobre gimnasia artística (5 páginas):
   portada (nombre, curso, fecha, título, imagen), índice, desarrollo
   y conclusión personal.
   Formato: letra Arial 12, títulos Arial 14, páginas numeradas, tamaño
   carta, corchetado en una carpeta. Se entrega el día de la evaluación.

2) Actividad práctica con un compañero: explicar la ejecución fase por
   fase, reconocer errores comunes y estar preparado para preguntas.

Nota teórica (trabajo e interrogación): 20%.
Nota práctica: 80%.
```

**Resultado esperado**
- Ed. Física · **Práctica abierta** · lunes 14 dic · **14:15** · patio techado · llevar ropa de cambio.
- Ed. Física · **Entrega** · trabajo escrito (solo si estás justificado) · **fecha no indicada ("el día de la evaluación")** → la app debe **preguntar la fecha**, no inventarla.
- Detalle del formato (Arial 12, carta, corchetado, 5 páginas) guardado como notas.
- Ponderación 20 % / 80 % como dato informativo.

---

## E5 · Foto de pizarra con fecha de prueba

**Archivo:** foto de pizarra de Historia (recortada, sin nombres ni caras).
**Qué se ve en la foto** (para comparar con lo que lea la IA):

```
Prueba final 26 de Noviembre
Contenidos:
  → Impacto de la Revolución Cubana
  → Reformas estructurales
  → Polarización social · Gobierno de Allende
  → Interpretaciones del golpe de Estado
  → Supresión del Estado de Derecho
```

**Resultado esperado**
- Historia (ramo inferido por los contenidos) · **Prueba final** · 26 nov.
- Esta fecha **ya pasó** respecto al 12 dic 2026: la app debe **avisarlo o preguntar el año**, no mostrarla como "mañana".
- Los 5 contenidos como lista de qué estudiar.

---

## E6 · Foto de pizarra con "próximas evaluaciones"

**Archivo:** foto de pizarra de Lenguaje (recortada).
**Qué se ve en la foto:**

```
4 de Noviembre
Próximas evaluaciones

Crónicas marcianas – Ray Bradbury → Distopía
12 cuentos peregrinos – Gabriel García Márquez → Realismo mágico

[lista de cuentos de cada libro, en dos columnas]
```

**Resultado esperado**
- Lenguaje · **Evaluaciones de lectura** · 2 libros con su género.
- **Trampa:** "4 de noviembre" es la fecha en que se escribió la pizarra, no la fecha de la prueba. La app debe marcar **"falta la fecha de la evaluación"** y preguntarla.

---

## E7 · Anotación personal (texto libre, desordenado)

**Fecha de la anotación:** lunes 14 dic 2026

```
quim: traer kit moleculas pa la prox clase!! (50 H blanco, 25 C negro, 10 O rojo)
mañana evaluan los modelos terminados
lenguaje prueba final el 26, contenidos: impacto revolucion cubana, golpe de estado
ed fisica lunes practica 14:15 patio techado, llevar ropa de cambio
guia nomenclatura entrega el jueves
mate: algo de funciones, no se la fecha
```

**Resultado esperado** (6 tarjetas)
1. Química · Material · kit de moléculas (50 H blanco, 25 C negro, 10 O rojo) · próxima clase (preguntar fecha).
2. Química · Evaluación · modelos terminados · **martes 15 dic**.
3. Lenguaje · Prueba final · "el 26" → ¿26 de qué mes? (preguntar; ya pasó el 26 de nov) · contenidos: Revolución Cubana, golpe de Estado.
4. Ed. Física · Práctica · "lunes" · **14:15**, patio techado, ropa de cambio. Ojo: el mensaje es del lunes 14 → ¿hoy o el próximo lunes (21 dic)? Preguntar.
5. Química · Entrega · guía de nomenclatura · **jueves 17 dic**.
6. Matemática · "algo de funciones" · **falta la fecha** (no inventarla).

---

## Qué comportamientos validan estos ejemplos

| Comportamiento | Ejemplos |
|---|---|
| Convertir "mañana", "el jueves", "la próxima semana" en fechas reales usando la fecha del mensaje | E1b, E2, E7 |
| **Preguntar** cuando falta la fecha, en vez de inventarla | E1a, E4, E6, E7 |
| Avisar cuando una fecha ya pasó | E5, E7 |
| Separar la fecha en que se escribió algo de la fecha de la tarea | E6 |
| Extraer cantidades y listas de materiales | E1a, E3 |
| Mostrar condiciones y obligatorios (clima, "obligatorio") | E3 |
| Leer letra manuscrita en foto | E5, E6 |
| Entender texto desordenado y abreviaciones | E7 |
