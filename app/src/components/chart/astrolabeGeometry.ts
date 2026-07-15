const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

export function getAstrolabePoint(branch: string, center: number, radius: number) {
  const branchIndex = EARTHLY_BRANCHES.indexOf(branch)
  const safeIndex = branchIndex >= 0 ? branchIndex : 0
  const angle = (safeIndex * 30 - 90) * (Math.PI / 180)

  return {
    x: Math.round(center + Math.cos(angle) * radius),
    y: Math.round(center + Math.sin(angle) * radius),
  }
}

export { EARTHLY_BRANCHES }
