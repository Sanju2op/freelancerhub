import { jwtVerify, SignJWT } from 'jose'

import { env } from '@/env'

export const AUTH_COOKIE_NAME = 'token'

export type SessionPayload = {
  userId: string
  email: string
  role: 'CLIENT' | 'FREELANCER'
  isAdmin: boolean
}

const secret = new TextEncoder().encode(env.JWT_SECRET)

export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret)

    if (
      typeof payload.userId !== 'string' ||
      typeof payload.email !== 'string' ||
      (payload.role !== 'CLIENT' && payload.role !== 'FREELANCER') ||
      typeof payload.isAdmin !== 'boolean'
    ) {
      return null
    }

    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      isAdmin: payload.isAdmin,
    }
  } catch {
    return null
  }
}
