import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')?.trim() ?? ''
  const limit = Math.min(Number(searchParams.get('limit')) || 10, 20)

  if (q.length < 2) {
    return NextResponse.json([])
  }

  const qLower = q.toLowerCase()
  // Ищем по МНН (строчные буквы) и по торговому названию (с заглавной буквы)
  const qCapitalized = qLower.charAt(0).toUpperCase() + qLower.slice(1)

  const drugs = await prisma.drug.findMany({
    where: {
      OR: [
        { inn: { contains: qLower } },
        { name: { contains: qCapitalized } },
        { name: { contains: q } },
      ],
    },
    take: limit,
    select: { id: true, name: true, inn: true, category: true },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(drugs)
}
