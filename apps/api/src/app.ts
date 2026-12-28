import { Hono } from 'hono'
import { handleError, handleNotFound } from './lib/http/error-response.ts'
import { healthRoute } from './routes/health.ts'

export const honoApp = new Hono().basePath('/api')

honoApp.onError(handleError)
honoApp.notFound(handleNotFound)
honoApp.route('/', healthRoute)
