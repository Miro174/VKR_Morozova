export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CONTRAINDICATED'

export const RISK_PRIORITY: Record<RiskLevel, number> = {
  LOW: 0,
  MEDIUM: 1,
  HIGH: 2,
  CONTRAINDICATED: 3,
}

export const RISK_LABEL: Record<RiskLevel, string> = {
  LOW: 'Низкий',
  MEDIUM: 'Умеренный',
  HIGH: 'Высокий',
  CONTRAINDICATED: 'Противопоказано',
}

export const RISK_COLOR: Record<RiskLevel, string> = {
  LOW: 'bg-green-100 text-green-800 border-green-200',
  MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  HIGH: 'bg-orange-100 text-orange-800 border-orange-200',
  CONTRAINDICATED: 'bg-red-100 text-red-800 border-red-200',
}

export interface AnalysisInput {
  drugIds: string[]
  diseaseIds: string[]
  situationId: string | null
}

export interface Finding {
  ruleName: string
  ruleDescription: string
  riskLevel: RiskLevel
  recommendation: string
}

export interface DrugSummary {
  id: string
  name: string
  inn: string
  slug: string
}

export interface DiseaseSummary {
  id: string
  name: string
}

export interface AnalysisResult {
  overallRisk: RiskLevel
  checkedDrugs: DrugSummary[]
  findings: Finding[]
  noFindingsMessage: string | null
}

// Данные для сохранения в sessionStorage между страницами Wizard → Results
export interface WizardSessionData {
  drugIds: string[]
  diseaseIds: string[]
  situationId: string | null
}
