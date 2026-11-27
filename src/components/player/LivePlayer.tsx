import { useState, useEffect, useRef } from 'react'
import { useStore } from '@nanostores/react'
import { startLivePolling, toggleLive } from '@/lib/liveAudio'
import { findCurrentShow } from '@/lib/calendarTime'
import type { TimedShow } from '@/lib/calendarTime'
import { $liveStatus } from '@/lib/store'

const LIVE_H = '72px'

export default function LivePlayer() {
  const [isLive, setIsLive]           = useState(false)
  const [shows, setShows]             = useState<TimedShow[]>([])
  const [now, setNow]                 = useState(() => Date.now())
  const proxyUrl                      = useRef<string | null>(null)
  const liveStatus                    = useStore($liveStatus)
  const currentShow                   = findCurrentShow(shows, now)
  // "Varios" no es un nombre: igual que en el calendario, no se muestra
  const hosts = currentShow?.residente !== 'Varios' ? currentShow?.residente : undefined

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('live') === '1') {
      setIsLive(true)
      setShows([{ programa: 'Test Show', residente: 'DJ Test', startMs: 0, endMs: Infinity }])
      return
    }
    startLivePolling((live, url, nextShows) => {
      setIsLive(live)
      proxyUrl.current = url ?? null
      setShows(nextShows ?? [])
      setNow(Date.now())
    })
  }, [])

  useEffect(() => {
    // Revisa cada 15 s (y al volver a la pestaña) qué programa toca ahora
    const tick = () => setNow(Date.now())
    const id = setInterval(tick, 15_000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  useEffect(() => {
    // Astro ViewTransitions copia los atributos de <html> de la página entrante,
    // borrando este inline style. Como el island es transition:persist y isLive
    // no cambia, el efecto no se re-ejecuta solo → lo re-aplicamos tras cada swap.
    const apply = () =>
      document.documentElement.style.setProperty('--live-h', isLive ? LIVE_H : '0px')
    apply()
    document.addEventListener('astro:after-swap', apply)
    return () => document.removeEventListener('astro:after-swap', apply)
  }, [isLive])

  function handlePlay() {
    if (proxyUrl.current) toggleLive(proxyUrl.current)
  }

  if (!isLive) return null

  return (
    <button
      onClick={handlePlay}
      aria-label="Escuchar en directo"
      className="fixed left-0 right-0 z-[45] bg-white border-b-4 border-[#3878F5] font-display
                 flex items-center cursor-pointer hover:bg-gray-50 transition-all w-full overflow-hidden
                 shadow-[0_6px_32px_rgba(56,120,245,0.75)]"
      style={{ top: '0', height: LIVE_H }}
    >
      <div className="flex-1 min-w-0 text-left px-4 flex items-center gap-3">
        <span className="w-4 h-4 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
        {/* Tres líneas para que los hosts se vean aunque el título se corte en móvil */}
        <span className="min-w-0 flex flex-col">
          <span className="uppercase tracking-wider font-bold text-re-player text-sm sm:text-base leading-5 truncate">AHORA EN VIVO</span>
          {currentShow?.programa && (
            <span className="text-xs sm:text-sm leading-4 sm:leading-5 font-bold text-re-player/70 truncate">{currentShow.programa}</span>
          )}
          {hosts && (
            <span className="text-xs sm:text-sm leading-4 text-re-player/70 truncate">w/ {hosts}</span>
          )}
        </span>
      </div>
      <div className="flex-shrink-0 px-5">
        {liveStatus === 'loading'
          ? <span className="block w-9 h-9 border-[3px] border-re-player/20 border-t-re-player rounded-full animate-spin" />
          : liveStatus === 'playing'
          ? <svg className="w-9 h-9 text-re-player" fill="currentColor" viewBox="0 0 20 20">
              <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75A.75.75 0 007.25 3h-1.5zM12.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-1.5z" />
            </svg>
          : <svg className="w-9 h-9 text-re-player" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
            </svg>
        }
      </div>
    </button>
  )
}
