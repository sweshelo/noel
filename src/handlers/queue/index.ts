import { z } from 'zod'
import { image2result } from '../../services/openai'
import { processGameImage } from '../../services/supabase'
import { getSupabaseClient } from '../../services/supabase/client'
import { R2MessageSchema } from '../../types/cloudflare/message.schema'
import type { Database } from '../../types/database.types'
import { toFullWidth } from '../../utils/text'

const teamResultToInt = (result: ResultSchema['result']) => {
  switch (result) {
    case 'DRAW':
      return 0
    case 'WIN':
      return 1
    case 'LOSE':
      return -1
  }
}

type Result = Database['public']['Tables']['game_result']['Insert']

export const queue = async (
  batch: MessageBatch<unknown>,
  env: Env,
  ctx: ExecutionContext,
) => {
  console.info('=== 👼 Noel Requested 🗡️ ===')
  const supabase = getSupabaseClient(env)

  // Validate and process each message
  for (const message of batch.messages) {
    try {
      // Validate message structure with Zod
      const validatedMessage = R2MessageSchema.parse(message)

      // Now we can safely access the validated R2EventBody
      const r2Event = validatedMessage.body
      const objectKey = r2Event.object.key

      // Extract UUID from objectKey (e.g., "uploads/uuid.jpg" -> "uuid")
      const uuidMatch = objectKey.match(
        /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i,
      )
      if (!uuidMatch) {
        console.error('❌ Failed to extract UUID from objectKey:', objectKey)
        message.retry()
        continue
      }
      const uuid = uuidMatch[1]

      // Construct the full path to the R2 object
      const path = `https://${env.R2_DOMAIN}/${objectKey}`

      // Process the image
      const response = await image2result(path, env)
      console.info(response)

      // 得られたJSONを整形
      const results: Result[] = [
        ...(response?.team.your.member.map((result) => ({
          player_name: toFullWidth(result.name),
          team: true,
          is_win: teamResultToInt(response.result),
          is_mvp: result.isMVP,
          is_you: result.isYOU,
          score: result.score,
          kill: result.kill,
          charge: result.charge,
          chain: result.chain,
          flight: result.flight,
          assist: result.assist,
          achievement: result.achievement
            ? toFullWidth(result.achievement)
            : undefined,
        })) ?? []),
        ...(response?.team.enemy.member.map((result) => ({
          player_name: toFullWidth(result.name),
          team: false,
          is_win: teamResultToInt(response.result) * -1,
          is_mvp: result.isMVP,
          score: result.score,
          kill: result.kill,
          charge: result.charge,
          chain: result.chain,
          flight: result.flight,
          assist: result.assist,
          achievement: result.achievement
            ? toFullWidth(result.achievement)
            : undefined,
        })) ?? []),
      ]

      console.info(results)

      // Supabase DB に挿入
      const { success, error: dbError } = await processGameImage(supabase, {
        objectKey: uuid,
        results,
      })

      if (!success) {
        console.error('❌ Failed to process game image:', dbError)
        message.retry()
        continue
      }

      console.info('✅ Successfully processed game image:', uuid)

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
