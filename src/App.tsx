import { useMemo, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import movieData from './data/movies.json'
import { wheelCategories } from './data/wheelCategories'
import type { Movie } from './types'
import FortuneWheel from './components/FortuneWheel'
import WheelPointer from './components/WheelPointer'
import WheelHub from './components/WheelHub'

const movies = movieData as Movie[]
const historyKey = 'christmas-movie-wheel-used-v1'
const readUsed = () => { try { const saved: unknown = JSON.parse(localStorage.getItem(historyKey) || '[]'); return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string' && movies.some(movie => movie.id === id)) : [] } catch { return [] } }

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
  const [used, setUsed] = useState(readUsed)
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [pendingMovie, setPendingMovie] = useState<Movie | null>(null)
  const [result, setResult] = useState<Movie | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const remaining = useMemo(() => movies.filter(movie => !used.includes(movie.id)), [used])
  const availableCategories = wheelCategories.filter(category => remaining.some(movie => movie.category === category.id))
  const complete = movies.length > 0 && remaining.length === 0
  const selectedHistory = used.map(id => movies.find(movie => movie.id === id)).filter((movie): movie is Movie => !!movie)

  function remember(movie: Movie) {
    const next = [...used, movie.id]
    localStorage.setItem(historyKey, JSON.stringify(next))
    setUsed(next)
    setResult(movie)
  }

  function toggleWatched(movieId: string) {
    const next = used.includes(movieId)
      ? used.filter(id => id !== movieId)
      : [...used, movieId]
    localStorage.setItem(historyKey, JSON.stringify(next))
    setUsed(next)
  }

  function spin() {
    if (spinning || !availableCategories.length) return
    setNotice('')
    setResult(null)
    const category = availableCategories[Math.floor(Math.random() * availableCategories.length)]
    const options = remaining.filter(movie => movie.category === category.id)
    const movie = options[Math.floor(Math.random() * options.length)]
    if (!movie) return

    const index = wheelCategories.findIndex(item => item.id === category.id)
    const targetAngle = (360 - index * 60) % 360
    const currentAngle = ((rotation % 360) + 360) % 360
    const extraRotation = (targetAngle - currentAngle + 360) % 360

    setPendingMovie(movie)
    setSpinning(true)
    setRotation(rotation + 5 * 360 + extraRotation)
  }

  function finishSpin() {
    if (!pendingMovie) return
    remember(pendingMovie)
    setPendingMovie(null)
    setSpinning(false)
  }

  function anotherMovie() {
    if (!result) return
    const options = remaining.filter(movie => movie.category === result.category)
    if (!options.length) { setNotice('В этой категории больше нет фильмов. Крутите колесо снова.'); return }
    remember(options[Math.floor(Math.random() * options.length)])
  }

  function reset() {
    if (!window.confirm('Очистить историю просмотренных фильмов?')) return
    localStorage.removeItem(historyKey)
    setUsed([])
    setResult(null)
    setHistoryOpen(false)
    setCatalogOpen(false)
    setNotice('')
  }

  return <main className="page">
    <div className="artboard">
      <img className="artwork" src="/Wheel.png" alt="Новогодняя иллюстрация с Дедом Морозом, Снегурочкой и эльфами" />
      <Snowfall />
      <section className="wheel-position" aria-label="Интерактивное колесо выбора фильма">
        <div className="wheel-mask" aria-hidden="true" />
        <FortuneWheel rotation={rotation} spinning={spinning} onAnimationComplete={finishSpin} />
        <WheelHub />
        <WheelPointer />
      </section>
      <button className="spin-button" onClick={spin} disabled={spinning || complete || movies.length === 0} aria-label="Крутить колесо">
        <span className="button-play">▶</span>{spinning ? 'КРУТИМ КОЛЕСО…' : 'КРУТИТЬ КОЛЕСО'}
      </button>
      <div className="status">{spinning ? 'Колесо выбирает фильм…' : movies.length ? `Осталось фильмов: ${remaining.length}` : 'Добавьте семейные фильмы в каталог'}</div>
      <AnimatePresence>{result && !spinning && <motion.aside className="result-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <button className="close-result" onClick={() => setResult(null)} aria-label="Закрыть карточку фильма">×</button>
        <div className="result-content">
          {result.poster && <img key={result.id} className="result-poster" src={result.poster} alt={`Постер фильма «${result.title}»`} onError={event => { event.currentTarget.style.display = 'none' }} />}
          <div className="result-info">
            <div className="result-kicker">ВАШ ФИЛЬМ НА СЕГОДНЯ</div>
            <h2>{result.title}</h2>
            <div className="movie-meta">{[result.year, result.ageRating, result.duration && `${result.duration} мин`, result.imdbRating && `IMDb ${result.imdbRating}`].filter(Boolean).join(' · ')}</div>
            {result.description && <p>{result.description}</p>}
            <button className="other-button" onClick={anotherMovie} disabled={!remaining.some(movie => movie.category === result.category)}>Смотрел</button>
          </div>
        </div>
      </motion.aside>}</AnimatePresence>
      {complete && <div className="completion"><h2>Все фильмы просмотрены!</h2><button onClick={reset}>Начать сначала</button></div>}
      {notice && <div className="notice">{notice}</div>}
    </div>
    <div className="toolbar">
      <button onClick={() => setHistoryOpen(true)}>История <span>{used.length}</span></button>
      <button onClick={() => setCatalogOpen(true)}>Фильмы <span>{remaining.length}</span></button>
      {used.length > 0 && <button onClick={reset}>Сбросить</button>}
    </div>
    <AnimatePresence>{historyOpen && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setHistoryOpen(false)}>
      <motion.section className="history-modal" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} onClick={event => event.stopPropagation()}>
        <button className="close-modal" onClick={() => setHistoryOpen(false)} aria-label="Закрыть">×</button>
        <h2>История просмотров</h2>
        {selectedHistory.length ? wheelCategories.map(category => {
          const categoryHistory = selectedHistory.filter(movie => movie.category === category.id)
          return categoryHistory.length ? <section className="catalog-category" key={category.id}>
            <h3>{category.title}</h3>
            <ol>{categoryHistory.map(movie => <li key={movie.id}>{movie.title} <small>{movie.year}</small></li>)}</ol>
          </section> : null
        }) : <p>Пока ничего не выбрано.</p>}
        {used.length > 0 && <button className="clear-history" onClick={reset}>Очистить историю</button>}
      </motion.section>
    </motion.div>}</AnimatePresence>
    <AnimatePresence>{catalogOpen && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCatalogOpen(false)}>
      <motion.section className="history-modal catalog-modal" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} onClick={event => event.stopPropagation()}>
        <button className="close-modal" onClick={() => setCatalogOpen(false)} aria-label="Закрыть список фильмов">×</button>
        <h2>Список фильмов</h2>
        <p className="catalog-summary">Отмечено: {used.length} из {movies.length} · осталось {remaining.length}</p>
        <div className="catalog-content">
          {wheelCategories.map(category => {
            const categoryMovies = movies.filter(movie => movie.category === category.id)
            const categoryRemaining = categoryMovies.filter(movie => !used.includes(movie.id)).length

            return <section className="catalog-category" key={category.id}>
              <h3>{category.title.replace(/\n/g, ' ')} <span>{categoryRemaining}/{categoryMovies.length}</span></h3>
              {categoryMovies.length ? <ul className="catalog-movies">
                {categoryMovies.map(movie => {
                  const watched = used.includes(movie.id)
                  return <li
                    className={watched ? 'watched' : ''}
                    key={movie.id}
                    role="checkbox"
                    aria-checked={watched}
                    aria-label={`${watched ? 'Снять отметку' : 'Отметить'} «${movie.title}» как просмотренный`}
                    tabIndex={0}
                    onClick={() => toggleWatched(movie.id)}
                    onKeyDown={event => {
                      if (event.key === ' ' || event.key === 'Enter') {
                        event.preventDefault()
                        toggleWatched(movie.id)
                      }
                    }}
                  >
                    <span className="catalog-check" aria-label={watched ? 'Уже выпадал' : 'Ещё не выпадал'}>{watched ? '✓' : ''}</span>
                    <span className="catalog-title">{movie.title}</span>
                    <small>{movie.year}</small>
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
