import { z } from 'zod'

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
