import type { CategoryId } from './categories'

export const wheelCategories: { id: CategoryId; title: string; colors: [string, string] }[] = [
  { id: 'modern_christmas_hits', title: 'Современные хиты', colors: ['#f32b16', '#b60806'] },
  { id: 'classic_live_action_family', title: 'Зарубежная классика', colors: ['#ffae00', '#d97500'] },
  { id: 'animated_christmas_winter', title: 'Мультфильмы', colors: ['#00a69e', '#007071'] },
  { id: 'soviet_fairy_tales_films', title: 'Советские фильмы', colors: ['#0879ee', '#064bb6'] },
  { id: 'family_fantasy_adventure', title: 'Фэнтези и приключения', colors: ['#752ee0', '#4a1ba7'] },
  { id: 'family_comedy_adventure', title: 'Семейные комедии', colors: ['#bc1683', '#7c0b59'] },
]
