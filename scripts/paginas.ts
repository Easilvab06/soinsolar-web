/** Compila la versión para GitHub Pages en dist/public. */
import { spawnSync } from 'node:child_process'

const { status } = spawnSync(process.execPath, ['node_modules/nuxt/bin/nuxt.mjs', 'build'], { stdio: 'inherit', env: { ...process.env, PAGINAS: '1' } })
process.exit(status ?? 1)
