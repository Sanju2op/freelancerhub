import bcrypt from 'bcryptjs'

const HASH_COST = 12

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, HASH_COST)
}

export function comparePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}
