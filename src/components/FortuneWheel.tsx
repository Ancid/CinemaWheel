import { motion } from 'framer-motion'
import { wheelCategories } from '../data/wheelCategories'
import { WHEEL_CENTER } from '../data/wheelGeometry'
import sectorArtwork from '../assets/wheel-sectors.png'

type FortuneWheelProps = {
  rotation: number
  spinning: boolean
  onAnimationComplete: () => void
}

const SECTOR_RADIUS = 280
const RIM_RADIUS = 298
const BULB_RADIUS = 289
const SECTOR_COUNT = 6
const SECTOR_ANGLE = 360 / SECTOR_COUNT
const HALF_SECTOR_ANGLE = SECTOR_ANGLE / 2
const anglePoint = (radius: number, degrees: number) => {
  const radians = degrees * Math.PI / 180
  return [WHEEL_CENTER.x + radius * Math.sin(radians), WHEEL_CENTER.y - radius * Math.cos(radians)] as const
}
const sectorPath = () => {
  const [x1, y1] = anglePoint(SECTOR_RADIUS, -HALF_SECTOR_ANGLE)
  const [x2, y2] = anglePoint(SECTOR_RADIUS, HALF_SECTOR_ANGLE)
  return `M ${WHEEL_CENTER.x} ${WHEEL_CENTER.y} L ${x1} ${y1} A ${SECTOR_RADIUS} ${SECTOR_RADIUS} 0 0 1 ${x2} ${y2} Z`
}
function titleArcPath(radius: number, halfAngle: number) {
  const [startX, startY] = anglePoint(radius, -halfAngle)
  const [endX, endY] = anglePoint(radius, halfAngle)
  return `M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`
}

export default function FortuneWheel({ rotation, spinning, onAnimationComplete }: FortuneWheelProps) {
  const lights = Array.from({ length: 40 }, (_, index) => {
    const [x, y] = anglePoint(BULB_RADIUS, index * 9)
    return { x, y, index }
  })

  return <div className="fortune-wheel-stage">
    <svg className="fortune-wheel-svg fortune-wheel-static" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="wheel-gold-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff0ad"/><stop offset="24%" stopColor="#e9a43a"/><stop offset="48%" stopColor="#fff1b1"/><stop offset="72%" stopColor="#a85a18"/><stop offset="100%" stopColor="#ffe9a1"/>
        </linearGradient>
      </defs>
      <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r={RIM_RADIUS} fill="#703611" />
      <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r="294" fill="url(#wheel-gold-rim)" />
      <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r="284" fill="#9c5019" stroke="#fff0b3" strokeWidth="2" />
      <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r="280" fill="#123d72" />
      {lights.map(({ x, y, index }) => <g key={index}>
        <circle cx={x} cy={y} r="6.3" className={`fortune-bulb bulb-tone-${index % 3}`} />
        <circle cx={x} cy={y} r="2" fill="#fff" />
      </g>)}
    </svg>

    <motion.div
      className="fortune-wheel-rotor"
      animate={{ rotate: rotation }}
      transition={{ duration: spinning ? 4.7 : 0, ease: [0.08, 0.78, 0.12, 1] }}
      onAnimationComplete={onAnimationComplete}
    >
      <svg className="fortune-wheel-svg" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Колесо из шести категорий">
      <defs>
        {wheelCategories.map(category => <radialGradient id={`wheel-sector-${category.id}`} key={category.id} cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor={category.colors[0]} />
          <stop offset="100%" stopColor={category.colors[1]} />
        </radialGradient>)}
        <clipPath id="wheel-sector-clip"><path d={sectorPath()} /></clipPath>
        {wheelCategories.map(category => <path id={`wheel-title-arc-${category.id}`} key={category.id} d={titleArcPath(235, 25)} />)}
      </defs>

      {wheelCategories.map((category, index) => {
        const midAngle = index * SECTOR_ANGLE
        return <g key={category.id} transform={`rotate(${midAngle} ${WHEEL_CENTER.x} ${WHEEL_CENTER.y})`}>
          <g clipPath="url(#wheel-sector-clip)">
            <path d={sectorPath()} fill={`url(#wheel-sector-${category.id})`} />
            <g transform={`rotate(${-midAngle} ${WHEEL_CENTER.x} ${WHEEL_CENTER.y})`}>
              <image href={sectorArtwork} x={WHEEL_CENTER.x - SECTOR_RADIUS} y={WHEEL_CENTER.y - SECTOR_RADIUS} width={2 * SECTOR_RADIUS} height={2 * SECTOR_RADIUS} />
            </g>
            <path d={sectorPath()} fill={`url(#wheel-sector-${category.id})`} opacity=".18" />
          </g>
          <text textAnchor="middle" className="fortune-sector-label">
            <textPath href={`#wheel-title-arc-${category.id}`} startOffset="50%">{category.title}</textPath>
          </text>
        </g>
      })}

      {Array.from({ length: SECTOR_COUNT }, (_, index) => {
        const [x, y] = anglePoint(SECTOR_RADIUS, -HALF_SECTOR_ANGLE + index * SECTOR_ANGLE)
        return <path key={index} d={`M ${WHEEL_CENTER.x} ${WHEEL_CENTER.y} L ${x} ${y}`} fill="none" stroke="#f5d99e" strokeWidth="1.7" />
      })}
      </svg>
    </motion.div>
  </div>
}
