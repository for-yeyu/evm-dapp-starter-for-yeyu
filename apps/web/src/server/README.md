# Server Guide

This directory contains server-only application code that runs through Next.js Route Handlers.

## Hono

`src/server/hono/app.ts` is the Hono application entry. The catch-all route at
`src/app/api/[[...route]]/route.ts` adapts it to the Next.js App Router and Vercel Functions.

Add API domains under `src/server/hono/routes` when the application gains backend features. Keep
database access, authentication, and business services on the server side. Client components must
call these endpoints through the existing `src/hooks/api` and `src/api` layers.

The Hono application uses `/api` as its base path, so a route registered as `/profile` is available
at `/api/profile`.
