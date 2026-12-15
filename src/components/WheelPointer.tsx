export default function WheelPointer({ cinema }: { cinema: boolean }) {
  return <div className="wheel-pointer" aria-hidden="true">
    <svg viewBox="0 0 64 82" preserveAspectRatio="xMidYMin meet">
      {cinema ? <>
        <defs>
          <linearGradient id="cinema-pointer-gold" x2=".27" y2="1">
            <stop stopColor="#fff0bc"/><stop offset=".36" stopColor="#ffc267"/><stop offset="1" stopColor="#9b4518"/>
          </linearGradient>
          <linearGradient id="cinema-pointer-red" x2=".36" y2="1">
            <stop stopColor="#fa6140"/><stop offset=".46" stopColor="#a4151c"/><stop offset="1" stopColor="#530c15"/>
          </linearGradient>
        </defs>
        <path d="M8 5h48q6 0 3 6L35 53q-3 5-6 0L5 11Q2 5 8 5Z" fill="url(#cinema-pointer-red)" stroke="url(#cinema-pointer-gold)" strokeWidth="4" />
        <circle cx="32" cy="19" r="5.6" fill="url(#cinema-pointer-gold)" stroke="#b65c21" strokeWidth="1" />
      </> : <>
      <path d="M4 3h56L32 78z" fill="#d92628" stroke="#ffe49b" strokeWidth="3" />
      <circle cx="32" cy="16" r="6" fill="#ffda74" stroke="#9b541c" strokeWidth="2" />
      </>}
    </svg>
  </div>
}
