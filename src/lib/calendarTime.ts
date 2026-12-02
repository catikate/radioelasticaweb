// ============================================================
// Radio Elástica — Parseo y horas del calendario
// Sin dependencias de servidor: lo usan el build, la API y el navegador.
// ============================================================

// Zona horaria de la emisora — las horas del Sheet son hora de Barcelona
export const STATION_TZ = 'Europe/Madrid'

// Duración de la última fila del día cuando el Sheet no trae "fin"
// (las filas van de 11:11 a 12:12, 13:13… → 61 minutos)
const DEFAULT_SLOT_MS = 61 * 60_000
const DAY_MS = 24 * 60 * 60_000

export interface CalendarSlot {
  fecha:        string   // "2026-04-22" (Barcelona)
  inicio:       string   // "11:11"      (Barcelona)
  fin:          string   // "12:12"      (Barcelona)
  startMs:      number   // instante exacto, independiente de zona horaria
  endMs:        number
  programa:     string
  residente:    string
  tagMixcloud:  string
  notas:        string
}

export interface TimedShow {
  programa:  string
  residente: string
  startMs:   number
  endMs:     number
}

// CSV con comillas: admite comas, comillas dobles y saltos de línea dentro de una celda
function splitCSV(csv: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false

  for (let i = 0; i < csv.length; i++) {
    const c = csv[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (csv[i + 1] === '"') { cell += '"'; i++ }
      else quoted = false
    } else if (c === '"') {
      quoted = true
    } else if (c === ',') {
      row.push(cell.trim()); cell = ''
    } else if (c === '\n') {
      row.push(cell.trim()); cell = ''
      rows.push(row); row = []
    } else {
      cell += c
    }
  }
  row.push(cell.trim())
  rows.push(row)
  return rows
}

// "9:05" / "9:05:00" → "09:05"; cualquier otra cosa → null
function parseTime(value = ''): string | null {
  const m = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/)
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null
  return `${m[1].padStart(2, '0')}:${m[2]}`
}

// Diferencia (ms) entre la hora de pared en `tz` y UTC en ese instante
function tzOffset(ms: number, tz: string): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(ms).map(x => [x.type, x.value])
  )
  const wall = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
  return wall - Math.floor(ms / 1000) * 1000
}

// Hora de Barcelona → instante exacto (contempla horario de verano/invierno)
export function stationTimeToMs(fecha: string, time: string): number {
  const wall  = Date.parse(`${fecha}T${time}:00Z`)
  const guess = wall - tzOffset(wall, STATION_TZ)
  return wall - tzOffset(guess, STATION_TZ)
}

// Instante → "HH:MM" en la zona indicada (sin zona = la del visitante)
export function formatTime(ms: number, timeZone?: string): string {
  return new Intl.DateTimeFormat('es-ES', {
    timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(ms)
}

// Duración (ms) entre dos horas de reloj "HH:MM"; si el fin no es posterior, es del día siguiente
function wallClockMs(inicio: string, fin: string): number {
  const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
  return ((minutes(fin) - minutes(inicio) + 1440) % 1440 || 1440) * 60_000
}

export function parseCalendarCSV(csv: string): CalendarSlot[] {
  // Saltar la cabecera (fila 1)
  const rows = splitCSV(csv).slice(1).flatMap(cols => {
    const fecha  = cols[0] ?? ''
    const inicio = parseTime(cols[1])
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !inicio) return []

    // Dos formatos de fila:
    //   completa:  fecha, inicio, fin, programa, residente, tag, notas  ("fin" puede ir vacío)
    //   sin "fin": fecha, inicio, programa, residente, tag, notas
    const fin       = parseTime(cols[2])
    const withoutFin = !fin && Boolean(cols[2])
    const [programa = '', residente = '', tagMixcloud = '', notas = ''] =
      cols.slice(withoutFin ? 2 : 3)
    if (!programa) return []

    return [{
      fecha, inicio, fin, programa, residente, tagMixcloud,
      notas: notas || (withoutFin ? cols[6] ?? '' : ''),
      startMs: stationTimeToMs(fecha, inicio),
    }]
  }).sort((a, b) => a.startMs - b.startMs)

  const slots: CalendarSlot[] = rows.map((row, i) => {
    // Hora que no existe (salto al horario de verano): startMs ya cae una hora más tarde
    const inicio  = formatTime(row.startMs, STATION_TZ)
    const skipped = inicio !== row.inicio

    let endMs: number
    if (row.fin && skipped) {
      // Se conserva la duración escrita; comparar horas daría un programa de 24 h
      endMs = row.startMs + wallClockMs(row.inicio, row.fin)
    } else if (row.fin) {
      endMs = stationTimeToMs(row.fecha, row.fin)
      // "23:00 → 01:00" termina al día siguiente
      if (endMs <= row.startMs) {
        const nextDay = new Date(Date.parse(`${row.fecha}T12:00:00Z`) + DAY_MS).toISOString().slice(0, 10)
        endMs = stationTimeToMs(nextDay, row.fin)
      }
    } else {
      // Sin "fin": termina cuando empieza la siguiente fila del mismo día
      const next = rows.slice(i + 1).find(r => r.startMs > row.startMs)
      endMs = next && next.fecha === row.fecha ? next.startMs : row.startMs + DEFAULT_SLOT_MS
    }
    return { ...row, inicio, endMs, fin: formatTime(endMs, STATION_TZ) }
  })

  return mergeConsecutive(slots)
}

// Une filas seguidas del mismo programa y residente en un solo bloque
function mergeConsecutive(slots: CalendarSlot[]): CalendarSlot[] {
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

  return slots.reduce<CalendarSlot[]>((merged, slot) => {
    const prev = merged[merged.length - 1]
    if (
      prev && prev.fecha === slot.fecha && prev.endMs === slot.startMs &&
      same(prev.programa, slot.programa) && same(prev.residente, slot.residente)
    ) {
      prev.endMs = slot.endMs
      prev.fin   = slot.fin
      if (!prev.notas) prev.notas = slot.notas
    } else {
      merged.push({ ...slot })
    }
    return merged
  }, [])
}

export function findCurrentShow<T extends TimedShow>(shows: T[], now = Date.now()): T | null {
  return shows.find(s => now >= s.startMs && now < s.endMs) ?? null
}

// Programas que aún no han terminado y empiezan en las próximas 48 h,
// solo con los campos que necesita el navegador
export function upcomingShows(slots: TimedShow[], now: number): TimedShow[] {
  return slots
    .filter(s => s.endMs > now && s.startMs < now + 48 * 60 * 60_000)
    .map(({ programa, residente, startMs, endMs }) => ({ programa, residente, startMs, endMs }))
}
