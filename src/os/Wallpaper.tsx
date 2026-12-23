/** The XP look's backdrop: Tampa Bay, with the Sunshine Skyway on the horizon. */
export function Bay({ dusk }: { dusk: boolean }) {
  const c = dusk
    ? { s1: '#2b2a5e', s2: '#b65f7d', s3: '#ffc07a', w1: '#c9788a', w2: '#3c3566', h1: '#3d5a45', h2: '#182c2a', cloud: '#ffb59a', stone: '#4c4066' }
    : { s1: '#2f78d8', s2: '#7db8f2', s3: '#dcefff', w1: '#7cc4d8', w2: '#2f86b0', h1: '#8ccb4a', h2: '#3f8a2a', cloud: '#ffffff', stone: '#8ba6bd' }
  const cables = Array.from({ length: 9 }, (_, i) => 12 + i * 11)
  return (
    <svg className="bay" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.s1} /><stop offset=".65" stopColor={c.s2} /><stop offset="1" stopColor={c.s3} /></linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.w1} /><stop offset="1" stopColor={c.w2} /></linearGradient>
        <linearGradient id="hill" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stopColor={c.h1} /><stop offset="1" stopColor={c.h2} /></linearGradient>
        <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>
      <rect width="1600" height="560" fill="url(#sky)" />
      <g fill={c.cloud} filter="url(#soft)" opacity={dusk ? 0.45 : 0.9}>
        <ellipse cx="1080" cy="150" rx="190" ry="30" /><ellipse cx="1150" cy="118" rx="100" ry="34" /><ellipse cx="1010" cy="132" rx="70" ry="24" />
        <ellipse cx="420" cy="230" rx="170" ry="22" /><ellipse cx="480" cy="206" rx="80" ry="26" />
        <ellipse cx="1430" cy="330" rx="150" ry="18" /><ellipse cx="760" cy="380" rx="200" ry="14" />
      </g>
      <rect y="545" width="1600" height="355" fill="url(#sea)" />
      <g stroke={c.stone} fill="none">
        <path d="M560 545Q1040 470 1600 540" strokeWidth="7" />
        {[600, 660, 720, 780, 840, 1240, 1300, 1360, 1420, 1480, 1540].map((x) => <path key={x} d={`M${x} 548V${516 - Math.max(0, 14 - Math.abs(x - 1040) / 34)}`} strokeWidth="4" />)}
        {[950, 1130].map((x) => <path key={x} d={`M${x} 550V352`} strokeWidth="8" />)}
      </g>
      <g stroke="#f2c230" strokeWidth="2">
        {[950, 1130].flatMap((x) => cables.flatMap((d) => [-1, 1].map((k) => <path key={`${x}${d}${k}`} d={`M${x} ${352 + (110 - d) * 0.75}L${x + (k * d * 0.82)} 506`} />)))}
      </g>
      <path d="M0 690C260 560 560 590 840 680S1360 800 1600 700V900H0z" fill="url(#hill)" />
      <path d="M0 800C420 700 900 860 1600 790V900H0z" fill={c.h2} opacity=".35" />
    </svg>
  )
}
