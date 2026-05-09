import { NextRequest } from 'next/server'
import { ObjectId } from 'mongodb'
import { getDb } from '@/lib/db'
import { getSession } from '@/lib/auth'
import type { Cart, Product } from '@/lib/types'

export async function GET() {
  const session = await getSession()
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const db = await getDb()
  const cart = await db.collection<Cart>('carts').findOne({
    customerId: new ObjectId(session.userId),
  })

  return Response.json({ cart: cart ?? { items: [] } })
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { productId, qty = 1 } = await request.json()
  if (!productId) return Response.json({ error: 'productId required' }, { status: 400 })

  const db = await getDb()
  const product = await db.collection<Product>('products').findOne({
    _id: new ObjectId(productId),
    active: true,
  })

  if (!product) return Response.json({ error: 'Product not found' }, { status: 404 })
  if (product.stock < qty) return Response.json({ error: 'Insufficient stock' }, { status: 400 })

  const customerId = new ObjectId(session.userId)
  const cart = await db.collection<Cart>('carts').findOne({ customerId })

  if (!cart) {
    await db.collection<Cart>('carts').insertOne({
      _id: undefined as never,
      customerId,
      items: [{ productId: product._id, name: product.name, qty, unitPrice: product.price }],
      updatedAt: new Date(),
    })
  } else {
    const existing = cart.items.findIndex((i) => i.productId.toString() === productId)
    if (existing >= 0) {
      cart.items[existing].qty += qty
    } else {
      cart.items.push({ productId: product._id, name: product.name, qty, unitPrice: product.price })
    }
    await db.collection<Cart>('carts').updateOne(
      { customerId },
      { $set: { items: cart.items, updatedAt: new Date() } }
    )
  }

  return Response.json({ success: true })
}

export async function PUT(request: NextRequest) {
  const session = await getSession()
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { productId, qty } = await request.json()
  const db = await getDb()
  const customerId = new ObjectId(session.userId)

  if (qty <= 0) {
    await db.collection<Cart>('carts').updateOne(
      { customerId },
      { $pull: { items: { productId: new ObjectId(productId) } } as never }
    )
  } else {
    await db.collection<Cart>('carts').updateOne(
      { customerId, 'items.productId': new ObjectId(productId) },
      { $set: { 'items.$.qty': qty, updatedAt: new Date() } }
    )
  }

  return Response.json({ success: true })
}

export async function DELETE(request: NextRequest) {
  const session = await getSession()
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const productId = searchParams.get('productId')

  const db = await getDb()
  const customerId = new ObjectId(session.userId)

  if (!productId) {
    await db.collection<Cart>('carts').deleteOne({ customerId })
    return Response.json({ success: true })
  }

  await db.collection<Cart>('carts').updateOne(
    { customerId },
    { $pull: { items: { productId: new ObjectId(productId) } } as never }
  )

  return Response.json({ success: true })
}
