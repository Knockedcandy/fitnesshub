# Deploy MyFitLifeHub from GitHub to Cloudflare Workers

This app uses a Next.js server route at `/api/coach`. Deploy it as a Cloudflare
**Worker** with the included vinext configuration. A static Cloudflare Pages
export cannot serve that route. Workers Builds connects directly to GitHub and
deploys new commits automatically.

## 1. Put the project in your GitHub repository

Unzip the bundle. Add the **contents** of `myfitlifehub-cloudflare/` to your
repository, keeping `package.json`, `package-lock.json`, `.nvmrc`,
`cloudflare.config.ts`, `vite.config.ts`, `src/`, and `public/` together in the
project root. If you put the whole folder in the repository instead, set the
Cloudflare root directory to `myfitlifehub-cloudflare`. If you already have a
repository, replace its project files with this bundle's contents, then commit
and push to the production branch, usually `main`. Avoid leaving old exercise
images or data files in the repository when updating it.

The included `.gitignore` excludes `.env.local`, `.dev.vars`, `node_modules`,
and generated build output. Do not upload any API key or local environment
file. This localhost bundle includes user-supplied photographs without
verified publishing rights; review those rights before committing the photos
to a public repository or deploying them. A private repository also does not
establish permission to publish the photos. The generated illustrations are
not part of this bundle.

## 2. Connect GitHub to a Worker

In the Cloudflare dashboard, go to **Workers & Pages → Create application →
Connect to Git**, authorize GitHub, and select your repository and production
branch. Choose a **Worker**, not a Pages static-site project. Use the directory
containing `package.json` as the root directory.

Set these Workers Builds commands explicitly:

| Field | Value |
| --- | --- |
| Build command | `npm run build:vinext` |
| Deploy command | `npm run deploy:vinext -- --skip-build` |
| Preview command (optional) | `npx vinext-cloudflare previews deploy` |

The preview command makes its own Preview build, so leave previews disabled
until you need them. Do not use the automatic Next.js preset, `npm run build`,
or the default `npx wrangler deploy` command for this Worker.

The configured Worker name is `fitnesshub`. If you connect an existing Worker
with another name, update `worker.name` in `cloudflare.config.ts` to match that
Worker before connecting the repo. The included `.nvmrc` selects Node.js
24.22.1; `package.json` pins npm 11.21.3. You do **not** need to add Node.js as
a secret.

## 3. Set production values

In **Worker → Settings → Build → Build variables and secrets**, add these
non-secret build variables before the final production build:

| Variable | Value |
| --- | --- |
| `APP_URL` | Your live HTTPS origin, e.g. `https://fitnesshub.<your-subdomain>.workers.dev` |
| `NEXT_PUBLIC_SITE_URL` | Exactly the same origin as `APP_URL` |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Your real support email address |
| `NEXT_PUBLIC_LEGAL_NAME` | Your real site operator or business name |
| `NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE` | Your chosen legal-policy effective date in `YYYY-MM-DD` format |

Use the address that will actually serve the site. If the Workers URL is not
known yet, make the first deploy **without** an AI provider key, copy the URL
from Cloudflare, add these variables, and trigger another production deploy.
When you add a custom domain later, change both URL variables to that HTTPS
origin and redeploy. These build variables also become runtime text bindings
through `cloudflare.config.ts`. Do not put literal secret values in that file.

Optional non-secret build variables: `APP_TITLE` (defaults to `MyFitLifeHub`),
`OPENROUTER_MODEL` (defaults to `openai/gpt-5.6-luna`), and
`OPENROUTER_BASE_URL` (defaults to `https://openrouter.ai/api/v1`). Add
`NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_CLARITY_ID` here only if you use those
analytics services.

For **live AI coaching**, add these at **Worker → Settings → Variables and
Secrets** as runtime **secrets**, not build variables:

| Secret | Value |
| --- | --- |
| `OPENROUTER_API_KEY` | Your private provider API key |
| `AI_RATE_LIMIT_SALT` | At least 32 random characters, generated locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` |

The app works without either secret: the coach then gives built-in guidance.
Never prefix secrets with `NEXT_PUBLIC_`, and do not put them in GitHub. The
live-coach limit uses in-memory counters per Worker instance (20 requests per
minute and 10 per rolling 24 hours per IP), so it is not a shared global
quota. Set a provider-side spending limit if you enable a paid API key.

## 4. Verify the deployment

On a computer with Node.js 24 and npm 11, you can verify the bundle before
pushing:

```bash
npm ci
npm run check:cloudflare
```

This runs the project tests and lint checks, builds the Worker, and checks the
local output for its Worker entrypoint, image assets, and the Workers Free
static-asset count and file-size limits. It does not upload anything or prove
that Cloudflare will accept a deployment. To check your chosen
production values locally, set the non-secret values in your shell and run
`npm run check:deploy`.

After deploying, open the live URL and check `/`, `/planner`, `/progress`,
and `/ai-fitness-coach`. Send a message to the coach to verify either built-in
guidance or your configured AI provider. Check that an exercise image loads.

Exercise weights, workouts, and photos live in the browser's IndexedDB and do
not sync across devices. If you move from `workers.dev` to a custom domain,
export a backup from **My Data** on the old URL and restore it on the new URL;
browser storage is scoped to the website origin.
