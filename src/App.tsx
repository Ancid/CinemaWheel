import { useMemo, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import movieData from './data/movies.json'
import { wheelCategories as familyCategories } from './data/wheelCategories'
import { cinemaCategories } from './data/cinema'
import cinemaMovieData from './data/cinema-movies.json'
import { clearHistory, editionKey, emptyHistory, readHistory, saveHistory, type Edition, type FilmHistory } from './data/history'
import './cinema.css'
import type { Movie } from './types'
import FortuneWheel from './components/FortuneWheel'
import GiftRevealAnimation from './components/GiftRevealAnimation'
import CurtainRevealAnimation from './components/CurtainRevealAnimation'
import WheelPointer from './components/WheelPointer'
import WheelHub from './components/WheelHub'

const familyMovies = movieData as Movie[]
const cinemaMovies = cinemaMovieData as Movie[]

function releaseYears(movie: Movie) {
  return movie.endYear ? `${movie.year}–${movie.endYear}` : movie.year
}

function imdbLabel(movie: Movie, showDecimal = false) {
  if (movie.imdbRating === undefined) return
  const score = showDecimal ? movie.imdbRating.toFixed(1) : movie.imdbRating
  return movie.imdbRatingMax === undefined
    ? `IMDb ${score}`
    : `IMDb ${score}–${movie.imdbRatingMax.toFixed(1)}`
}

type Selection = { movie: Movie; stage: 'spinning' | 'revealing' | 'ready' }

function Snowfall() {
  return <div className="snowfall" aria-hidden="true">{Array.from({ length: 220 }, (_, index) => {
    const drift = ((index * 17) % 42) - 21
    const style = {
      left: `${(index * 37) % 100}%`,
      animationDuration: `${9 + (index * 13) % 11}s`,
      animationDelay: `-${(index * 7) % 19}s`,
      opacity: 0.3 + ((index * 11) % 55) / 100,
      '--snow-drift': `${drift}px`,
      '--snow-size': `${1.2 + ((index * 5) % 16) / 10}px`,
    } as CSSProperties
    return <i className="snowflake-particle" style={style} key={index} />
  })}</div>
}

export default function App() {
  const [edition, setEdition] = useState<Edition>(() => localStorage.getItem(editionKey) === 'cinema' ? 'cinema' : 'family')

  function changeEdition(next: Edition) {
    localStorage.setItem(editionKey, next)
    setEdition(next)
  }

  return <MovieWheel key={edition} edition={edition} onEditionChange={changeEdition} />
}

function MovieWheel({ edition, onEditionChange }: { edition: Edition; onEditionChange: (edition: Edition) => void }) {
  const cinema = edition === 'cinema'
  const ResultReveal = cinema ? CurtainRevealAnimation : GiftRevealAnimation
  const movies = cinema ? cinemaMovies : familyMovies
  const wheelCategories = cinema ? cinemaCategories : familyCategories
  const [history, setHistory] = useState(() => readHistory(edition, movies))
  const used = history.drawn
  const [rotation, setRotation] = useState(0)
  const [selection, setSelection] = useState<Selection | null>(null)
  const spinning = selection?.stage === 'spinning'
  const busy = spinning || selection?.stage === 'revealing'
  const result = selection?.movie
  const [historyOpen, setHistoryOpen] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const remaining = useMemo(() => movies.filter(({ id }) =>
    !history.watched.includes(id) && !history.excluded.includes(id) && (!history.avoidRepeats || !used.includes(id))
  ), [history, movies, used])
  const alternatives = remaining.filter(movie => movie.category === result?.category && movie.id !== result.id)
  const availableCategories = wheelCategories.filter(category => remaining.some(movie => movie.category === category.id))
  const markedIds = cinema ? history.watched : used
  const canReset = used.length > 0 || history.watched.length > 0 || history.excluded.length > 0 || !history.avoidRepeats
  const complete = movies.length > 0 && remaining.length === 0
  const selectedHistory = used.map(id => movies.find(movie => movie.id === id)).filter((movie): movie is Movie => !!movie)
  const resultCategory = wheelCategories.find(category => category.id === result?.category)
  const resultImdb = result && imdbLabel(result, cinema)

  function updateHistory(next: FilmHistory) {
    saveHistory(edition, next)
    setHistory(next)
  }

  function remember(movie: Movie) {
    if (!used.includes(movie.id)) updateHistory({ ...history, drawn: [...used, movie.id] })
  }

  function toggleFilmStatus(movieId: string) {
    const field = cinema ? 'watched' : 'drawn'
    const next = markedIds.includes(movieId) ? markedIds.filter(id => id !== movieId) : [...markedIds, movieId]
    updateHistory({ ...history, [field]: next })
  }

  function spin() {
    if (busy || !availableCategories.length) return
    setNotice('')
    const category = availableCategories[Math.floor(Math.random() * availableCategories.length)]
    const options = remaining.filter(movie => movie.category === category.id)
    const movie = options[Math.floor(Math.random() * options.length)]
    if (!movie) return

    const index = wheelCategories.findIndex(item => item.id === category.id)
    const targetAngle = (360 - index * 60) % 360
    const currentAngle = ((rotation % 360) + 360) % 360
    const extraRotation = (targetAngle - currentAngle + 360) % 360

    setSelection({ movie, stage: 'spinning' })
    setRotation(rotation + 5 * 360 + extraRotation)
  }

  function finishSpin() {
    if (!selection || selection.stage !== 'spinning') return
    remember(selection.movie)
    setSelection({ ...selection, stage: 'revealing' })
  }

  function anotherMovie() {
    if (!result) return
    const movie = alternatives[Math.floor(Math.random() * alternatives.length)]
    if (cinema) {
      const watched = history.watched.includes(result.id) ? history.watched : [...history.watched, result.id]
      const drawn = movie && !used.includes(movie.id) ? [...used, movie.id] : used
      updateHistory({ ...history, watched, drawn })
      if (!movie) {
        setSelection(null)
        setNotice('Фильм отмечен как просмотренный.')
        return
      }
    } else {
      if (!movie) { setNotice('В этой категории больше нет фильмов. Крутите колесо снова.'); return }
      remember(movie)
    }
    setSelection({ movie, stage: 'ready' })
  }

  function reset() {
    if (!window.confirm('Очистить историю просмотренных фильмов?')) return
    clearHistory(edition)
    setHistory(emptyHistory)
    setSelection(null)
    setHistoryOpen(false)
    setCatalogOpen(false)
    setNotice('')
  }

  return <main className={cinema ? 'page cinema' : 'page family'}>
    <nav className="edition-switch" aria-label="Режим кино-колеса">
      <button aria-pressed={!cinema} disabled={busy} onClick={() => onEditionChange('family')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 1 6 8h-3l5 6h-3l4 5h-8v3h-2v-3H3l4-5H4l5-6H6z" /></svg>
        Семейное кино
      </button>
      <button aria-pressed={cinema} disabled={busy} onClick={() => onEditionChange('cinema')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11h18v10H3zM2 7l18-5 1 4L3 11m4-5 3 3m4-5 3 3M3 14h18" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
        Киномания
      </button>
    </nav>
    <div className="artboard">
      {cinema ? <header className="wheel-layout-header cinema-marquee">
        <h1><img src="/cinema/marquee.webp" alt="Киномания" /></h1>
        <p><span aria-hidden="true">★</span> Подборка фильмов для уютных вечеров <span aria-hidden="true">★</span></p>
      </header> : <>
        <header className="wheel-layout-header family-marquee">
          <h1>Новогоднее кино-колесо</h1>
        </header>
        <img className="artwork" src="/family-backdrop.webp" alt="Новогодняя иллюстрация с Дедом Морозом, Снегурочкой и эльфами" />
        <Snowfall />
      </>}
      <section className="wheel-position" aria-label="Интерактивное колесо выбора фильма">
        <div className="wheel-mask" aria-hidden="true" />
        <FortuneWheel cinema={cinema} rotation={rotation} spinning={spinning} onAnimationComplete={finishSpin} />
        <WheelHub cinema={cinema} />
        <WheelPointer cinema={cinema} />
      </section>
      <div className="wheel-controls">
        <button className="spin-button" onClick={spin} disabled={busy || complete || movies.length === 0} aria-label="Крутить колесо">
          {cinema && <svg className="spin-lights" viewBox="0 0 440 84" preserveAspectRatio="none" aria-hidden="true">
            <rect x="7" y="7" width="426" height="70" rx="35" pathLength="64" />
          </svg>}
          {cinema ? <svg className="cinema-play" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 3.8A1.5 1.5 0 0 1 6.3 2.5l15 8.2a1.5 1.5 0 0 1 0 2.6l-15 8.2A1.5 1.5 0 0 1 4 20.2Z" fill="currentColor" />
          </svg> : <span className="button-play" aria-hidden="true">▶</span>}
          {cinema
            ? spinning ? 'Крутим колесо…' : 'Крутить колесо'
            : spinning ? 'КРУТИМ КОЛЕСО…' : 'КРУТИТЬ КОЛЕСО'}
        </button>
        <div className="wheel-footer status" role="status">{spinning ? 'Колесо выбирает фильм…' : movies.length ? `Осталось фильмов: ${remaining.length}` : 'Добавьте фильмы в каталог'}</div>
        <div className="toolbar">
          <button disabled={busy} onClick={() => setHistoryOpen(true)}>История <span>{used.length}</span></button>
          <button disabled={busy} onClick={() => setCatalogOpen(true)}>Фильмы <span>{remaining.length}</span></button>
          <button className="toolbar-reset" disabled={busy || !canReset} onClick={reset}>Сбросить</button>
        </div>
      </div>
      {selection && result && <ResultReveal
        key={rotation}
        status={spinning ? 'idle' : selection.stage === 'revealing' ? 'playing' : 'completed'}
        onComplete={() => setSelection(current => current?.stage === 'revealing' ? { ...current, stage: 'ready' } : current)}
        onClose={() => setSelection(null)}
      >
        <aside className="result-card">
          {selection.stage === 'ready' && <button className="close-result" onClick={() => setSelection(null)} aria-label="Закрыть карточку фильма">×</button>}
          <div className="result-content" key={result.id}>
            {(!cinema || result.poster) && <img key={result.id} className="result-poster" src={result.poster || `/posters/${result.id}.jpg`} alt={`Постер фильма «${result.title}»`} onError={event => { event.currentTarget.style.display = 'none' }} />}
            <div className="result-info">
              {!cinema && <div className="result-kicker">ВАШ ФИЛЬМ НА СЕГОДНЯ</div>}
              <h2>{result.title}</h2>
              {cinema ? <>
                {result.originalTitle && result.originalTitle !== result.title &&
                  <p className="cinema-original-title">{result.originalTitle}</p>}
                <div className="movie-meta">
                  {releaseYears(result)}{resultImdb && <> · <span>{resultImdb}</span></>}
                </div>
                {resultCategory && <p className="cinema-result-category">{resultCategory.title}</p>}
                {(result.ageRating || result.duration) && <p>{[result.ageRating, result.duration && `${result.duration} мин`].filter(Boolean).join(' · ')}</p>}
              </> : <div className="movie-meta">{[releaseYears(result), result.ageRating, result.duration && `${result.duration} мин`, resultImdb].filter(Boolean).join(' · ')}</div>}
              {result.description && <p>{result.description}</p>}
            </div>
          </div>
          <footer className="result-actions">
            <button className="other-button" onClick={anotherMovie} disabled={!cinema && !alternatives.length}>Смотрел</button>
          </footer>
        </aside>
      </ResultReveal>}
      {complete && !selection && <div className="completion"><h2>{cinema ? 'Нет доступных фильмов' : 'Все фильмы просмотрены!'}</h2><button onClick={reset}>Начать сначала</button></div>}
      {notice && <div className="notice">{notice}</div>}
    </div>
    <AnimatePresence>{historyOpen && <motion.div className="modal-backdrop history-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setHistoryOpen(false)}>
      <motion.section className="history-modal" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} onClick={event => event.stopPropagation()}>
        <button className="close-modal" onClick={() => setHistoryOpen(false)} aria-label="Закрыть">×</button>
        <h2>{cinema ? 'История фильмов' : 'История просмотров'}</h2>
        {selectedHistory.length ? wheelCategories.map(category => {
          const categoryHistory = selectedHistory.filter(movie => movie.category === category.id)
          return categoryHistory.length ? <section className="catalog-category" key={category.id}>
            <h3>{category.title}</h3>
            <ol>{categoryHistory.map(movie => <li key={movie.id}>{movie.title} <small>{releaseYears(movie)}{cinema && history.watched.includes(movie.id) && ' · просмотрен'}</small></li>)}</ol>
          </section> : null
        }) : <p>Пока ничего не выбрано.</p>}
        {cinema && <label className="cinema-repeat">
          <input type="checkbox" checked={history.avoidRepeats} onChange={event => updateHistory({ ...history, avoidRepeats: event.target.checked })} />
          Исключать повторные выпадения
        </label>}
        {canReset && <button className="clear-history" onClick={reset}>Очистить историю</button>}
      </motion.section>
    </motion.div>}</AnimatePresence>
    <AnimatePresence>{catalogOpen && <motion.div className="modal-backdrop catalog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCatalogOpen(false)}>
      <motion.section className="history-modal catalog-modal" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} onClick={event => event.stopPropagation()}>
        <button className="close-modal" onClick={() => setCatalogOpen(false)} aria-label="Закрыть список фильмов">×</button>
        <h2>Список фильмов</h2>
        <p className="catalog-summary">Отмечено: {markedIds.length} из {movies.length} · осталось {remaining.length}</p>
        <div className="catalog-content">
          {wheelCategories.map(category => {
            const categoryMovies = movies.filter(movie => movie.category === category.id)
            const categoryRemaining = categoryMovies.filter(movie => remaining.includes(movie)).length

            return <section className="catalog-category" key={category.id}>
              <h3>{category.title.replace(/\n/g, ' ')} <span>{categoryRemaining}/{categoryMovies.length}</span></h3>
              {categoryMovies.length ? <ul className="catalog-movies">
                {categoryMovies.map(movie => {
                  const watched = markedIds.includes(movie.id)
                  return <li
                    className={watched ? 'watched' : ''}
                    key={movie.id}
                    role="checkbox"
                    aria-checked={watched}
                    aria-label={`${watched ? 'Снять отметку' : 'Отметить'} «${movie.title}» как просмотренный`}
                    tabIndex={0}
                    onClick={() => toggleFilmStatus(movie.id)}
                    onKeyDown={event => {
                      if (event.key === ' ' || event.key === 'Enter') {
                        event.preventDefault()
                        toggleFilmStatus(movie.id)
                      }
                    }}
                  >
                    <span className="catalog-check" aria-hidden="true">{watched ? '✓' : ''}</span>
                    <span className="catalog-title">{movie.title}</span>
                    <small>{releaseYears(movie)}</small>
                  </li>
                })}
              </ul> : <p className="catalog-empty">В этой категории пока нет фильмов.</p>}
            </section>
          })}
        </div>
      </motion.section>
    </motion.div>}</AnimatePresence>
  </main>
}
