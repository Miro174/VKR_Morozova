'use client'

import { useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { X } from 'lucide-react'

type Drug = { id: string; name: string; inn: string; category: string | null }

interface Props {
  drugs: Drug[]
  onChange: (drugs: Drug[]) => void
}

export function Step1Drugs({ drugs, onChange }: Props) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Drug[]>([])
  const [open, setOpen] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (query.length < 2) {
      setResults([])
      setOpen(false)
      return
    }
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/drugs?q=${encodeURIComponent(query)}&limit=8`)
        if (res.ok) {
          const data: Drug[] = await res.json()
          setResults(data)
          setOpen(data.length > 0)
        }
      } catch {
        // игнорируем ошибки, просто не показываем результаты
      }
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  function addDrug(drug: Drug) {
    if (drugs.some((d) => d.id === drug.id)) {
      toast.info('Препарат уже в вашем списке')
    } else {
      onChange([...drugs, drug])
    }
    setQuery('')
    setResults([])
    setOpen(false)
  }

  function removeDrug(id: string) {
    onChange(drugs.filter((d) => d.id !== id))
  }

  function handleBlur() {
    // не закрываем сразу, чтобы успеть обработать клик по результату
    setTimeout(() => setOpen(false), 150)
  }

  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold text-gray-900">Ваши препараты</h2>
      <p className="mb-5 text-sm text-gray-500">
        Введите торговое название или МНН. Добавьте все препараты, которые принимаете.
      </p>

      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onBlur={handleBlur}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Например: аспирин, ибупрофен, метформин…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-[border-color,box-shadow] duration-150"
          autoFocus
        />
        {open && results.length > 0 && (
          <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-floating">
            {results.map((drug) => (
              <button
                key={drug.id}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => addDrug(drug)}
                className="flex w-full items-start gap-2 px-3 py-2.5 text-left hover:bg-brand-50 focus-visible:bg-brand-50 transition-colors duration-100"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{drug.name}</p>
                  <p className="text-xs text-gray-400">
                    МНН: {drug.inn}
                    {drug.category && ` · ${drug.category}`}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
        {query.length >= 2 && !open && results.length === 0 && (
          <p className="mt-2 text-sm text-gray-400">
            Препарат не найден. Уточните написание или используйте МНН.
          </p>
        )}
      </div>

      {/* Список добавленных препаратов */}
      {drugs.length > 0 && (
        <div className="mt-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
            Добавлено ({drugs.length})
          </p>
          {drugs.map((drug) => (
            <div
              key={drug.id}
              className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-gray-900">{drug.name}</p>
                <p className="text-xs text-gray-400">МНН: {drug.inn}</p>
              </div>
              <button
                onClick={() => removeDrug(drug.id)}
                className="ml-3 rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-brand-400 active:scale-90 transition-[transform,background-color,color] duration-100"
                aria-label="Удалить"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {drugs.length === 0 && (
        <p className="mt-6 text-center text-sm text-gray-300">Список пуст — добавьте хотя бы один препарат</p>
      )}
    </div>
  )
}
