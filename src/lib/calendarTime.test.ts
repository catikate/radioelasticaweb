// ============================================================
// Pruebas de calendarTime. Casos y valores esperados:
// docs/spec-horario-local.md. Los valores esperados se escriben
// a mano, nunca se calculan con la función que se prueba.
// ============================================================

import { describe, expect, it } from 'vitest'
import { findCurrentShow, formatTime, parseCalendarCSV, stationTimeToMs, upcomingShows } from './calendarTime'

const BUENOS_AIRES = 'America/Argentina/Buenos_Aires'
const NUEVA_YORK   = 'America/New_York'
const TOKIO        = 'Asia/Tokyo'
const BARCELONA    = 'Europe/Madrid'

const utc = (iso: string) => Date.parse(iso)
const iso = (ms: number) => new Date(ms).toISOString()

// Instante → "AAAA-MM-DD HH:MM" en la zona indicada
function enZona(ms: number, timeZone: string): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(ms).map(x => [x.type, x.value])
  )
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`
}

const diaSemana = (ms: number, timeZone: string) =>
  new Intl.DateTimeFormat('es-ES', { timeZone, weekday: 'long' }).format(ms)

const CABECERA = 'fecha,inicio,fin,programa,residente,tag,notas'
const leer = (...filas: string[]) => parseCalendarCSV([CABECERA, ...filas].join('\n'))

// `npm run test:tz` cambia TZ en cada pasada. Esto comprueba que el cambio llega
// de verdad al proceso (minutos con el signo de getTimezoneOffset, el 22-04-2026).
const DESFASES: Record<string, number> = {
  'UTC': 0,
  [BUENOS_AIRES]: 180,
  [NUEVA_YORK]: 240,
  [TOKIO]: -540,
  [BARCELONA]: -120,
}
const desfaseEsperado = DESFASES[process.env.TZ ?? '']

describe('zona horaria del sistema', () => {
  it.runIf(desfaseEsperado !== undefined)('el proceso usa la zona pedida en TZ', () => {
    expect(new Date('2026-04-22T12:00:00Z').getTimezoneOffset()).toBe(desfaseEsperado)
  })
})

describe('hora de Barcelona → instante UTC → hora local', () => {
  it.each([
    // fecha       hora     UTC                         Buenos Aires        Nueva York          Tokio
    ['2026-04-22', '11:11', '2026-04-22T09:11:00.000Z', '2026-04-22 06:11', '2026-04-22 05:11', '2026-04-22 18:11'],
    ['2026-11-25', '11:11', '2026-11-25T10:11:00.000Z', '2026-11-25 07:11', '2026-11-25 05:11', '2026-11-25 19:11'],
    ['2026-10-24', '11:11', '2026-10-24T09:11:00.000Z', '2026-10-24 06:11', '2026-10-24 05:11', '2026-10-24 18:11'],
    // España cambia a hora de invierno
    ['2026-10-25', '11:11', '2026-10-25T10:11:00.000Z', '2026-10-25 07:11', '2026-10-25 06:11', '2026-10-25 19:11'],
    ['2027-03-10', '11:11', '2027-03-10T10:11:00.000Z', '2027-03-10 07:11', '2027-03-10 05:11', '2027-03-10 19:11'],
    // EE. UU. ya en verano, España aún no
    ['2027-03-17', '11:11', '2027-03-17T10:11:00.000Z', '2027-03-17 07:11', '2027-03-17 06:11', '2027-03-17 19:11'],
    // España pasa a hora de verano
    ['2027-03-28', '11:11', '2027-03-28T09:11:00.000Z', '2027-03-28 06:11', '2027-03-28 05:11', '2027-03-28 18:11'],
    // Cambia el día
    ['2026-04-22', '00:30', '2026-04-21T22:30:00.000Z', '2026-04-21 19:30', '2026-04-21 18:30', '2026-04-22 07:30'],
  ])('%s %s en Barcelona', (fecha, hora, esperadoUtc, buenosAires, nuevaYork, tokio) => {
    const ms = stationTimeToMs(fecha, hora)

    expect(iso(ms)).toBe(esperadoUtc)
    expect(enZona(ms, BUENOS_AIRES)).toBe(buenosAires)
    expect(enZona(ms, NUEVA_YORK)).toBe(nuevaYork)
    expect(enZona(ms, TOKIO)).toBe(tokio)
  })

  it('00:30 del miércoles en Barcelona todavía es martes en América', () => {
    const ms = stationTimeToMs('2026-04-22', '00:30')

    expect(diaSemana(ms, BUENOS_AIRES)).toBe('martes')
    expect(diaSemana(ms, NUEVA_YORK)).toBe('martes')
    expect(diaSemana(ms, TOKIO)).toBe('miércoles')
  })
})

describe('formatTime', () => {
  it.each([
    [BARCELONA,    '11:11'],
    [BUENOS_AIRES, '06:11'],
    [NUEVA_YORK,   '05:11'],
    [TOKIO,        '18:11'],
  ])('muestra HH:MM en %s', (zona, esperado) => {
    expect(formatTime(utc('2026-04-22T09:11:00Z'), zona)).toBe(esperado)
  })
})

describe('parseCalendarCSV: columna "fin"', () => {
  const bloque = {
    fecha: '2026-04-22', inicio: '11:11',
    programa: 'Programa A', residente: 'Draga', tagMixcloud: 'tag-a', notas: 'Nota',
    startMs: utc('2026-04-22T09:11:00Z'),
  }

  it('usa el "fin" de la fila', () => {
    expect(leer('2026-04-22,11:11,12:00,Programa A,Draga,tag-a,Nota'))
      .toEqual([{ ...bloque, fin: '12:00', endMs: utc('2026-04-22T10:00:00Z') }])
  })

  it('lee una fila con la celda "fin" vacía', () => {
    expect(leer('2026-04-22,11:11,,Programa A,Draga,tag-a,Nota'))
      .toEqual([{ ...bloque, fin: '12:12', endMs: utc('2026-04-22T10:12:00Z') }])
  })

  it('lee una fila sin la columna "fin"', () => {
    expect(leer('2026-04-22,11:11,Programa A,Draga,tag-a,Nota'))
      .toEqual([{ ...bloque, fin: '12:12', endMs: utc('2026-04-22T10:12:00Z') }])
  })

  it('sin "fin", termina cuando empieza la siguiente fila del mismo día', () => {
    const [primera, ultima] = leer(
      '2026-04-22,11:11,Programa A,Draga',
      '2026-04-22,13:00,Programa B,Isovel',
    )

    expect(iso(primera.endMs)).toBe('2026-04-22T11:00:00.000Z')
    // La última del día dura 61 minutos
    expect(iso(ultima.endMs)).toBe('2026-04-22T12:01:00.000Z')
  })

  it('sin "fin", la última del día dura 61 minutos aunque haya filas al día siguiente', () => {
    const [primera] = leer(
      '2026-04-22,11:11,Programa A,Draga',
      '2026-04-23,11:11,Programa B,Isovel',
    )

    expect(iso(primera.endMs)).toBe('2026-04-22T10:12:00.000Z')
  })
})

describe('parseCalendarCSV: medianoche', () => {
  it('un programa 23:00 → 01:00 termina al día siguiente', () => {
    const [slot] = leer('2026-04-22,23:00,01:00,Programa A,Draga')

    expect(slot.fecha).toBe('2026-04-22')
    expect(slot.fin).toBe('01:00')
    expect(iso(slot.startMs)).toBe('2026-04-22T21:00:00.000Z')
    expect(iso(slot.endMs)).toBe('2026-04-22T23:00:00.000Z')
    expect(enZona(slot.endMs, BARCELONA)).toBe('2026-04-23 01:00')
  })
})

describe('parseCalendarCSV: unión de filas', () => {
  it('une filas del mismo programa y residente cuando una termina justo cuando empieza la otra', () => {
    const slots = leer(
      '2026-04-22,11:11,12:12,Programa A,Draga',
      '2026-04-22,12:12,13:13,Programa A,Draga',
    )

    expect(slots).toHaveLength(1)
    expect(slots[0].inicio).toBe('11:11')
    expect(slots[0].fin).toBe('13:13')
    expect(iso(slots[0].startMs)).toBe('2026-04-22T09:11:00.000Z')
    expect(iso(slots[0].endMs)).toBe('2026-04-22T11:13:00.000Z')
  })

  it('no une filas seguidas si cambia el residente o el programa', () => {
    const slots = leer(
      '2026-04-22,11:11,12:12,Programa A,Draga',
      '2026-04-22,12:12,13:13,Programa A,Isovel',
      '2026-04-22,13:13,14:14,Programa B,Isovel',
    )

    expect(slots.map(s => [s.programa, s.residente])).toEqual([
      ['Programa A', 'Draga'],
      ['Programa A', 'Isovel'],
      ['Programa B', 'Isovel'],
    ])
  })
})

describe('parseCalendarCSV: celdas con comillas', () => {
  it('lee entera una celda con comas y comillas dobles', () => {
    const [slot] = leer('2026-04-22,11:11,12:12,"Programa, con coma",Draga,tag-a,"Dijo ""hola"", y se fue"')

    expect(slot.programa).toBe('Programa, con coma')
    expect(slot.residente).toBe('Draga')
    expect(slot.tagMixcloud).toBe('tag-a')
    expect(slot.notas).toBe('Dijo "hola", y se fue')
  })
})

describe('findCurrentShow', () => {
  const primero = {
    programa: 'Programa A', residente: 'Draga',
    startMs: utc('2026-04-22T09:11:00Z'), endMs: utc('2026-04-22T10:12:00Z'),
  }
  const segundo = {
    programa: 'Programa B', residente: 'Isovel',
    startMs: utc('2026-04-22T10:12:00Z'), endMs: utc('2026-04-22T11:13:00Z'),
  }

  it.each([
    ['justo al empezar (incluido)',     '2026-04-22T09:11:00.000Z'],
    ['a mitad del programa',            '2026-04-22T09:40:00.000Z'],
    ['un milisegundo antes de acabar',  '2026-04-22T10:11:59.999Z'],
  ])('devuelve el programa %s', (_caso, ahora) => {
    expect(findCurrentShow([primero], utc(ahora))).toBe(primero)
  })

  it.each([
    ['un milisegundo antes de empezar', '2026-04-22T09:10:59.999Z'],
    ['justo al terminar (excluido)',    '2026-04-22T10:12:00.000Z'],
    ['después de terminar',             '2026-04-22T12:00:00.000Z'],
  ])('devuelve null %s', (_caso, ahora) => {
    expect(findCurrentShow([primero], utc(ahora))).toBeNull()
  })

  it('en el cambio de programa devuelve el que empieza', () => {
    expect(findCurrentShow([primero, segundo], utc('2026-04-22T10:12:00Z'))).toBe(segundo)
  })

  it('devuelve null con una lista vacía', () => {
    expect(findCurrentShow([], utc('2026-04-22T09:11:00Z'))).toBeNull()
  })
})

describe('upcomingShows', () => {
  const AHORA = '2026-04-22T09:00:00.000Z'
  const show = (inicio: string, fin: string) => ({
    programa: 'Programa A', residente: 'Draga', startMs: utc(inicio), endMs: utc(fin),
  })

  it.each([
    ['que está sonando',                    '2026-04-22T08:00:00.000Z', '2026-04-22T10:00:00.000Z'],
    ['a punto de terminar',                 '2026-04-22T08:00:00.000Z', '2026-04-22T09:00:00.001Z'],
    ['que empieza justo antes de las 48 h', '2026-04-24T08:59:59.999Z', '2026-04-24T10:00:00.000Z'],
  ])('incluye un programa %s', (_caso, inicio, fin) => {
    expect(upcomingShows([show(inicio, fin)], utc(AHORA))).toEqual([show(inicio, fin)])
  })

  it.each([
    ['que termina justo ahora',             '2026-04-22T08:00:00.000Z', '2026-04-22T09:00:00.000Z'],
    ['ya terminado',                        '2026-04-21T08:00:00.000Z', '2026-04-21T10:00:00.000Z'],
    ['que empieza justo dentro de 48 h',    '2026-04-24T09:00:00.000Z', '2026-04-24T10:00:00.000Z'],
    ['que empieza después de las 48 h',     '2026-04-25T09:00:00.000Z', '2026-04-25T10:00:00.000Z'],
  ])('descarta un programa %s', (_caso, inicio, fin) => {
    expect(upcomingShows([show(inicio, fin)], utc(AHORA))).toEqual([])
  })

  it('conserva el orden y devuelve solo programa, residente, startMs y endMs', () => {
    const slots = leer(
      '2026-04-22,11:11,12:12,Programa A,Draga,tag-a,Nota',
      '2026-04-22,13:00,14:00,Programa B,Isovel,tag-b,Otra',
    )

    expect(upcomingShows(slots, utc(AHORA))).toStrictEqual([
      { programa: 'Programa A', residente: 'Draga',  startMs: utc('2026-04-22T09:11:00Z'), endMs: utc('2026-04-22T10:12:00Z') },
      { programa: 'Programa B', residente: 'Isovel', startMs: utc('2026-04-22T11:00:00Z'), endMs: utc('2026-04-22T12:00:00Z') },
    ])
  })
})

// El 28-03-2027 Madrid salta de las 02:00 a las 03:00: las 02:30 no existen
describe('parseCalendarCSV: inicio en la hora que se salta', () => {
  const NOCTURNO = '2027-03-28,02:30,03:30,Programa Nocturno,Draga'
  const MANANA   = '2027-03-28,11:11,12:12,Programa A,Isovel'

  it('empieza a las 03:30 y dura los 60 minutos escritos', () => {
    const [slot] = leer(NOCTURNO)

    expect(iso(slot.startMs)).toBe('2027-03-28T01:30:00.000Z')
    expect(enZona(slot.startMs, BARCELONA)).toBe('2027-03-28 03:30')
    expect(slot.inicio).toBe('03:30')
    expect(iso(slot.endMs)).toBe('2027-03-28T02:30:00.000Z')
    expect(slot.fin).toBe('04:30')
  })

  it('a las 11:30 suena el programa de las 11:11', () => {
    const actual = findCurrentShow(leer(NOCTURNO, MANANA), utc('2027-03-28T09:30:00Z'))

    expect(actual?.programa).toBe('Programa A')
  })

  it('a las 22:00 ya no suena el programa nocturno', () => {
    expect(findCurrentShow(leer(NOCTURNO, MANANA), utc('2027-03-28T20:00:00Z'))).toBeNull()
  })
})
