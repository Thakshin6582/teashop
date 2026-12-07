import { Router } from 'express'
import { pool } from '../config/db.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'

const router = Router()

router.use(authenticate)

router.post('/', async (req, res, next) => {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [cart] = await connection.execute(`SELECT c.*,p.name,p.price,p.stock_quantity FROM cart_items c JOIN products p ON p.id=c.product_id WHERE c.user_id=? FOR UPDATE`, [req.user.id])
    if (!cart.length) { await connection.rollback(); return res.status(400).json({success:false,message:'Your bag is empty.'}) }
    for (const item of cart) {
      if (item.quantity > item.stock_quantity) { await connection.rollback(); return res.status(409).json({success:false,message:`Insufficient stock for ${item.name}.`}) }
    }
    const subtotal = cart.reduce((sum,item) => sum + Number(item.price)*item.quantity,0)
    const shipping = subtotal >= 1500 ? 0 : 99
    let discount = 0
    let couponId = null
    if (req.body.couponCode) {
      const [coupons] = await connection.execute(`SELECT * FROM coupons WHERE code=? AND is_active=1 AND (starts_at IS NULL OR starts_at<=NOW()) AND (expires_at IS NULL OR expires_at>=NOW()) LIMIT 1`, [String(req.body.couponCode).toUpperCase()])
      if (coupons.length && subtotal >= Number(coupons[0].minimum_order)) {
        couponId=coupons[0].id
        discount=coupons[0].discount_type==='percentage' ? Math.min(subtotal*Number(coupons[0].discount_value)/100,Number(coupons[0].maximum_discount||subtotal)) : Number(coupons[0].discount_value)
      }
    }
    const total = Math.max(0,subtotal-discount+shipping)
    const orderNumber = `TH-${Date.now()}-${req.user.id}`
    const b=req.body
    const address = [b.address,b.addressLine2,b.city,b.postal_code].filter(Boolean).join(', ')
    const [order] = await connection.execute(`INSERT INTO orders(user_id,coupon_id,order_number,status,subtotal,discount_amount,shipping_amount,total_amount,payment_method,payment_status,shipping_name,shipping_phone,shipping_address,shipping_city,shipping_postal_code) VALUES(?,?,?, 'Pending',?,?,?,?,'cod','Pending',?,?,?,?,?)`, [req.user.id,couponId,orderNumber,subtotal,discount,shipping,total,`${b.firstName||''} ${b.lastName||''}`.trim(),b.phone,address,b.city,b.postal_code])
    for (const item of cart) {
      await connection.execute('INSERT INTO order_items(order_id,product_id,product_name,pack_size,quantity,unit_price,line_total) VALUES(?,?,?,?,?,?,?)',[order.insertId,item.product_id,item.name,item.pack_size,item.quantity,item.price,item.quantity*item.price])
      await connection.execute('UPDATE products SET stock_quantity=stock_quantity-? WHERE id=?',[item.quantity,item.product_id])
      await connection.execute('INSERT INTO inventory_transactions(product_id,order_id,transaction_type,quantity_change,reference) VALUES(?,?,\'sale\',?,\'Checkout sale\')',[item.product_id,order.insertId,-item.quantity])
    }
    if (couponId) await connection.execute('INSERT INTO coupon_usage(coupon_id,user_id,order_id,discount_amount) VALUES(?,?,?,?)',[couponId,req.user.id,order.insertId,discount])
    await connection.execute('DELETE FROM cart_items WHERE user_id=?',[req.user.id])
    await connection.commit()
    res.status(201).json({success:true,data:{id:order.insertId,orderNumber,total}})
  } catch(error){await connection.rollback();next(error)} finally{connection.release()}
})

router.get('/', async (req,res,next) => {
  try {
    const admin = req.user.role==='admin'
    const [rows] = await pool.execute(`SELECT o.*,u.name AS customer_name,u.email AS customer_email FROM orders o JOIN users u ON u.id=o.user_id ${admin?'':'WHERE o.user_id=?'} ORDER BY o.created_at DESC`, admin?[]:[req.user.id])
    res.json({success:true,data:rows})
  } catch(error){next(error)}
})

router.get('/:id', async (req,res,next) => {
  try {
    const [orders] = await pool.execute('SELECT * FROM orders WHERE id=? AND (?=1 OR user_id=?) LIMIT 1',[req.params.id,req.user.role==='admin'?1:0,req.user.id])
    if(!orders.length)return res.status(404).json({success:false,message:'Order not found.'})
    const [items]=await pool.execute('SELECT * FROM order_items WHERE order_id=?',[req.params.id])
    res.json({success:true,data:{...orders[0],items}})
  } catch(error){next(error)}
})

router.patch('/:id/status', requireAdmin, async (req,res,next) => {
  try {
    const allowed=['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled']
    if(!allowed.includes(req.body.status))return res.status(400).json({success:false,message:'Invalid order status.'})
    await pool.execute('UPDATE orders SET status=? WHERE id=?',[req.body.status,req.params.id])
    res.json({success:true,message:'Order status updated.'})
  } catch(error){next(error)}
})

export default router
