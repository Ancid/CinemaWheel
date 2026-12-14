export default function WheelPointer() {
  return <div className="wheel-pointer" aria-hidden="true">
    <svg viewBox="0 0 64 82" preserveAspectRatio="xMidYMin meet">
      <path d="M4 3h56L32 78z" fill="#d92628" stroke="#ffe49b" strokeWidth="3" />
      <circle cx="32" cy="16" r="6" fill="#ffda74" stroke="#9b541c" strokeWidth="2" />
    </svg>
  </div>
}
