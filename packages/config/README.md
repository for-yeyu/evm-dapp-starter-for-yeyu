# Shared application configuration

`config` keeps the environment configuration for each application separate while sharing
the environment type definitions.

## Layout

```text
packages/config/src/
  shared/environment.ts  # shared environment names and types
  env.ts                 # the only process.env reader
  web/env.ts             # Web-specific environment projection
  web/load-env.ts        # Web server-side root env loader
  web/client.ts          # browser-safe Web config
  web/server.ts          # Web Zod schemas and validation
  api/env.ts             # API-specific environment projection
  api/server.ts          # API Zod schema and server config
```

Web and API values are intentionally exposed through different package entry points:

- `config/web/client` is safe for browser-facing Web code.
- `config/web/server` is used by `next.config.ts` for Web validation.
- `config/api/server` is used by the Hono API server.

Only `src/env.ts` reads `process.env`. The Web and API directories project their own environment
values from that reader, then expose typed config entry points to application code.

## Environment files

The single set of environment value files lives at the monorepo root. The Web config package loads
the selected root file before validation:

- `.env.development`
- `.env.production`

API scripts reuse those same files with Node's `--env-file` option. Optional ignored
`.env.development.local` and `.env.production.local` files at the monorepo root are loaded first for local
overrides.

## Adding a variable

1. Add the raw variable to the single reader in `src/env.ts` and project it in the relevant Web or API env module.
2. Add its Zod rule to the matching `web/server.ts` or `api/server.ts` schema.
3. Add its typed runtime value to the matching client or server config entry point.
4. Update the shared environment files at the monorepo root.
