import type { CategoryId } from './categories'

export const wheelCategories: { id: CategoryId; title: string; mobileTitle: string; colors: [string, string] }[] = [
  { id: 'modern_christmas_hits', title: 'Современные хиты', mobileTitle: 'Новые хиты', colors: ['#f32b16', '#b60806'] },
  { id: 'classic_live_action_family', title: 'Зарубежная классика', mobileTitle: 'Классика', colors: ['#ffae00', '#d97500'] },
  { id: 'animated_christmas_winter', title: 'Мультфильмы', mobileTitle: 'Мультфильмы', colors: ['#00a69e', '#007071'] },
  { id: 'soviet_fairy_tales_films', title: 'Советские фильмы', mobileTitle: 'Советское кино', colors: ['#0879ee', '#064bb6'] },
  { id: 'family_fantasy_adventure', title: 'Фэнтези и приключения', mobileTitle: 'Фэнтези', colors: ['#752ee0', '#4a1ba7'] },
  { id: 'family_comedy_adventure', title: 'Семейные комедии', mobileTitle: 'Комедии', colors: ['#bc1683', '#7c0b59'] },
]
