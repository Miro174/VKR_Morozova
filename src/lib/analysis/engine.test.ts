import { describe, it, expect } from 'vitest'
import { buildEngine } from './engine'

const mockRules = [
  {
    name: 'interaction-warfarin-nsaid',
    description: 'Варфарин + НПВС',
    priority: 10,
    isActive: true,
    conditionsJson: JSON.stringify({
      conditions: {
        all: [
          { fact: 'hasDrug', params: { inn: 'варфарин' }, operator: 'equal', value: true },
          {
            any: [
              { fact: 'hasDrug', params: { inn: 'ибупрофен' }, operator: 'equal', value: true },
              { fact: 'hasDrug', params: { inn: 'диклофенак' }, operator: 'equal', value: true },
            ],
          },
        ],
      },
      event: { type: 'finding', params: { riskLevel: 'HIGH', recommendation: 'Test 1' } },
    }),
  },
  {
    name: 'disease-metformin-ckd',
    description: 'Метформин при ХБП',
    priority: 10,
    isActive: true,
    conditionsJson: JSON.stringify({
      conditions: {
        all: [
          { fact: 'hasDrug', params: { inn: 'метформин' }, operator: 'equal', value: true },
          {
            fact: 'hasDisease',
            params: { slug: 'хроническая-болезнь-почек' },
            operator: 'equal',
            value: true,
          },
        ],
      },
      event: { type: 'finding', params: { riskLevel: 'CONTRAINDICATED', recommendation: 'Test 2' } },
    }),
  },
  {
    name: 'situation-aspirin-surgery',
    description: 'Аспирин перед операцией',
    priority: 9,
    isActive: true,
    conditionsJson: JSON.stringify({
      conditions: {
        all: [
          {
            fact: 'hasDrug',
            params: { inn: 'ацетилсалициловая кислота' },
            operator: 'equal',
            value: true,
          },
          {
            fact: 'hasSituation',
            params: { slug: 'плановая-операция' },
            operator: 'equal',
            value: true,
          },
        ],
      },
      event: { type: 'finding', params: { riskLevel: 'HIGH', recommendation: 'Test 3' } },
    }),
  },
  {
    name: 'interaction-digoxin-verapamil',
    description: 'Дигоксин + верапамил',
    priority: 10,
    isActive: true,
    conditionsJson: JSON.stringify({
      conditions: {
        all: [
          { fact: 'hasDrug', params: { inn: 'дигоксин' }, operator: 'equal', value: true },
          { fact: 'hasDrug', params: { inn: 'верапамил' }, operator: 'equal', value: true },
        ],
      },
      event: { type: 'finding', params: { riskLevel: 'CONTRAINDICATED', recommendation: 'Test 4' } },
    }),
  },
  {
    name: 'inactive-rule',
    description: 'Неактивное правило',
    priority: 5,
    isActive: false,
    conditionsJson: JSON.stringify({
      conditions: { all: [{ fact: 'hasDrug', params: { inn: 'варфарин' }, operator: 'equal', value: true }] },
      event: { type: 'finding', params: { riskLevel: 'LOW', recommendation: 'Should not fire' } },
    }),
  },
]

describe('buildEngine — основные сценарии', () => {
  it('1. обнаруживает взаимодействие варфарин + ибупрофен (HIGH)', async () => {
    const engine = buildEngine(mockRules)
    const { events } = await engine.run({
      drugInnList: ['варфарин', 'ибупрофен'],
      diseaseSlugList: [],
      situationSlug: null,
    })
    expect(events).toHaveLength(1)
    expect(events[0].params?.riskLevel).toBe('HIGH')
    expect(events[0].params?.ruleName).toBe('interaction-warfarin-nsaid')
  })

  it('2. обнаруживает риск метформин + ХБП (CONTRAINDICATED)', async () => {
    const engine = buildEngine(mockRules)
    const { events } = await engine.run({
      drugInnList: ['метформин'],
      diseaseSlugList: ['хроническая-болезнь-почек'],
      situationSlug: null,
    })
    expect(events).toHaveLength(1)
    expect(events[0].params?.riskLevel).toBe('CONTRAINDICATED')
  })

  it('3. обнаруживает ситуационный риск аспирин + плановая операция', async () => {
    const engine = buildEngine(mockRules)
    const { events } = await engine.run({
      drugInnList: ['ацетилсалициловая кислота'],
      diseaseSlugList: [],
      situationSlug: 'плановая-операция',
    })
    expect(events).toHaveLength(1)
    expect(events[0].params?.riskLevel).toBe('HIGH')
  })

  it('4. возвращает пустой список если взаимодействий нет', async () => {
    const engine = buildEngine(mockRules)
    const { events } = await engine.run({
      drugInnList: ['амоксициллин'],
      diseaseSlugList: [],
      situationSlug: null,
    })
    expect(events).toHaveLength(0)
  })

  it('5. обнаруживает несколько срабатываний, в т.ч. CONTRAINDICATED', async () => {
    const engine = buildEngine(mockRules)
    const { events } = await engine.run({
      drugInnList: ['варфарин', 'ибупрофен', 'дигоксин', 'верапамил'],
      diseaseSlugList: [],
      situationSlug: null,
    })
    expect(events.length).toBeGreaterThanOrEqual(2)
    const levels = events.map((e) => e.params?.riskLevel)
    expect(levels).toContain('HIGH')
    expect(levels).toContain('CONTRAINDICATED')
  })

  it('6. неактивное правило не срабатывает', async () => {
    const engine = buildEngine(mockRules)
    const { events } = await engine.run({
      drugInnList: ['варфарин'],
      diseaseSlugList: [],
      situationSlug: null,
    })
    // Только неактивное правило — событий быть не должно
    // (варфарин + НПВС требует ещё ибупрофен/диклофенак)
    expect(events).toHaveLength(0)
  })
})
