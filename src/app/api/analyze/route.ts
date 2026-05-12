import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { buildEngine } from '@/lib/analysis/engine'
import { RISK_PRIORITY } from '@/lib/analysis/types'
import type { AnalysisResult, Finding, RiskLevel } from '@/lib/analysis/types'

const AnalyzeSchema = z.object({
  drugIds: z.array(z.string().cuid()).min(1, 'Необходимо указать хотя бы один препарат').max(15),
  diseaseIds: z.array(z.string().cuid()).default([]),
  situationId: z.string().cuid().nullable().default(null),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { drugIds, diseaseIds, situationId } = AnalyzeSchema.parse(body)

    // Загружаем данные из БД
    const [drugs, diseases, situation] = await Promise.all([
      prisma.drug.findMany({ where: { id: { in: drugIds } } }),
      diseaseIds.length > 0
        ? prisma.disease.findMany({ where: { id: { in: diseaseIds } } })
        : Promise.resolve([]),
      situationId
        ? prisma.situation.findUnique({ where: { id: situationId } })
        : Promise.resolve(null),
    ])

    // Формируем факты для движка
    const facts = {
      drugInnList: drugs.map((d) => d.inn),
      diseaseSlugList: diseases.map((d) => d.slug),
      situationSlug: situation?.slug ?? null,
    }

    // Загружаем активные правила и запускаем движок
    const rules = await prisma.rule.findMany({ where: { isActive: true } })
    const engine = buildEngine(rules)
    const { events } = await engine.run(facts)

    // Преобразуем события в findings
    const findings: Finding[] = events.map((event) => ({
      ruleName: (event.params?.ruleName as string) ?? '',
      ruleDescription: (event.params?.ruleDescription as string) ?? '',
      riskLevel: (event.params?.riskLevel as RiskLevel) ?? 'LOW',
      recommendation: (event.params?.recommendation as string) ?? '',
    }))

    // Сортируем: сначала наиболее опасные
    findings.sort((a, b) => (RISK_PRIORITY[b.riskLevel] ?? 0) - (RISK_PRIORITY[a.riskLevel] ?? 0))

    // Определяем максимальный риск
    const overallRisk: RiskLevel =
      findings.length > 0
        ? findings.reduce<RiskLevel>(
            (max, f) =>
              (RISK_PRIORITY[f.riskLevel] ?? 0) > (RISK_PRIORITY[max] ?? 0) ? f.riskLevel : max,
            'LOW',
          )
        : 'LOW'

    const result: AnalysisResult = {
      overallRisk,
      checkedDrugs: drugs.map((d) => ({ id: d.id, name: d.name, inn: d.inn, slug: d.slug })),
      findings,
      noFindingsMessage: findings.length === 0 ? 'Опасных взаимодействий и противопоказаний не выявлено' : null,
    }

    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Неверный формат запроса', details: error.issues },
        { status: 400 },
      )
    }
    console.error('[/api/analyze]', error)
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 })
  }
}
