import { NextRequest } from 'next/server'
import { ObjectId } from 'mongodb'
import { getDb } from '@/lib/db'
import { getSession } from '@/lib/auth'
import type { Product } from '@/lib/types'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, ctx: Ctx) {
  const session = await getSession()
  if (!session || session.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await ctx.params
  const db = await getDb()
  const product = await db.collection<Product>('products').findOne({ _id: new ObjectId(id) })

  if (!product) return Response.json({ error: 'Not found' }, { status: 404 })
  return Response.json({ product })
}

export async function PUT(request: NextRequest, ctx: Ctx) {
  const session = await getSession()
  if (!session || session.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await ctx.params
  const body = await request.json()
  const { name, description, price, stock, category, active } = body

  const db = await getDb()
  await db.collection<Product>('products').updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: Math.round(Number(price)) }),
        ...(stock !== undefined && { stock: Math.round(Number(stock)) }),
        ...(category !== undefined && { category }),
        ...(active !== undefined && { active }),
      },
    }
  )

  return Response.json({ success: true })
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const session = await getSession()
  if (!session || session.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await ctx.params
  const db = await getDb()
  await db.collection<Product>('products').updateOne(
    { _id: new ObjectId(id) },
    { $set: { active: false } }
  )

  return Response.json({ success: true })
}
