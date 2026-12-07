import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { pool } from '../config/db.js'

const [emailArg,password='']=process.argv.slice(2)
const email=String(emailArg||'').trim().toLowerCase()
if(!email||password.length<8){
  console.error('Usage: npm.cmd run create-admin -- <email> <password>')
  console.error('Password must be at least 8 characters.')
  process.exit(1)
}
try{
  const passwordHash=await bcrypt.hash(password,12)
  await pool.execute(`INSERT INTO users(name,email,password_hash,role) VALUES('Tea House Admin',?,?, 'admin') ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash),role='admin',is_active=1`,[email,passwordHash])
  console.log(`Administrator ready: ${email}`)
}catch(error){console.error(error.message);process.exitCode=1}finally{await pool.end()}
