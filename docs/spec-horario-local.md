# Spec: programación en la hora local del visitante

Estado: la funcionalidad ya está implementada (commit `cc8c6e8`, 27 nov 2026). Esta especificación fija el comportamiento esperado, que tiene pruebas automáticas en `src/lib/calendarTime.test.ts`, y lo que falta: integración continua y limpieza.

## Problema
La emisora trabaja en hora de Barcelona (`Europe/Madrid`). Una persona en Argentina (UTC-3, sin horario de verano) o en cualquier otro país tiene que ver cuándo suena cada programa en su propia hora, sin hacer cuentas. España y el resto del mundo cambian de horario en fechas distintas, así que una diferencia fija (+4 h, +5 h) siempre acaba mal.

## Reglas
1. Las horas del Google Sheet son hora de Barcelona y se convierten a un instante absoluto (`startMs`, `endMs`) con `stationTimeToMs`.
2. Para mostrarlas se usa `Intl.DateTimeFormat` en la zona del visitante (`Intl.DateTimeFormat().resolvedOptions().timeZone`).
3. Sin geolocalización, sin IP, sin cookies.
4. Nada que dependa de la zona horaria del servidor de build (que es UTC).

## Criterios de aceptación

| # | Criterio | Estado |
|---|----------|--------|
| 1 | La página `/calendario` muestra inicio y fin de cada programa en la hora del visitante | Implementado |
| 2 | Si la hora o el día difieren de Barcelona, cada tarjeta muestra "Barcelona: HH:MM–HH:MM" (con el día si cambia) | Implementado |
| 3 | Los programas se reagrupan por el día local: uno que empieza a las 00:30 en Madrid aparece el día anterior en América | Implementado |
| 4 | Aviso "Horarios en tu zona horaria (zona)" solo cuando la zona del visitante difiere | Implementado |
| 5 | Estado en vivo, pasado o próximo calculado con instantes absolutos, actualizado cada 15 s y al volver a la pestaña | Implementado en la página, sin pruebas (lógica inline) |
| 6 | La conversión Barcelona → instante respeta los cambios de horario de verano e invierno | Implementado, con pruebas |
| 7 | Filas con o sin columna "fin", celdas CSV con comillas y programas que terminan después de medianoche | Implementado, con pruebas |
| 8 | El reproductor en vivo elige el programa actual en el navegador a partir de la lista que da `/api/live-url` (próximas 48 h) | Implementado; filtro de 48 h con pruebas (`upcomingShows`), selección con `findCurrentShow` con pruebas; el cableado React sin pruebas |
| 9 | Sin JavaScript, la página muestra las horas de Barcelona | Implementado |

## Casos de prueba (valores esperados)
Hora de Barcelona → instante UTC → hora local:

| Fecha y hora en Barcelona | UTC | Buenos Aires | Nueva York | Tokio |
|---|---|---|---|---|
| 2026-04-22 11:11 | 09:11 | 06:11 | 05:11 | 18:11 |
| 2026-11-25 11:11 | 10:11 | 07:11 | 05:11 | 19:11 |
| 2026-10-24 11:11 | 09:11 | 06:11 | 05:11 | 18:11 |
| 2026-10-25 11:11 (España cambia a hora de invierno) | 10:11 | 07:11 | 06:11 | 19:11 |
| 2027-03-10 11:11 | 10:11 | 07:11 | 05:11 | 19:11 |
| 2027-03-17 11:11 (EE. UU. ya en verano, España aún no) | 10:11 | 07:11 | 06:11 | 19:11 |
| 2027-03-28 11:11 (España pasa a hora de verano) | 09:11 | 06:11 | 05:11 | 18:11 |
| 2026-04-22 00:30 | 2026-04-21 22:30 | martes 21, 19:30 | martes 21, 18:30 | miércoles 22, 07:30 |

Otros casos:
- Una fila sin "fin" termina cuando empieza la siguiente del mismo día, o 61 minutos después si es la última.
- Un programa 23:00 → 01:00 termina al día siguiente.
- Una fila con "fin" que empieza en la hora que se salta (02:30 → 03:30 el 2027-03-28) empieza a las 03:30 y dura 60 minutos.
- Filas del mismo programa y residente, del mismo día, donde una termina justo cuando empieza la siguiente, se unen en un solo bloque.
- Una celda con comas y comillas dobles se lee entera.
- `findCurrentShow` devuelve el programa cuando `now` está entre `startMs` (incluido) y `endMs` (excluido), y `null` fuera.

## Comportamiento conocido
Describe lo que hace el código hoy. No son promesas: puede cambiar.

- Hora que se salta (por ejemplo, las 02:00–02:59 del 2027-03-28): se lee una hora más tarde. Si la fila empieza ahí y tiene "fin", conserva la duración escrita.
- Hora repetida (por ejemplo, las 02:00–02:59 del 2026-10-25): se usa la segunda, ya en horario de invierno. Un programa 01:30 → 02:30 dura 120 minutos.

Unión de filas del mismo programa y residente:

| Filas | Resultado |
|---|---|
| Con "fin" y un hueco entre ellas (aunque sea de 1 minuto) | Dos bloques |
| Con "fin" y solapadas | Dos bloques solapados |
| Una termina justo cuando empieza la otra, cruzando la medianoche | Dos bloques |
| Sin "fin", separadas por horas y sin otra fila en medio | Un solo bloque: 11:11 y 18:00 quedan como 11:11–19:01 |

## Fuera de alcance
- El chat, el reproductor y el "suena ahora" (canciones).
- Selector manual de zona horaria: de momento se usa la del navegador.
- Archivo `.ics` por programa.

## Pendiente
1. GitHub Actions: instalar, probar y construir en cada pull request.
2. Código sin uso: `OnAirStrip.tsx`, `schedule.ts` y `EMISSION` (comprobar antes de borrar) y actualizar el README.

## Decisiones abiertas (para Catalina)
- ¿Se borra la lógica del horario fijo de los miércoles 11:11 o se mantiene como respaldo cuando el Sheet no responde?
- ¿Quieres un selector manual de zona horaria además de la automática?
