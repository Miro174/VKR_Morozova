import { Engine } from 'json-rules-engine'
import { registerFacts } from './facts'

interface RuleRow {
  name: string
  description: string
  priority: number
  conditionsJson: string
  isActive: boolean
}

/**
 * Создаём новый экземпляр Engine с зарегистрированными фактами и правилами из БД.
 * Вызывается при каждом запросе — правила всегда актуальны.
 */
export function buildEngine(rules: RuleRow[]): Engine {
  const engine = new Engine()

  registerFacts(engine)

  for (const rule of rules) {
    if (!rule.isActive) continue

    let ruleData: { conditions: unknown; event: { type: string; params: Record<string, unknown> } }
    try {
      ruleData = JSON.parse(rule.conditionsJson)
    } catch {
      console.warn(`Правило "${rule.name}": некорректный JSON — пропущено`)
      continue
    }

    engine.addRule({
      name: rule.name,
      priority: rule.priority,
      conditions: ruleData.conditions as Parameters<Engine['addRule']>[0]['conditions'],
      event: {
        type: 'finding',
        params: {
          ...ruleData.event.params,
          // Добавляем метаданные правила в event, чтобы они были доступны в результатах
          ruleName: rule.name,
          ruleDescription: rule.description,
        },
      },
    })
  }

  return engine
}
