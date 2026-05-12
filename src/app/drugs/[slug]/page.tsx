import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/SiteHeader'
import { RiskBadge } from '@/components/results/RiskBadge'
import { pluralize } from '@/lib/utils'
import type { RiskLevel } from '@/lib/analysis/types'

const RULE_TYPE_LABEL: Record<string, string> = {
  INTERACTION:    'Взаимодействия с другими препаратами',
  DISEASE_RISK:   'Риски при заболеваниях',
  SITUATION_RISK: 'Риски в клинических ситуациях',
}

const RULE_TYPE_ORDER = ['INTERACTION', 'DISEASE_RISK', 'SITUATION_RISK']

const RISK_ORDER: Record<string, number> = {
  CONTRAINDICATED: 3, HIGH: 2, MEDIUM: 1, LOW: 0,
}

interface ParsedRule {
  id: string
  description: string
  ruleType: string
  riskLevel: RiskLevel
  recommendation: string
}

export default async function DrugPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug: rawSlug } = await params
  const slug = decodeURIComponent(rawSlug)

  const drug = await prisma.drug.findUnique({ where: { slug } })
  if (!drug) notFound()

  // Ищем все активные правила, упоминающие МНН этого препарата
  const rawRules = await prisma.rule.findMany({
    where: {
      isActive: true,
      conditionsJson: { contains: `"inn":"${drug.inn}"` },
    },
    orderBy: { priority: 'desc' },
  })

  // Парсим riskLevel и recommendation из conditionsJson
  const rules: ParsedRule[] = rawRules.flatMap((rule) => {
    try {
      const parsed = JSON.parse(rule.conditionsJson)
      const riskLevel = parsed.event?.params?.riskLevel as RiskLevel
      const recommendation = parsed.event?.params?.recommendation as string
      if (!riskLevel || !recommendation) return []
      return [{
        id: rule.id,
        description: rule.description,
        ruleType: rule.ruleType,
        riskLevel,
        recommendation,
      }]
    } catch {
      return []
    }
  })

  // Группируем по типу правила
  const grouped = RULE_TYPE_ORDER.reduce<Record<string, ParsedRule[]>>((acc, type) => {
    acc[type] = rules
      .filter((r) => r.ruleType === type)
      .sort((a, b) => (RISK_ORDER[b.riskLevel] ?? 0) - (RISK_ORDER[a.riskLevel] ?? 0))
    return acc
  }, {})

  const hasAnyRules = rules.length > 0

  return (
    <main className="min-h-screen bg-gray-50">
      <SiteHeader backHref="/check" backLabel="Вернуться к проверке" />

      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Заголовок */}
        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-6">
          <div className="mb-1 flex items-start justify-between gap-3">
            <h1 className="text-xl font-bold text-gray-900">{drug.name}</h1>
            {drug.category && (
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 whitespace-nowrap">
                {drug.category}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500">МНН: {drug.inn}</p>
          {drug.description && (
            <p className="mt-3 text-sm leading-relaxed text-gray-600">{drug.description}</p>
          )}
        </div>

        {/* Правила по группам */}
        {!hasAnyRules ? (
          <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-sm text-gray-400">
            Известных взаимодействий и противопоказаний не зарегистрировано
          </div>
        ) : (
          RULE_TYPE_ORDER.map((type) => {
            const items = grouped[type]
            if (items.length === 0) return null
            return (
              <section key={type} className="mb-6">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
                  {RULE_TYPE_LABEL[type]} ({items.length}{' '}
                  {type === 'INTERACTION'
                    ? pluralize(items.length, 'правило', 'правила', 'правил')
                    : pluralize(items.length, 'риск', 'риска', 'рисков')})
                </h2>
                <div className="space-y-3">
                  {items.map((rule) => (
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
              </section>
            )
          })
        )}

        <p className="mt-4 text-center text-xs text-gray-300">
          Данные носят справочный характер. Консультируйтесь с врачом.
        </p>
      </div>
    </main>
  )
}
