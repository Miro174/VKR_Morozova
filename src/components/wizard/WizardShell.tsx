'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Step1Drugs } from './Step1Drugs'
import { Step2Diseases } from './Step2Diseases'
import { Step3Situations } from './Step3Situations'
import { Step4Review } from './Step4Review'
import type { AnalysisResult } from '@/lib/analysis/types'

type WizardDrug = { id: string; name: string; inn: string; category: string | null }
type WizardDisease = { id: string; name: string }
type WizardSituation = { id: string; name: string }

type WizardFormData = {
  step: 1 | 2 | 3 | 4
  drugs: WizardDrug[]
  diseases: WizardDisease[]
  situation: WizardSituation | null
}

const STEP_LABELS = ['Препараты', 'Состояния', 'Ситуация', 'Проверка']

export function WizardShell() {
  const router = useRouter()
  const [form, setForm] = useState<WizardFormData>({
    step: 1,
    drugs: [],
    diseases: [],
    situation: null,
  })
  const [loading, setLoading] = useState(false)

  function next() {
    if (form.step < 4) setForm((f) => ({ ...f, step: (f.step + 1) as 1 | 2 | 3 | 4 }))
  }

  function back() {
    if (form.step > 1) setForm((f) => ({ ...f, step: (f.step - 1) as 1 | 2 | 3 | 4 }))
  }

  async function analyze() {
    setLoading(true)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drugIds: form.drugs.map((d) => d.id),
          diseaseIds: form.diseases.map((d) => d.id),
          situationId: form.situation?.id ?? null,
        }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Ошибка анализа')
      }
      const result: AnalysisResult = await res.json()
      sessionStorage.setItem('analysis_result', JSON.stringify(result))
      router.push('/results')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Не удалось выполнить анализ')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      {/* Прогресс */}
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-gray-400">Шаг {form.step} из 4</span>
          <span className="font-semibold text-gray-700">{STEP_LABELS[form.step - 1]}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-brand-100/60">
          <div
            className="h-1.5 rounded-full bg-brand-500 transition-[width] duration-300"
            style={{ width: `${(form.step / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* Содержимое шага */}
      {form.step === 1 && (
        <Step1Drugs
          drugs={form.drugs}
          onChange={(drugs) => setForm((f) => ({ ...f, drugs }))}
        />
      )}
      {form.step === 2 && (
        <Step2Diseases
          diseases={form.diseases}
          onChange={(diseases) => setForm((f) => ({ ...f, diseases }))}
        />
      )}
      {form.step === 3 && (
        <Step3Situations
          situation={form.situation}
          onChange={(situation) => setForm((f) => ({ ...f, situation }))}
        />
      )}
      {form.step === 4 && (
        <Step4Review
          drugs={form.drugs}
          diseases={form.diseases}
          situation={form.situation}
          onAnalyze={analyze}
          loading={loading}
        />
      )}

      {/* Навигация (только для шагов 1–3) */}
      {form.step < 4 && (
        <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-6">
          <button
            onClick={back}
            disabled={form.step === 1}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 disabled:opacity-0 transition-[background-color,opacity] duration-150"
          >
            ← Назад
          </button>

          <div className="flex gap-2">
            {form.step > 1 && (
              <button
                onClick={next}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 transition-colors duration-150"
              >
                Пропустить
              </button>
            )}
            <button
              onClick={next}
              disabled={form.step === 1 && form.drugs.length === 0}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-elevated hover:bg-brand-700 hover:shadow-elevated-hover focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.97] disabled:opacity-40 transition-[transform,box-shadow,background-color,opacity] duration-150"
            >
              Далее →
            </button>
          </div>
        </div>
      )}

      {form.step === 4 && (
        <div className="mt-8 border-t border-gray-100 pt-6">
          <button
            onClick={back}
            className="text-sm text-gray-500 hover:text-brand-600 hover:underline focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 rounded transition-colors duration-150"
          >
            ← Назад
          </button>
        </div>
      )}
    </div>
  )
}
