import mongoose from 'mongoose'
const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxLength: 90 },
    email: { type: String, required: true, maxLength: 254 },
    subject: { type: String, required: true, maxLength: 140 },
    message: { type: String, required: true, maxLength: 4000 },
    notified: { type: Boolean, default: false },
  },
  { timestamps: true, bufferCommands: false, strict: 'throw' },
)
export default mongoose.model('Message', schema)
