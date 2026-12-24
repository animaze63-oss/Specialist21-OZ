# Specialist21-OZ web app: talk to your experts

A small React app for chatting with the expert team in this repository.

- **Sidebar:** every agent, with its persona name, roster ID, role, voice and brain (Opus, Sonnet or Haiku). Use the search box to find one.
- **Chat window:** a conversation with the selected expert, kept in your browser.
- **Ask the whole team:** your question goes to the orchestrator (Olivia). She picks up to four experts and briefs them. The experts answer in parallel, and she combines their answers into one reply. You can open each expert's answer under her reply.

The app reads the team from this repository **at build time**:

| Source in the repo | Used for |
|---|---|
| `.claude/agents/*.md` | Each agent's instructions, persona, model and skills |
| `.claude/skills/<name>/SKILL.md` | Each agent's preloaded skills |
| `knowledge/<agent>/` | Each agent's knowledge files (`.md`, `.txt`, `.json`, `.csv`, `.yaml`) |
| `docs/*.md` cited by an agent | The background research that agent relies on |
| `CLAUDE.md` | The team-wide rules |

`tests/` is never read. After you change an agent, a skill or a knowledge file, push to `main`. Netlify rebuilds the app.

## How your API key stays private

The browser never talks to Claude. It calls `/api/chat`, a Netlify Function (`netlify/functions/chat.mts`). The function reads your key from the `ANTHROPIC_API_KEY` environment variable on Netlify and calls the Claude API. The key isn't in the code, the repository or the browser bundle.

The agents' prompts and knowledge files are bundled into the function only, not into the public web page. The browser gets names, personas and models.

## Deploy to Netlify, step by step

You need a GitHub account with access to this repository, a Netlify account (the free plan works) and a Claude API key.

1. **Get a Claude API key.** Sign in at https://platform.claude.com, open **API keys** and create a key. Copy it somewhere safe; you'll paste it into Netlify in step 4.
2. **Create the site.** In Netlify, choose **Add new project → Import an existing project → GitHub**, then pick this repository and the `main` branch.
3. **Leave the build settings alone.** Netlify reads `netlify.toml` from the repository root. It sets the base directory (`web`), the build command (`npm run build`), the publish directory (`dist`), the functions directory and the Node version. Click **Deploy**.
4. **Add your API key.** Open **Project configuration → Environment variables → Add a variable**:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your key
   - Scopes: make sure **Functions** is included
5. **Add a password (strongly recommended).** Anyone who finds your site's address could otherwise use your API key and run up your bill. Add a second variable named `APP_PASSWORD` with a password of your choice. The app asks for it the first time you send a message in each browser tab.
6. **Redeploy.** Go to **Deploys → Trigger deploy → Deploy site**. Environment variables only take effect after a new deploy.
7. **Try it.** Open the site address Netlify shows (something like `https://your-site.netlify.app`). Pick Dante and say hello, then try **Ask the whole team**.

From then on, every push to `main` redeploys the app automatically.

### If something goes wrong

| What you see | What to do |
|---|---|
| "ANTHROPIC_API_KEY is not set" | Add the variable (step 4) and redeploy (step 6). |
| "The Claude API rejected the API key" | The key is wrong or revoked. Replace it and redeploy. |
| "The reply was cut off before it finished" | Netlify stops any function call after 60 seconds. Ask for a shorter answer or split the question. |
| The build fails | Open the deploy log in Netlify. The step `team data: 35 agents, ...` shows whether the repo data was read. |
| "Password needed" keeps coming back | The password doesn't match `APP_PASSWORD`. Check for spaces, then redeploy if you changed it. |

## Models and cost

Each agent uses the brain set in its `model:` field (see `docs/agent-brains.md`):

| `model:` | Claude model |
|---|---|
| `opus` | `claude-opus-5-6` |
| `sonnet` | `claude-sonnet-5-6` |
| `haiku` | `claude-haiku-5-5` |

To change these, edit `modelFor()` in `server/team.ts`.

- **Data retention:** Claude Opus 5.6 needs 30-day data retention. If your organization uses zero data retention, change `opus` to `claude-opus-5-5`.
- **Refusal fallbacks:** on the Opus and Sonnet models, if Claude declines a request, the API automatically retries it on another model inside the same call (`fallbacks: "default"`). Haiku has no fallback.
- **Prompt caching:** each agent's prompt, skills and knowledge are cached, so follow-up messages cost less.
- **Team questions cost more:** one team question makes about four to six Claude calls (Olivia's plan, one per expert, then her combined answer).

You pay for usage on your Claude API account. Set a spending limit in the Claude Console.

## Privacy

Whatever is in a `knowledge/<agent>/` folder is bundled into the deployed function and sent to the Claude API whenever you chat with that agent. Follow team rule 7: keep real client data out of Git unless the client has agreed. Conversations are stored only in your browser (`localStorage`). **New chat** clears them.

## Run it on your computer (optional)

You need Node.js 22 or later.

```bash
cd web
```

```bash
npm install
```

Create `web/.env` with your key. It is git-ignored; never commit it.

```bash
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env
```

```bash
npm run dev
```

`npm run dev` generates the team data and starts Netlify Dev at http://localhost:8888, which serves the app and the function together. `npm run build` is what Netlify runs: it generates the data, type-checks and builds `dist/`.

## Files

| Path | What it is |
|---|---|
| `scripts/build-team-data.mjs` | Reads the agents, skills, knowledge and docs from the repo and writes the generated data (git-ignored) |
| `server/team.ts` | Builds each agent's system prompt; maps `model:` aliases to model IDs (server-only) |
| `netlify/functions/chat.mts` | The `/api/chat` function: password check, input checks, Claude calls, streaming |
| `src/App.tsx`, `src/api.ts` | The React app and its client for `/api/chat` |
| `../netlify.toml` | Netlify build settings |

Each `/api/chat` call makes one Claude request, so each call fits within Netlify's 60-second limit:

| `mode` | What it does |
|---|---|
| `agent` | Chat with one expert (streamed) |
| `plan` | Olivia returns JSON: her framing and up to four experts, each with a brief |
| `expert` | One expert answers its brief (streamed; the browser runs these in parallel) |
| `synthesize` | Olivia combines the experts' answers (streamed) |

In the web app, agents have no tools. They can't browse, read or write files, or spawn other agents. Instead, the files they would read in Claude Code are included in their prompt, and the browser runs the team flow.
