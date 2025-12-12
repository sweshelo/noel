import OpenAI from 'openai'
import json from '../../types/chase/schema.json'

const prompt = `与えられたゲームのリザルト画面から数値を読み取ってください。画面は大きく左右に分けることができ、左が自チーム、右が敵チームです。
上部にはゲーム全体の結果として 'WIN' 'LOSE' 'DRAW' のいずれかが示され、その両端にチームごとの 'ジュウデン' 成績が示されます。

下部には各チームのメンバーごとの情報と成績が示されます。左端にはキャラ画像が示されます。'YOU' または 'MVP' の表示があれば、'isYou' 'isMvp' フラグを true にしてください。
パラメータは左上から 'achievement' 'name' 'score' 'kill'(敵を倒した回数) 'charge'(ジュウデン) 'chain'(チェインを繋いだ回数) '逃走P'(flight) 'assist'(アシスト) の項目を読み取ります。
achievement と name は文字列で、日本語文字を含みます。上段にある小さい文字の方が achievement、その直下にある大きい文字のほうが name です。
charge と assist は少数点1桁までの少数で、score, kill, chain, flight は整数値です。
`

export const image2result = async (
  path: string,
  env: Env,
): Promise<ResultSchema | undefined> => {
  try {
    const client = new OpenAI({ apiKey: env.OPENAI_SERVICE_KEY })
    const response = await client.responses.create({
      model: 'gpt-4.1-mini',
      input: [
        {
          role: 'user',
          content: [
            { type: 'input_text', text: prompt },
            { type: 'input_image', image_url: path, detail: 'auto' },
          ],
        },
      ],
      text: {
        format: {
          name: 'ccj_result',
          type: 'json_schema',
          strict: true,
          schema: json.schema,
        },
      },
    })

    const [output] = response.output
    const [content] = output.type === 'message' ? output.content : []
    if (!content) return undefined

    return content.type === 'output_text' ? JSON.parse(content.text) : undefined
  } catch (e) {
    console.error(e)
    throw e
  }
}
