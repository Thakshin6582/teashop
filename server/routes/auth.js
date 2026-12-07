import { Router } from 'express'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { pool } from '../config/db.js'
import { authenticate } from '../middleware/auth.js'
import { createSession, destroySession } from '../config/session.js'

const router = Router()

function setToken(res, user) {
  const sessionId = createSession(user)
  res.cookie('teashop_session', sessionId, { httpOnly: true, sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 24 * 60 * 60 * 1000 })
}

router.post('/register', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim()
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) return res.status(400).json({ success: false, message: 'Please provide a valid name, email and an 8-character password.' })
    const [existing] = await pool.execute('SELECT id FROM users WHERE email=? LIMIT 1', [email])
    if (existing.length) return res.status(409).json({ success: false, message: 'An account already exists with this email.' })
    const passwordHash = await bcrypt.hash(password, 12)
    const [result] = await pool.execute('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,\'customer\')', [name, email, passwordHash])
    const user = { id: result.insertId, name, email, role: 'customer' }
    setToken(res, user)
    res.status(201).json({ success: true, data: { user } })
  } catch (error) { next(error) }
})

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    const [rows] = await pool.execute('SELECT id,name,email,password_hash,role,is_active FROM users WHERE email=? LIMIT 1', [email])
    if (!rows.length || !rows[0].is_active || !(await bcrypt.compare(password, rows[0].password_hash))) return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    const user = { id: rows[0].id, name: rows[0].name, email: rows[0].email, role: rows[0].role }
    setToken(res, user)
    res.json({ success: true, data: { user } })
  } catch (error) { next(error) }
})

router.post('/logout', (req, res) => {
  if (req.cookies?.teashop_session) destroySession(req.cookies.teashop_session)
  res.clearCookie('teashop_session')
  res.json({ success: true, message: 'Signed out securely.' })
})

router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const [rows] = await pool.execute('SELECT id FROM users WHERE email=? LIMIT 1', [email])
    if (rows.length) {
      const raw = crypto.randomBytes(32).toString('hex')
      const hash = crypto.createHash('sha256').update(raw).digest('hex')
      await pool.execute('INSERT INTO password_reset_tokens(user_id,token_hash,expires_at) VALUES(?,?,DATE_ADD(NOW(), INTERVAL 30 MINUTE))', [rows[0].id, hash])
      console.info(`Password reset token generated for local testing: ${raw}`)
    }
    res.json({ success: true, message: 'If that account exists, password reset instructions have been sent.' })
  } catch (error) { next(error) }
})

router.post('/reset-password', async (req, res, next) => {
  try {
    const token = String(req.body.token || '')
    const password = String(req.body.password || '')
    if (!token || password.length < 8) return res.status(400).json({ success: false, message: 'A valid reset token and 8-character password are required.' })
    const hash = crypto.createHash('sha256').update(token).digest('hex')
    const [rows] = await pool.execute('SELECT user_id FROM password_reset_tokens WHERE token_hash=? AND expires_at>NOW() AND used_at IS NULL LIMIT 1', [hash])
    if (!rows.length) return res.status(400).json({ success: false, message: 'This reset link is invalid or has expired.' })
    const passwordHash = await bcrypt.hash(password, 12)
    await pool.execute('UPDATE users SET password_hash=? WHERE id=?', [passwordHash, rows[0].user_id])
    await pool.execute('UPDATE password_reset_tokens SET used_at=NOW() WHERE token_hash=?', [hash])
    res.json({ success: true, message: 'Password updated successfully.' })
  } catch (error) { next(error) }
})

router.get('/profile', authenticate, async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT id,name,email,phone,role,avatar_url,created_at FROM users WHERE id=? LIMIT 1', [req.user.id])
    if (!rows.length) return res.status(404).json({ success: false, message: 'Profile not found.' })
    res.json({ success: true, data: rows[0] })
  } catch (error) { next(error) }
})

router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim()
    const phone = String(req.body.phone || '').trim()
    if (name.length < 2) return res.status(400).json({ success: false, message: 'Please enter a valid name.' })
    await pool.execute('UPDATE users SET name=?,phone=? WHERE id=?', [name, phone, req.user.id])
    const [rows] = await pool.execute('SELECT id,name,email,phone,role,avatar_url FROM users WHERE id=? LIMIT 1', [req.user.id])
    res.json({ success: true, data: rows[0] })
  } catch (error) { next(error) }
})

export default router
