import { Router } from 'express'
import { pool } from '../config/db.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'

const router = Router()

router.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search || req.query.q || '').trim()
    const category = String(req.query.category || '').trim()
    const sort = String(req.query.sort || 'featured')
    const sortSql = sort === 'price-low' ? 'p.price ASC' : sort === 'price-high' ? 'p.price DESC' : sort === 'rating' ? 'p.rating DESC' : 'p.id ASC'
    let sql = `SELECT p.*, c.name AS category FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.is_active=1`
    const params = []
    if (search) { sql += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.kind LIKE ?)'; params.push(`%${search}%`,`%${search}%`,`%${search}%`) }
    if (category) { sql += ' AND c.slug=?'; params.push(category) }
    sql += ` ORDER BY ${sortSql}`
    const [rows] = await pool.execute(sql, params)
    res.json({ success: true, data: rows })
  } catch (error) { next(error) }
})

router.get('/categories', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM categories WHERE is_active=1 ORDER BY name')
    res.json({ success: true, data: rows })
  } catch (error) { next(error) }
})

router.get('/:id/reviews', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT r.id,r.rating,r.title,r.comment,r.created_at,u.name AS reviewer_name
       FROM reviews r
       JOIN products p ON p.id=r.product_id
       JOIN users u ON u.id=r.user_id
       WHERE (p.id=? OR p.slug=?) AND r.is_approved=1
       ORDER BY r.created_at DESC`,
      [/^\d+$/.test(req.params.id) ? Number(req.params.id) : 0, req.params.id],
    )
    res.json({ success: true, data: rows })
  } catch (error) { next(error) }
})

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`SELECT p.*, c.name AS category FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.id=? OR p.slug=? LIMIT 1`, [req.params.id, req.params.id])
    if (!rows.length) return res.status(404).json({ success: false, message: 'Product not found.' })
    res.json({ success: true, data: rows[0] })
  } catch (error) { next(error) }
})

router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { category_id, name, slug, kind, description, detail, ingredients, brew, price, discount_percent = 0, stock_quantity = 0, rating = 0, tag, image } = req.body
    const [result] = await pool.execute(`INSERT INTO products(category_id,name,slug,kind,description,detail,ingredients,brew,price,discount_percent,stock_quantity,rating,tag,image) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [category_id || null,name,slug,kind,description,detail,ingredients,brew,price,discount_percent,stock_quantity,rating,tag,image])
    res.status(201).json({ success: true, data: { id: result.insertId } })
  } catch (error) { next(error) }
})

router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const fields = ['category_id','name','slug','kind','description','detail','ingredients','brew','price','discount_percent','stock_quantity','rating','tag','image','is_active']
    const updates = fields.filter(field => req.body[field] !== undefined)
    if (!updates.length) return res.status(400).json({ success: false, message: 'No product fields supplied.' })
    await pool.execute(`UPDATE products SET ${updates.map(field => `${field}=?`).join(',')} WHERE id=?`, [...updates.map(field => req.body[field]), req.params.id])
    res.json({ success: true, message: 'Product updated.' })
  } catch (error) { next(error) }
})

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    await pool.execute('UPDATE products SET is_active=0 WHERE id=?', [req.params.id])
    res.json({ success: true, message: 'Product deactivated.' })
  } catch (error) { next(error) }
})

export default router
