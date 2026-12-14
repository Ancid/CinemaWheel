import type { CategoryId } from './data/categories'

export type Movie = {
  id: string
  title: string
  year: number
  category: CategoryId
  imdbRating?: number
  ageRating?: string
  duration?: number
  description?: string
  poster?: string
}
