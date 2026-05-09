import { NextRequest } from 'next/server'
import { ObjectId } from 'mongodb'
import { getDb } from '@/lib/db'
import { getSession } from '@/lib/auth'
import type { Order } from '@/lib/types'

type Ctx = { params: Promise<{ id: string }> }

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const session = await getSession()
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  let orderId: ObjectId
  try {
    orderId = new ObjectId(id)
  } catch {
    return Response.json({ error: 'Invalid order ID' }, { status: 400 })
  }

  const db = await getDb()
  const order = await db.collection<Order>('orders').findOne({ _id: orderId })

  if (!order) return Response.json({ error: 'Order not found' }, { status: 404 })
  if (order.customerId.toString() !== session.userId) {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (order.status !== 'pending') {
    return Response.json({ error: 'Only pending orders can be cancelled' }, { status: 409 })
  }

  await db.collection('orders').deleteOne({ _id: orderId })

  return Response.json({ success: true })
}
