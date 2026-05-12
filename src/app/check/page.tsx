import { SiteHeader } from '@/components/SiteHeader'
import { WizardShell } from '@/components/wizard/WizardShell'
import { DisclaimerModal } from '@/components/DisclaimerModal'

export default function CheckPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <DisclaimerModal />
      <SiteHeader backHref="/" backLabel="На главную" />
      <WizardShell />
    </main>
  )
}
