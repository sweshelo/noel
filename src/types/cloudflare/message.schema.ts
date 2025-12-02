import { z } from 'zod'

// R2EventBody Zod Schema
export const R2EventBodySchema = z.object({
  account: z.string(),
  bucket: z.string(),
  eventTime: z.string(),
  action: z.string(),
  object: z.object({
    key: z.string(),
    eTag: z.string(),
    size: z.number(),
  }),
})

// Message structure with R2EventBody in body
export const R2MessageSchema = z.object({
  body: R2EventBodySchema,
  timestamp: z.date(),
  id: z.string(),
  attempts: z.number(),
})

// Type inference from Zod schema
export type R2Message = z.infer<typeof R2MessageSchema>
export type ValidatedR2EventBody = z.infer<typeof R2EventBodySchema>
