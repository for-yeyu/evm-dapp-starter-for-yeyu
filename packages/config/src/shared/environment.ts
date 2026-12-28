export const environmentValues = ['development', 'production'] as const

export type Environment = (typeof environmentValues)[number]
