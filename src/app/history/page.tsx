import { auth } from '@/lib/auth/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { SiteHeader } from '@/components/SiteHeader'
import { HistoryList } from '@/components/history/HistoryList'
import { pluralize } from '@/lib/utils'

export default async function HistoryPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/sign-in?callbackUrl=/history')

  const history = await prisma.analysisHistory.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return (
    <main className="min-h-screen bg-background">
      <SiteHeader backHref="/dashboard" backLabel="Личный кабинет" />

      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">История проверок</h1>
          <span className="text-sm text-gray-400">
            {history.length} {pluralize(history.length, 'запись', 'записи', 'записей')}
          </span>
        </div>

        <HistoryList history={history} />
      </div>
    </main>
  )
}
