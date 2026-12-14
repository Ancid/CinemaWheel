import { motion } from 'framer-motion'
import { categories } from '../data/categories'

type FortuneWheelProps = {
  rotation: number
  spinning: boolean
  onAnimationComplete: () => void
}

const CENTER = 300
const SECTOR_RADIUS = 280
const RIM_RADIUS = 298
const BULB_RADIUS = 289
const anglePoint = (radius: number, degrees: number) => {
  const radians = degrees * Math.PI / 180
  return [CENTER + radius * Math.sin(radians), CENTER - radius * Math.cos(radians)] as const
}
const sectorPath = () => {
  const [x1, y1] = anglePoint(SECTOR_RADIUS, -22.5)
  const [x2, y2] = anglePoint(SECTOR_RADIUS, 22.5)
  return `M ${CENTER} ${CENTER} L ${x1} ${y1} A ${SECTOR_RADIUS} ${SECTOR_RADIUS} 0 0 1 ${x2} ${y2} Z`
}

const referenceIconAnchors = [
  [52, 58, 835, 267], // ёлка
  [54, 54, 692, 310], // снежинка
  [54, 54, 975, 292], // семья
  [58, 58, 1028, 433], // волшебная палочка
  [54, 58, 979, 575], // олень
  [84, 54, 835, 638], // шапка Санты
  [54, 54, 685, 572], // улыбка
  [61, 57, 640, 439], // хлопушка
] as const

function SectorIcon({ index }: { index: number }) {
  const [sourceWidth, sourceHeight, sourceCenterX, sourceCenterY] = referenceIconAnchors[index]
  const displaySize = 60
  const scale = Math.min(displaySize / sourceWidth, displaySize / sourceHeight)
  const imageX = 300 - sourceCenterX * scale
  const imageY = 104 - sourceCenterY * scale

  return <g clipPath={`url(#source-icon-crop-${index})`} aria-hidden="true">
    <image href="/Wheel.png" x={imageX} y={imageY} width={1672 * scale} height={941 * scale} filter="url(#reference-icon-white)" />
  </g>
}

function SectorSnowflake({ x, y, size = 8 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size / 10})`} className="fortune-snowflake">
    <path d="M0-10v20M-8.7-5l17.4 10M-8.7 5l17.4-10M0-10l-2.4 3m2.4-3 2.4 3M0 10l-2.4-3m2.4 3L2.4 7m-8.7-12 3.8.2m-3.8-.2 1.4 3.6m11.3 1.4-3.8.2m3.8-.2-1.4 3.6M-8.7 5l3.8-.2m-3.8.2 1.4-3.6M8.7 5l-3.8-.2m3.8.2-1.4-3.6" />
  </g>
}

export default function FortuneWheel({ rotation, spinning, onAnimationComplete }: FortuneWheelProps) {
  const lights = Array.from({ length: 40 }, (_, index) => {
    const [x, y] = anglePoint(BULB_RADIUS, index * 9)
    return { x, y, index }
  })

  return <motion.div
    className="fortune-wheel-rotor"
    animate={{ rotate: rotation }}
    transition={{ duration: spinning ? 4.7 : 0, ease: [0.08, 0.78, 0.12, 1] }}
    onAnimationComplete={onAnimationComplete}
  >
    <svg className="fortune-wheel-svg" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Колесо из восьми категорий">
      <defs>
        {categories.map((category, index) => <radialGradient id={`wheel-sector-${category.id}`} key={category.id} cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor={category.colors[0]} />
          <stop offset="100%" stopColor={category.colors[1]} />
        </radialGradient>)}
        <linearGradient id="wheel-gold-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff0ad"/><stop offset="24%" stopColor="#e9a43a"/><stop offset="48%" stopColor="#fff1b1"/><stop offset="72%" stopColor="#a85a18"/><stop offset="100%" stopColor="#ffe9a1"/>
        </linearGradient>
        <radialGradient id="wheel-center-glow"><stop stopColor="#fff4bc" stopOpacity=".24"/><stop offset="100%" stopColor="#fff4bc" stopOpacity="0"/></radialGradient>
        <filter id="reference-icon-white" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.8 1.8 1.8 0 -2.97" />
        </filter>
        {referenceIconAnchors.map((_, index) => <clipPath id={`source-icon-crop-${index}`} key={index} clipPathUnits="userSpaceOnUse">
          <rect x="264" y="68" width="72" height="72" />
        </clipPath>)}
      </defs>

      <circle cx={CENTER} cy={CENTER} r={RIM_RADIUS} fill="#703611" />
      <circle cx={CENTER} cy={CENTER} r="294" fill="url(#wheel-gold-rim)" />
      <circle cx={CENTER} cy={CENTER} r="284" fill="#9c5019" stroke="#fff0b3" strokeWidth="2" />
      <circle cx={CENTER} cy={CENTER} r="280" fill="#123d72" />

      {categories.map((category, index) => {
        const midAngle = index * 45
        return <g key={category.id} transform={`rotate(${midAngle} ${CENTER} ${CENTER})`}>
          <path d={sectorPath()} fill={`url(#wheel-sector-${category.id})`} stroke="#ffdf91" strokeWidth="2.5" />
          <path d={sectorPath()} fill="url(#wheel-center-glow)" />
          <SectorIcon index={index} />
          {category.title.split('\n').map((line, lineIndex) => <text key={lineIndex} x="300" y={145 + lineIndex * 17} textAnchor="middle" className="fortune-sector-label">{line}</text>)}
          <SectorSnowflake x={251} y={71} size={8} />
          <SectorSnowflake x={348} y={80} size={6} />
          <SectorSnowflake x={257} y={190} size={5} />
          <SectorSnowflake x={343} y={194} size={7} />
        </g>
      })}

      {lights.map(({ x, y, index }) => <g key={index}>
        <circle cx={x} cy={y} r="6.3" className={`fortune-bulb bulb-tone-${index % 3}`} />
        <circle cx={x} cy={y} r="2" fill="#fff" />
      </g>)}
      <circle cx={CENTER} cy={CENTER} r="47" fill="url(#wheel-gold-rim)" stroke="#fff0ad" strokeWidth="2" />
      <circle cx={CENTER} cy={CENTER} r="37" fill="#a91724" stroke="#f7b64d" strokeWidth="2" />
    </svg>
  </motion.div>
}
