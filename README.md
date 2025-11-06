# Messenger Automation Workflow Builder

Generate a production-ready Facebook Messenger automation workflow for [n8n](https://n8n.io). The web app (built with Next.js) lets you tweak webhook credentials, keyword-driven responses, and typing delays, then exports an importable workflow JSON file.

## Tech Stack

- [Next.js 14 (App Router)](https://nextjs.org/)
- TypeScript + Zod validation
- Lightweight CSS styling (no runtime dependencies)

## Getting Started

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to preview the workflow generator. Adjust the form inputs to preview the resulting JSON in real time. Use the UI buttons to copy or download the workflow.

### Build & Lint

```bash
npm run lint
npm run build
```

## Generate the Default Workflow JSON

To sync the checked-in `workflows/facebook-messenger-auto-reply.json` with the current defaults:

```bash
npm run generate:workflow
```

This command renders the workflow using the same helper logic the UI relies on.

## n8n Environment Variables

The workflow expects the following variables inside your n8n instance:

| Variable | Purpose |
| --- | --- |
| `N8N_FACEBOOK_PAGE_TOKEN` | Page access token with `pages_manage_metadata`, `pages_messaging`, and `pages_read_engagement` permissions |
| `N8N_FACEBOOK_PERSONA_ID` | *(Optional)* Messenger persona identifier if you want replies to come from a custom persona |

## Deploying

The project targets Vercel by default. Once you verify the build locally, deploy with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-881ffc4d
```

After the deployment finishes, validate it via:

```bash
curl https://agentic-881ffc4d.vercel.app
```

## License

MIT
