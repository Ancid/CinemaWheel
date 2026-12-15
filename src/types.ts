import type { CategoryId } from './data/categories'

export type Movie = {
  id: string
  title: string
  originalTitle?: string
  year: number
  endYear?: number
  category: CategoryId
  imdbRating?: number
  imdbRatingMax?: number
  ageRating?: string
  duration?: number
  description?: string
  poster?: string
}
