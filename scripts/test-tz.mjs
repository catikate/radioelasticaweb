// Ejecuta la suite una vez por cada zona horaria del sistema (variable TZ).
// Sale con error si falla cualquiera de las pasadas.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const ZONAS = [
  'UTC',
  'America/Argentina/Buenos_Aires',
  'America/New_York',
  'Asia/Tokyo',
  'Europe/Madrid',
]

const require = createRequire(import.meta.url)
const vitest  = join(dirname(require.resolve('vitest/package.json')), 'vitest.mjs')

const fallidas = ZONAS.filter(TZ => {
  console.log(`\n=== TZ=${TZ} ===`)
  const { status } = spawnSync(process.execPath, [vitest, 'run'], {
    stdio: 'inherit',
    env: { ...process.env, TZ },
  })
  return status !== 0
})

if (fallidas.length > 0) {
  console.error(`\nLas pruebas fallan en: ${fallidas.join(', ')}`)
  process.exit(1)
}
console.log(`\nPruebas correctas en las ${ZONAS.length} zonas horarias`)
