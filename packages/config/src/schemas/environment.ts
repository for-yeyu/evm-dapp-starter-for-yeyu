import { z } from 'zod'
import { environmentValues } from '../shared/environment.ts'

export const environmentSchema = z.string().trim().pipe(z.enum(environmentValues))
