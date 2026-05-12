import Link from 'next/link'
import { SiteHeader } from '@/components/SiteHeader'
import { auth } from '@/lib/auth/auth'

export default async function LandingPage() {
  const session = await auth()
  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_20%_-10%,var(--color-brand-100)_0%,transparent_50%),radial-gradient(ellipse_at_80%_50%,var(--color-brand-50)_0%,transparent_40%)] bg-noise">
      <SiteHeader />

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-4 pt-16 pb-12 text-center">
        <div className="mx-auto mb-6 inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
          Информационный сервис · Не является медицинским советом
        </div>
        <h1 className="mb-5 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">
          Проверьте совместимость<br className="hidden sm:block" /> ваших препаратов
        </h1>
        <p className="mx-auto mb-8 max-w-lg text-base text-gray-500">
          Введите принимаемые лекарства, заболевания и особые состояния —
          система проверит риски взаимодействий и даст понятные рекомендации.
        </p>
        <Link
          href="/check"
          className="inline-block rounded-2xl bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-elevated hover:bg-brand-700 hover:shadow-elevated-hover focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.97] transition-[transform,box-shadow,background-color] duration-150"
        >
          Начать проверку →
        </Link>
        {!session && (
          <p className="mt-4 text-xs text-gray-400">Регистрация не требуется</p>
        )}
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-4xl px-4 pb-16">
        <h2 className="mb-8 text-center text-lg font-semibold text-gray-900">
          Как это работает
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              step: '1',
              title: 'Введите препараты',
              description:
                'Выберите из базы все лекарства, которые вы принимаете. Поиск работает по торговым названиям и МНН.',
            },
            {
              step: '2',
              title: 'Укажите контекст',
              description:
                'Добавьте заболевания, особые состояния (беременность, кормление грудью) и клиническую ситуацию — для более точного анализа.',
            },
            {
              step: '3',
              title: 'Получите результат',
              description:
                'Система проверит взаимодействия и покажет риски с цветовой индикацией и конкретными рекомендациями.',
            },
          ].map(({ step, title, description }) => (
            <div
              key={step}
              className="rounded-2xl bg-white p-5 shadow-elevated hover:shadow-elevated-hover transition-shadow duration-200"
            >
              <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                {step}
              </div>
              <h3 className="mb-1.5 text-sm font-semibold text-gray-900">{title}</h3>
              <p className="text-sm text-gray-500">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Risk levels legend */}
      <section className="border-t border-brand-100/60 py-14">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-6 text-center text-lg font-semibold text-gray-900">
            Уровни риска
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'Низкий',
                color: 'bg-green-100 text-green-800 border-green-200',
                desc: 'Взаимодействие минимально или не выявлено',
              },
              {
                label: 'Умеренный',
                color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                desc: 'Требует внимания и наблюдения',
              },
              {
                label: 'Высокий',
                color: 'bg-orange-100 text-orange-800 border-orange-200',
                desc: 'Серьёзное взаимодействие, нужна консультация врача',
              },
              {
                label: 'Противопоказано',
                color: 'bg-red-100 text-red-800 border-red-200',
                desc: 'Комбинация опасна, необходима замена препарата',
              },
            ].map(({ label, color, desc }) => (
              <div key={label} className="rounded-xl bg-white p-4 shadow-elevated">
                <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${color} mb-2`}>
                  {label}
                </span>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h2 className="mb-4 text-xl font-bold text-gray-900">
          Готовы проверить?
        </h2>
        <p className="mb-6 text-sm text-gray-500">
          Занимает 1–2 минуты.{!session && ' Без регистрации.'}
        </p>
        <Link
          href="/check"
          className="inline-block rounded-2xl bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-elevated hover:bg-brand-700 hover:shadow-elevated-hover focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.97] transition-[transform,box-shadow,background-color] duration-150"
        >
          Начать проверку →
        </Link>
      </section>

      {/* Footer / Disclaimer */}
      <footer className="border-t border-brand-100/60 bg-white px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <strong>Важно:</strong> этот сервис предназначен исключительно для информационных
            целей и не является медицинской консультацией. Приведённые данные о взаимодействии
            препаратов носят справочный характер. Перед началом, изменением или отменой лечения
            всегда консультируйтесь с врачом или фармацевтом.
          </div>
          <p className="mt-4 text-center text-xs text-gray-400">
            Безопасность лекарств · Прототип
          </p>
        </div>
      </footer>
    </main>
  )
}
