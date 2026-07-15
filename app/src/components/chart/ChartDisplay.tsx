/* ============================================================
   命盘可视化组件
   对齐文墨天机标准：
   - 完整星曜 + 亮度（庙旺平陷）
   - 宫干 + 大限范围
   - 博士/长生十二神 + 杂曜
   - 命主/身主 + 纳音五行
   ============================================================ */

import { useState } from 'react'
import { useChartStore } from '@/stores'
import type { BirthInfo, FunctionalAstrolabe } from '@/lib/astro'
import { AstrolabeWheel } from './AstrolabeWheel'

/* ------------------------------------------------------------
   十二宫位置映射
   ------------------------------------------------------------ */

const PALACE_POSITIONS: Record<string, { row: number; col: number }> = {
  '巳': { row: 0, col: 0 }, '午': { row: 0, col: 1 },
  '未': { row: 0, col: 2 }, '申': { row: 0, col: 3 },
  '辰': { row: 1, col: 0 }, '酉': { row: 1, col: 3 },
  '卯': { row: 2, col: 0 }, '戌': { row: 2, col: 3 },
  '寅': { row: 3, col: 0 }, '丑': { row: 3, col: 1 },
  '子': { row: 3, col: 2 }, '亥': { row: 3, col: 3 },
}

/* ------------------------------------------------------------
   纳音五行表（六十甲子）
   ------------------------------------------------------------ */

const NAYIN_TABLE: Record<string, string> = {
  '甲子': '海中金', '乙丑': '海中金', '丙寅': '炉中火', '丁卯': '炉中火',
  '戊辰': '大林木', '己巳': '大林木', '庚午': '路旁土', '辛未': '路旁土',
  '壬申': '剑锋金', '癸酉': '剑锋金', '甲戌': '山头火', '乙亥': '山头火',
  '丙子': '涧下水', '丁丑': '涧下水', '戊寅': '城头土', '己卯': '城头土',
  '庚辰': '白蜡金', '辛巳': '白蜡金', '壬午': '杨柳木', '癸未': '杨柳木',
  '甲申': '泉中水', '乙酉': '泉中水', '丙戌': '屋上土', '丁亥': '屋上土',
  '戊子': '霹雳火', '己丑': '霹雳火', '庚寅': '松柏木', '辛卯': '松柏木',
  '壬辰': '长流水', '癸巳': '长流水', '甲午': '砂中金', '乙未': '砂中金',
  '丙申': '山下火', '丁酉': '山下火', '戊戌': '平地木', '己亥': '平地木',
  '庚子': '壁上土', '辛丑': '壁上土', '壬寅': '金箔金', '癸卯': '金箔金',
  '甲辰': '覆灯火', '乙巳': '覆灯火', '丙午': '天河水', '丁未': '天河水',
  '戊申': '大驿土', '己酉': '大驿土', '庚戌': '钗钏金', '辛亥': '钗钏金',
  '壬子': '桑柘木', '癸丑': '桑柘木', '甲寅': '大溪水', '乙卯': '大溪水',
  '丙辰': '沙中土', '丁巳': '沙中土', '戊午': '天上火', '己未': '天上火',
  '庚申': '石榴木', '辛酉': '石榴木', '壬戌': '大海水', '癸亥': '大海水',
}

function getNayin(ganZhi: string): string {
  return NAYIN_TABLE[ganZhi] || ''
}

/* ------------------------------------------------------------
   亮度映射
   ------------------------------------------------------------ */

const BRIGHTNESS_MAP: Record<string, string> = {
  '庙': '庙', '旺': '旺', '得': '得', '利': '利',
  '平': '平', '不': '不', '陷': '陷',
}

const BRIGHTNESS_STYLE: Record<string, string> = {
  '庙': 'text-fortune',
  '旺': 'text-gold',
  '得': 'text-star-light',
  '利': 'text-star-light',
  '平': 'text-text-muted',
  '不': 'text-misfortune/70',
  '陷': 'text-misfortune',
}

