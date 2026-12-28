/** Sube dist/public, ya compilada y revisada, a la rama gh-pages. Cada vez reemplaza la anterior, sin guardar historial. */
import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { resolve } from 'node:path'

const indice = resolve('dist/indice-git')
rmSync(indice, { force: true })
const git = (...a: string[]) => execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false', '-c', 'pack.useSparse=false', '-c', 'http.postBuffer=524288000', ...a],
  { encoding: 'utf8', env: { ...process.env, GIT_INDEX_FILE: indice }, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8 }).trim()

git(`--work-tree=${resolve('dist/public')}`, 'add', '-A', '-f', '.')
const commit = git('commit-tree', git('write-tree'), '-m', 'Sitio compilado para GitHub Pages')
git('push', '--force', 'origin', `${commit}:refs/heads/gh-pages`)
console.log(`Subido a gh-pages: ${commit}`)
