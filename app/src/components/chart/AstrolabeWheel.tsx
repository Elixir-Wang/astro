import type { CSSProperties } from 'react'
import { EARTHLY_BRANCHES, getAstrolabePoint } from './astrolabeGeometry'

interface AstrolabePalace {
  branch: string
  name: string
  majorStars: Array<{ name: string }>
}

interface AstrolabeWheelProps {
  palaces: AstrolabePalace[]
}

const DECORATIVE_STARS = [
  [46, 66], [82, 39], [122, 55], [160, 30], [203, 48], [252, 67], [286, 113],
  [276, 183], [258, 246], [212, 277], [162, 292], [112, 276], [64, 248], [37, 190],
  [51, 132], [102, 102], [220, 104], [232, 218], [88, 214], [176, 86], [143, 238],
]

function getBranchStyle(branch: string): CSSProperties {
  const index = EARTHLY_BRANCHES.indexOf(branch)
  const angle = (index * 30 - 90) * (Math.PI / 180)

  return {
    left: `${50 + Math.cos(angle) * 39}%`,
    top: `${50 + Math.sin(angle) * 39}%`,
  }
}

export function AstrolabeWheel({ palaces }: AstrolabeWheelProps) {
  const networkPoints = EARTHLY_BRANCHES.map((branch, index) => {
    const palace = palaces.find((item) => item.branch === branch)
    const radius = 52 + ((palace?.majorStars.length || 0) * 8 + index * 7) % 42
    return getAstrolabePoint(branch, 160, radius)
  })
  const innerPoints = EARTHLY_BRANCHES.map((branch, index) => (
    getAstrolabePoint(branch, 160, 34 + (index % 3) * 7)
  ))
  const networkPolygon = networkPoints.map((point) => `${point.x},${point.y}`).join(' ')
  const innerPolygon = innerPoints.map((point) => `${point.x},${point.y}`).join(' ')

  return (
    <div className="relative h-[210px] w-[210px] sm:h-[225px] sm:w-[225px] lg:h-[242px] lg:w-[242px]">
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 320 320" aria-label="紫微斗数星盘">
        <defs>
          <radialGradient id="astrolabe-space" cx="50%" cy="50%" r="58%">
            <stop offset="0%" stopColor="#40327d" stopOpacity="0.42" />
            <stop offset="52%" stopColor="#161943" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#070b22" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="palace-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff0a0" />
            <stop offset="48%" stopColor="#e8a62f" />
            <stop offset="100%" stopColor="#9c5611" />
          </linearGradient>
          <filter id="astrolabe-glow">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="palace-shadow">
            <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#f4b73f" floodOpacity="0.42" />
          </filter>
        </defs>

        <circle cx="160" cy="160" r="150" fill="url(#astrolabe-space)" />
        {[132, 116, 98, 80, 60, 42].map((radius, index) => (
          <circle
            key={radius}
            cx="160"
            cy="160"
            r={radius}
            fill="none"
            stroke={index % 2 === 0 ? 'rgba(212,175,55,0.24)' : 'rgba(130,105,215,0.26)'}
            strokeWidth={index === 0 ? 1.1 : 0.8}
          />
        ))}

        {EARTHLY_BRANCHES.map((branch) => {
          const outerPoint = getAstrolabePoint(branch, 160, 132)
          const innerPoint = getAstrolabePoint(branch, 160, 42)
          return (
            <line
              key={branch}
              x1={innerPoint.x}
              y1={innerPoint.y}
              x2={outerPoint.x}
              y2={outerPoint.y}
              stroke="rgba(127,103,210,0.24)"
              strokeWidth="0.7"
            />
          )
        })}

        {DECORATIVE_STARS.map(([x, y], index) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r={index % 5 === 0 ? 1.5 : 0.8}
            fill={index % 4 === 0 ? '#f6cf63' : '#8d78dd'}
            opacity={index % 3 === 0 ? 0.9 : 0.55}
          />
        ))}

        <polygon points={networkPolygon} fill="rgba(76,55,145,0.08)" stroke="rgba(230,177,59,0.55)" strokeWidth="1" />
        <polygon points={innerPolygon} fill="none" stroke="rgba(139,106,226,0.72)" strokeWidth="0.9" />

        {networkPoints.map((point, index) => {
          const linkedPoint = networkPoints[(index + 4) % networkPoints.length]
          const innerPoint = innerPoints[(index + 7) % innerPoints.length]
          return (
            <g key={EARTHLY_BRANCHES[index]}>
              <line x1={point.x} y1={point.y} x2={linkedPoint.x} y2={linkedPoint.y} stroke="rgba(218,168,57,0.3)" strokeWidth="0.7" />
              <line x1={point.x} y1={point.y} x2={innerPoint.x} y2={innerPoint.y} stroke="rgba(132,100,220,0.42)" strokeWidth="0.7" />
              <circle cx={point.x} cy={point.y} r="2.3" fill="#e9b63f" filter="url(#astrolabe-glow)" />
              <circle cx={innerPoints[index].x} cy={innerPoints[index].y} r="1.4" fill="#9d7ff1" />
            </g>
          )
        })}

        <g filter="url(#palace-shadow)">
          <path d="M121 176h78l-7 13h-64l-7-13Z" fill="url(#palace-gold)" opacity="0.9" />
          <path d="M127 169h66l-5 9h-56l-5-9Z" fill="url(#palace-gold)" />
          <path d="M134 151h52v18h-52z" fill="#bb6b1c" stroke="#f6c54b" strokeWidth="1" />
          <path d="M140 140h40v12h-40z" fill="#d98c25" stroke="#ffd567" strokeWidth="1" />
          <path d="M119 151h82l-14-10h-54l-14 10Z" fill="url(#palace-gold)" />
          <path d="M130 140h60l-12-9h-36l-12 9Z" fill="url(#palace-gold)" />
          <path d="M143 131h34l-9-8h-16l-9 8Z" fill="url(#palace-gold)" />
          <path d="M146 156v13M160 153v16M174 156v13" stroke="#ffdc73" strokeWidth="2" />
          <path d="M151 189h18l-3-13h-12l-3 13Z" fill="#6f3e22" stroke="#f5bd42" strokeWidth="1" />
        </g>
      </svg>

      {EARTHLY_BRANCHES.map((branch) => (
        <span
          key={branch}
          className="absolute -translate-x-1/2 -translate-y-1/2 text-[11px] text-[#d5a837] drop-shadow-[0_0_5px_rgba(212,175,55,0.35)] sm:text-xs"
          style={getBranchStyle(branch)}
        >
          {branch}
        </span>
      ))}
    </div>
  )
}