/* ------------------------------------------------------------
   数据类型
   ------------------------------------------------------------ */

interface StarData {
  name: string
  brightness?: string
  mutagen?: string
}

interface PalaceData {
  name: string
  stem: string
  branch: string
  majorStars: StarData[]
  minorStars: StarData[]
  adjectiveStars: string[]  // 杂曜
  decadal: { range: [number, number] }
  boshi12: string
  changsheng12: string
  isLife: boolean
  isBody: boolean
}

/* ------------------------------------------------------------
   星曜标签组件 - 带亮度和四化
   ------------------------------------------------------------ */

interface StarTagProps {
  star: StarData
  showBrightness?: boolean
}

function StarTag({ star, showBrightness = true }: StarTagProps) {
  const { name, brightness, mutagen } = star
  const hasMutagen = !!mutagen
  const brightnessChar = brightness ? BRIGHTNESS_MAP[brightness] || '' : ''
  const brightnessStyle = brightness ? BRIGHTNESS_STYLE[brightness] || '' : ''

  const mutagenStyle = {
    '禄': 'bg-gradient-to-r from-fortune/20 to-fortune/10 text-fortune',
    '权': 'bg-gradient-to-r from-gold/20 to-gold/10 text-gold',
    '科': 'bg-gradient-to-r from-star/20 to-star/10 text-star-light',
    '忌': 'bg-gradient-to-r from-misfortune/20 to-misfortune/10 text-misfortune',
  }[mutagen || ''] || ''

  return (
    <span
      className={`
        inline-flex items-center gap-0.5 text-[10px] px-1 py-0.5 rounded-md
        transition-all duration-200
        ${hasMutagen ? mutagenStyle + ' font-medium' : 'bg-[#252954]/75 text-text-secondary hover:bg-[#303467]'}
      `}
    >
      {name}
      {showBrightness && brightnessChar && (
        <span className={`text-[9px] ${brightnessStyle}`}>{brightnessChar}</span>
      )}
      {mutagen && <span className="text-[9px]">{mutagen}</span>}
    </span>
  )
}

/* ------------------------------------------------------------
   宫位卡片组件
   ------------------------------------------------------------ */

interface PalaceCardProps extends PalaceData {
  isSelected?: boolean
  onClick?: () => void
}

