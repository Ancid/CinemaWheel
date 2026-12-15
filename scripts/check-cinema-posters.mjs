import { readFileSync, statSync } from 'node:fs'

const catalog = JSON.parse(readFileSync(new URL('../src/data/cinema-movies.json', import.meta.url), 'utf8'))
const publicDirectory = new URL('../public/', import.meta.url)
const localPoster = /^\/(?:cinema\/)?posters\/[\w.-]+\.(?:webp|jpe?g|png)$/i

for (const { id, poster } of catalog) {
  const file = typeof poster === 'string' && localPoster.test(poster)
    ? statSync(new URL(poster.slice(1), publicDirectory), { throwIfNoEntry: false })
    : undefined

  if (!file?.isFile() || file.size === 0) {
    console.error(`Киномания: отсутствует локальная обложка для ${id} (${poster ?? 'путь не указан'})`)
    process.exitCode = 1
  }
}
