import { NextRequest } from 'next/server'
import { ObjectId } from 'mongodb'
import { getDb } from '@/lib/db'
import { getSession } from '@/lib/auth'
import type { Order, Product } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { orderId } = await request.json()
    if (!orderId) return Response.json({ error: 'Missing orderId' }, { status: 400 })

    const db = await getDb()
    const order = await db.collection<Order>('orders').findOne({ _id: new ObjectId(orderId) })

    if (!order) return Response.json({ error: 'Order not found' }, { status: 404 })
    if (order.customerId.toString() !== session.userId) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }
    if (order.status !== 'pending') {
      return Response.json({ error: 'Order already processed' }, { status: 409 })
    }

    await db.collection<Order>('orders').updateOne(
      { _id: new ObjectId(orderId) },
      { $set: { status: 'paid', updatedAt: new Date() } }
    )

    for (const item of order.items) {
      await db.collection<Product>('products').updateOne(
        { _id: item.productId },
        { $inc: { stock: -item.qty } }
      )
    }

    await db.collection('carts').deleteOne({ customerId: order.customerId })

    return Response.json({ success: true })
  } catch (err) {
    console.error('Confirm error:', err)
    const message = err instanceof Error ? err.message : 'Confirmation failed'
    return Response.json({ error: message }, { status: 500 })
  }
}
