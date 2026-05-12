import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const situations = await prisma.situation.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { name: 'asc' },
  })
  return NextResponse.json(situations)
}
