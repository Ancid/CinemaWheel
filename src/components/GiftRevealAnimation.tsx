import { useState, type AnimationEvent, type CSSProperties, type ReactNode } from 'react'
import './gift-reveal.css'

type RevealProps = {
  status: 'idle' | 'playing' | 'completed'
  onComplete: () => void
  children: ReactNode
}

type PlayingPhase = 'entering' | 'anticipation' | 'opening' | 'revealing'

const giftBase = '/family/gift-base.webp'

function GiftBox() {
  return <>
    <div className="gift-art gift-box-interior" aria-hidden="true">
      <img className="gift-base" src={giftBase} alt="" draggable={false} />
    </div>
    <div className="gift-art gift-box-foreground" aria-hidden="true">
      <img className="gift-base" src={giftBase} alt="" draggable={false} />
      <img className="gift-lid" src="/family/gift-lid.webp" alt="" draggable={false} />
    </div>
  </>
}

function GiftParticles() {
  return <svg className="gift-particle-layer" viewBox="0 0 300 240" aria-hidden="true">
    <g className="gift-particles" transform="translate(149 105)">
      {Array.from({ length: 14 }, (_, i) => {
        const angle = Math.PI * ((i * 11) % 14) / 13
        const style = {
          '--dx': `${Math.cos(angle) * (92 + i % 4 * 16)}px`,
          '--dy': `${-28 - Math.sin(angle) * (64 + i % 5 * 18)}px`,
          '--life': `${660 + i % 7 * 85}ms`,
          '--delay': `${980 + (i % 6) * 55}ms`,
        } as CSSProperties
        return <g className="gift-spark" key={i} style={style}>
          <g transform={`scale(${.31 + i % 7 * .065})`}>
            {i % 7 === 0 ? <path d="M0-9V9M-8-5 8 5M-8 5 8-5m-10-2 2 2 2-2m-4 14 2-2 2 2" fill="none" stroke="#fff3d1" strokeWidth="1.5"/>
              : i % 3 === 0 ? <circle r="4" fill="#ffe4a0"/>
              : <path d="m0-10 2.2 7.8L10 0 2.2 2.2 0 10l-2.2-7.8L-10 0l7.8-2.2Z" fill="#ffe4a0"/>}
          </g>
        </g>
      })}
    </g>
  </svg>
}

export default function GiftRevealAnimation({ status, onComplete, children }: RevealProps) {
  const [phase, setPhase] = useState<PlayingPhase>('entering')
  const playing = status === 'playing'
  const stage = playing ? phase : status

  function trackPhase(event: AnimationEvent<HTMLDivElement>) {
    if (!playing) return
    switch (event.animationName) {
      case 'gift-rock': setPhase('anticipation'); break
      case 'gift-open': setPhase('opening'); break
      case 'gift-rise': setPhase('revealing'); break
    }
  }

  return <>
    {playing && <div className="gift-scrim" aria-hidden="true"/>}
    <div className="result-slot" data-phase={stage} data-playing={playing || undefined}
      onAnimationStart={trackPhase} onAnimationEnd={event => {
        if (playing && (event.animationName === 'gift-finish' || event.animationName === 'gift-reduced')) onComplete()
      }}
      hidden={status === 'idle'}>
      {status !== 'completed' && <GiftBox />}
      <div className="gift-card-layer" inert={status !== 'completed'}>
        <div className="gift-card-face">{children}</div>
        {playing && <div className="gift-card-back" aria-hidden="true" />}
      </div>
      {playing && <GiftParticles/>}
    </div>
  </>
}
