import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth/auth'

const SaveHistorySchema = z.object({
  inputJson: z.string(),
  resultJson: z.string(),
  riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CONTRAINDICATED']),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 })
  }

  const history = await prisma.analysisHistory.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return NextResponse.json(history)
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { inputJson, resultJson, riskLevel } = SaveHistorySchema.parse(body)

    const entry = await prisma.analysisHistory.create({
      data: {
        userId: session.user.id,
        inputJson,
        resultJson,
        riskLevel,
      },
    })

    return NextResponse.json(entry, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Неверный формат' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Внутренняя ошибка' }, { status: 500 })
  }
}
