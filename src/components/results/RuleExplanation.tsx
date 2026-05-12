interface Props {
  ruleName: string
  ruleDescription: string
}

export function RuleExplanation({ ruleName, ruleDescription }: Props) {
  return (
    <div className="mt-2 px-3 py-2 bg-gray-50 rounded text-xs text-gray-500 border border-gray-100">
      <span className="font-mono">{ruleName}</span>
      {ruleDescription && <span className="ml-2">— {ruleDescription}</span>}
    </div>
  )
}
