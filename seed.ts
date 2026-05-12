/**
 * seed.ts — загружает данные из data/*.json в базу данных
 *
 * Запуск:  npm run db:seed
 * Сброс:   npm run db:reset  (пересоздаёт БД и сидит заново)
 */

import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

// ─── Инициализация Prisma ────────────────────────────────────────────

function createPrismaClient(): PrismaClient {
  if (process.env.TURSO_DATABASE_URL) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaLibSQL } = require('@prisma/adapter-libsql')
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createClient } = require('@libsql/client')

    const libsql = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    })
    const adapter = new PrismaLibSQL(libsql)
    return new PrismaClient({ adapter })
  }

  return new PrismaClient()
}

const prisma = createPrismaClient()

// ─── Типы для JSON-файлов ───────────────────────────────────────────

interface DrugData {
  name: string
  inn: string
  slug: string
  category?: string
  description?: string
}

interface DiseaseData {
  name: string
  slug: string
  description?: string
}

interface SituationData {
  name: string
  slug: string
  description?: string
}

interface RuleCondition {
  fact?: string
  operator?: string
  value?: unknown
  params?: Record<string, string>
  all?: RuleCondition[]
  any?: RuleCondition[]
}

interface RuleData {
  name: string
  description: string
  ruleType: string
  priority: number
  conditions: RuleCondition
  event: {
    type: string
    params: {
      riskLevel: string
      recommendation: string
    }
  }
}

// ─── Вспомогательная функция ────────────────────────────────────────

function readJson<T>(filename: string): T {
  const filePath = path.join(process.cwd(), 'data', filename)
  const raw = fs.readFileSync(filePath, 'utf-8')
  return JSON.parse(raw) as T
}

// ─── Основная функция ───────────────────────────────────────────────

async function main() {
  // Пропустить повторный seed если данные уже есть
  const drugCount = await prisma.drug.count()
  if (drugCount > 0) {
    console.log(`ℹ  База данных уже содержит ${drugCount} препаратов.`)
    console.log('   Для полного сброса используйте: npm run db:reset')
    return
  }

  console.log('🌱 Загружаем данные в базу...\n')

  // ── Препараты ──────────────────────────────────────────────────
  const drugsData = readJson<DrugData[]>('drugs.json')
  console.log(`  → Препараты: ${drugsData.length}`)
  for (const drug of drugsData) {
    await prisma.drug.create({ data: drug })
  }

  // ── Заболевания ────────────────────────────────────────────────
  const diseasesData = readJson<DiseaseData[]>('diseases.json')
  console.log(`  → Заболевания: ${diseasesData.length}`)
  for (const disease of diseasesData) {
    await prisma.disease.create({ data: disease })
  }

  // ── Клинические ситуации ───────────────────────────────────────
  const situationsData = readJson<SituationData[]>('situations.json')
  console.log(`  → Ситуации: ${situationsData.length}`)
  for (const situation of situationsData) {
    await prisma.situation.create({ data: situation })
  }

  // ── Правила анализа ────────────────────────────────────────────
  const rulesData = readJson<RuleData[]>('rules.json')
  console.log(`  → Правила: ${rulesData.length}`)
  for (const rule of rulesData) {
    const { name, description, ruleType, priority, conditions, event } = rule
    await prisma.rule.create({
      data: {
        name,
        description,
        ruleType,
        priority,
        // Храним только { conditions, event } — остальные поля в колонках
        conditionsJson: JSON.stringify({ conditions, event }),
        sourceFile: 'rules.json',
      },
    })
  }

  console.log('\n✅ База данных успешно заполнена!')
  console.log(`   ${drugsData.length} препаратов · ${diseasesData.length} заболеваний · ${situationsData.length} ситуаций · ${rulesData.length} правил`)
}

main()
  .catch((err) => {
    console.error('❌ Ошибка при seed:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