function PalaceCard({
  name, stem, branch, majorStars, minorStars, adjectiveStars, decadal,
  boshi12, changsheng12, isLife, isBody, isSelected, onClick
}: PalaceCardProps) {
  const decadalRange = decadal?.range ? `${decadal.range[0]}-${decadal.range[1]}` : ''

  return (
    <div
      onClick={onClick}
      className={`
        group relative p-2 lg:p-2.5 h-full min-h-[112px] lg:min-h-[136px] flex flex-col
        bg-gradient-to-br from-[#1a1c46]/90 via-[#121737]/92 to-[#10132e]/95 backdrop-blur-sm
        border border-[#5e56a2]/35 rounded-[11px]
        transition-all duration-300 cursor-pointer
        hover:bg-[#202452] hover:border-[#8d7dde]/70 hover:shadow-[0_0_22px_rgba(104,87,201,0.18)]
        ${isLife ? 'ring-1 ring-gold/80 border-gold/50 shadow-[0_0_18px_rgba(212,175,55,0.12)]' : ''}
        ${isBody ? 'ring-1 ring-star-light/80 border-star-light/50 shadow-[0_0_18px_rgba(167,139,250,0.12)]' : ''}
        ${isSelected ? 'ring-2 ring-star-light shadow-[0_0_26px_rgba(167,139,250,0.3)]' : ''}
      `}
    >
      {/* 宫位头部: 宫干支 + 宫名 + 大限 */}
      <div className="flex items-center justify-between mb-1.5 text-[10px]">
        <span className="text-[#aaa5d1] font-mono">{stem}{branch}</span>
        <div className="flex items-center gap-1">
          {decadalRange && (
            <span className="text-[#a79cdb] font-mono">{decadalRange}</span>
          )}
          <span className={`
            px-1.5 py-0.5 rounded font-medium text-[12px]
            ${isLife ? 'bg-gold/20 text-gold' : ''}
            ${isBody ? 'bg-star/20 text-star-light' : ''}
            ${!isLife && !isBody ? 'text-[#e1def2]' : ''}
          `}>
            {name}
          </span>
        </div>
      </div>

      {/* 主星 */}
      <div className="flex flex-wrap gap-0.5 mb-1">
        {majorStars.map((star, i) => (
          <StarTag key={i} star={star} />
        ))}
      </div>

      {/* 辅星 */}
      <div className="flex flex-wrap gap-0.5 mb-1">
        {minorStars.map((star, i) => (
          <StarTag key={i} star={star} showBrightness={false} />
        ))}
      </div>

      {/* 杂曜 */}
      {adjectiveStars.length > 0 && (
        <div className="flex flex-wrap gap-0.5 mb-1">
          {adjectiveStars.map((name, i) => (
            <span key={i} className="text-[9px] px-1.5 py-0.5 rounded bg-[#1d2148] text-[#7779a7]">
              {name}
            </span>
          ))}
        </div>
      )}

      {/* 底部: 十二神 */}
      <div className="flex justify-between text-[9px] text-[#7779a7] mt-auto pt-1.5 border-t border-[#575488]/30">
        <span>{changsheng12}</span>
        <span>{boshi12}</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------
   中央信息区域
   ------------------------------------------------------------ */

interface CenterInfoProps {
  chart: FunctionalAstrolabe
  solarDate: string
  gender: string
  birthInfo: BirthInfo
}

function CenterInfo({ chart, solarDate, gender, birthInfo }: CenterInfoProps) {
  // 计算年柱纳音
  const yearGanZhi = chart.chineseDate?.split(' ')[0] || ''
  const nayin = getNayin(yearGanZhi)
  const resolvedTime = birthInfo.resolvedBirthTime
  const showCorrection = birthInfo.trueSolarEnabled && resolvedTime?.applied
  const showUnmatched = birthInfo.trueSolarEnabled && birthInfo.birthplace && !resolvedTime?.applied
  const wheelPalaces = (chart.palaces || []).map((palace) => ({
    branch: palace.earthlyBranch as string,
    name: palace.name as string,
    majorStars: (palace.majorStars || []).map((star) => ({ name: star.name as string })),
  }))

  return (
    <div className="
      relative h-full min-h-[250px] lg:min-h-[280px] p-2.5 lg:p-3 pb-2
      flex flex-col items-center justify-between overflow-hidden
      bg-[radial-gradient(circle_at_50%_42%,rgba(71,67,145,0.32),transparent_38%),linear-gradient(135deg,rgba(26,28,70,0.96),rgba(8,13,39,0.98))]
      backdrop-blur-md border border-gold/45 rounded-[11px]
      shadow-[inset_0_0_40px_rgba(80,68,170,0.12),0_0_26px_rgba(212,175,55,0.08)]
    ">
      <div className="absolute inset-0 pointer-events-none opacity-80 [background-image:radial-gradient(ellipse_at_50%_40%,rgba(54,42,119,0.32),transparent_42%),radial-gradient(circle_at_16%_26%,rgba(255,255,255,0.8)_0_1px,transparent_1.5px),radial-gradient(circle_at_82%_22%,rgba(244,208,63,0.8)_0_1px,transparent_1.5px),radial-gradient(circle_at_74%_76%,rgba(167,139,250,0.8)_0_1px,transparent_1.5px)] [background-size:auto,110px_90px,170px_140px,145px_130px]" />

      <h3 className="relative z-10 text-lg lg:text-xl font-semibold tracking-[0.08em] text-gold drop-shadow-[0_0_12px_rgba(244,208,63,0.28)]" style={{ fontFamily: 'var(--font-serif)' }}>
        紫微斗数命盘
      </h3>

      <div className="relative z-10 flex w-full flex-1 items-center justify-center">
        <div className="absolute left-1 top-1/2 hidden -translate-y-1/2 space-y-5 text-sm lg:block">
          <p><span className="block text-[#8e91bd]">阳历</span><span className="text-base text-white">{solarDate}</span></p>
          <p><span className="block text-[#8e91bd]">农历</span><span className="text-base text-white">{chart.lunarDate}</span></p>
          <p><span className="block text-[#8e91bd]">干支</span><span className="text-base font-mono text-white">{chart.chineseDate}</span></p>
        </div>

        <div className="absolute right-1 top-1/2 hidden -translate-y-1/2 space-y-5 text-right text-sm lg:block">
          <p><span className="block text-[#8e91bd]">时辰</span><span className="text-base text-white">{chart.time} {chart.timeRange}</span></p>
          <p><span className="block text-[#8e91bd]">性别</span><span className="text-base text-white">{gender}</span></p>
          {nayin && <p><span className="block text-[#8e91bd]">纳音</span><span className="text-base text-gold">{nayin}</span></p>}
        </div>

        <AstrolabeWheel palaces={wheelPalaces} />
      </div>

      <div className="relative z-10 w-full pb-0 text-xs">
        {showCorrection && resolvedTime && (
          <p className="mb-1 text-[10px] text-gold/80">
            真太阳时：{resolvedTime.location?.name} {formatTime(resolvedTime.hour, resolvedTime.minute)}
            {resolvedTime.originalShichen !== resolvedTime.correctedShichen ? `，${resolvedTime.originalShichen}校正为${resolvedTime.correctedShichen}` : '，时辰不变'}
          </p>
        )}
        {showUnmatched && <p className="mb-1 text-[10px] text-[#8e91bd]">真太阳时未匹配出生地，按原时辰排盘</p>}
        <div className="relative mx-auto h-[68px] w-full max-w-[360px]">
          <div className="absolute inset-x-0 top-3 flex h-[46px] items-center justify-center rounded-[50%] border border-gold/35 bg-[#0b0d2b]/40 px-6 shadow-[inset_0_0_18px_rgba(95,74,184,0.16)]">
            <div className="flex justify-center gap-5">
              <p><span className="text-[#8e91bd]">身主</span> <span className="text-white">{chart.body}</span></p>
              <p><span className="text-[#8e91bd]">生肖</span> <span className="text-white">{chart.zodiac}</span></p>
              <p><span className="text-[#8e91bd]">星座</span> <span className="text-white">{chart.sign}</span></p>
            </div>
          </div>
          <div className="absolute left-1/2 top-0 -translate-x-1/2 rounded-full border border-star/50 bg-[#352766]/95 px-3 py-0.5 shadow-[0_0_12px_rgba(133,92,223,0.25)]">
            <span className="text-star-light">命主</span> <span className="font-semibold text-gold">{chart.soul}</span>
          </div>
          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full border border-star/55 bg-gradient-to-r from-[#3f2d78] via-[#56348a] to-[#3f2d78] px-5 py-0.5 font-medium text-star-light shadow-[0_0_14px_rgba(126,78,209,0.35)]">
            {chart.fiveElementsClass}
          </span>
        </div>
      </div>
    </div>
  )
}

function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

/* ------------------------------------------------------------
   解析命盘数据 - 完整版
   ------------------------------------------------------------ */

function parsePalaces(chart: FunctionalAstrolabe): PalaceData[] {
  return (chart.palaces || []).map((palace) => {
    // 主星（带亮度和四化）
    const majorStars: StarData[] = (palace.majorStars || []).map((s) => ({
      name: s.name as string,
      brightness: s.brightness as string | undefined,
      mutagen: s.mutagen as string | undefined,
    }))

    // 辅星（完整，带亮度）
    const minorStars: StarData[] = (palace.minorStars || []).map((s) => ({
      name: s.name as string,
      brightness: s.brightness as string | undefined,
      mutagen: s.mutagen as string | undefined,
    }))

    // 杂曜
    const adjectiveStars: string[] = (palace.adjectiveStars || []).map(
      (s) => String(s.name)
    )

    return {
      name: palace.name as string,
      stem: palace.heavenlyStem as string,
      branch: palace.earthlyBranch as string,
      majorStars,
      minorStars,
      adjectiveStars,
      decadal: palace.decadal as { range: [number, number] },
      boshi12: palace.boshi12 as string || '',
      changsheng12: palace.changsheng12 as string || '',
      isLife: palace.name === '命宫',
      isBody: palace.isBodyPalace === true,
    }
  })
}

/* ------------------------------------------------------------
   主命盘组件
   ------------------------------------------------------------ */

export function ChartDisplay() {
  const { chart, birthInfo } = useChartStore()
  const [selectedPalace, setSelectedPalace] = useState<string | null>(null)

  if (!chart || !birthInfo) return null

  const palaceData = parsePalaces(chart)
  const grid: (PalaceData | null)[][] = Array(4).fill(null).map(() => Array(4).fill(null))

  palaceData.forEach((p) => {
    const pos = PALACE_POSITIONS[p.branch]
    if (pos) grid[pos.row][pos.col] = p
  })

  const solarDate = `${birthInfo.year}年${birthInfo.month}月${birthInfo.day}日`
  const gender = birthInfo.gender === 'male' ? '男' : '女'

  const renderPalace = (palace: PalaceData | null, key: string) => {
    if (!palace) return <div key={key} />
    return (
      <PalaceCard
        key={key}
        {...palace}
        isSelected={selectedPalace === palace.name}
        onClick={() => setSelectedPalace(selectedPalace === palace.name ? null : palace.name)}
      />
    )
  }

  return (
    <div className="
      relative w-full p-2.5 lg:p-3
      bg-gradient-to-br from-[#111537]/65 to-[#090d27]/50
      backdrop-blur-xl border border-[#4a4788]/35 rounded-xl
      shadow-[0_8px_32px_rgba(0,0,0,0.38)]
    ">
      {/* 顶部发光线 */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-px bg-gradient-to-r from-transparent via-star/50 to-transparent" />

      {/* 4x4 网格 */}
      <div className="grid grid-cols-4 gap-1.5 lg:gap-2">
        {/* Row 0 */}
        {grid[0].map((p, c) => renderPalace(p, `0-${c}`))}

        {/* Row 1: left + center(2x2) + right */}
        {renderPalace(grid[1][0], '1-0')}
        <div className="col-span-2 row-span-2">
          <CenterInfo chart={chart} solarDate={solarDate} gender={gender} birthInfo={birthInfo} />
        </div>
        {renderPalace(grid[1][3], '1-3')}

        {/* Row 2: left + right (center already spans) */}
        {renderPalace(grid[2][0], '2-0')}
        {renderPalace(grid[2][3], '2-3')}

        {/* Row 3 */}
        {grid[3].map((p, c) => renderPalace(p, `3-${c}`))}
      </div>

      {/* 图例 */}
      <div className="flex flex-wrap items-center justify-center gap-3 mt-2 pt-2 border-t border-[#4a4788]/30 text-[10px] text-[#8585ae]">
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-gold" />
          <span className="text-text-muted">命宫</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-star-light" />
          <span className="text-text-muted">身宫</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-fortune">禄</span>
          <span className="text-gold">权</span>
          <span className="text-star-light">科</span>
          <span className="text-misfortune">忌</span>
          <span className="text-text-muted">四化</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-fortune">庙</span>
          <span className="text-gold">旺</span>
          <span className="text-text-muted">平</span>
          <span className="text-misfortune">陷</span>
          <span className="text-text-muted">亮度</span>
        </div>
      </div>
    </div>
  )
}
