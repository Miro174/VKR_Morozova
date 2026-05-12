'use client'

import { useState } from 'react'
import Link from 'next/link'
import { RiskBadge } from '@/components/results/RiskBadge'
import { RiskCard } from '@/components/results/RiskCard'
import { pluralize } from '@/lib/utils'
import type { RiskLevel, AnalysisResult } from '@/lib/analysis/types'

interface HistoryEntry {
  id: string
  riskLevel: string
  resultJson: string
  createdAt: Date
}

interface Props {
  history: HistoryEntry[]
}

export function HistoryList({ history }: Props) {
  const [openId, setOpenId] = useState<string | null>(null)

  if (history.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 py-16 text-center">
        <p className="text-sm text-gray-400">История пуста</p>
        <Link
          href="/check"
          className="mt-3 inline-block text-sm font-medium text-blue-600 hover:underline"
        >
          Провести первый анализ →
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {history.map((item) => {
        let result: AnalysisResult | null = null
        try {
          result = JSON.parse(item.resultJson)
        } catch { /* игнорируем */ }

        const checkedDrugs = result?.checkedDrugs ?? []
        const findingsCount = result?.findings?.length ?? 0
        const isOpen = openId === item.id

        return (
          <div
            key={item.id}
            className="rounded-xl border border-gray-100 bg-white overflow-hidden"
          >
            {/* Шапка */}
            <button
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full px-5 py-4 text-left flex items-start justify-between gap-3 hover:bg-gray-50 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap gap-1.5 mb-1.5">
                  {checkedDrugs.map((d) => (
                    <span
                      key={d.id}
                      className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700"
                    >
                      {d.name}
                    </span>
                  ))}
                  {checkedDrugs.length === 0 && (
                    <span className="text-xs text-gray-400">Препараты не указаны</span>
                  )}
                </div>
                <p className="text-xs text-gray-400">
                  {findingsCount > 0
                    ? `${findingsCount} ${pluralize(findingsCount, 'взаимодействие', 'взаимодействия', 'взаимодействий')}`
                    : 'Взаимодействий не выявлено'}
                  {' · '}
                  {new Date(item.createdAt).toLocaleString('ru-RU', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <RiskBadge level={item.riskLevel as RiskLevel} size="sm" />
                <span className="text-gray-300 text-sm">{isOpen ? '▲' : '▼'}</span>
              </div>
            </button>

            {/* Раскрытое содержимое */}
            {isOpen && result && (
              <div className="border-t border-gray-100 px-5 py-4 bg-gray-50">

                {/* Препараты со ссылками */}
                <div className="mb-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Препараты
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {checkedDrugs.map((d) => (
                      <Link
                        key={d.id}
                        href={`/drugs/${d.slug}`}
                        className="rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-xs font-medium text-gray-700 hover:border-blue-300 hover:text-blue-700 transition-colors"
                      >
                        {d.name}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Результат анализа */}
                {result.noFindingsMessage ? (
                  <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                    ✓ {result.noFindingsMessage}
                  </div>
                ) : (
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                      {findingsCount} {pluralize(findingsCount, 'взаимодействие', 'взаимодействия', 'взаимодействий')}
                    </p>
                    {result.findings.map((finding, i) => (
                      <RiskCard key={i} finding={finding} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
