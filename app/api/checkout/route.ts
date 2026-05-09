import { ObjectId } from 'mongodb'
import { getDb } from '@/lib/db'
import { getSession } from '@/lib/auth'
import type { Cart, Order } from '@/lib/types'

export async function POST() {
  try {
    const session = await getSession()
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const db = await getDb()
    const customerId = new ObjectId(session.userId)

    const cart = await db.collection<Cart>('carts').findOne({ customerId })
    if (!cart || cart.items.length === 0) {
      return Response.json({ error: 'Cart is empty' }, { status: 400 })
    }

    const total = cart.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0)

    const order = await db.collection<Order>('orders').insertOne({
      _id: undefined as never,
      customerId,
      customerEmail: session.email,
      items: cart.items,
      total,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const orderId = order.insertedId.toString()
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

    return Response.json({ url: `${baseUrl}/checkout/payment?orderId=${orderId}` })
  } catch (err) {
    console.error('Checkout error:', err)
    const message = err instanceof Error ? err.message : 'Checkout failed'
    return Response.json({ error: message }, { status: 500 })
  }
}
