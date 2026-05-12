import { auth } from '@/lib/auth/auth'
import Link from 'next/link'
import { SignOutButton } from '@/components/SignOutButton'

interface Props {
  backHref?: string
  backLabel?: string
}

export async function SiteHeader({ backHref, backLabel }: Props) {
  const session = await auth()

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100/60 bg-white/80 px-4 py-3 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
        {/* Левая часть — назад или логотип */}
        <div>
          {backHref ? (
            <Link href={backHref} className="text-sm font-medium text-brand-600 hover:text-brand-700 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 rounded transition-colors duration-150">
              ← {backLabel ?? 'Назад'}
            </Link>
          ) : (
            <Link href="/" className="text-sm font-semibold text-gray-900 hover:text-brand-700 transition-colors duration-150">
              Безопасность лекарств
            </Link>
          )}
        </div>

        {/* Правая часть — навигация по сессии */}
        <nav className="flex items-center gap-3">
          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-150"
              >
                {session.user.name ?? session.user.email}
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/sign-in" className="text-sm text-gray-500 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 rounded transition-colors duration-150">
                Войти
              </Link>
              <Link
                href="/sign-up"
                className="rounded-xl bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white shadow-elevated hover:bg-brand-700 hover:shadow-elevated-hover focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.97] transition-[transform,box-shadow,background-color] duration-150"
              >
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
