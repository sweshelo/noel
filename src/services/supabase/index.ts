import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../../types/database.types'

type GameResult = Database['public']['Tables']['game_result']['Insert']

interface ProcessGameImageParams {
  objectKey: string
  results: Omit<GameResult, 'game_id'>[]
}

/**
 * ゲーム画像の処理結果をデータベースに保存する
 *
 * 処理フロー:
 * 1. game_imageテーブルからobjectKeyに一致するレコードを取得
 * 2. gameテーブルで対応するレコードを検索、存在しない場合は作成
 * 3. game_resultテーブルに結果を一括挿入
 * 4. game_imageのprocessedフラグをtrueに更新
 */
export const processGameImage = async (
  supabase: SupabaseClient<Database>,
  params: ProcessGameImageParams,
): Promise<{ success: boolean; error?: string }> => {
  const { objectKey, results } = params

  try {
    // 1. game_imageテーブルからレコードを取得
    const { data: gameImage, error: imageError } = await supabase
      .from('game_image')
      .select('*')
      .eq('id', objectKey)
      .single()

    if (imageError) {
      console.error('❌ Failed to fetch game_image:', imageError)
      return {
        success: false,
        error: `Failed to fetch game_image: ${imageError.message}`,
      }
    }

    if (!gameImage) {
      console.error('❌ game_image not found for objectKey:', objectKey)
      return {
        success: false,
        error: `game_image not found for objectKey: ${objectKey}`,
      }
    }

    // 2. gameテーブルでレコードを検索または作成
    const { data: existingGame, error: gameSelectError } = await supabase
      .from('game')
      .select('id')
      .eq('image_id', objectKey)
      .maybeSingle()

    if (gameSelectError) {
      console.error('❌ Failed to search game:', gameSelectError)
      return {
        success: false,
        error: `Failed to search game: ${gameSelectError.message}`,
      }
    }

    let gameId: number

    if (!existingGame) {
      // gameレコードが存在しない場合は新規作成
      const { data: newGame, error: gameInsertError } = await supabase
        .from('game')
        .insert({
          image_id: objectKey,
          recorded_by: gameImage.user_id,
          played_at: gameImage.taken_at,
        })
        .select('id')
        .single()

      if (gameInsertError || !newGame) {
        console.error('❌ Failed to create game record:', gameInsertError)
        return {
          success: false,
          error: `Failed to create game record: ${gameInsertError?.message}`,
        }
      }

      gameId = newGame.id
      console.info('✅ Created new game record with id:', gameId)
    } else {
      gameId = existingGame.id
      console.info('✅ Found existing game record with id:', gameId)
    }

    // 3. game_resultテーブルに結果を一括挿入
    const gameResults = results.map((result) => ({
      ...result,
      game_id: gameId,
    }))

    const { error: resultsError } = await supabase
      .from('game_result')
      .insert(gameResults)

    if (resultsError) {
      console.error('❌ Failed to insert game_result:', resultsError)
      return {
        success: false,
        error: `Failed to insert game_result: ${resultsError.message}`,
      }
    }

    console.info(`✅ Inserted ${gameResults.length} game_result records`)

    // 4. game_imageのprocessedフラグを更新
    const { error: updateError } = await supabase
      .from('game_image')
      .update({ processed: true })
      .eq('id', objectKey)

    if (updateError) {
      console.error(
        '❌ Failed to update game_image processed flag:',
        updateError,
      )
      return {
        success: false,
        error: `Failed to update game_image: ${updateError.message}`,
      }
    }

    console.info('✅ Updated game_image processed flag to true')

    return { success: true }
  } catch (error) {
    console.error('❌ Unexpected error in processGameImage:', error)
    return {
      success: false,
      error: `Unexpected error: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
}
