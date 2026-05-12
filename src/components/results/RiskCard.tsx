import { RiskBadge } from './RiskBadge'
import type { Finding } from '@/lib/analysis/types'

interface Props {
  finding: Finding
}

const BORDER_COLOR: Record<string, string> = {
  LOW: 'border-green-200',
  MEDIUM: 'border-yellow-300',
  HIGH: 'border-orange-300',
  CONTRAINDICATED: 'border-red-400',
}

const BG_COLOR: Record<string, string> = {
  LOW: 'bg-green-50',
  MEDIUM: 'bg-yellow-50',
  HIGH: 'bg-orange-50',
  CONTRAINDICATED: 'bg-red-50',
}

export function RiskCard({ finding }: Props) {
  return (
    <div
      className={`rounded-lg border-l-4 p-4 mb-3 ${BORDER_COLOR[finding.riskLevel] ?? 'border-gray-200'} ${BG_COLOR[finding.riskLevel] ?? 'bg-gray-50'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-gray-900 leading-snug">{finding.ruleDescription}</p>
        <RiskBadge level={finding.riskLevel} size="sm" />
      </div>
      <p className="mt-2 text-sm text-gray-700 leading-relaxed">{finding.recommendation}</p>
    </div>
  )
}
