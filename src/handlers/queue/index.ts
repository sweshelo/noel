import { z } from 'zod'
import { image2result } from '../../services/openai'
import { R2MessageSchema } from '../../types/cloudflare/message.schema'

export const queue = async (
  batch: MessageBatch<unknown>,
  env: Env,
  ctx: ExecutionContext,
) => {
  console.info('=== 👼 Noel Requested 🗡️ ===')

  // Validate and process each message
  for (const message of batch.messages) {
    try {
      // Validate message structure with Zod
      const validatedMessage = R2MessageSchema.parse(message)

      // Now we can safely access the validated R2EventBody
      const r2Event = validatedMessage.body
      const objectKey = r2Event.object.key

      // Construct the full path to the R2 object
      const path = `https://${env.R2_DOMAIN}/${objectKey}`

      // Process the image
      const response = await image2result(path, env)
      console.info(response)

      // Acknowledge the message after successful processing
      message.ack()
    } catch (error) {
      // Handle validation or processing errors
      if (error instanceof z.ZodError) {
        console.error('❌ Message validation failed:', {
          messageId: message.id || 'unknown',
          errors: error.issues,
          message: JSON.stringify(message),
        })

        // Retry the message (or ack if you want to skip invalid messages)
        message.retry()
      } else {
        console.error('❌ Error processing message:', {
          messageId: message.id || 'unknown',
          error: error instanceof Error ? error.message : String(error),
        })

        // Retry on processing errors
        message.retry()
      }
    }
  }

  return
}
