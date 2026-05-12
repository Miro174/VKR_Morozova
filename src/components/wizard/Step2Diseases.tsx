'use client'

import { useState, useEffect } from 'react'

type Disease = { id: string; name: string }

interface Props {
  diseases: Disease[]
  onChange: (diseases: Disease[]) => void
}

export function Step2Diseases({ diseases, onChange }: Props) {
  const [all, setAll] = useState<Disease[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/diseases')
      .then((r) => r.json())
      .then((data: Disease[]) => setAll(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function toggle(disease: Disease) {
    const exists = diseases.some((d) => d.id === disease.id)
    if (exists) {
      onChange(diseases.filter((d) => d.id !== disease.id))
    } else {
      onChange([...diseases, disease])
    }
  }

  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold text-gray-900">Заболевания и особые состояния</h2>
      <p className="mb-5 text-sm text-gray-500">
        Отметьте всё, что у вас есть: хронические заболевания, беременность, кормление грудью. Этот шаг можно пропустить.
      </p>

      {loading ? (
        <p className="text-sm text-gray-400">Загрузка…</p>
      ) : (
        <div className="space-y-2">
          {all.map((disease) => {
            const checked = diseases.some((d) => d.id === disease.id)
            return (
              <label
                key={disease.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-3 transition-[border-color,background-color] duration-150
                  ${checked ? 'border-brand-300 bg-brand-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(disease)}
                  className="accent-brand-600"
                />
                <span className="text-sm text-gray-800">{disease.name}</span>
              </label>
            )
          })}
        </div>
      )}

      {diseases.length > 0 && (
        <p className="mt-3 text-xs text-brand-600">Выбрано: {diseases.length}</p>
      )}
    </div>
  )
}
