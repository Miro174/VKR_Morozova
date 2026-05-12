import { Engine } from 'json-rules-engine'

/**
 * Регистрирует три параметризованных факта в движке:
 *
 * hasDrug({ inn })       — true если препарат с данным МНН есть в списке
 * hasDisease({ slug })   — true если заболевание есть в списке
 * hasSituation({ slug }) — true если выбрана данная ситуация
 *
 * Список данных приходит через engine.run({ drugInnList, diseaseSlugList, situationSlug })
 */
export function registerFacts(engine: Engine): void {
  engine.addFact(
    'hasDrug',
    async (params: Record<string, unknown>, almanac) => {
      const inn = params.inn as string
      const list = await almanac.factValue<string[]>('drugInnList')
      return list.includes(inn)
    },
  )

  engine.addFact(
    'hasDisease',
    async (params: Record<string, unknown>, almanac) => {
      const slug = params.slug as string
      const list = await almanac.factValue<string[]>('diseaseSlugList')
      return list.includes(slug)
    },
  )

  engine.addFact(
    'hasSituation',
    async (params: Record<string, unknown>, almanac) => {
      const slug = params.slug as string
      const current = await almanac.factValue<string | null>('situationSlug')
      return current === slug
    },
  )
}
