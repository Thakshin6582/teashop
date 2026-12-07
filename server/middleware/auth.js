import { getSession } from '../config/session.js'

export function authenticate(req, res, next) {
  const session = req.cookies?.teashop_session ? getSession(req.cookies.teashop_session) : null
  if (!session) return res.status(401).json({ success: false, message: 'Please sign in to continue.' })
  req.user = session
  next()
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ success: false, message: 'Administrator access required.' })
  next()
}
