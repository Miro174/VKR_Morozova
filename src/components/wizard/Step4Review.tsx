interface Props {
  drugs: { id: string; name: string; inn: string }[]
  diseases: { id: string; name: string }[]
  situation: { id: string; name: string } | null
  onAnalyze: () => void
  loading: boolean
}

export function Step4Review({ drugs, diseases, situation, onAnalyze, loading }: Props) {
  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold text-gray-900">Проверка данных</h2>
      <p className="mb-6 text-sm text-gray-500">
        Убедитесь, что всё указано верно, затем запустите анализ.
      </p>

      <div className="space-y-5 rounded-xl border border-gray-200 bg-gray-50 p-5">
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Препараты ({drugs.length})
          </h3>
          <div className="space-y-1">
            {drugs.map((d) => (
              <p key={d.id} className="text-sm text-gray-800">
                {d.name}{' '}
                <span className="text-xs text-gray-400">({d.inn})</span>
              </p>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Заболевания и особые состояния ({diseases.length})
          </h3>
          {diseases.length === 0 ? (
            <p className="text-sm text-gray-400">не указаны</p>
          ) : (
            <div className="space-y-1">
              {diseases.map((d) => (
                <p key={d.id} className="text-sm text-gray-800">
                  {d.name}
                </p>
              ))}
            </div>
          )}
        </section>

        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Ситуация
          </h3>
          {situation ? (
            <p className="text-sm text-gray-800">{situation.name}</p>
          ) : (
            <p className="text-sm text-gray-400">не указана</p>
          )}
        </section>
      </div>

      <button
        onClick={onAnalyze}
        disabled={loading}
        className="mt-6 w-full rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white shadow-elevated hover:bg-brand-700 hover:shadow-elevated-hover focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.97] disabled:opacity-50 transition-[transform,box-shadow,background-color,opacity] duration-150"
      >
        {loading ? 'Анализирую…' : 'Анализировать'}
      </button>

      <p className="mt-3 text-center text-xs text-gray-400">
        Анализ выполняется по МНН (международному непатентованному наименованию)
      </p>
    </div>
  )
}
