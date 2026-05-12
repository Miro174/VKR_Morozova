import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/SiteHeader'
import { RiskBadge } from '@/components/results/RiskBadge'
import { pluralize } from '@/lib/utils'
import type { RiskLevel } from '@/lib/analysis/types'

const RISK_ORDER: Record<string, number> = {
  CONTRAINDICATED: 3, HIGH: 2, MEDIUM: 1, LOW: 0,
}

interface ParsedRule {
  id: string
  description: string
  riskLevel: RiskLevel
  recommendation: string
}

export default async function DiseasePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug: rawSlug } = await params
  const slug = decodeURIComponent(rawSlug)

  const disease = await prisma.disease.findUnique({ where: { slug } })
  if (!disease) notFound()

  // Ищем все активные правила типа DISEASE_RISK, упоминающие slug этого заболевания
  const rawRules = await prisma.rule.findMany({
    where: {
      isActive: true,
      ruleType: 'DISEASE_RISK',
      conditionsJson: { contains: `"slug":"${disease.slug}"` },
    },
    orderBy: { priority: 'desc' },
  })

  const rules: ParsedRule[] = rawRules.flatMap((rule) => {
    try {
      const parsed = JSON.parse(rule.conditionsJson)
      const riskLevel = parsed.event?.params?.riskLevel as RiskLevel
      const recommendation = parsed.event?.params?.recommendation as string
      if (!riskLevel || !recommendation) return []
      return [{
        id: rule.id,
        description: rule.description,
        riskLevel,
        recommendation,
      }]
    } catch {
      return []
    }
  }).sort((a, b) => (RISK_ORDER[b.riskLevel] ?? 0) - (RISK_ORDER[a.riskLevel] ?? 0))

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteHeader backHref="/check" backLabel="Вернуться к проверке" />

      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Заголовок */}
        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-6">
          <h1 className="text-xl font-bold text-gray-900">{disease.name}</h1>
          {disease.description && (
            <p className="mt-3 text-sm leading-relaxed text-gray-600">{disease.description}</p>
          )}
        </div>

        {/* Препараты с рисками */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
            {rules.length} {pluralize(rules.length, 'препарат', 'препарата', 'препаратов')}, требующих осторожности
          </h2>
          {rules.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 p-5 text-center text-sm text-gray-400">
              Препараты с зарегистрированными рисками не найдены
            </div>
          ) : (
            <div className="space-y-3">
              {rules.map((rule) => (
                <div key={rule.id} className="rounded-xl border border-gray-100 bg-white p-4">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <p className="text-sm font-medium text-gray-900">{rule.description}</p>
                    <RiskBadge level={rule.riskLevel} size="sm" />
                  </div>
                  <div className="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-800 leading-relaxed">
                    {rule.recommendation}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-gray-300">
          Данные носят справочный характер. Консультируйтесь с врачом.
        </p>
      </div>
    </main>
  )
}
