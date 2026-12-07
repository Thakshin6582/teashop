import { Router } from 'express'
import { pool } from '../config/db.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT r.id,r.rating,r.title,r.comment,r.updated_at AS created_at,u.name AS reviewer_name
       FROM site_reviews r
       JOIN users u ON u.id=r.user_id
       ORDER BY r.updated_at DESC
       LIMIT 30`,
    )
    res.json({ success: true, data: rows })
  } catch (error) { next(error) }
})

router.post('/', authenticate, async (req, res, next) => {
  try {
    const rating = Number(req.body.rating)
    const title = String(req.body.title || '').trim()
    const comment = String(req.body.comment || '').trim()
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' })
    }
    if (comment.length < 5 || comment.length > 2000 || title.length > 180) {
      return res.status(400).json({ success: false, message: 'Add a review between 5 and 2,000 characters; the title can be up to 180 characters.' })
    }

    await pool.execute(
      `INSERT INTO site_reviews(user_id,rating,title,comment)
       VALUES(?,?,?,?)
       ON DUPLICATE KEY UPDATE rating=VALUES(rating),title=VALUES(title),comment=VALUES(comment),updated_at=CURRENT_TIMESTAMP`,
      [req.user.id, rating, title || null, comment],
    )
    const [rows] = await pool.execute(
      `SELECT r.id,r.rating,r.title,r.comment,r.updated_at AS created_at,u.name AS reviewer_name
       FROM site_reviews r JOIN users u ON u.id=r.user_id
       WHERE r.user_id=? LIMIT 1`,
      [req.user.id],
    )
    res.status(201).json({ success: true, data: rows[0], message: 'Thank you for sharing your Zip Royal review.' })
  } catch (error) { next(error) }
})

export default router
