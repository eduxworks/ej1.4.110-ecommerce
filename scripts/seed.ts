import { MongoClient, ObjectId } from 'mongodb'
import bcrypt from 'bcryptjs'

const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27018/ecommerce'

async function seed() {
  const client = new MongoClient(uri)
  await client.connect()
  const db = client.db()

  await db.collection('users').deleteMany({})
  await db.collection('products').deleteMany({})
  await db.collection('orders').deleteMany({})
  await db.collection('carts').deleteMany({})

  const adminHash = await bcrypt.hash('admin123', 12)
  const customerHash = await bcrypt.hash('pass1234', 12)

  const users = await db.collection('users').insertMany([
    {
      email: 'admin@shop.com',
      passwordHash: adminHash,
      role: 'admin',
      name: 'Admin User',
      createdAt: new Date(),
    },
    ...Array.from({ length: 5 }, (_, i) => ({
      email: `customer${i + 1}@shop.com`,
      passwordHash: customerHash,
      role: 'customer',
      name: `Customer ${i + 1}`,
      createdAt: new Date(),
    })),
  ])

  const products = await db.collection('products').insertMany([
    // Electronics
    {
      name: 'Wireless Headphones',
      description: 'Premium noise-cancelling over-ear headphones with 30hr battery.',
      price: 14999,
      stock: 50,
      category: 'Electronics',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'Mechanical Keyboard',
      description: 'Compact TKL mechanical keyboard with RGB backlight and tactile switches.',
      price: 8999,
      stock: 30,
      category: 'Electronics',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'USB-C Hub 7-in-1',
      description: 'Multiport adapter with HDMI, USB 3.0, SD card, and PD charging.',
      price: 4999,
      stock: 75,
      category: 'Electronics',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse with silent clicks and 12-month battery life.',
      price: 3499,
      stock: 100,
      category: 'Electronics',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'Smart LED Desk Lamp',
      description: 'Touch-controlled desk lamp with USB charging port and 5 color temperatures.',
      price: 5999,
      stock: 40,
      category: 'Electronics',
      active: true,
      createdAt: new Date(),
    },
    // Books
    {
      name: 'Clean Code',
      description: 'A handbook of agile software craftsmanship by Robert C. Martin.',
      price: 3999,
      stock: 60,
      category: 'Books',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'The Pragmatic Programmer',
      description: 'Your journey to mastery — 20th anniversary edition.',
      price: 4499,
      stock: 45,
      category: 'Books',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'Designing Data-Intensive Applications',
      description: 'Deep dive into the principles behind reliable, scalable systems.',
      price: 5499,
      stock: 35,
      category: 'Books',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'Atomic Habits',
      description: 'An easy and proven way to build good habits and break bad ones.',
      price: 1999,
      stock: 120,
      category: 'Books',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'You Don\'t Know JS',
      description: 'Book series diving deep into the JavaScript language mechanisms.',
      price: 2999,
      stock: 55,
      category: 'Books',
      active: true,
      createdAt: new Date(),
    },
    // Home
    {
      name: 'Bamboo Desk Organizer',
      description: 'Natural bamboo desktop organizer with 5 compartments and phone stand.',
      price: 2499,
      stock: 80,
      category: 'Home',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'Pour-Over Coffee Set',
      description: 'Hand-crafted ceramic pour-over dripper with matching carafe.',
      price: 4999,
      stock: 25,
      category: 'Home',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'Scented Soy Candle',
      description: 'Hand-poured 8oz soy candle, cedar & sandalwood scent, 45hr burn.',
      price: 1899,
      stock: 90,
      category: 'Home',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'Linen Throw Pillow',
      description: 'Minimalist stonewashed linen pillow cover, 20×20 inches, various colors.',
      price: 2999,
      stock: 60,
      category: 'Home',
      active: true,
      createdAt: new Date(),
    },
    {
      name: 'Cast Iron Skillet',
      description: 'Pre-seasoned 10-inch cast iron skillet, oven-safe, lifetime guarantee.',
      price: 3499,
      stock: 40,
      category: 'Home',
      active: true,
      createdAt: new Date(),
    },
  ])

  const productIds = Object.values(products.insertedIds)
  const customerIds = Object.values(users.insertedIds).slice(1)

  const statuses = ['pending', 'paid', 'shipped', 'paid', 'shipped']
  const sampleOrders = statuses.map((status, i) => ({
    customerId: customerIds[i % customerIds.length],
    customerEmail: `customer${(i % 5) + 1}@shop.com`,
    items: [
      {
        productId: productIds[i * 3],
        name: 'Sample Product',
        qty: 1 + (i % 3),
        unitPrice: 2999 + i * 500,
      },
    ],
    total: (2999 + i * 500) * (1 + (i % 3)),
    status,
    createdAt: new Date(Date.now() - i * 86400000),
    updatedAt: new Date(Date.now() - i * 86400000),
  }))

  await db.collection('orders').insertMany(sampleOrders)

  console.log('Seed complete:')
  console.log('  Admin: admin@shop.com / admin123')
  console.log('  Customers: customer1-5@shop.com / pass1234')
  console.log(`  Products: ${Object.keys(products.insertedIds).length}`)
  console.log(`  Orders: ${sampleOrders.length}`)

  await client.close()
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
