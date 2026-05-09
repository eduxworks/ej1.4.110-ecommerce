import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getDb } from '@/lib/db'
import { createSession } from '@/lib/auth'
import type { User } from '@/lib/types'

const COOKIE_NAME = 'auth_session'

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email and password required' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
    }

    const db = await getDb()
    const existing = await db.collection<User>('users').findOne({ email: email.toLowerCase() })
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const result = await db.collection('users').insertOne({
      email: email.toLowerCase(),
      passwordHash,
      role: 'customer',
      name,
      createdAt: new Date(),
    })

    const token = await createSession({
      userId: result.insertedId.toString(),
      email: email.toLowerCase(),
      role: 'customer',
      name,
    })

    const response = NextResponse.json({ success: true }, { status: 201 })
    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return response
  } catch (err) {
    console.error('Register error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
