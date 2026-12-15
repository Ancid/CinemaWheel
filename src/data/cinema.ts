export const cinemaCategories = [
  { id: 'modern_christmas', title: 'Санта уже не тот', mobileTitle: 'Санта', lines: ['Санта уже', 'не тот'], colors: ['#9b121f', '#40070c'], artwork: 'santa', fontSize: 24 },
  { id: 'christmas_classics', title: 'Когда кино было кино', mobileTitle: 'Классика', lines: ['Когда кино', 'было кино'], colors: ['#a65b16', '#512408'], artwork: 'film', fontSize: 24 },
  { id: 'christmas_comedies', title: 'Дед Мороз, держи моё пиво', mobileTitle: 'Комедии', lines: ['Дед Мороз,', 'держи моё пиво'], colors: ['#23512a', '#0a2112'], artwork: 'champagne', fontSize: 22 },
  { id: 'winter_romance', title: 'Глинтвейн и поцелуи', mobileTitle: 'Романтика', lines: ['Глинтвейн', 'и поцелуи'], colors: ['#66305a', '#29132b'], artwork: 'mulled-wine', fontSize: 24 },
  { id: 'russian_christmas', title: 'Мандарины и ностальгия', mobileTitle: 'Ностальгия', lines: ['Мандарины', 'и ностальгия'], colors: ['#9d341c', '#41140b'], artwork: 'television', fontSize: 23 },
  { id: 'winter_atmosphere', title: 'Не до ёлки', mobileTitle: 'Не до ёлки', lines: ['Не до ёлки'], colors: ['#1a4770', '#0a1c36'], artwork: 'cabin', fontSize: 25 },
] as const

export type CinemaCategoryId = typeof cinemaCategories[number]['id']
