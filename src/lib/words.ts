// The word list, in teaching order: signs he meets every day come first.
export type WordGroup = 'signs' | 'everyday' | 'sports'

export const WORD_GROUPS: { id: WordGroup; title: string; words: string[] }[] = [
  {
    id: 'signs',
    title: 'Signs',
    words: [
      'STOP', 'EXIT', 'RESTROOM', 'MEN', 'PUSH', 'OPEN', 'HOT', 'WALK', 'DANGER',
      'PULL', 'CLOSED', 'COLD', 'WOMEN', 'UP', 'DOWN', 'IN', 'OUT', 'GO',
    ],
  },
  { id: 'everyday', title: 'Everyday', words: ['HELP', 'YES', 'NO', 'EAT', 'DRINK', 'GOOD', 'BIG', 'LITTLE'] },
  { id: 'sports', title: 'Sports', words: ['BALL', 'TEAM', 'WIN', 'PLAY', 'SCORE', 'GAME', 'RUN', 'JUMP'] },
]

export const ALL_WORDS: string[] = WORD_GROUPS.flatMap(g => g.words)
export const DEFAULT_ON: string[] = WORD_GROUPS[0].words

// The letters of his name first, since he already knows it on sight, then letters from the signs.
// F, Q, V and Z are missing because there is no recording of them yet.
export const LETTERS: string[] = [...'JULIANSTOPEXHMWRCDGKBY']
export const isLetter = (item: string) => item.length === 1
