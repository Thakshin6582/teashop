import { Router } from 'express'
import { pool } from '../config/db.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

router.get('/cart', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`SELECT c.*, p.name,p.slug,p.kind,p.price,p.image,p.stock_quantity FROM cart_items c JOIN products p ON p.id=c.product_id WHERE c.user_id=?`, [req.user.id])
    res.json({ success: true, data: rows })
  } catch (error) { next(error) }
})

router.post('/cart', async (req, res, next) => {
  try {
    const productRef = String(req.body.productId || '').trim()
    const productId = /^\d+$/.test(productRef) ? Number(productRef) : 0
    const quantity = Math.max(1, Math.min(99, Number(req.body.quantity || 1)))
    const packSize = String(req.body.packSize || '50g').slice(0,20)
    const [products] = await pool.execute('SELECT id,stock_quantity FROM products WHERE (id=? OR slug=?) AND is_active=1 LIMIT 1', [productId,productRef])
    if (!products.length) return res.status(404).json({ success: false, message: 'This tea is unavailable.' })
    if (quantity > products[0].stock_quantity) return res.status(409).json({ success: false, message: 'Insufficient stock.' })
    await pool.execute(`INSERT INTO cart_items(user_id,product_id,quantity,pack_size) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE quantity=quantity+VALUES(quantity)`, [req.user.id,products[0].id,quantity,packSize])
    res.status(201).json({ success: true, message: 'Added to bag.' })
  } catch (error) { next(error) }
})

router.post('/cart/sync', async (req, res, next) => {
  const items = req.body.items
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return res.status(400).json({ success: false, message: 'Your bag is empty or contains too many items.' })
  }

  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const normalized = []
    const productTotals = new Map()

    for (const item of items) {
      const productRef = String(item.productId ?? '').trim()
      const quantity = Number(item.quantity)
      const packSize = String(item.packSize || '50g')
      if (!productRef || !Number.isInteger(quantity) || quantity < 1 || quantity > 99 || !['50g', '100g', '250g'].includes(packSize)) {
        await connection.rollback()
        return res.status(400).json({ success: false, message: 'One or more bag items are invalid.' })
      }

      const productId = /^\d+$/.test(productRef) ? Number(productRef) : 0
      const [products] = await connection.execute(
        'SELECT id,stock_quantity FROM products WHERE (id=? OR slug=?) AND is_active=1 LIMIT 1 FOR UPDATE',
        [productId, productRef],
      )
      if (!products.length) {
        await connection.rollback()
        return res.status(409).json({ success: false, message: 'A tea in your bag is no longer available.' })
      }

      const product = products[0]
      productTotals.set(product.id, (productTotals.get(product.id) || 0) + quantity)
      normalized.push({ productId: product.id, quantity, packSize, stock: product.stock_quantity })
    }

    for (const [productId, quantity] of productTotals) {
      const stock = normalized.find(item => item.productId === productId)?.stock || 0
      if (quantity > stock) {
        await connection.rollback()
        return res.status(409).json({ success: false, message: 'There is not enough stock for one or more teas in your bag.' })
      }
    }

    await connection.execute('DELETE FROM cart_items WHERE user_id=?', [req.user.id])
    for (const item of normalized) {
      await connection.execute(
        'INSERT INTO cart_items(user_id,product_id,quantity,pack_size) VALUES(?,?,?,?)',
        [req.user.id, item.productId, item.quantity, item.packSize],
      )
    }
    await connection.commit()
    res.json({ success: true, message: 'Your bag is ready for checkout.' })
  } catch (error) {
    await connection.rollback()
    next(error)
  } finally {
    connection.release()
  }
})

router.put('/cart/:id', async (req, res, next) => {
  try {
    const quantity = Number(req.body.quantity)
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return res.status(400).json({ success: false, message: 'Quantity must be between 1 and 99.' })
    const [result] = await pool.execute('UPDATE cart_items SET quantity=? WHERE id=? AND user_id=?', [quantity,req.params.id,req.user.id])
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Cart item not found.' })
    res.json({ success: true, message: 'Cart updated.' })
  } catch (error) { next(error) }
})

