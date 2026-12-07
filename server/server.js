import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import path from 'path'
import authRoutes from './routes/auth.js'
import productRoutes from './routes/products.js'
import categoryRoutes from './routes/categories.js'
import commerceRoutes from './routes/commerce.js'
import orderRoutes from './routes/orders.js'
import adminRoutes from './routes/admin.js'
import contactRoutes from './routes/contact.js'
import siteReviewRoutes from './routes/siteReviews.js'
import { testConnection } from './config/db.js'
import { notFound,errorHandler } from './middleware/error.js'

const app=express()
app.set('trust proxy',1)
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}))
app.use(cors({origin:process.env.CLIENT_URL||'http://localhost:5173',credentials:true}))
app.use(express.json({limit:'1mb'}))
app.use(express.urlencoded({extended:true}))
app.use(cookieParser())
app.use('/api',rateLimit({windowMs:15*60*1000,max:300,standardHeaders:true,legacyHeaders:false}))
app.use('/uploads',express.static(path.resolve('uploads')))

app.get('/api/health',async(req,res)=>{
  try{await testConnection();res.json({success:true,message:'Database connected.',timestamp:new Date().toISOString()})}catch(error){res.status(503).json({success:false,message:'Database unavailable.',detail:error.message})}
})
app.use('/api/auth',authRoutes)
app.use('/api/products',productRoutes)
app.use('/api/categories',categoryRoutes)
app.use('/api',commerceRoutes)
app.use('/api/orders',orderRoutes)
app.use('/api/admin',adminRoutes)
app.use('/api/contact',contactRoutes)
app.use('/api/site-reviews',siteReviewRoutes)

app.use(notFound)
app.use(errorHandler)

const port=Number(process.env.PORT||5000)
app.listen(port,async()=>{
  console.log(`Tea House API listening on http://localhost:${port}`)
  try{await testConnection();console.log('MySQL database connection verified')}catch(error){console.warn(`MySQL is not ready: ${error.message}`)}
})
