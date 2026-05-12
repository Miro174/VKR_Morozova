import type { NextAuthConfig } from 'next-auth'

/**
 * Базовая конфигурация NextAuth — БЕЗ зависимостей от Prisma/БД.
 * Используется в middleware (Edge Runtime), где нативные модули недоступны.
 */
export const authConfig: NextAuthConfig = {
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/sign-in',
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) token.id = user.id
      return token
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id as string
      return session
    },
    authorized({ auth, request: { nextUrl } }) {
      const protectedPaths = ['/dashboard', '/history']
      const isProtected = protectedPaths.some((p) => nextUrl.pathname.startsWith(p))

      if (isProtected && !auth?.user) {
        return Response.redirect(
          new URL(`/sign-in?callbackUrl=${nextUrl.pathname}`, nextUrl.origin),
        )
      }

      return true
    },
  },
  providers: [], // провайдеры добавляются в auth.ts
}