router.delete('/cart/:id', async (req, res, next) => {
  try {
    await pool.execute('DELETE FROM cart_items WHERE id=? AND user_id=?', [req.params.id,req.user.id])
    res.json({ success: true, message: 'Removed from bag.' })
  } catch (error) { next(error) }
})

router.get('/wishlist', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`SELECT w.id,w.product_id,p.name,p.slug,p.price,p.image FROM wishlist w JOIN products p ON p.id=w.product_id WHERE w.user_id=?`, [req.user.id])
    res.json({ success: true, data: rows })
  } catch (error) { next(error) }
})

router.post('/wishlist', async (req, res, next) => {
  try {
    await pool.execute('INSERT IGNORE INTO wishlist(user_id,product_id) VALUES(?,?)', [req.user.id,Number(req.body.productId)])
    res.status(201).json({ success: true, message: 'Saved to wishlist.' })
  } catch (error) { next(error) }
})

router.delete('/wishlist/:id', async (req, res, next) => {
  try {
    await pool.execute('DELETE FROM wishlist WHERE product_id=? AND user_id=?', [req.params.id,req.user.id])
    res.json({ success: true, message: 'Removed from wishlist.' })
  } catch (error) { next(error) }
})

router.get('/addresses', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM addresses WHERE user_id=? ORDER BY is_default DESC, id DESC', [req.user.id])
    res.json({ success: true, data: rows })
  } catch (error) { next(error) }
})

router.post('/addresses', async (req, res, next) => {
  try {
    const b = req.body
    if (!b.address_line1 || !b.city || !b.postal_code || !b.phone) return res.status(400).json({ success:false,message:'Address details are incomplete.' })
    const [result] = await pool.execute(`INSERT INTO addresses(user_id,first_name,last_name,phone,address_line1,address_line2,city,state,postal_code,country,is_default) VALUES(?,?,?,?,?,?,?,?,?,?,?)`, [req.user.id,b.first_name,b.last_name||'',b.phone,b.address_line1,b.address_line2||'',b.city,b.state||'',b.postal_code,b.country||'India',b.is_default?1:0])
    res.status(201).json({ success:true,data:{id:result.insertId} })
  } catch (error) { next(error) }
})

router.post('/reviews', async (req, res, next) => {
  try {
    const rating = Number(req.body.rating)
    const productRef = String(req.body.productId || '').trim()
    const title = String(req.body.title || '').trim()
    const comment = String(req.body.comment || '').trim()
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({success:false,message:'Rating must be between 1 and 5.'})
    if (comment.length < 5 || comment.length > 2000 || title.length > 180) return res.status(400).json({success:false,message:'Add a review between 5 and 2,000 characters; the title can be up to 180 characters.'})
    const productId = /^\d+$/.test(productRef) ? Number(productRef) : 0
    const [products] = await pool.execute('SELECT id FROM products WHERE (id=? OR slug=?) AND is_active=1 LIMIT 1', [productId,productRef])
    if (!products.length) return res.status(404).json({success:false,message:'Product not found.'})
    await pool.execute(
      `INSERT INTO reviews(product_id,user_id,rating,title,comment,is_approved)
       VALUES(?,?,?,?,?,TRUE)
       ON DUPLICATE KEY UPDATE rating=VALUES(rating),title=VALUES(title),comment=VALUES(comment),is_approved=TRUE`,
      [products[0].id,req.user.id,rating,title||null,comment],
    )
    const [reviews] = await pool.execute(
      `SELECT r.id,r.rating,r.title,r.comment,r.created_at,u.name AS reviewer_name
       FROM reviews r JOIN users u ON u.id=r.user_id
       WHERE r.product_id=? AND r.user_id=? LIMIT 1`,
      [products[0].id,req.user.id],
    )
    res.status(201).json({success:true,data:reviews[0],message:'Thank you—your review has been saved.'})
  } catch (error) { next(error) }
})

router.get('/coupons', async (req,res,next) => {
  try {
    const [rows] = await pool.execute(`SELECT code,description,discount_type,discount_value,minimum_order,maximum_discount FROM coupons WHERE is_active=1 AND (starts_at IS NULL OR starts_at<=NOW()) AND (expires_at IS NULL OR expires_at>=NOW())`)
    res.json({success:true,data:rows})
  } catch(error){next(error)}
})

export default router
