import { z } from 'zod'
import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import Message from '../models/Message.js'

const line = z
  .string()
  .trim()
  .regex(/^[^\r\n\p{Cc}]+$/u)
export const contactSchema = z
  .object({
    name: line.min(2).max(90),
    email: z.string().trim().max(254).pipe(z.email()),
    subject: line.min(3).max(140),
    message: z
      .string()
      .trim()
      .min(10)
      .max(4000)
      .transform((s) => s.replace(/(?![\t\n\r])\p{Cc}/gu, ''))
      .pipe(z.string().trim().min(10)),
    website: z.literal('').optional(),
  })
  .strict()
export function contactService(env = process.env) {
  const {
    SMTP_HOST,
    SMTP_USER,
    SMTP_PASS,
    SMTP_FROM,
    SMTP_PORT = '587',
    CONTACT_TO = 'walid.charoune@gmail.com',
  } = env
  const transporter =
    SMTP_HOST &&
    SMTP_USER &&
    SMTP_PASS &&
    nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_PORT === '465',
      requireTLS: SMTP_PORT !== '465',
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 5000,
      greetingTimeout: 4000,
      socketTimeout: 8000,
    })
  return {
    ready: () => Boolean(transporter) && mongoose.connection.readyState === 1,
    save: (fields) => Message.create(fields),
    notify: async (fields) => {
      const info = await transporter.sendMail({
        from: SMTP_FROM || SMTP_USER,
        to: CONTACT_TO,
        replyTo: { name: fields.name, address: fields.email },
        subject: '[Portfolio] ' + fields.subject,
        text: fields.name + ' <' + fields.email + '>\n\n' + fields.message,
      })
      if (!info.accepted?.length) throw Error('Recipient not accepted')
    },
  }
}
