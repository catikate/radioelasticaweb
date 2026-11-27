// ============================================================
// Radio Elástica — Calendario desde Google Sheet
// ============================================================

import { parseCalendarCSV, type CalendarSlot } from './calendarTime'

export type { CalendarSlot }

export async function getCalendar(): Promise<CalendarSlot[]> {
  const url = import.meta.env.CALENDAR_SHEET_URL
  if (!url) {
    console.warn('[Calendar] CALENDAR_SHEET_URL no definida')
    return []
  }

  try {
    const res = await fetch(url, {
      headers: { 'Cache-Control': 'max-age=3600' }
    })
    if (!res.ok) {
      console.error('[Calendar] Error fetching sheet:', res.status)
      return []
    }

    const csv = await res.text()
    return parseCalendarCSV(csv)
  } catch (err) {
    console.error('[Calendar] fetch failed:', err)
    return []
  }
}

// Agrupa los slots por fecha
export function groupByDate(slots: CalendarSlot[]): Record<string, CalendarSlot[]> {
  return slots.reduce((acc, slot) => {
    if (!acc[slot.fecha]) acc[slot.fecha] = []
    acc[slot.fecha].push(slot)
    return acc
  }, {} as Record<string, CalendarSlot[]>)
}

// Formatea "2026-04-22" → "miércoles 22 de abril"
export function formatFecha(fecha: string): string {
  return new Date(fecha + 'T12:00:00').toLocaleDateString('es-ES', {
    weekday: 'long',
    day:     'numeric',
    month:   'long',
  })
}
