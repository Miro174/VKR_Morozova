'use client'

import { Suspense, useState, useEffect } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'

function SignInForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  // Если есть pending_save — показываем подсказку
  const [hasPending, setHasPending] = useState(false)
  useEffect(() => {
    setHasPending(!!sessionStorage.getItem('pending_save'))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })
      if (res?.error) {
        toast.error('Неверный email или пароль')
        return
      }

      // Сохранить pending_save после входа
      const pending = sessionStorage.getItem('pending_save')
      if (pending) {
        try {
          const result = JSON.parse(pending)
          await fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              inputJson: JSON.stringify({ checkedDrugs: result.checkedDrugs }),
              resultJson: pending,
              riskLevel: result.overallRisk,
            }),
          })
          sessionStorage.removeItem('pending_save')
          toast.success('Результат сохранён в историю')
        } catch {
          // Если не получилось — не критично
        }
      }

      router.push(callbackUrl)
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <Link href="/" className="text-sm text-gray-400 hover:text-gray-600 transition-colors duration-150">
            ← На главную
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Вход</h1>
          {hasPending && (
            <p className="mt-2 text-sm text-brand-600">
              Войдите, чтобы сохранить результат проверки
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-elevated space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="example@mail.ru"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-[border-color,box-shadow] duration-150"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Пароль
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-[border-color,box-shadow] duration-150"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 active:scale-[0.97] disabled:opacity-60 transition-[transform,background-color,opacity] duration-150"
          >
            {loading ? 'Входим…' : 'Войти'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          Нет аккаунта?{' '}
          <Link href="/sign-up" className="font-medium text-brand-600 hover:text-brand-700 hover:underline transition-colors duration-150">
            Зарегистрироваться
          </Link>
        </p>
      </div>
    </main>
  )
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  )
}
