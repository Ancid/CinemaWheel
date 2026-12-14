export type CategoryId =
  | 'christmas_classics' | 'kind_comedies' | 'whole_family' | 'fairy_tales'
  | 'adventures' | 'christmas_stories' | 'animation' | 'modern_hits'

export type Category = { id: CategoryId; title: string; icon: string; colors: [string, string] }

export const categories: Category[] = [
  { id: 'christmas_classics', title: 'Новогодняя\nклассика', icon: '🎄', colors: ['#e94d36', '#a71322'] },
  { id: 'kind_comedies', title: 'Добрые\nкомедии', icon: '❄', colors: ['#277fc4', '#154e8d'] },
  { id: 'whole_family', title: 'Для всей\nсемьи', icon: '👨‍👩‍👧', colors: ['#3a9d67', '#155b42'] },
  { id: 'fairy_tales', title: 'Сказки\nи фэнтези', icon: '🪄', colors: ['#9948aa', '#612276'] },
  { id: 'adventures', title: 'Приключения', icon: '🦌', colors: ['#247bc7', '#144987'] },
  { id: 'christmas_stories', title: 'Рождественские\nистории', icon: '🛷', colors: ['#e9442f', '#9d1222'] },
  { id: 'animation', title: 'Мультфильмы', icon: '☺', colors: ['#258258', '#0d4c32'] },
  { id: 'modern_hits', title: 'Современные\nхиты', icon: '🎬', colors: ['#9442ad', '#5a2378'] }
]
