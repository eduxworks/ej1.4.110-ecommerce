import { redirect } from 'next/navigation'
import { ObjectId } from 'mongodb'
import { getDb } from '@/lib/db'
import { getSession } from '@/lib/auth'
import type { Order } from '@/lib/types'
import MockPaymentForm from '@/app/components/MockPaymentForm'

interface Props {
  searchParams: Promise<{ orderId?: string }>
}

export default async function PaymentPage({ searchParams }: Props) {
  const { orderId } = await searchParams

  if (!orderId) redirect('/cart')

  const session = await getSession()
  if (!session) redirect('/login')

  const db = await getDb()
  let order: Order | null = null

  try {
    order = await db.collection<Order>('orders').findOne({
      _id: new ObjectId(orderId),
      customerId: new ObjectId(session.userId),
    })
  } catch {
    redirect('/cart')
  }

  if (!order) redirect('/cart')
  if (order.status !== 'pending') redirect('/orders')

  const items = order.items.map((item) => ({
    name: item.name,
    qty: item.qty,
    unitPrice: item.unitPrice,
  }))

  return (
    <MockPaymentForm
      orderId={orderId}
      items={items}
      total={order.total}
    />
  )
}
