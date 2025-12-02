/* Response Schema */
interface PersonalResult {
  name: string
  achievement?: string
  score: number
  kill: number
  charge: number
  chain: number
  flight: number
  assist: number
  isMVP?: boolean
  isYOU?: boolean
}

interface TeamResult {
  charge: number
  member: PersonalResult[]
}

interface ResultSchema {
  result: 'WIN' | 'LOSE' | 'DRAW'
  team: {
    your: TeamResult
    enemy: TeamResult
  }
}
