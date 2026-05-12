'use client'

import { signOut } from 'next-auth/react'

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/' })}
      className="cursor-pointer text-sm text-gray-400 hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 rounded active:scale-95 transition-[transform,color] duration-150"
    >
      Выйти
    </button>
  )
}
