import { SiteHeader } from '@/components/SiteHeader'
import { ResultsContent } from '@/components/results/ResultsContent'

export default function ResultsPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <SiteHeader backHref="/check" backLabel="Новая проверка" />
      <ResultsContent />
    </main>
  )
}
