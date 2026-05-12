'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import type { AnalysisResult } from '@/lib/analysis/types'
import { RiskBadge } from '@/components/results/RiskBadge'
import { RiskCard } from '@/components/results/RiskCard'
import { pluralize } from '@/lib/utils'

const OVERALL_BG: Record<string, string> = {
  LOW: 'bg-green-50 border-green-200',
  MEDIUM: 'bg-yellow-50 border-yellow-200',
  HIGH: 'bg-orange-50 border-orange-300',
  CONTRAINDICATED: 'bg-red-50 border-red-300',
}

export function ResultsContent() {
  const router = useRouter()
  const { data: session } = useSession()
  const isLoggedIn = !!session?.user
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem('analysis_result')
    if (!raw) {
      router.replace('/check')
      return
    }
    try {
      setResult(JSON.parse(raw))
    } catch {
      router.replace('/check')
    }
  }, [router])

  async function saveToHistory() {
    if (!result) return
    setSaving(true)
    try {
      const res = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputJson: JSON.stringify({ checkedDrugs: result.checkedDrugs }),
          resultJson: JSON.stringify(result),
          riskLevel: result.overallRisk,
        }),
      })
      if (res.status === 401) {
        sessionStorage.setItem('pending_save', JSON.stringify(result))
        router.push('/sign-in?callbackUrl=/results')
        return
      }
      if (res.ok) {
        toast.success('Сохранено в историю')
        setSaved(true)
      } else {
        toast.error('Ошибка сохранения')
      }
    } catch {
      toast.error('Не удалось сохранить')
    } finally {
      setSaving(false)
    }
  }

  if (!result) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-gray-400">Загрузка…</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      {/* Общий уровень риска */}
      <div className={`mb-6 rounded-xl border p-5 ${OVERALL_BG[result.overallRisk] ?? 'bg-gray-50 border-gray-200'}`}>
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-lg font-bold text-gray-900">Результат анализа</h1>
          <RiskBadge level={result.overallRisk} size="lg" />
        </div>
        <p className="mt-2 text-sm text-gray-600">
          {pluralize(result.checkedDrugs.length, 'Проверен', 'Проверено', 'Проверено')}{' '}
          <strong>{result.checkedDrugs.length}</strong>{' '}
          {pluralize(result.checkedDrugs.length, 'препарат', 'препарата', 'препаратов')}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {result.checkedDrugs.map((d) => (
            <Link
              key={d.id}
              href={`/drugs/${d.slug}`}
              className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-gray-700 border border-gray-200 hover:border-brand-300 hover:text-brand-700 focus-visible:ring-2 focus-visible:ring-brand-400 transition-[border-color,color] duration-150"
            >
              {d.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Результат: нет нарушений или список */}
      {result.noFindingsMessage ? (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          ✓ {result.noFindingsMessage}
        </div>
      ) : (
        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
            {result.findings.length} {pluralize(result.findings.length, 'взаимодействие', 'взаимодействия', 'взаимодействий')} и {pluralize(result.findings.length, 'риск', 'риска', 'рисков')}
          </h2>
          {result.findings.map((finding, i) => (
            <RiskCard key={i} finding={finding} />
          ))}
        </div>
      )}

      {/* Действия */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/check"
          className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.98] transition-[transform,background-color] duration-150"
        >
          Проверить снова
        </Link>
        <button
          onClick={saveToHistory}
          disabled={saving || saved}
          className="flex-1 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-elevated hover:bg-brand-700 hover:shadow-elevated-hover focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.97] disabled:opacity-60 transition-[transform,box-shadow,background-color,opacity] duration-150"
        >
          {saved ? '✓ Сохранено' : saving ? 'Сохраняю…' : 'Сохранить в историю'}
        </button>
      </div>

      {!isLoggedIn && (
        <p className="mt-5 text-center text-xs text-gray-400">
          Данные хранятся только в этом окне браузера. Войдите в аккаунт, чтобы сохранять историю.
        </p>
      )}
      <p className="mt-2 text-center text-xs text-gray-300">
        Сервис носит информационный характер и не заменяет консультацию врача.
      </p>
    </div>
  )
}
