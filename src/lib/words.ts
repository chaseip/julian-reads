// The word list, in teaching order: signs he meets every day come first.
export type WordGroup = 'signs' | 'everyday' | 'sports'

export const WORD_GROUPS: { id: WordGroup; title: string; words: string[] }[] = [
  {
    id: 'signs',
    title: 'Signs',
    words: [
      'STOP', 'EXIT', 'MEN', 'PUSH', 'OPEN', 'HOT', 'WALK', 'DANGER', 'PULL',
      'CLOSED', 'COLD', 'WOMEN', 'UP', 'DOWN', 'IN', 'OUT', 'GO', 'RESTROOM',
    ],
  },
  { id: 'everyday', title: 'Everyday', words: ['HELP', 'YES', 'NO', 'EAT', 'DRINK', 'GOOD', 'BIG', 'LITTLE'] },
  { id: 'sports', title: 'Sports', words: ['BALL', 'TEAM', 'WIN', 'PLAY', 'SCORE', 'GAME', 'RUN', 'JUMP'] },
]

export const ALL_WORDS: string[] = WORD_GROUPS.flatMap(g => g.words)
export const DEFAULT_ON: string[] = WORD_GROUPS[0].words
