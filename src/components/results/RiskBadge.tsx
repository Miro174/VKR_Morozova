import { RISK_LABEL, RISK_COLOR } from '@/lib/analysis/types'
import type { RiskLevel } from '@/lib/analysis/types'

interface Props {
  level: RiskLevel
  size?: 'sm' | 'md' | 'lg'
}

const SIZE = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base font-semibold',
}

export function RiskBadge({ level, size = 'md' }: Props) {
  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${RISK_COLOR[level]} ${SIZE[size]}`}
    >
      {RISK_LABEL[level]}
    </span>
  )
}
