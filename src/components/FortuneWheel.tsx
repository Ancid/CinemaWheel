import { motion } from 'framer-motion'
import { cinemaCategories } from '../data/cinema'
import { wheelCategories } from '../data/wheelCategories'
import { WHEEL_CENTER } from '../data/wheelGeometry'
import sectorArtwork from '../assets/wheel-sectors.png'

type FortuneWheelProps = {
  cinema: boolean
  rotation: number
  spinning: boolean
  onAnimationComplete: () => void
}

const SECTOR_RADIUS = 268
const RIM_RADIUS = 298
const BULB_RADIUS = 282
const SECTOR_COUNT = 6
const SECTOR_ANGLE = 360 / SECTOR_COUNT
const HALF_SECTOR_ANGLE = SECTOR_ANGLE / 2
const CINEMA_TITLE_RADII = [234, 205]
const anglePoint = (radius: number, degrees: number) => {
  const radians = degrees * Math.PI / 180
  return [WHEEL_CENTER.x + radius * Math.sin(radians), WHEEL_CENTER.y - radius * Math.cos(radians)] as const
}
const sectorPath = (radius: number) => {
  const [x1, y1] = anglePoint(radius, -HALF_SECTOR_ANGLE)
  const [x2, y2] = anglePoint(radius, HALF_SECTOR_ANGLE)
  return `M ${WHEEL_CENTER.x} ${WHEEL_CENTER.y} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`
}
function titleArcPath(radius: number, halfAngle: number) {
  const [startX, startY] = anglePoint(radius, -halfAngle)
  const [endX, endY] = anglePoint(radius, halfAngle)
  return `M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`
}

export default function FortuneWheel({ cinema, rotation, spinning, onAnimationComplete }: FortuneWheelProps) {
  const path = sectorPath(SECTOR_RADIUS)
  const categories = cinema ? cinemaCategories : wheelCategories
  const lights = Array.from({ length: 40 }, (_, index) => {
    const [x, y] = anglePoint(BULB_RADIUS, index * 9)
    return { x, y, index }
  })

  return <div className="fortune-wheel-stage">
    <svg className="fortune-wheel-svg fortune-wheel-static" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="wheel-rim-depth" x1="0" y1="0" x2=".28" y2="1">
          <stop stopColor="#ffdc8a"/><stop offset=".18" stopColor="#a34b15"/><stop offset=".37" stopColor="#ffad46"/>
          <stop offset=".57" stopColor="#7e3010"/><stop offset=".83" stopColor="#df7925"/><stop offset="1" stopColor="#53220e"/>
        </linearGradient>
      </defs>
      <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r={RIM_RADIUS} fill="#7b3014" stroke="#bc7039" strokeWidth="1.2" />
      <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r="295" fill="url(#wheel-rim-depth)" stroke="#ffca78" strokeWidth="2" />
      <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r="291" fill="none" stroke="#f59a4c" strokeWidth="1.5" />
      <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r="271" fill="#260d0a" stroke="#ffe0a2" strokeWidth="2.5" />
      {lights.map(({ x, y, index }) => {
        const small = index % 2 !== 0
        return <g key={index}>
          <circle cx={x} cy={y} r={small ? 3.2 : 6.3} className={small ? 'fortune-rim-stud' : 'fortune-bulb'} />
          <circle cx={x} cy={y} r={small ? 1 : 2} fill="#fff" />
        </g>
      })}
    </svg>

    <motion.div
      className="fortune-wheel-rotor"
      animate={{ rotate: rotation }}
      transition={{ duration: spinning ? 4.7 : 0, ease: [0.08, 0.78, 0.12, 1] }}
      onAnimationComplete={onAnimationComplete}
    >
      <svg className="fortune-wheel-svg" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Колесо из шести категорий">
      <defs>
        {categories.map(category => <radialGradient id={`wheel-sector-${category.id}`} key={category.id} cx="50%" cy={cinema ? "55%" : "42%"} r="72%">
          <stop offset="0%" stopColor={category.colors[0]} />
          <stop offset="100%" stopColor={category.colors[1]} />
        </radialGradient>)}
        <clipPath id="wheel-sector-clip"><path d={path} /></clipPath>
        <path id="wheel-title-arc-mobile" d={titleArcPath(228, 28)} />
        {cinema ? CINEMA_TITLE_RADII.map((radius, index) =>
          <path id={`cinema-title-arc-${index}`} key={radius} d={titleArcPath(radius, 28)} />
        ) : wheelCategories.map(category => <path id={`wheel-title-arc-${category.id}`} key={category.id} d={titleArcPath(235, 25)} />)}
      </defs>

      {categories.map((category, index) => {
        const midAngle = index * SECTOR_ANGLE
        return <g key={category.id} transform={`rotate(${midAngle} ${WHEEL_CENTER.x} ${WHEEL_CENTER.y})`}>
          {'artwork' in category ? <>
            <path d={path} fill={`url(#wheel-sector-${category.id})`} />
            <image href={`/cinema/${category.artwork}.webp`} x={WHEEL_CENTER.x - 62} y="115" width="124" height="112" />
            <text textAnchor="middle" className="fortune-sector-label fortune-sector-label-full" style={{ fontSize: category.fontSize }}>
              {category.lines.map((line, lineIndex) => <textPath
                key={line}
                href={`#cinema-title-arc-${lineIndex}`}
                startOffset="50%"
              >{line}</textPath>)}
            </text>
          </> : <>
            <g clipPath="url(#wheel-sector-clip)">
              <path d={path} fill={`url(#wheel-sector-${category.id})`} />
              <g transform={`rotate(${-midAngle} ${WHEEL_CENTER.x} ${WHEEL_CENTER.y})`}>
                <image href={sectorArtwork} x={WHEEL_CENTER.x - SECTOR_RADIUS} y={WHEEL_CENTER.y - SECTOR_RADIUS} width={2 * SECTOR_RADIUS} height={2 * SECTOR_RADIUS} />
              </g>
              <path d={path} fill={`url(#wheel-sector-${category.id})`} opacity=".18" />
            </g>
            <text textAnchor="middle" className="fortune-sector-label fortune-sector-label-full">
              <textPath href={`#wheel-title-arc-${category.id}`} startOffset="50%">{category.title}</textPath>
            </text>
          </>}
          <text textAnchor="middle" className="fortune-sector-label fortune-sector-label-mobile">
            <textPath href="#wheel-title-arc-mobile" startOffset="50%">{category.mobileTitle}</textPath>
          </text>
        </g>
      })}

      {Array.from({ length: SECTOR_COUNT }, (_, index) => {
        const [x, y] = anglePoint(SECTOR_RADIUS, -HALF_SECTOR_ANGLE + index * SECTOR_ANGLE)
        return <path key={index} d={`M ${WHEEL_CENTER.x} ${WHEEL_CENTER.y} L ${x} ${y}`} fill="none" stroke={cinema ? "#e5aa5e" : "#f5d99e"} strokeWidth={cinema ? "2.3" : "1.7"} />
      })}
      </svg>
    </motion.div>
  </div>
}
