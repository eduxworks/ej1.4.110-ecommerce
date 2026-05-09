import { NextRequest } from 'next/server'
import Stripe from 'stripe'
import { ObjectId } from 'mongodb'
import { getDb } from '@/lib/db'
import type { Order, Product } from '@/lib/types'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-04-22.dahlia',
})

export async function POST(request: NextRequest) {
  const body = await request.text()
  const sig = request.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return Response.json({ error: 'Invalid webhook signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const orderId = session.metadata?.orderId

    if (!orderId) return Response.json({ received: true })

    const db = await getDb()
    const order = await db.collection<Order>('orders').findOne({ _id: new ObjectId(orderId) })

    if (!order) return Response.json({ received: true })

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
  }

  return Response.json({ received: true })
}
