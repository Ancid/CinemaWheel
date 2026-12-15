import type { Movie } from '../types'

export type Edition = 'family' | 'cinema'
export const editionKey = 'christmas-movie-wheel-edition'

export type FilmHistory = {
  drawn: string[]
  watched: string[]
  excluded: string[]
  avoidRepeats: boolean
}

export const emptyHistory: FilmHistory = { drawn: [], watched: [], excluded: [], avoidRepeats: true }

function historyKey(edition: Edition) {
  return edition === 'cinema' ? 'christmas-movie-wheel-cinema-history' : 'christmas-movie-wheel-used-v1'
}

export function readHistory(edition: Edition, movies: Movie[]): FilmHistory {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(historyKey(edition)) || 'null')
    const validIds = (value: unknown) => Array.isArray(value)
      ? value.filter((id): id is string => typeof id === 'string' && movies.some(movie => movie.id === id))
      : []

    if (edition === 'family') return { ...emptyHistory, drawn: validIds(saved) }
    if (!saved || typeof saved !== 'object') return emptyHistory
    const history = saved as Partial<FilmHistory>
    return {
      drawn: validIds(history.drawn),
      watched: validIds(history.watched),
      excluded: validIds(history.excluded),
      avoidRepeats: history.avoidRepeats !== false,
    }
  } catch {
    return emptyHistory
  }
}

export function saveHistory(edition: Edition, history: FilmHistory) {
  localStorage.setItem(historyKey(edition), JSON.stringify(edition === 'family' ? history.drawn : history))
}

export function clearHistory(edition: Edition) {
  localStorage.removeItem(historyKey(edition))
}
