import collection from '../../family_new_year_movie_collection.json'
import type { CategoryId } from './categories'

const wheelCategoryIds: CategoryId[] = [
  'christmas_stories',
  'christmas_classics',
  'animation',
  'fairy_tales',
  'adventures',
  'kind_comedies',
]

const shortTitles: Record<string, string> = {
  modern_christmas_hits: 'Современные хиты',
  classic_live_action_family: 'Зарубежная классика',
  animated_christmas_winter: 'Мультфильмы',
  soviet_fairy_tales_films: 'Советские фильмы',
  family_fantasy_adventure: 'Фэнтези и приключения',
  family_comedy_adventure: 'Семейные комедии',
}

const colors: [string, string][] = [
  ['#f32b16', '#b60806'],
  ['#ffae00', '#d97500'],
  ['#00a69e', '#007071'],
  ['#0879ee', '#064bb6'],
  ['#752ee0', '#4a1ba7'],
  ['#bc1683', '#7c0b59'],
]

export const wheelCategories = collection.sections.map((section, index) => ({
  id: wheelCategoryIds[index],
  title: shortTitles[section.id],
  colors: colors[index],
}))
