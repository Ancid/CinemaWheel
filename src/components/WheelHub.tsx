import { WHEEL_CENTER } from '../data/wheelGeometry'

export default function WheelHub({ cinema }: { cinema: boolean }) {
  if (cinema) return <svg className="wheel-center-overlay cinema-wheel-hub" viewBox="0 0 600 600" aria-hidden="true">
    <image href="/cinema/hub.webp" x={WHEEL_CENTER.x - 53} y={WHEEL_CENTER.y - 53} width="106" height="106" />
  </svg>

  const cameraScale = 0.78
  const cameraSourceCenter = { x: 837, y: 467 }

  return <svg className="wheel-center-overlay" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>
      <filter id="wheel-hub-camera-white" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.8 1.8 1.8 0 -2.97" />
      </filter>
      <clipPath id="wheel-hub-camera-clip" clipPathUnits="userSpaceOnUse">
        <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r="31" />
      </clipPath>
      <linearGradient id="wheel-hub-gold-rim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff0ad"/><stop offset="24%" stopColor="#e9a43a"/><stop offset="48%" stopColor="#fff1b1"/><stop offset="72%" stopColor="#a85a18"/><stop offset="100%" stopColor="#ffe9a1"/>
      </linearGradient>
    </defs>
    <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r="47" fill="url(#wheel-hub-gold-rim)" stroke="#fff0ad" strokeWidth="2" />
    <circle cx={WHEEL_CENTER.x} cy={WHEEL_CENTER.y} r="37" fill="#a91724" stroke="#f7b64d" strokeWidth="2" />
    <g clipPath="url(#wheel-hub-camera-clip)">
      <image href="/Wheel.png" x={WHEEL_CENTER.x - cameraSourceCenter.x * cameraScale} y={WHEEL_CENTER.y - cameraSourceCenter.y * cameraScale} width={1672 * cameraScale} height={941 * cameraScale} filter="url(#wheel-hub-camera-white)" />
    </g>
  </svg>
}
