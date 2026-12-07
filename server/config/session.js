import crypto from 'crypto'

const sessions = new Map()

export function createSession(user) {
  const id = crypto.randomBytes(32).toString('hex')
  sessions.set(id, { id: user.id, role: user.role, email: user.email, name: user.name, expiresAt: Date.now() + 24 * 60 * 60 * 1000 })
  return id
}

export function getSession(id) {
  const session = sessions.get(id)
  if (!session) return null
  if (session.expiresAt < Date.now()) { sessions.delete(id); return null }
  return session
}

export function destroySession(id) { sessions.delete(id) }
