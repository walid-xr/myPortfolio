import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true })
const { PORT = 5050, MONGODB_URI } = process.env
let retry
async function connect() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 4500 })
  } catch {
    console.warn('MongoDB unavailable. Retrying in 30s.')
    retry = setTimeout(connect, 30000)
  }
}
if (MONGODB_URI) connect()
const server = createApp().listen(Number(PORT), () => console.log('Portfolio API listening on ' + PORT))
function shutdown() {
  clearTimeout(retry)
  server.close(async () => {
    await mongoose.disconnect()
    process.exit(0)
  })
}
process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
