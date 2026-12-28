# Web config guide

Web environment configuration is owned by `config/web`. Web domain modules keep the
existing interfaces used by the app, while the shared package owns the only `process.env` reader
and the Zod schemas.

## Environment files

The single set of environment files lives at the monorepo root:

- `.env.development`
- `.env.production`

API scripts reuse these same files. Optional ignored `.env.development.local` and
`.env.production.local` files can provide local overrides.

## Runtime imports

```ts
import { appConfig } from '@/configs/app'
import { chainConfig } from '@/configs/chains'
import { environmentConfig } from '@/configs/environment'
```

`next.config.ts` imports `config/web/server` for its package-level validation side effect. It does
not read or select an environment itself. Browser code imports from `config/web/client`, which does
not import Zod.

When adding an environment value, update `packages/config/src/env.ts`, the Web projection in
`packages/config/src/web/env.ts`, the Web schema in `packages/config/src/web/server.ts`, the matching
Web config entry point, and all environment files at the monorepo root.

Chain metadata remains code-defined in `chains.ts`. Keep server-only configuration in the API entry
point and never import `config/api/server` from client code.
