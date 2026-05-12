'use client'

import { useState, useEffect } from 'react'

type Situation = { id: string; name: string }

interface Props {
  situation: Situation | null
  onChange: (s: Situation | null) => void
}

export function Step3Situations({ situation, onChange }: Props) {
  const [all, setAll] = useState<Situation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/situations')
      .then((r) => r.json())
      .then((data: Situation[]) => setAll(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold text-gray-900">Текущая ситуация</h2>
      <p className="mb-5 text-sm text-gray-500">
        Выберите одну, если актуально. Этот шаг можно пропустить.
      </p>

      {loading ? (
        <p className="text-sm text-gray-400">Загрузка…</p>
      ) : (
        <div className="space-y-2">
          {all.map((s) => {
            const selected = situation?.id === s.id
            return (
              <label
                key={s.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-3 transition-[border-color,background-color] duration-150
                  ${selected ? 'border-brand-300 bg-brand-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
              >
                <input
                  type="radio"
                  name="situation"
                  checked={selected}
                  onChange={() => onChange(s)}
                  className="accent-brand-600"
                />
                <span className="text-sm text-gray-800">{s.name}</span>
              </label>
            )
          })}
        </div>
      )}

      {situation && (
        <button
          onClick={() => onChange(null)}
          className="mt-3 text-xs text-gray-400 underline hover:text-gray-600 focus-visible:ring-2 focus-visible:ring-brand-400 rounded transition-colors duration-150"
        >
          Снять выбор
        </button>
      )}
    </div>
  )
}
