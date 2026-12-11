# Quick API

Paste sample JSON into the editor to create a public mock endpoint for frontend development. The endpoint serves the submitted JSON directly and supports cross-origin requests.

## Local development

Use Node 24 and Corepack. `yarn dev` applies the migration to a local D1 database before starting Next.js. `yarn preview` builds the Worker and runs it locally with the same D1 data.

```sh
nvm install
nvm use
corepack enable
yarn install
yarn dev
```

Open [localhost:3000](http://localhost:3000). Run `yarn helper` for the command guide.

## API

```sh
# Create an endpoint. The response looks like {"id":"…"}.
curl http://localhost:3000/api/objects \
  --json '{"status":"ok","items":[]}'

# Read the original JSON using the returned ID.
curl 'http://localhost:3000/api/objects?id=REPLACE_WITH_ID'
```

Send raw JSON with `Content-Type: application/json` to `POST /api/objects`. Objects, arrays, strings, numbers, booleans, and `null` are accepted, up to 200 KiB. The editor and command-line clients can create endpoints. Cloudflare applies an approximate limit of 30 submissions per minute per IP address in each location. Cross-origin browser requests can read endpoints. Anyone with the URL can read the response. Use sample data only.

## Cloudflare

`yarn deploy` builds with OpenNext, applies pending D1 migrations, and publishes the Worker through Wrangler. The existing `quick-api` D1 database is bound as `DB` in `wrangler.jsonc`. Use `yarn deploy --dry-run` to validate the bundle locally.

```sh
yarn wrangler whoami
yarn deploy
```

To deploy from a different Cloudflare account, run `yarn wrangler d1 create quick-api` and replace `database_id` in `wrangler.jsonc` with the returned ID. Keep the binding named `DB`.
