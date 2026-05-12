import { auth } from '@/lib/auth/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { SiteHeader } from '@/components/SiteHeader'
import { RiskBadge } from '@/components/results/RiskBadge'
import type { RiskLevel } from '@/lib/analysis/types'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/sign-in?callbackUrl=/dashboard')

  const [user, recentHistory] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true, createdAt: true },
    }),
    prisma.analysisHistory.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ])

  return (
    <main className="min-h-screen bg-background">
      <SiteHeader backHref="/" backLabel="На главную" />

      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Профиль */}
        <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-elevated">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
              {(user?.name ?? user?.email ?? '?')[0].toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-gray-900">
                {user?.name ?? 'Пользователь'}
              </p>
              <p className="text-sm text-gray-500">{user?.email}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link
              href="/check"
              className="flex-1 rounded-lg bg-brand-600 py-2.5 text-center text-sm font-semibold text-white shadow-elevated hover:bg-brand-700 hover:shadow-elevated-hover focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.97] transition-[transform,box-shadow,background-color] duration-150"
            >
              Начать новую проверку
            </Link>
            <Link
              href="/history"
              className="flex-1 rounded-lg border border-gray-200 bg-white py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.98] transition-[transform,background-color] duration-150"
            >
              Вся история
            </Link>
          </div>
        </div>

        {/* Последние проверки */}
        <div>
          <h2 className="mb-4 text-base font-semibold text-gray-900">
            Последние проверки
          </h2>
          {recentHistory.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center">
              <p className="text-sm text-gray-400">
                Вы ещё не проводили анализов
              </p>
              <Link
                href="/check"
                className="mt-3 inline-block text-sm font-medium text-brand-600 hover:text-brand-700 hover:underline transition-colors duration-150"
              >
                Начать первую проверку →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentHistory.map((item) => {
                let checkedDrugs: string[] = []
                try {
                  const result = JSON.parse(item.resultJson)
                  checkedDrugs = result.checkedDrugs?.map((d: { name: string }) => d.name) ?? []
                } catch { /* ignore */ }

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-elevated"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {checkedDrugs.join(', ') || 'Без препаратов'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(item.createdAt).toLocaleString('ru-RU', {
                          day: 'numeric',
                          month: 'long',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <RiskBadge level={item.riskLevel as RiskLevel} size="sm" />
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
