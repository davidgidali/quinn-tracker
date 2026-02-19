# Vercel deploy (rigid mode)

This project is configured to deploy from GitHub Actions using a pinned Vercel CLI and token auth.

## No Git repository mode (recommended for your current setup)

If this project is managed directly in Vercel and there is no Git repo, use token-based local deploys with the included script.

### 1) Create token in Vercel (website clicks)

1. Open https://vercel.com/account/tokens
2. Click Create
3. Name: quinn-tracker-deploy
4. Expiration: choose No Expiration for maximum stability
5. Scope: the same team/account that owns quinn-tracker
6. Click Create Token
7. Copy the token now (it is shown once)

### 2) Set token in terminal

From project root, run:

export VERCEL_TOKEN="paste_token_here"

Optional persistence across terminal restarts:

echo 'export VERCEL_TOKEN="paste_token_here"' >> ~/.bashrc
source ~/.bashrc

### 2b) Best place for OpenClaw agent (persistent)

Store the token in this file so agent-run shells can reuse it:

`/docker/openclaw-ftuz/data/.openclaw/secrets.env`

File contents:

`export VERCEL_TOKEN="paste_token_here"`

The deploy script auto-loads this file if `VERCEL_TOKEN` is not already in the environment.

### 3) Run rigid production deploy

From project root, run:

chmod +x scripts/deploy-prod.sh
./scripts/deploy-prod.sh

### 4) Verify live routes

- /
- /dashboard
- /kanban

## Why this is stable

- No local login/session dependency
- No device-code prompts
- Pinned CLI version (`vercel@50.17.1`)
- Deterministic CI build + prebuilt deploy

## One-time setup

1. In GitHub repo settings, add this secret:
   - `VERCEL_TOKEN` = a Vercel token created from your Vercel account

2. Ensure your default deploy branch is `main` (workflow triggers on push to `main`).

## Deploy flow

- Automatic on push to `main`
- Manual from Actions tab via `Vercel Production Deploy` → `Run workflow`

## Notes

- The workflow is already pinned to this Vercel project:
  - Project: `quinn-tracker`
  - Org ID and Project ID are set in workflow env from `.vercel/project.json`
- If the project is re-linked in Vercel, update IDs in `.github/workflows/vercel-production.yml`.
