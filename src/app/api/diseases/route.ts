import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')?.trim() ?? ''

  if (q.length > 0 && q.length < 2) {
    return NextResponse.json([])
  }

  const qLower = q.toLowerCase()
  const qCapitalized = qLower ? qLower.charAt(0).toUpperCase() + qLower.slice(1) : ''

  const diseases = await prisma.disease.findMany({
    where:
      q.length >= 2
        ? {
            OR: [{ name: { contains: qCapitalized } }, { name: { contains: q } }],
          }
        : undefined,
    select: { id: true, name: true, slug: true },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(diseases)
}
