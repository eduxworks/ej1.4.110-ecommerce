import { NextRequest } from 'next/server'
import { getDb } from '@/lib/db'
import { getSession } from '@/lib/auth'
import type { Product } from '@/lib/types'

export async function GET() {
  const session = await getSession()
  if (!session || session.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const db = await getDb()
  const products = await db.collection<Product>('products').find({}).sort({ createdAt: -1 }).toArray()

  return Response.json({ products })
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()
  const { name, description, price, stock, category } = body

  if (!name || !description || price == null || stock == null || !category) {
    return Response.json({ error: 'All fields required' }, { status: 400 })
  }

  const db = await getDb()
  const result = await db.collection<Product>('products').insertOne({
    _id: undefined as never,
    name,
    description,
    price: Math.round(Number(price)),
    stock: Math.round(Number(stock)),
    category,
    active: true,
    createdAt: new Date(),
  })

  return Response.json({ id: result.insertedId }, { status: 201 })
}
