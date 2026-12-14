export default function WheelHub() {
  const cameraScale = 0.78
  const cameraSourceCenter = { x: 837, y: 467 }

  return <svg className="wheel-center-overlay" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>
      <filter id="wheel-hub-camera-white" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.8 1.8 1.8 0 -2.97" />
      </filter>
      <clipPath id="wheel-hub-camera-clip" clipPathUnits="userSpaceOnUse">
        <circle cx="300" cy="300" r="31" />
      </clipPath>
    </defs>
    <g clipPath="url(#wheel-hub-camera-clip)">
      <image href="/Wheel.png" x={300 - cameraSourceCenter.x * cameraScale} y={300 - cameraSourceCenter.y * cameraScale} width={1672 * cameraScale} height={941 * cameraScale} filter="url(#wheel-hub-camera-white)" />
    </g>
  </svg>
}
